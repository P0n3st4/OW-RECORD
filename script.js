
// ========================================
// 01. 기본 데이터 및 저장
// ========================================

let db = {
  accounts: [],
  matches: [],
  initial: [],
  seasons: ["현재 시즌"]
};

let selectedAccount = db.accounts[0]?.id || "";
let selectedSeason = db.seasons[0];
let selectedRole = "all";
let currentPage = "dashboard";

const content = document.getElementById("content");
const dashboardHTML = content.innerHTML;

const roles = {
  all: "전체",
  tank: "돌격",
  damage: "공격",
  support: "지원"
};

const results = {
  win: "승리",
  loss: "패배",
  draw: "무승부"
};

function uid() {
  return crypto.randomUUID();
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function percent(w, l) {
  return w + l > 0
    ? (w / (w + l) * 100).toFixed(1) + "%"
    : "--%";
}

function num(value) {
  return Number(Number(value).toFixed(2));
}


// ========================================
// 02. 영웅 및 맵 목록
// ========================================

// 직접 추가 입력도 가능하도록 구성


const heroes = {
  tank: [
    "D.MON",
    "D.Va",
    "도미나",
    "둠피스트",
    "라마트라",
    "라인하르트",
    "레킹볼",
    "로드호그",
    "마우가",
    "시그마",
    "오리사",
    "윈스턴",
    "자리야",
    "정커퀸",
    "해저드"
  ],

  damage: [
    "겐지",
    "리퍼",
    "메이",
    "바스티온",
    "벤데타",
    "벤처",
    "소전",
    "솔저: 76",
    "시메트라",
    "시에라",
    "시온",
    "안란",
    "애쉬",
    "에코",
    "엠레",
    "위도우메이커",
    "정크랫",
    "캐서디",
    "토르비욘",
    "트레이서",
    "파라",
    "프레야",
    "한조"
  ],

  support: [
    "독트린",
    "라이프위버",
    "루시우",
    "메르시",
    "모이라",
    "미즈키",
    "바티스트",
    "브리기테",
    "솜브라",
    "아나",
    "우양",
    "일리아리",
    "제트팩 캣",
    "젠야타",
    "주노",
    "키리코"
  ]
};


const maps = [
  "왕의 길", "눔바니", "아이헨발데",
  "할리우드", "미드타운", "블리자드 월드",
  "파라이수", "도라도", "66번 국도",
  "감시 기지: 지브롤터", "리알토",
  "하바나", "서킷 로얄", "샴발리 수도원",
  "정크타운", "일리오스", "리장 타워",
  "네팔", "오아시스", "부산", "남극 반도",
  "사모아", "콜로세오", "뉴 퀸 스트리트",
  "이스페란사", "루나사피", "수라바사",
  "뉴 정크 시티", "하나오카", "아누비스의 왕좌",
  "아틀리스"
];

function options(list) {
  return list.map(x =>
    `<option value="${esc(x)}">${esc(x)}</option>`
  ).join("");
}

function accountOptions() {
  return db.accounts.map(a => `
    <option value="${esc(a.id)}"
      ${a.id === selectedAccount ? "selected" : ""}>
      ${esc(a.name)} · ${esc(a.type)}
    </option>
  `).join("");
}

function seasonOptions() {
  return db.seasons.map(s => `
    <option value="${esc(s)}"
      ${s === selectedSeason ? "selected" : ""}>
      ${esc(s)}
    </option>
  `).join("");
}


// ========================================
// 03. 다크 / 라이트 모드
// ========================================

const themeButton = document.getElementById("themeToggle");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;

  themeButton.textContent = theme === "dark"
    ? "☀ 라이트 모드"
    : "☾ 다크 모드";

  localStorage.setItem("ow-record-theme", theme);
}

applyTheme(
  localStorage.getItem("ow-record-theme") || "dark"
);

themeButton.addEventListener("click", () => {
  applyTheme(
    document.documentElement.dataset.theme === "dark"
      ? "light"
      : "dark"
  );
});


// ========================================
// 04. 전적 필터 및 승률 계산
// ========================================

function matches() {
  return db.matches.filter(m =>
    m.account === selectedAccount &&
    m.season === selectedSeason &&
    (selectedRole === "all" || m.role === selectedRole)
  ).sort((a, b) =>
    a.date.localeCompare(b.date) ||
    a.created - b.created
  );
}

function initialRecords() {
  return db.initial.filter(m =>
    m.account === selectedAccount &&
    m.season === selectedSeason &&
    (selectedRole === "all" || m.role === selectedRole)
  );
}

function totals(list) {
  const t = { win: 0, loss: 0, draw: 0 };

  list.forEach(m => t[m.result]++);

  return t;
}

function overallTotals() {
  const t = totals(matches());

  initialRecords()
    .filter(m => m.kind === "overall")
    .forEach(m => {
      t.win += m.win;
      t.loss += m.loss;
      t.draw += m.draw;
    });

  return t;
}

function groupStats(kind) {
  const stats = {};

  function add(name, result, amount) {
    if (!stats[name]) {
      stats[name] = { win: 0, loss: 0, draw: 0 };
    }

    stats[name][result] += amount;
  }

  matches().forEach(m => {
    if (kind === "map") {
      add(m.map, m.result, 1);
    } else {
      const totalTime = m.heroes.reduce(
        (sum, h) => sum + h.time, 0
      );

      m.heroes.forEach(h => {
        add(h.name, m.result, h.time / totalTime);
      });
    }
  });

  initialRecords()
    .filter(m => m.kind === kind)
    .forEach(m => {
      add(m.name, "win", m.win);
      add(m.name, "loss", m.loss);
      add(m.name, "draw", m.draw);
    });

  return Object.entries(stats).sort((a, b) =>
    (b[1].win + b[1].loss + b[1].draw) -
    (a[1].win + a[1].loss + a[1].draw)
  );
}


