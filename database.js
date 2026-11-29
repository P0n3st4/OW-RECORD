
// OW-RECORD - 데이터베이스 연결

let seasonIds = new Map();
let sharedAccounts = [];
let sharedProfiles = [];

async function readAll(table, columns = "*") {
  const rows = [];

  for (let offset = 0; ; offset += 500) {
    const { data, error } = await supabaseClient
      .from(table)
      .select(columns)
      .order("id")
      .range(offset, offset + 499);

    if (error) throw error;

    rows.push(...data);

    if (data.length < 500) return rows;
  }
}

async function request(query) {
  const { data, error } = await query;

  if (error) throw error;

  return data;
}

function localTimestamp(value) {
  const d = new Date(value);

  return new Date(
    d.getTime() - d.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 16);
}


// ========================================
// 01. 데이터베이스 불러오기
// ========================================

async function loadDatabase() {
  const [
    accounts,
    seasons,
    matches,
    heroes,
    initial,
    profiles
  ] = await Promise.all([
    "accounts",
    "seasons",
    "matches",
    "match_heroes",
    "initial_records",
    "profiles"
  ].map(t => readAll(t)));

  seasonIds = new Map(
    seasons.map(s => [s.name, s.id])
  );

  const names = new Map(
    seasons.map(s => [s.id, s.name])
  );

  const grouped = new Map();

  for (const h of heroes) {
    if (!grouped.has(h.match_id)) {
      grouped.set(h.match_id, []);
    }

    grouped.get(h.match_id).push({
      name: h.hero,
      time: Number(h.play_time)
    });
  }

  sharedAccounts = accounts;
  sharedProfiles = profiles;

  const own = accounts.filter(
    a => a.user_id === currentUser.id
  );

  const ids = new Set(own.map(a => a.id));

  db = {
    accounts: own,

    matches: matches
      .filter(m => ids.has(m.account_id))
      .map(m => ({
        id: m.id,
        account: m.account_id,
        season: names.get(m.season_id),
        date: localTimestamp(m.played_at),
        created: Date.parse(m.created_at),
        role: m.role,
        result: m.result,
        map: m.map,
        heroes: grouped.get(m.id) || []
      })),

    initial: initial
      .filter(m => ids.has(m.account_id))
      .map(m => ({
        id: m.id,
        account: m.account_id,
        season: names.get(m.season_id),
        role: m.role,
        kind: m.kind,
        name: m.name,
        win: Number(m.win),
        loss: Number(m.loss),
        draw: Number(m.draw)
      })),

    seasons: seasons
      .sort((a, b) =>
        Number(b.is_current) -
        Number(a.is_current)
      )
      .map(s => s.name)
  };

  if (!ids.has(selectedAccount)) {
    selectedAccount = own[0]?.id || "";
  }

  if (!seasonIds.has(selectedSeason)) {
    selectedSeason = db.seasons[0];
  }
}


// ========================================
// 02. 데이터 변경 및 오류 처리
// ========================================

async function mutateDatabase(work) {
  if (!currentUser || !currentProfile) {
    alert("로그인이 필요합니다.");
    return false;
  }

  if (mutateDatabase.busy) return false;

  mutateDatabase.busy = true;

  try {
    await work();

    try {
      await loadDatabase();
      return true;
    } catch (e) {
      alert(
        "서버 변경은 완료됐지만 새로 불러오지 못했습니다. 새로고침해 주세요."
      );
      return false;
    }

  } catch (e) {
    alert("저장 실패: " + e.message);
    return false;

  } finally {
    mutateDatabase.busy = false;
  }
}


// ========================================
// 03. 오버워치 계정 등록
// ========================================

async function addAccount(a) {
  await request(
    supabaseClient
      .from("accounts")
      .insert({
        id: a.id,
        user_id: currentUser.id,
        name: a.name,
        type: a.type
      })
  );
}


// ========================================
// 04. 경기 전적 저장 및 수정
// ========================================

async function saveMatch(m) {
  await request(
    supabaseClient.rpc("save_ow_match", {
      p_id: m.id,
      p_account: m.account,
      p_season: seasonIds.get(m.season),
      p_date: new Date(m.date).toISOString(),
      p_role: m.role,
      p_result: m.result,
      p_map: m.map,
      p_heroes: m.heroes
    })
  );
}


// ========================================
// 05. 기존 시즌 누적 전적 저장
// ========================================

async function saveInitial(m) {
  await request(
    supabaseClient
      .from("initial_records")
      .upsert({
        account_id: m.account,
        season_id: seasonIds.get(m.season),
        role: m.role,
        kind: m.kind,
        name: m.name,
        win: m.win,
        loss: m.loss,
        draw: m.draw
      }, {
        onConflict:
          "account_id,season_id,role,kind,name"
      })
  );
}


// ========================================
// 06. 데이터 삭제
// ========================================

async function removeRow(table, id) {
  await request(
    supabaseClient
      .from(table)
      .delete()
      .eq("id", id)
      .select("id")
      .single()
  );
}


// ========================================
// 07. 로그인 완료 후 데이터 불러오기
// ========================================

document.addEventListener(
  "ow-auth-ready",
  async () => {
    content.innerHTML = `
      <section class="panel">
        전적 불러오는 중...
      </section>
    `;

    try {
      await loadDatabase();
      navigate("dashboard");

    } catch (e) {
      content.textContent =
        "전적 불러오기 실패: " + e.message;
    }
  }
);


// ========================================
// 08. 다른 회원의 전적 불러오기
// ========================================

async function loadMemberRecords(userId) {
  const accounts = sharedAccounts.filter(
    a => a.user_id === userId
  );

  const ids = accounts.map(a => a.id);

  const memberData = {
    accounts: accounts,
    matches: [],
    initial: [],
    seasons: [...db.seasons]
  };

  if (!ids.length) return memberData;

  const [matchRows, heroRows, initialRows] =
    await Promise.all([
      readAll("matches"),
      readAll("match_heroes"),
      readAll("initial_records")
    ]);

  const seasonNames = new Map(
    [...seasonIds].map(([name, id]) => [id, name])
  );

  const accountIds = new Set(ids);
  const grouped = new Map();

  for (const h of heroRows) {
    if (!grouped.has(h.match_id)) {
      grouped.set(h.match_id, []);
    }

    grouped.get(h.match_id).push({
      name: h.hero,
      time: Number(h.play_time)
    });
  }

  memberData.matches = matchRows
    .filter(m => accountIds.has(m.account_id))
    .map(m => ({
      id: m.id,
      account: m.account_id,
      season: seasonNames.get(m.season_id),
      date: localTimestamp(m.played_at),
      created: Date.parse(m.created_at),
      role: m.role,
      result: m.result,
      map: m.map,
      heroes: grouped.get(m.id) || []
    }));

  memberData.initial = initialRows
    .filter(m => accountIds.has(m.account_id))
    .map(m => ({
      id: m.id,
      account: m.account_id,
      season: seasonNames.get(m.season_id),
      role: m.role,
      kind: m.kind,
      name: m.name,
      win: Number(m.win),
      loss: Number(m.loss),
      draw: Number(m.draw)
    }));

  return memberData;
}