// ========================================
// 05. 연승 및 연패 계산
// ========================================

function streaks(list) {
  let last = "";
  let count = 0;
  let bestWin = 0;
  let bestLoss = 0;

  list.forEach(m => {
    if (m.result === "draw") {
      last = "";
      count = 0;
      return;
    }

    if (last === m.result) {
      count++;
    } else {
      last = m.result;
      count = 1;
    }

    if (last === "win") {
      bestWin = Math.max(bestWin, count);
    }

    if (last === "loss") {
      bestLoss = Math.max(bestLoss, count);
    }
  });

  return {
    current: count
      ? count + (last === "win" ? "연승" : "연패")
      : "기록 없음",

    bestWin,
    bestLoss
  };
}


// ========================================
// 06. 공통 필터
// ========================================

function filterHTML() {
  return `
    <div class="filters" style="flex-wrap:wrap">
      <select id="accountSelect">
        <option value="">계정 선택</option>
        ${accountOptions()}
      </select>

      <select id="seasonSelect">
        ${seasonOptions()}
      </select>
    </div>

    <div class="role-tabs" style="margin-top:15px">
      ${Object.entries(roles).map(([id, name]) => `
        <button class="role-tab
          ${selectedRole === id ? "active" : ""}"
          data-role="${id}">${name}</button>
      `).join("")}
    </div>
  `;
}

function heading(title, description) {
  return `
    <section class="page-heading">
      <div>
        <span class="eyebrow">OW RECORD</span>
        <h2>${title}</h2>
        <p>${description}</p>
      </div>
    </section>
  `;
}


// ========================================
// 07. 영웅 및 맵 통계 출력
// ========================================

function statHTML(kind, limit = Infinity) {
  const list = groupStats(kind).slice(0, limit);

  if (!list.length) {
    return `<div class="empty-state">
      등록된 전적이 없습니다.
    </div>`;
  }

  return list.map(([name, t]) => {
    const total = t.win + t.loss + t.draw;

    const image = kind === "hero"
      ? getHeroImage(name)
      : getMapImage(name);

    const imageClass = kind === "hero"
      ? "hero-image"
      : "map-image small";

    return `
      <div class="stat-row">

        <div class="hero-info" style="flex:1;min-width:0;">

          ${image ? `
            <img
              src="${esc(image)}"
              alt="${esc(name)}"
              class="${imageClass}"
              loading="lazy"
              onerror="this.style.display='none'"
            >
          ` : ""}

          <div class="stat-info" style="flex:1;min-width:0;">

            <div class="stat-name">${esc(name)}</div>

            <div class="stat-progress">
              <div class="win"
                style="width:${total ? t.win / total * 100 : 0}%">
              </div>

              <div class="loss"
                style="width:${total ? t.loss / total * 100 : 0}%">
              </div>
            </div>

            <small style="color:var(--muted)">
              ${num(t.win)}승 · ${num(t.loss)}패
              · ${num(t.draw)}무
            </small>

          </div>
        </div>

        <div class="stat-percent">
          ${percent(t.win, t.loss)}
        </div>

      </div>
    `;
  }).join("");
}

// ========================================
// 08. 경기 기록 테이블
// ========================================

function historyRows(list, editable = false) {
  if (!list.length) {
    return `<tr><td colspan="${editable ? 7 : 6}"
      class="empty-state">
      아직 등록된 경기가 없습니다.
    </td></tr>`;
  }

  return list.map(m => {
    const mapName = m.map === "정크타운"
      ? "쓰레기촌" : m.map;

    const mapImage = getMapImage(mapName);

    return `
      <tr>
        <td>${esc(m.date.replace("T", " "))}</td>

        <td class="${esc(m.result)}">
          ${esc(results[m.result])}
        </td>

        <td>${esc(roles[m.role])}</td>

        <td>
          <div class="map-info">

            ${mapImage ? `
              <img
                class="map-image small"
                src="${esc(mapImage)}"
                alt="${esc(mapName)}"
                loading="lazy"
                onerror="this.remove()"
              >
            ` : ""}

            <span>${esc(mapName)}</span>

          </div>
        </td>

        <td>
          <div class="hero-images">

            ${m.heroes.map(h => {
              const image = getHeroImage(h.name);

              return `
                <div
                  class="history-hero"
                  title="${esc(h.name)} · ${num(h.time)}분"
                >

                  ${image ? `
                    <img
                      class="history-hero-image"
                      src="${esc(image)}"
                      alt="${esc(h.name)}"
                      loading="lazy"
                      onerror="this.hidden=true;this.nextElementSibling.hidden=false"
                    >
                    <span hidden>${esc(h.name)}</span>
                  ` : `
                    <span>${esc(h.name)}</span>
                  `}

                </div>
              `;
            }).join("")}

          </div>
        </td>

        <td>${num(m.heroes.reduce(
          (sum, h) => sum + Number(h.time), 0
        ))}분</td>

        ${editable ? `
          <td>
            <button data-edit="${esc(m.id)}">수정</button>

            <button
              class="danger-button"
              data-delete="${esc(m.id)}"
            >
              삭제
            </button>
          </td>
        ` : ""}

      </tr>
    `;
  }).join("");
}

// ========================================
// 09. 대시보드
// ========================================

function renderDashboard() {
  content.innerHTML = dashboardHTML;

  const accountSelect =
    document.getElementById("accountSelect");

  accountSelect.innerHTML =
    `<option value="">계정 선택</option>` +
    accountOptions();

  accountSelect.value = selectedAccount;

  document.getElementById("seasonSelect").innerHTML =
    seasonOptions();

  document.querySelectorAll(".role-tab").forEach(b => {
    b.classList.toggle(
      "active", b.dataset.role === selectedRole
    );
  });

  const list = matches();
  const t = overallTotals();
  const total = t.win + t.loss + t.draw;

  setText("winRate", percent(t.win, t.loss));
  setText("totalGames", total);
  setText("totalWins", t.win);
  setText("totalLosses", t.loss);
  setText("totalDraws", t.draw);

  ["win", "loss", "draw"].forEach(r => {
    document.getElementById(r + "Bar").style.width =
      (total ? t[r] / total * 100 : 0) + "%";
  });

  const recent = list.slice(-20);
  const rt = totals(recent);

  setText(
    "recentSummary",
    `${rt.win}승 ${rt.loss}패 ${rt.draw}무`
  );

  document.getElementById("recentGames").innerHTML =
    Array.from({ length: 20 - recent.length }, () =>
      `<div class="recent-game empty">-</div>`
    ).join("") +

    recent.map(m => `
      <div class="recent-game ${m.result}"
        title="${esc(m.map)}">
        ${m.result === "win" ? "W" :
          m.result === "loss" ? "L" : "D"}
      </div>
    `).join("");

  const s = streaks(list);

  setText("currentStreak", s.current);
  setText("bestWinStreak", s.bestWin + "연승");
  setText("bestLossStreak", s.bestLoss + "연패");

  ["hero", "map"].forEach(kind => {
    const el = document.getElementById(kind + "Stats");
    el.classList.remove("empty-state");
    el.innerHTML = statHTML(kind, 5);
  });

  document.getElementById("matchHistory").innerHTML =
    historyRows([...list].reverse().slice(0, 10));
}


// ========================================
// 10. 계정 관리
// ========================================

function renderAccounts() {
  content.innerHTML = heading(
    "계정 관리",
    "본계정 및 부계정을 등록하세요."
  ) + `
    <section class="panel">
      <h3>오버워치 계정 추가</h3>

      <form id="accountForm" style="margin-top:20px">
        <div class="form-grid">
          <div class="form-group">
            <label>배틀태그</label>
            <input name="name"
              placeholder="닉네임#1234"
              maxlength="50" required>
          </div>

          <div class="form-group">
            <label>계정 유형</label>
            <select name="type">
              <option>본계정</option>
              <option>부계정</option>
            </select>
          </div>
        </div>

        <button class="primary-button"
          style="margin-top:20px">
          + 계정 등록
        </button>
      </form>
    </section>

    <section class="panel">
      <h3>등록된 계정</h3>

      ${db.accounts.map(a => `
        <div class="stat-row">
          <div class="stat-info">
            <strong>${esc(a.name)}</strong>
            <small>${esc(a.type)}</small>
          </div>

          <button data-select-account="${esc(a.id)}">
            전적 보기
          </button>

          <button class="danger-button"
            data-delete-account="${esc(a.id)}">
            삭제
          </button>
        </div>
      `).join("") || `
        <div class="empty-state">등록된 계정이 없습니다.</div>
      `}
    </section>
  `;

  document.getElementById("accountForm").onsubmit = async e => {
    e.preventDefault();

    const f = new FormData(e.target);
    const name = f.get("name").trim();

    if (!name) return;

    if (db.accounts.some(a =>
      a.name.toLowerCase() === name.toLowerCase()
    )) {
      alert("이미 등록된 계정입니다.");
      return;
    }

    const account = {
      id: uid(),
      name,
      type: f.get("type")
    };

   const success = await mutateDatabase(
  () => addAccount(account)
);

if (!success) return;

selectedAccount = account.id;
renderAccounts();
  };
}


// ========================================
// 11. 경기 전적 입력 및 수정
// ========================================

function localDate() {
  const now = new Date();
  now.setMinutes(
    now.getMinutes() - now.getTimezoneOffset()
  );

  return now.toISOString().slice(0, 16);
}

function renderRecord(editId = null) {
  if (!db.accounts.length) {
    content.innerHTML = heading(
      "전적 등록", "먼저 계정을 등록하세요."
    ) + `
      <section class="panel">
        <button data-page="accounts"
          class="primary-button">계정 등록하기</button>
      </section>
    `;
    return;
  }

  const old = db.matches.find(m => m.id === editId);

  content.innerHTML = heading(
    old ? "전적 수정" : "전적 등록",
    "역할 고정 경쟁전의 경기 결과를 입력하세요."
  ) + `
    <section class="panel">
      <form id="matchForm">
        <div class="form-grid">

          <div class="form-group">
            <label>계정</label>
            <select name="account" required>
              ${accountOptions()}
            </select>
          </div>

          <div class="form-group">
            <label>시즌</label>
            <select name="season">
              ${seasonOptions()}
            </select>
          </div>

          <div class="form-group">
            <label>경기 날짜 및 시간</label>
            <input type="datetime-local" name="date"
              value="${esc(old?.date || localDate())}"
              required>
          </div>

          <div class="form-group">
            <label>포지션</label>
            <select name="role" id="recordRole">
              <option value="tank">돌격</option>
              <option value="damage">공격</option>
              <option value="support">지원</option>
            </select>
          </div>

          <div class="form-group">
            <label>경기 결과</label>
            <select name="result">
              <option value="win">승리</option>
              <option value="loss">패배</option>
              <option value="draw">무승부</option>
            </select>
          </div>

          <div class="form-group">
            <label>맵 이름</label>
            <input name="map" list="mapList"
              value="${esc(old?.map || "")}"
              placeholder="맵 검색 또는 직접 입력"
              required>

            <datalist id="mapList">
              ${options(maps)}
            </datalist>
          </div>

        </div>

        <h3 style="margin-top:25px">플레이 영웅</h3>

        <p style="color:var(--muted);margin:10px 0">
          각 영웅의 플레이 시간을 분 단위로 입력하세요.
          예: 6분 30초 = 6.5
        </p>

        <datalist id="heroList"></datalist>

        <div id="heroInputs"></div>

        <button type="button" id="addHero"
          style="margin-top:10px">
          + 영웅 추가
        </button>

        <div style="margin-top:25px">
          <button class="primary-button">
            ${old ? "수정 내용 저장" : "전적 저장"}
          </button>
        </div>
      </form>
    </section>
  `;

  const form = document.getElementById("matchForm");

  form.elements.account.value =
    old?.account || selectedAccount || db.accounts[0].id;

  form.elements.season.value =
    old?.season || selectedSeason;

  form.elements.role.value =
    old?.role ||
    (selectedRole === "all" ? "support" : selectedRole);

  form.elements.result.value = old?.result || "win";

  function updateHeroList() {
    document.getElementById("heroList").innerHTML =
      options(heroes[form.elements.role.value] || []);
  }

  function addHeroRow(h = {}) {
    const row = document.createElement("div");

    row.className = "hero-input-row";

    row.style.cssText =
      "display:flex;gap:10px;margin-bottom:10px;flex-wrap:wrap";

    row.innerHTML = `
      <input name="hero" list="heroList"
        placeholder="영웅 이름"
        value="${esc(h.name || "")}"
        style="flex:1" required>

      <input name="time" type="number"
        min="0.01" step="0.01"
        placeholder="플레이 시간(분)"
        value="${esc(h.time || "")}" required>

      <button type="button"
        class="danger-button">삭제</button>
    `;

    row.querySelector("button").onclick = () => {
      row.remove();
    };

    document.getElementById("heroInputs").append(row);
  }

  updateHeroList();

  form.elements.role.onchange = updateHeroList;

  (old?.heroes || [{}]).forEach(addHeroRow);

  document.getElementById("addHero").onclick =
    () => addHeroRow();

  form.onsubmit = async e => {
    e.preventDefault();

    const f = new FormData(form);
    const names = f.getAll("hero");
    const times = f.getAll("time");

    if (!names.length) {
      alert("영웅을 한 명 이상 등록하세요.");
      return;
    }

    const playedHeroes = names.map((name, i) => ({
      name: name.trim(),
      time: Number(times[i])
    }));

    if (playedHeroes.some(h =>
      !h.name || !Number.isFinite(h.time) || h.time <= 0
    )) {
      alert("영웅 이름과 플레이 시간을 확인하세요.");
      return;
    }

    const record = {
      id: old?.id || uid(),
      created: old?.created || Date.now(),
      account: f.get("account"),
      season: f.get("season"),
      date: f.get("date"),
      role: f.get("role"),
      result: f.get("result"),
      map: f.get("map").trim(),
      heroes: playedHeroes
    };

    const success = await mutateDatabase(
  () => saveMatch(record)
);

if (!success) return;

selectedAccount = record.account;
selectedSeason = record.season;
selectedRole = "all";

alert("전적이 저장되었습니다.");
navigate("dashboard");
  };
}


// ========================================
// 12. 기존 시즌 전적 등록
// ========================================

function renderInitial() {
  if (!db.accounts.length) {
    content.innerHTML = heading(
      "기존 전적 등록", "먼저 계정을 등록하세요."
    ) + `
      <button data-page="accounts">계정 등록하기</button>
    `;
    return;
  }

  content.innerHTML = heading(
    "기존 시즌 전적 등록",
    "사이트 이용 이전의 누적 전적을 추가합니다."
  ) + `
    <section class="panel">

      <p style="color:var(--muted);margin-bottom:20px">
        전체 전적, 영웅별 전적, 맵별 전적은
        각각 독립적으로 집계됩니다.
        사이트에 이미 입력한 경기는 중복 등록하지 마세요.
      </p>

      <form id="initialForm">
        <div class="form-grid">

          <div class="form-group">
            <label>계정</label>
            <select name="account" required>
              ${accountOptions()}
            </select>
          </div>

          <div class="form-group">
            <label>시즌</label>
            <select name="season">
              ${seasonOptions()}
            </select>
          </div>

          <div class="form-group">
            <label>포지션</label>
            <select name="role">
              <option value="tank">돌격</option>
              <option value="damage">공격</option>
              <option value="support">지원</option>
            </select>
          </div>

          <div class="form-group">
            <label>등록 유형</label>
            <select name="kind" id="initialKind">
              <option value="overall">전체 전적</option>
              <option value="hero">영웅별 전적</option>
              <option value="map">맵별 전적</option>
            </select>
          </div>

          <div class="form-group" id="initialName"
            style="display:none">
            <label>영웅 또는 맵 이름</label>
            <input name="name">
          </div>

          <div class="form-group">
            <label>승리 횟수</label>
            <input name="win" type="number"
              min="0" step="any" value="0" required>
          </div>

          <div class="form-group">
            <label>패배 횟수</label>
            <input name="loss" type="number"
              min="0" step="any" value="0" required>
          </div>

          <div class="form-group">
            <label>무승부 횟수</label>
            <input name="draw" type="number"
              min="0" step="any" value="0" required>
          </div>

        </div>

        <button class="primary-button"
          style="margin-top:20px">
          기존 전적 저장
        </button>
      </form>
    </section>

    <section class="panel">
      <h3>등록된 기존 전적</h3>

      ${db.initial.map(m => `
        <div class="stat-row">
          <div class="stat-info">
            <strong>
              ${esc(m.name || "전체 전적")}
            </strong>

            <div style="color:var(--muted)">
              ${esc(db.accounts.find(a =>
                a.id === m.account
              )?.name || "")}
              · ${esc(m.season)} · ${roles[m.role]}
            </div>

            ${m.win}승 ${m.loss}패 ${m.draw}무
          </div>

          <button class="danger-button"
            data-delete-initial="${esc(m.id)}">
            삭제
          </button>
        </div>
      `).join("") || `
        <div class="empty-state">등록된 기록이 없습니다.</div>
      `}
    </section>
  `;

  const form = document.getElementById("initialForm");

  document.getElementById("initialKind").onchange = e => {
    const show = e.target.value !== "overall";

    document.getElementById("initialName").style.display =
      show ? "flex" : "none";

    form.elements.name.required = show;
  };

  form.onsubmit = async e => {
    e.preventDefault();

    const f = new FormData(form);

    const record = {
      id: uid(),
      account: f.get("account"),
      season: f.get("season"),
      role: f.get("role"),
      kind: f.get("kind"),
      name: f.get("kind") === "overall"
        ? "" : f.get("name").trim(),
      win: Number(f.get("win")),
      loss: Number(f.get("loss")),
      draw: Number(f.get("draw"))
    };

    if (record.kind !== "overall" && !record.name) {
      alert("영웅 또는 맵 이름을 입력하세요.");
      return;
    }

    if (record.kind !== "hero" &&
      [record.win, record.loss, record.draw]
        .some(n => !Number.isInteger(n))) {
      alert("전체 및 맵 전적은 정수로 입력하세요.");
      return;
    }

    const existing = db.initial.find(m =>
      m.account === record.account &&
      m.season === record.season &&
      m.role === record.role &&
      m.kind === record.kind &&
      m.name === record.name
    );

    if (existing) {
  if (!confirm("기존 누적 전적을 새 값으로 교체할까요?")) {
    return;
  }
}

const success = await mutateDatabase(
  () => saveInitial(record)
);

if (!success) return;

selectedAccount = record.account;
selectedSeason = record.season;

alert("기존 전적이 저장되었습니다.");
renderInitial();
  };
}


// ========================================
// 13. 전체 통계 및 경기 기록
// ========================================

function renderStats(kind) {
  if (kind !== "map") {
    content.innerHTML = `
      ${heading("영웅별 통계", "영웅별 경쟁전 승률을 확인하세요.")}
      ${filterHTML()}
      <section class="panel">
        ${statHTML(kind)}
      </section>
    `;
    return;
  }

  const stats = new Map(groupStats("map"));

  const mapList = [...new Set([
    ...Object.keys(mapImages),
    ...stats.keys()
  ])]
    .filter(name => name !== "정크타운")
    .sort((a, b) => a.localeCompare(b, "ko"));

  content.innerHTML = `
    ${heading("맵별 통계", "전장별 경쟁전 승률을 확인하세요.")}
    ${filterHTML()}

    <div class="map-grid">
      ${mapList.map(name => {
        const t = stats.get(name) ||
          (name === "쓰레기촌"
            ? stats.get("정크타운")
            : null) ||
          {win: 0, loss: 0, draw: 0};

        const total = t.win + t.loss + t.draw;
        const image = getMapImage(name);

        return `
          <article class="map-card">

            <div class="map-image-wrap">
              <div class="map-placeholder">
                이미지 준비 중
              </div>

              ${image ? `
                <img
                  class="map-image"
                  src="${esc(image)}"
                  alt="${esc(name)}"
                  loading="lazy"
                  onerror="this.remove()"
                >
              ` : ""}
            </div>

            <div class="map-card-info">

              <div class="map-card-title">
                ${esc(name)}
              </div>

              <div class="map-card-summary">
                <strong class="accent">
                  ${percent(t.win, t.loss)}
                </strong>
                <small>${num(total)}경기</small>
              </div>

              <div class="stat-progress">
                <div class="win"
                  style="width:${total ? t.win / total * 100 : 0}%">
                </div>
                <div class="loss"
                  style="width:${total ? t.loss / total * 100 : 0}%">
                </div>
              </div>

              <div class="map-card-results">
                <span class="win">${num(t.win)}승</span>
                <span class="loss">${num(t.loss)}패</span>
                <span class="draw">${num(t.draw)}무</span>
              </div>

            </div>
          </article>
        `;
      }).join("")}
    </div>
  `;
}


// ========================================
// 14. 시즌 및 설정 관리
// ========================================

function renderSettings() {
  content.innerHTML = heading(
    "설정", "프로필 및 사이트 환경을 관리합니다."
  ) + `

    <section class="panel">
      <h3>프로필 관리</h3>

      <p style="color:var(--muted);margin:10px 0">
        프로필 사진, 배너, 닉네임, 한 줄 소개 및
        대표 영웅을 설정할 수 있습니다.
      </p>

      <button class="primary-button"
        data-page="profile-edit">
        프로필 수정
      </button>
    </section>

    <section class="panel">
      <h3>시즌 정보</h3>

      <p style="color:var(--muted);margin:10px 0">
        시즌 정보는 관리자가 관리합니다.
      </p>

      ${db.seasons.map(s => `
        <div class="stat-row">
          ${esc(s)}
        </div>
      `).join("")}
    </section>

    <section class="panel">
      <h3>테마 설정</h3>

      <div style="margin-top:15px">
        <button id="darkMode">다크 모드</button>
        <button id="lightMode">라이트 모드</button>
      </div>
    </section>

    <section class="panel">
      <h3>데이터 백업</h3>

      <p style="color:var(--muted);margin:10px 0">
        전적은 서버에 저장되며 다른 기기에서도
        확인할 수 있습니다.
      </p>

      <button id="exportData">
        내 전적 백업 다운로드
      </button>
    </section>
  `;

  document.getElementById("darkMode").onclick =
    () => applyTheme("dark");

  document.getElementById("lightMode").onclick =
    () => applyTheme("light");

  document.getElementById("exportData").onclick = () => {
    const blob = new Blob(
      [JSON.stringify(db, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "ow-record-backup.json";
    a.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
}

// ========================================
// 15. 페이지 이동
// ========================================

const pageNames = {
  dashboard: "DASHBOARD",
  profile: "MY RECORD",
  users: "USERS",
  heroes: "HERO STATISTICS",
  maps: "MAP STATISTICS",
  history: "MATCH HISTORY",
  record: "ADD MATCH",
  initial: "INITIAL RECORD",
  accounts: "ACCOUNTS",
  settings: "SETTINGS",
  "profile-edit": "EDIT PROFILE",
  updates: "UPDATES"
};

function navigate(page) {
  currentPage = page;

  document.querySelector(".breadcrumb").textContent =
    "OW RECORD / " + (pageNames[page] || "DASHBOARD");

  document.querySelectorAll(".nav-item").forEach(b => {
    b.classList.toggle("active", b.dataset.page === page);
  });

  switch (page) {
    case "dashboard":
    case "profile":
      renderDashboard();
      break;

    case "accounts":
      renderAccounts();
      break;

    case "record":
      renderRecord();
      break;

    case "initial":
      renderInitial();
      break;

    case "heroes":
      renderStats("hero");
      break;

    case "maps":
      renderStats("map");
      break;

    case "history":
      renderHistory();
      break;

    case "settings":
  renderSettings();
  break;
      
      case "profile-edit":
  renderProfileEdit();
  break;

case "updates":
  renderUpdates();
  break;
      
    case "users":
  renderUsers();
  break;
  }
}



// ========================================
// 16. 버튼 및 필터 이벤트
// ========================================

document.addEventListener("click", async e => {
  const button = e.target.closest("button");

  if (!button) return;

  const d = button.dataset;

  if (d.page) {
    navigate(d.page);
    window.scrollTo(0, 0);
  }

  if (d.role) {
    selectedRole = d.role;
    navigate(currentPage);
  }

  if (d.selectAccount) {
    selectedAccount = d.selectAccount;
    navigate("dashboard");
  }

  if (d.edit) {
    currentPage = "record";
    renderRecord(d.edit);
    window.scrollTo(0, 0);
  }

  if (d.delete) {
    if (!confirm("이 경기 기록을 삭제할까요?")) return;

    const success = await mutateDatabase(
      () => removeRow("matches", d.delete)
    );

    if (!success) return;

    navigate("history");
  }

  if (d.deleteInitial) {
    if (!confirm("기존 전적을 삭제할까요?")) return;

    const success = await mutateDatabase(
      () => removeRow("initial_records", d.deleteInitial)
    );

    if (!success) return;

    renderInitial();
  }

  if (d.deleteAccount) {
    if (!confirm(
      "계정과 해당 계정의 모든 전적을 삭제할까요?"
    )) return;

    const success = await mutateDatabase(
      () => removeRow("accounts", d.deleteAccount)
    );

    if (!success) return;

    renderAccounts();
  }
});

document.addEventListener("change", e => {
  if (e.target.id === "accountSelect") {
    selectedAccount = e.target.value;
    navigate(currentPage);
  }

  if (e.target.id === "seasonSelect") {
    selectedSeason = e.target.value;
    navigate(currentPage);
  }
});



// ========================================
// 17. 사이트 이름 및 초기 실행
// ========================================

document.title = "OW-RECORD";
document.querySelector(".logo h1").textContent = "OW-RECORD";

content.innerHTML = `
  <section class="panel">
    로그인 정보를 확인하는 중...
  </section>
`;

// ========================================
// 18. 전체 이용자 목록
// ========================================

async function renderUsers() {
  content.innerHTML = `
    ${heading(
      "전체 이용자",
      "OW-RECORD 이용자들의 프로필과 전적을 확인하세요."
    )}

    <section class="panel">
      <input
        id="userSearch"
        type="text"
        placeholder="닉네임 또는 배틀태그 검색"
        style="width:100%"
      >
    </section>

    <div id="userList" class="user-profile-grid">
      프로필 불러오는 중...
    </div>
  `;

  const list = document.getElementById("userList");
  const search = document.getElementById("userSearch");

  const profiles = await Promise.all(
    sharedProfiles.map(async p => ({
      ...p,
      avatarUrl: await resolveProfileImage(
        p.avatar_type, p.avatar_value
      ),
      bannerUrl: await resolveProfileImage(
        p.banner_type, p.banner_value
      )
    }))
  );

  if (!list.isConnected) return;

  function drawUsers() {
    const keyword = search.value.trim().toLowerCase();

    const filtered = profiles.filter(p => {
      const accounts = sharedAccounts.filter(
        a => a.user_id === p.id
      );

      return (
        p.nickname.toLowerCase().includes(keyword) ||
        accounts.some(a =>
          a.name.toLowerCase().includes(keyword)
        )
      );
    });

    list.innerHTML = filtered.map(p => {
      const accounts = sharedAccounts.filter(
        a => a.user_id === p.id
      );

      return `
        <article class="user-profile-card">

          <div class="user-card-banner">
            ${p.bannerUrl ? `
              <img src="${esc(p.bannerUrl)}" alt="">
            ` : ""}
          </div>

          <div class="user-card-body">

            <div class="user-card-avatar">
              ${p.avatarUrl ? `
                <img src="${esc(p.avatarUrl)}" alt="">
              ` : esc(p.nickname.slice(0, 1))}
            </div>

            <h3>
              ${esc(p.nickname)}
              ${p.id === currentUser.id
                ? '<small class="user-own-label">나</small>'
                : ""}
            </h3>

            <div class="user-card-role">
              ${p.main_role
                ? esc(roles[p.main_role])
                : "주 포지션 미설정"}
            </div>

            <p class="user-card-bio">
              ${esc(p.bio || "등록된 소개가 없습니다.")}
            </p>

            <div class="user-card-heroes">
              ${(p.favorite_heroes || []).map(name => `
                <img
                  src="${esc(getHeroImage(name))}"
                  alt="${esc(name)}"
                  title="${esc(name)}"
                  loading="lazy"
                >
              `).join("")}
            </div>

            <div class="user-card-bottom">
              <small>등록 계정 ${accounts.length}개</small>

              <button
                class="primary-button"
                data-profile-user="${esc(p.id)}"
              >
                프로필 보기
              </button>
            </div>

          </div>
        </article>
      `;
    }).join("") || `
      <section class="panel empty-state">
        검색 결과가 없습니다.
      </section>
    `;
  }

  search.oninput = drawUsers;
  drawUsers();
}

// ========================================
// 19. 회원별 전적 열람
// ========================================

async function renderMember(userId) {
  const member = sharedProfiles.find(
    p => p.id === userId
  );

  if (!member) return;

  content.innerHTML = `
    <section class="panel">
      전적 불러오는 중...
    </section>
  `;

  let data;

  try {
    data = await loadMemberRecords(userId);
  } catch (error) {
    alert("전적 불러오기 실패: " + error.message);
    renderUsers();
    return;
  }

  if (currentPage !== "users") return;

  let account = data.accounts[0]?.id || "";
  let season = data.seasons[0];
  let role = "all";

  function drawMember() {
    const games = data.matches.filter(m =>
      m.account === account &&
      m.season === season &&
      (role === "all" || m.role === role)
    ).sort((a, b) =>
      a.date.localeCompare(b.date) ||
      a.created - b.created
    );

    const initial = data.initial.filter(m =>
      m.account === account &&
      m.season === season &&
      (role === "all" || m.role === role)
    );

    const total = {
      win: 0,
      loss: 0,
      draw: 0
    };

    games.forEach(m => total[m.result]++);

    initial.filter(m => m.kind === "overall")
      .forEach(m => {
        total.win += m.win;
        total.loss += m.loss;
        total.draw += m.draw;
      });

    const count =
      total.win + total.loss + total.draw;

    let currentWin = 0;
    let currentLoss = 0;
    let bestWin = 0;
    let bestLoss = 0;

    games.forEach(m => {
      currentWin = m.result === "win"
        ? currentWin + 1 : 0;

      currentLoss = m.result === "loss"
        ? currentLoss + 1 : 0;

      bestWin = Math.max(bestWin, currentWin);
      bestLoss = Math.max(bestLoss, currentLoss);
    });

    function memberStats(kind) {
      const stats = Object.create(null);

      function add(name, result, amount) {
        if (!stats[name]) {
          stats[name] = {
            win: 0,
            loss: 0,
            draw: 0
          };
        }

        stats[name][result] += amount;
      }

      games.forEach(m => {
        if (kind === "map") {
          add(m.map, m.result, 1);
        } else {
          const time = m.heroes.reduce(
            (sum, h) => sum + h.time, 0
          );

          if (time > 0) {
            m.heroes.forEach(h => {
              add(h.name, m.result, h.time / time);
            });
          }
        }
      });

      initial.filter(m => m.kind === kind)
        .forEach(m => {
          add(m.name, "win", m.win);
          add(m.name, "loss", m.loss);
          add(m.name, "draw", m.draw);
        });

      return Object.entries(stats)
        .sort((a, b) =>
          (b[1].win + b[1].loss + b[1].draw) -
          (a[1].win + a[1].loss + a[1].draw)
        )
        .map(([name, s]) => {
          const sum = s.win + s.loss + s.draw;

          return `
            <div class="stat-row">
              <div class="stat-info">
                <strong>${esc(name)}</strong>
                <small>
                  ${num(s.win)}승
                  ${num(s.loss)}패
                  ${num(s.draw)}무
                </small>
              </div>

              <div class="stat-progress">
                <div class="win"
                  style="width:${sum ? s.win / sum * 100 : 0}%">
                </div>
                <div class="loss"
                  style="width:${sum ? s.loss / sum * 100 : 0}%">
                </div>
              </div>

              <strong class="stat-percent">
                ${percent(s.win, s.loss)}
              </strong>
            </div>
          `;
        }).join("") || `
          <div class="empty-state">
            등록된 전적이 없습니다.
          </div>
        `;
    }

    const recent = games.slice(-20);

    content.innerHTML = `
      <section class="page-heading">
        <div>
          <span class="eyebrow">
            MEMBER PROFILE
          </span>
          <h2>${esc(member.nickname)}님의 전적</h2>
          <p>회원 전적 열람 · 읽기 전용</p>
        </div>

        <button id="backToUsers">
          ← 전체 이용자
        </button>
      </section>

      <section class="panel">
        <div class="filters">
          <select id="memberAccount">
            ${data.accounts.map(a => `
              <option value="${esc(a.id)}"
                ${a.id === account ? "selected" : ""}>
                ${esc(a.name)} (${esc(a.type)})
              </option>
            `).join("") || `
              <option value="">등록 계정 없음</option>
            `}
          </select>

          <select id="memberSeason">
            ${data.seasons.map(s => `
              <option value="${esc(s)}"
                ${s === season ? "selected" : ""}>
                ${esc(s)}
              </option>
            `).join("")}
          </select>
        </div>
      </section>

      <div class="role-tabs">
        ${Object.entries(roles).map(([key, name]) => `
          <button
            class="role-tab ${key === role ? "active" : ""}"
            data-member-role="${key}">
            ${name}
          </button>
        `).join("")}
      </div>

      <section class="stats-grid">
        <article class="stat-card">
          <span>WIN RATE</span>
          <h3 class="accent">
            ${percent(total.win, total.loss)}
          </h3>
          <small>시즌 승률</small>
        </article>

        <article class="stat-card">
          <span>TOTAL GAMES</span>
          <h3>${count}</h3>
          <small>전체 경기</small>
        </article>

        <article class="stat-card">
          <span>VICTORIES</span>
          <h3 class="win">${total.win}</h3>
          <small>승리</small>
        </article>

        <article class="stat-card">
          <span>DEFEATS</span>
          <h3 class="loss">${total.loss}</h3>
          <small>패배</small>
        </article>

        <article class="stat-card">
          <span>DRAWS</span>
          <h3>${total.draw}</h3>
          <small>무승부</small>
        </article>
      </section>

      <section class="panel">
        <div class="panel-heading">
          <h3>시즌 승패 비율</h3>
        </div>

        <div class="winrate-bar">
          <div style="background:var(--win);
            width:${count ? total.win / count * 100 : 0}%">
          </div>
          <div style="background:var(--loss);
            width:${count ? total.loss / count * 100 : 0}%">
          </div>
          <div style="background:var(--draw);
            width:${count ? total.draw / count * 100 : 0}%">
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-heading">
          <h3>최근 20경기</h3>
        </div>

        <div class="recent-games">
          ${Array.from(
            { length: 20 - recent.length },
            () => '<div class="recent-game empty"></div>'
          ).join("")}

          ${recent.map(m => `
            <div class="recent-game ${m.result}"
              title="${esc(m.map)}">
            </div>
          `).join("")}
        </div>

        <div class="bar-labels">
          <span>이전 경기</span>
          <span>최근 경기</span>
        </div>
      </section>

      <section class="streak-grid">
        <article class="panel">
          <span>현재 연승 / 연패</span>
          <h3>
            ${currentWin
              ? currentWin + "연승"
              : currentLoss
                ? currentLoss + "연패"
                : "0"}
          </h3>
        </article>

        <article class="panel">
          <span>시즌 최고 연승</span>
          <h3 class="win">${bestWin}</h3>
        </article>

        <article class="panel">
          <span>시즌 최고 연패</span>
          <h3 class="loss">${bestLoss}</h3>
        </article>
      </section>

      <section class="detail-grid">
        <article class="panel">
          <div class="panel-heading">
            <h3>영웅별 승률</h3>
          </div>
          ${memberStats("hero")}
        </article>

        <article class="panel">
          <div class="panel-heading">
            <h3>맵별 승률</h3>
          </div>
          ${memberStats("map")}
        </article>
      </section>

      <section class="panel">
        <div class="panel-heading">
          <h3>경기 기록</h3>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>날짜</th>
                <th>결과</th>
                <th>포지션</th>
                <th>맵</th>
                <th>플레이 영웅</th>
                <th>경기 시간</th>
              </tr>
            </thead>
            <tbody>
              ${historyRows([...games].reverse(), false)}
            </tbody>
          </table>
        </div>
      </section>
    `;

    document.getElementById("backToUsers")
      .onclick = renderUsers;

    document.getElementById("memberAccount")
      .onchange = e => {
        account = e.target.value;
        drawMember();
      };

    document.getElementById("memberSeason")
      .onchange = e => {
        season = e.target.value;
        drawMember();
      };

    content.querySelectorAll("[data-member-role]")
      .forEach(button => {
        button.onclick = () => {
          role = button.dataset.memberRole;
          drawMember();
        };
      });
  }

  drawMember();
}


// ========================================
// 20. 회원 전적 보기 버튼 연결
// ========================================

document.addEventListener("click", e => {
  const button = e.target.closest("[data-member]");

  if (!button) return;

  renderMember(button.dataset.member);
});
// 업데이트 로드맵
function renderUpdates() {
  content.innerHTML = `
    ${heading(
      "업데이트 로드맵",
      "OW-RECORD의 업데이트 예정 사항을 확인하세요."
    )}

    <section class="panel">
      <div class="panel-heading">
        <h3 class="accent">업데이트 예정</h3>
      </div>

      <div style="line-height:2.5;">
        <div>○ 다른 이용자의 상세 전적 열람</div>
        <div>○ 경기 기록 내 영웅 및 전장 이미지</div>
        <div>○ 미등록 전장 이미지 추가</div>
        <div>○ 경쟁전 전장 목록 및 명칭 정리</div>
        <div>○ 경쟁전 티어 기록</div>
        <div>○ 영웅 밴 기록</div>
      </div>
    </section>

    <section class="panel">
      <div class="panel-heading">
        <h3>장기 개발 계획</h3>
      </div>

      <div style="line-height:2.5;">
        <div>○ 스크린샷을 통한 전적 자동 등록</div>
        <div>○ 화면 공유를 통한 실시간 전적 인식</div>
      </div>
    </section>

    <section class="panel">
      <div class="panel-heading">
        <h3>업데이트 내역</h3>
      </div>

      <div style="color:var(--muted);margin-bottom:12px;">
        2026.11.29
      </div>

      <div style="line-height:2.5;">
        <div><span class="win">✓</span> OW-RECORD 사이트 공개 및 초대 코드 배</div>
        <div><span class="win">✓</span> 전적 등록 및 통계 기능 구현</div>
        <div><span class="win">✓</span> 일부 영웅 및 전장 이미지 적용</div>
        <div><span class="win">✓</span> 맵별 통계 카드 추가</div>
        <div><span class="win">✓</span> 업데이트 로드맵 추가</div>
      </div>
    </section>

    <p style="color:var(--muted);font-size:12px;">
      업데이트 일정 및 내용은 변경될 수 있습니다.
    </p>
  `;
}
// ========================================
// 경기 기록 페이지 복구
// ========================================

function renderHistory() {
  content.innerHTML = `
    ${heading(
      "경기 기록",
      "등록된 경쟁전 경기 기록을 확인하세요."
    )}

    ${filterHTML()}

    <section class="panel">

      <div class="panel-heading">
        <h3>전체 경기 기록</h3>
        <small>${matches().length}경기</small>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>날짜</th>
              <th>결과</th>
              <th>포지션</th>
              <th>전장</th>
              <th>플레이 영웅</th>
              <th>플레이 시간</th>
              <th>관리</th>
            </tr>
          </thead>

          <tbody>
            ${historyRows(matches(), true)}
          </tbody>
        </table>
      </div>

    </section>
  `;
}
