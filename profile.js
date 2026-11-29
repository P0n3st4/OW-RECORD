// ========================================
// 01. 프로필 기본 설정
// ========================================

const PROFILE_BUCKET = "profile-images";
const PROFILE_MAX_SIZE = 2 * 1024 * 1024;

const profileImageTypes = [
  "image/png",
  "image/jpeg",
  "image/webp"
];


// ========================================
// 02. 프로필 정보 불러오기
// ========================================

async function getMemberProfile(userId) {
  const { data, error } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw error;

  return data;
}


// ========================================
// 03. 프로필 이미지 불러오기
// ========================================

async function resolveProfileImage(type, value) {
  if (!value || type === "default") {
    return "";
  }

  if (type === "hero") {
    return getHeroImage(value);
  }

  if (type === "upload") {
    const { data, error } = await supabaseClient
      .storage
      .from(PROFILE_BUCKET)
      .createSignedUrl(value, 3600);

    if (error) {
      console.error("프로필 이미지 불러오기 실패", error);
      return "";
    }

    return data.signedUrl;
  }

  return "";
}


// ========================================
// 04. 프로필 이미지 업로드
// ========================================

async function uploadProfileImage(file, kind) {
  if (!currentUser || !currentProfile) {
    throw new Error("로그인이 필요합니다.");
  }

  if (!["avatar", "banner"].includes(kind)) {
    throw new Error("잘못된 이미지 유형입니다.");
  }

  if (!profileImageTypes.includes(file.type)) {
    throw new Error("PNG, JPG, WEBP 파일만 사용할 수 있습니다.");
  }

  if (file.size > PROFILE_MAX_SIZE) {
    throw new Error("이미지는 최대 2MB까지 업로드할 수 있습니다.");
  }

  const extensions = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp"
  };

  const extension = extensions[file.type];

  const path =
    `${currentUser.id}/${kind}-${crypto.randomUUID()}.${extension}`;

  const { error } = await supabaseClient
    .storage
    .from(PROFILE_BUCKET)
    .upload(path, file, {
      contentType: file.type,
      upsert: false
    });

  if (error) throw error;

  return path;
}


// ========================================
// 05. 기존 이미지 삭제
// ========================================

async function deleteProfileImage(path) {
  if (!currentUser || !path) return;

  if (!path.startsWith(currentUser.id + "/")) {
    return;
  }

  const { error } = await supabaseClient
    .storage
    .from(PROFILE_BUCKET)
    .remove([path]);

  if (error) {
    console.error("기존 이미지 삭제 실패", error);
  }
}


// ========================================
// 06. 프로필 정보 저장
// ========================================

async function saveMemberProfile(profile) {
  if (!currentUser || !currentProfile) {
    throw new Error("로그인이 필요합니다.");
  }

  const nickname = String(profile.nickname || "").trim();
  const bio = String(profile.bio || "").trim();

  if (!nickname || nickname.length > 30) {
    throw new Error("닉네임은 1~30자로 입력해 주세요.");
  }

  if (bio.length > 100) {
    throw new Error("한 줄 소개는 최대 100자입니다.");
  }

  const favoriteHeroes = [
    ...new Set(profile.favorite_heroes || [])
  ];

  if (favoriteHeroes.length > 3) {
    throw new Error("대표 영웅은 최대 3명까지 선택할 수 있습니다.");
  }

  const { data, error } = await supabaseClient
    .from("profiles")
    .update({
      nickname: nickname,
      bio: bio,
      main_role: profile.main_role || null,
      favorite_heroes: favoriteHeroes,
      avatar_type: profile.avatar_type || "default",
      avatar_value: profile.avatar_value || null,
      banner_type: profile.banner_type || "default",
      banner_value: profile.banner_value || null
    })
    .eq("id", currentUser.id)
    .select("*")
    .single();

  if (error) throw error;

  currentProfile = data;

  sharedProfiles = sharedProfiles.map(p =>
    p.id === data.id ? data : p
  );

  return data;
}
// ========================================
// 07. 프로필 수정 화면
// ========================================

async function renderProfileEdit() {
  currentPage = "profile-edit";

  content.innerHTML = `
    <section class="panel">
      프로필 불러오는 중...
    </section>
  `;

  try {
    const p = await getMemberProfile(currentUser.id);

    if (currentPage !== "profile-edit") return;

    const heroList = Object.values(heroes).flat()
      .sort((a, b) => a.localeCompare(b, "ko"));

    const heroOptions = heroList.map(name => `
      <option value="${esc(name)}">
        ${esc(name)}
      </option>
    `).join("");

    content.innerHTML = `
      ${heading("프로필 수정", "나만의 OW-RECORD 프로필을 꾸며 보세요.")}

      <form id="profileEditForm">

        <section class="panel">

          <div class="profile-banner-preview"
            id="bannerPreview">
            배너 이미지
          </div>

          <div class="profile-avatar-preview"
            id="avatarPreview">
            ${esc(p.nickname.slice(0, 1))}
          </div>

          ${["avatar", "banner"].map(kind => `
            <div class="profile-image-settings">

              <h3>
                ${kind === "avatar"
                  ? "프로필 사진"
                  : "프로필 배너"}
              </h3>

              <select id="${kind}Type">
                <option value="keep">현재 이미지 유지</option>
                <option value="default">기본 이미지</option>
                <option value="hero">영웅 이미지 선택</option>
                <option value="upload">직접 업로드</option>
              </select>

              <select id="${kind}Hero" hidden>
                ${heroOptions}
              </select>

              <input
                type="file"
                id="${kind}File"
                accept="image/png,image/jpeg,image/webp"
                hidden
              >

            </div>
          `).join("")}

        </section>

        <section class="panel">

          <div class="panel-heading">
            <h3>기본 정보</h3>
          </div>

          <div class="form-grid">

            <div class="form-group">
              <label>닉네임</label>
              <input
                id="profileNickname"
                maxlength="30"
                value="${esc(p.nickname)}"
                required
              >
            </div>

            <div class="form-group">
              <label>주 포지션</label>

              <select id="profileRole">
                <option value="">선택 안 함</option>
                <option value="tank">돌격</option>
                <option value="damage">공격</option>
                <option value="support">지원</option>
              </select>
            </div>

            <div class="form-group"
              style="grid-column:1/-1;">

              <label>한 줄 소개</label>

              <input
                id="profileBio"
                maxlength="100"
                placeholder="자신을 소개해 주세요."
                value="${esc(p.bio || "")}"
              >
            </div>

          </div>

        </section>

        <section class="panel">

          <div class="panel-heading">
            <h3>대표 영웅</h3>
            <small>최대 3명</small>
          </div>

          <div class="profile-hero-grid">
            ${heroList.map(name => `
              <label class="profile-hero-option">

                <input
                  type="checkbox"
                  name="favoriteHero"
                  value="${esc(name)}"
                  ${(p.favorite_heroes || []).includes(name)
                    ? "checked" : ""}
                >

                <img
                  src="${esc(getHeroImage(name))}"
                  alt="${esc(name)}"
                  loading="lazy"
                >

                <span>${esc(name)}</span>

              </label>
            `).join("")}
          </div>

        </section>

        <button type="submit" class="primary-button">
          변경 사항 저장
        </button>

        <button type="button" data-page="settings">
          취소
        </button>

      </form>
    `;

    document.getElementById("profileRole").value =
      p.main_role || "";

    const form = document.getElementById("profileEditForm");

    function showPreview(kind, url) {
      const preview = document.getElementById(
        kind + "Preview"
      );

      if (!preview || !form.isConnected) return;

      preview.style.backgroundImage = url
        ? `url("${url}")`
        : "none";

      preview.textContent = url
        ? ""
        : kind === "avatar"
          ? p.nickname.slice(0, 1)
          : "배너 이미지";
    }

    for (const kind of ["avatar", "banner"]) {
      const type = document.getElementById(kind + "Type");
      const hero = document.getElementById(kind + "Hero");
      const file = document.getElementById(kind + "File");

      const original = await resolveProfileImage(
        p[kind + "_type"],
        p[kind + "_value"]
      );

      if (!form.isConnected) return;

      showPreview(kind, original);

      let previewVersion = 0;

      async function updatePreview() {
        const version = ++previewVersion;

        hero.hidden = type.value !== "hero";
        file.hidden = type.value !== "upload";

        if (type.value === "keep") {
          showPreview(kind, original);
        }

        if (type.value === "default") {
          showPreview(kind, "");
        }

        if (type.value === "hero") {
          showPreview(kind, getHeroImage(hero.value));
        }

        if (type.value === "upload") {
          const selected = file.files[0];

          if (!selected) {
            showPreview(kind, original);
            return;
          }

          if (
            selected.size > PROFILE_MAX_SIZE ||
            !profileImageTypes.includes(selected.type)
          ) {
            alert("PNG, JPG, WEBP 형식의 2MB 이하 사진을 선택해 주세요.");
            file.value = "";
            showPreview(kind, original);
            return;
          }

          const reader = new FileReader();

          reader.onload = () => {
            if (version === previewVersion) {
              showPreview(kind, reader.result);
            }
          };

          reader.readAsDataURL(selected);
        }
      }

      type.onchange = updatePreview;
      hero.onchange = updatePreview;
      file.onchange = updatePreview;
    }

    form.querySelectorAll(
      'input[name="favoriteHero"]'
    ).forEach(input => {

      input.onchange = () => {
        const checked = form.querySelectorAll(
          'input[name="favoriteHero"]:checked'
        );

        if (checked.length > 3) {
          input.checked = false;
          alert("대표 영웅은 최대 3명까지 선택할 수 있습니다.");
        }
      };
    });

    form.onsubmit = async e => {
      e.preventDefault();

      const button = form.querySelector(
        'button[type="submit"]'
      );

      if (button.disabled) return;

      button.disabled = true;
      button.textContent = "저장 중...";

      const uploaded = [];
      let saved = false;

      try {
        const updated = {
          ...p,

          nickname: document.getElementById(
            "profileNickname"
          ).value,

          bio: document.getElementById(
            "profileBio"
          ).value,

          main_role: document.getElementById(
            "profileRole"
          ).value,

          favorite_heroes: [...form.querySelectorAll(
            'input[name="favoriteHero"]:checked'
          )].map(input => input.value)
        };

        for (const kind of ["avatar", "banner"]) {
          const type = document.getElementById(
            kind + "Type"
          ).value;

          if (type === "keep") continue;

          updated[kind + "_type"] = type;

          if (type === "default") {
            updated[kind + "_value"] = null;
          }

          if (type === "hero") {
            updated[kind + "_value"] =
              document.getElementById(kind + "Hero").value;
          }

          if (type === "upload") {
            const file = document.getElementById(
              kind + "File"
            ).files[0];

            if (!file) {
              throw new Error("업로드할 사진을 선택해 주세요.");
            }

            const path = await uploadProfileImage(file, kind);

            uploaded.push(path);
            updated[kind + "_value"] = path;
          }
        }

        await saveMemberProfile(updated);
        saved = true;

        for (const kind of ["avatar", "banner"]) {
          if (
            p[kind + "_type"] === "upload" &&
            p[kind + "_value"] !== updated[kind + "_value"] &&
            ![updated.avatar_value, updated.banner_value]
              .includes(p[kind + "_value"])
          ) {
            await deleteProfileImage(p[kind + "_value"]);
          }
        }

        alert("프로필이 저장되었습니다.");

        if (form.isConnected) {
          navigate("settings");
        }

      } catch (error) {
        if (!saved) {
          for (const path of uploaded) {
            await deleteProfileImage(path);
          }
        }

        alert("저장 실패: " + error.message);

      } finally {
        button.disabled = false;
        button.textContent = "변경 사항 저장";
      }
    };

  } catch (error) {
    if (currentPage === "profile-edit") {
      content.textContent =
        "프로필 불러오기 실패: " + error.message;
    }
  }
}
// ========================================
// 08. 개인 프로필 페이지
// ========================================

async function renderMemberProfile(userId) {
  currentPage = "member-profile";

  document.querySelector(".breadcrumb").textContent =
    "OW RECORD / USERS / PROFILE";

  content.innerHTML = `
    <section class="panel">
      프로필 불러오는 중...
    </section>
  `;

  const loading = content.firstElementChild;

  try {
    const [p, records] = await Promise.all([
      getMemberProfile(userId),
      loadMemberRecords(userId)
    ]);

    const [avatar, banner] = await Promise.all([
      resolveProfileImage(p.avatar_type, p.avatar_value),
      resolveProfileImage(p.banner_type, p.banner_value)
    ]);

    if (!loading.isConnected) return;

    const isOwn = userId === currentUser.id;
    const season = db.seasons[0];

    const games = records.matches
      .filter(m => m.season === season)
      .sort((a, b) =>
        b.date.localeCompare(a.date) ||
        b.created - a.created
      );

    const initial = records.initial.filter(m =>
      m.season === season && m.kind === "overall"
    );

    const total = {
      win: games.filter(m => m.result === "win").length,
      loss: games.filter(m => m.result === "loss").length,
      draw: games.filter(m => m.result === "draw").length
    };

    initial.forEach(m => {
      total.win += m.win;
      total.loss += m.loss;
      total.draw += m.draw;
    });

    const totalGames =
      total.win + total.loss + total.draw;

    let bestWin = 0;

    for (const account of records.accounts) {
      let streak = 0;

      games.filter(m => m.account === account.id)
        .reverse()
        .forEach(m => {
          streak = m.result === "win" ? streak + 1 : 0;
          bestWin = Math.max(bestWin, streak);
        });
    }

    const recent = games.slice(0, 20);

    const recentWin =
      recent.filter(m => m.result === "win").length;

    const recentLoss =
      recent.filter(m => m.result === "loss").length;

    const recentDraw =
      recent.filter(m => m.result === "draw").length;

    const heroStats = new Map();

    games.forEach(m => {
      m.heroes.forEach(h => {
        heroStats.set(
          h.name,
          (heroStats.get(h.name) || 0) + Number(h.time)
        );
      });
    });

    const topHeroes = [...heroStats.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    content.innerHTML = `

      ${heading("이용자 프로필", "이용자의 프로필과 시즌 전적을 확인하세요.")}

      <button data-page="users" class="profile-back">
        ← 전체 이용자
      </button>

      <section class="panel member-profile-card">

        <div class="member-banner">
          ${banner ? `
            <img src="${esc(banner)}" alt="">
          ` : ""}
        </div>

        <div class="member-profile-body">

          <div class="member-profile-header">

            <div class="member-avatar">
              ${avatar ? `
                <img src="${esc(avatar)}" alt="">
              ` : esc(p.nickname.slice(0, 1))}
            </div>

            <div class="member-identity">
              <h2>${esc(p.nickname)}</h2>

              <div class="member-role">
                ${p.main_role
                  ? "주 포지션 · " + esc(roles[p.main_role])
                  : "주 포지션 미설정"}
              </div>

              <p class="member-bio">
                ${esc(p.bio || "아직 등록된 소개가 없습니다.")}
              </p>
            </div>

            ${isOwn ? `
              <button data-page="profile-edit">
                프로필 수정
              </button>
            ` : ""}

          </div>

          <div class="member-favorites">
            <h3>대표 영웅</h3>

            <div class="member-hero-list">
              ${(p.favorite_heroes || []).map(name => `
                <div class="member-hero">
                  <img
                    src="${esc(getHeroImage(name))}"
                    alt="${esc(name)}"
                  >
                  <span>${esc(name)}</span>
                </div>
              `).join("") || `
                <p class="empty-state">
                  등록된 대표 영웅이 없습니다.
                </p>
              `}
            </div>
          </div>

        </div>

      </section>

      <section class="panel">

        <div class="panel-heading">
          <h3>등록된 계정</h3>
          <small>${records.accounts.length}개</small>
        </div>

        ${records.accounts.map(a => `
          <div class="member-account-row">
            <strong>${esc(a.name)}</strong>
            <span>${esc(a.type)}</span>
          </div>
        `).join("") || `
          <div class="empty-state">
            등록된 계정이 없습니다.
          </div>
        `}

      </section>

      <div class="panel-heading">
        <h3>${esc(season)} 전적</h3>
        <small>전체 계정 기준</small>
      </div>

      <div class="member-stats-grid">

        <div class="stat-card">
          <small>승률</small>
          <strong class="accent">
            ${percent(total.win, total.loss)}
          </strong>
        </div>

        <div class="stat-card">
          <small>전체 경기</small>
          <strong>${num(totalGames)}</strong>
        </div>

        <div class="stat-card">
          <small>최고 연승</small>
          <strong class="win">${bestWin}</strong>
        </div>

      </div>

      <section class="panel">

        <div class="panel-heading">
          <h3>시즌 경기 결과</h3>
        </div>

        <div class="stat-progress">
          <div class="win" style="width:${
            totalGames ? total.win / totalGames * 100 : 0
          }%"></div>

          <div class="loss" style="width:${
            totalGames ? total.loss / totalGames * 100 : 0
          }%"></div>

          <div style="background:var(--draw);width:${
            totalGames ? total.draw / totalGames * 100 : 0
          }%"></div>
        </div>

        <div class="member-result-summary">
          <span class="win">${num(total.win)}승</span>
          <span class="loss">${num(total.loss)}패</span>
          <span class="draw">${num(total.draw)}무</span>
        </div>

      </section>

      <section class="panel">

        <div class="panel-heading">
          <h3>가장 많이 플레이한 영웅</h3>
          <small>플레이 시간 기준</small>
        </div>

        <div class="member-top-heroes">

          ${topHeroes.map(([name, time], i) => `
            <div class="member-top-hero">

              <span class="member-hero-rank">
                TOP ${i + 1}
              </span>

              <img
                src="${esc(getHeroImage(name))}"
                alt="${esc(name)}"
              >

              <strong>${esc(name)}</strong>
              <small>${num(time)}분</small>

            </div>
          `).join("") || `
            <div class="empty-state">
              아직 플레이 기록이 없습니다.
            </div>
          `}

        </div>

      </section>

      <section class="panel">

        <div class="panel-heading">
          <h3>최근 20경기</h3>
          <small>${recent.length}경기</small>
        </div>

        <div class="recent-games">

          ${Array.from({ length: 20 }, (_, i) => {
            const m = recent[i];

            return m ? `
              <div class="recent-game ${esc(m.result)}"
                title="${esc(m.map)}">
                ${{
                  win: "W",
                  loss: "L",
                  draw: "D"
                }[m.result]}
              </div>
            ` : `
              <div class="recent-game empty">-</div>
            `;
          }).join("")}

        </div>

        <div class="member-result-summary">
          <span class="win">${recentWin}승</span>
          <span class="loss">${recentLoss}패</span>
                    <span class="draw">${recentDraw}무</span>
        </div>

      </section>

      <button
        class="primary-button member-details-button"
        data-member-details="${esc(userId)}"
      >
        상세 전적 보기
      </button>

    `;

  } catch (error) {
    if (loading.isConnected) {
      content.textContent =
        "프로필 불러오기 실패: " + error.message;
    }
  }
}


// ========================================
// 09. 이용자 프로필 열기
// ========================================

document.addEventListener("click", e => {
  const button = e.target.closest("[data-profile-user]");

  if (!button) return;

  renderMemberProfile(button.dataset.profileUser);
  window.scrollTo(0, 0);
});
// ========================================
// 10. 이용자별 상세 전적
// ========================================

async function renderMemberDetails(userId) {
  currentPage = "member-details";

  document.querySelector(".breadcrumb").textContent =
    "OW RECORD / USERS / STATISTICS";

  content.innerHTML = `
    <section class="panel">
      상세 전적 불러오는 중...
    </section>
  `;

  const loading = content.firstElementChild;

  try {
    const [p, records] = await Promise.all([
      getMemberProfile(userId),
      loadMemberRecords(userId)
    ]);

    if (!loading.isConnected) return;

    let account = "all";
    let season = records.seasons[0];
    let role = "all";

    function drawDetails() {

      const filter = m =>
        (account === "all" || m.account === account) &&
        m.season === season &&
        (role === "all" || m.role === role);

      const games = records.matches
        .filter(filter)
        .sort((a, b) =>
          b.date.localeCompare(a.date) ||
          b.created - a.created
        );

      const initial = records.initial.filter(filter);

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

      const totalGames =
        total.win + total.loss + total.draw;

      // 연승 및 연패 계산

      let bestWin = 0;
      let bestLoss = 0;

      const streakAccounts = records.accounts.filter(a =>
        account === "all" || a.id === account
      );

      for (const a of streakAccounts) {
        let win = 0;
        let loss = 0;

        games.filter(m => m.account === a.id)
          .reverse()
          .forEach(m => {
            win = m.result === "win" ? win + 1 : 0;
            loss = m.result === "loss" ? loss + 1 : 0;

            bestWin = Math.max(bestWin, win);
            bestLoss = Math.max(bestLoss, loss);
          });
      }

      const latest = games[0];

      let currentStreak = 0;
      let currentResult = latest?.result;

      if (latest && currentResult !== "draw") {
        for (const m of games.filter(
          m => m.account === latest.account
        )) {
          if (m.result !== currentResult) break;
          currentStreak++;
        }
      }

      // 영웅별 및 전장별 통계

      function calculateStats(kind) {
        const stats = new Map();

        function add(name, result, amount) {
          if (!stats.has(name)) {
            stats.set(name, {
              win: 0,
              loss: 0,
              draw: 0
            });
          }

          stats.get(name)[result] += amount;
        }

        games.forEach(m => {
          if (kind === "map") {
            const name = m.map === "정크타운"
              ? "쓰레기촌" : m.map;

            add(name, m.result, 1);
          }

          if (kind === "hero") {
            const time = m.heroes.reduce(
              (sum, h) => sum + Number(h.time), 0
            );

            if (time > 0) {
              m.heroes.forEach(h => {
                add(
                  h.name,
                  m.result,
                  Number(h.time) / time
                );
              });
            }
          }
        });

        initial.filter(m => m.kind === kind)
          .forEach(m => {
            const name =
              kind === "map" && m.name === "정크타운"
                ? "쓰레기촌" : m.name;

            add(name, "win", m.win);
            add(name, "loss", m.loss);
            add(name, "draw", m.draw);
          });

        return [...stats.entries()].sort(
          (a, b) =>
            (b[1].win + b[1].loss + b[1].draw) -
            (a[1].win + a[1].loss + a[1].draw)
        );
      }

      function statsHTML(kind) {
        const stats = calculateStats(kind);

        if (!stats.length) {
          return `
            <div class="empty-state">
              등록된 전적이 없습니다.
            </div>
          `;
        }

        return stats.map(([name, t]) => {
          const count = t.win + t.loss + t.draw;

          const image = kind === "hero"
            ? getHeroImage(name)
            : getMapImage(name);

          return `
            <div class="stat-row">

              <div class="stat-info">

                <div class="hero-info">
                  ${image ? `
                    <img
                      class="${kind === "hero"
                        ? "hero-image"
                        : "map-image small"}"
                      src="${esc(image)}"
                      alt="${esc(name)}"
                      loading="lazy"
                      onerror="this.remove()"
                    >
                  ` : ""}

                  <div>
                    <div class="stat-name">
                      ${esc(name)}
                    </div>

                    <small>
                      ${num(t.win)}승
                      ${num(t.loss)}패
                      ${num(t.draw)}무
                    </small>
                  </div>
                </div>

                <div class="stat-progress">

                  <div class="win" style="width:${
                    count ? t.win / count * 100 : 0
                  }%"></div>

                  <div class="loss" style="width:${
                    count ? t.loss / count * 100 : 0
                  }%"></div>

                  <div style="background:var(--draw);width:${
                    count ? t.draw / count * 100 : 0
                  }%"></div>

                </div>

              </div>

              <strong class="stat-percent">
                ${percent(t.win, t.loss)}
              </strong>

            </div>
          `;
        }).join("");
      }

      const recent = games.slice(0, 20);

      const recentWin = recent.filter(
        m => m.result === "win"
      ).length;

      const recentLoss = recent.filter(
        m => m.result === "loss"
      ).length;

      const recentDraw = recent.filter(
        m => m.result === "draw"
      ).length;

      content.innerHTML = `

        ${heading(
          esc(p.nickname) + "님의 상세 전적",
          "계정, 시즌 및 포지션별 전적을 확인하세요."
        )}

        <button
          class="profile-back"
          data-profile-user="${esc(userId)}"
        >
          ← 프로필 돌아가기
        </button>

        <section class="panel">

          <div class="form-grid">

            <div class="form-group">
              <label>계정 선택</label>

              <select id="memberAccountSelect">

                <option value="all">
                  전체 계정
                </option>

                ${records.accounts.map(a => `
                  <option value="${esc(a.id)}">
                    ${esc(a.name)} · ${esc(a.type)}
                  </option>
                `).join("")}

              </select>
            </div>

            <div class="form-group">
              <label>시즌 선택</label>

              <select id="memberSeasonSelect">

                ${records.seasons.map(s => `
                  <option value="${esc(s)}">
                    ${esc(s)}
                  </option>
                `).join("")}

              </select>
            </div>

          </div>

          <div class="role-tabs"
            style="margin-top:18px">

            ${Object.entries(roles).map(([key, name]) => `
              <button
                class="role-tab ${role === key
                  ? "active" : ""}"
                data-member-role="${key}"
              >
                ${esc(name)}
              </button>
            `).join("")}

          </div>

        </section>

        <div class="stats-grid">

          ${[
            ["승률", percent(total.win, total.loss), "accent"],
            ["전체 경기", num(totalGames), ""],
            ["승리", num(total.win), "win"],
            ["패배", num(total.loss), "loss"],
            ["무승부", num(total.draw), "draw"]
          ].map(([label, value, color]) => `
            <div class="stat-card">
              <small>${label}</small>
              <strong class="${color}">
                ${value}
              </strong>
            </div>
          `).join("")}

        </div>

        <section class="panel">

          <h3>최근 20경기</h3>

          <div class="recent-games"
            style="margin-top:18px">

            ${Array.from({length:20}, (_, i) => {
              const m = recent[i];

              return m ? `
                <div
                  class="recent-game ${esc(m.result)}"
                  title="${esc(m.map)}"
                >
                  ${{
                    win:"W",
                    loss:"L",
                    draw:"D"
                  }[m.result]}
                </div>
              ` : `
                <div class="recent-game empty">-</div>
              `;
            }).join("")}

          </div>

          <div class="member-result-summary">
            <span class="win">${recentWin}승</span>
            <span class="loss">${recentLoss}패</span>
            <span class="draw">${recentDraw}무</span>
          </div>

        </section>

        <section class="panel">

          <h3>연승 및 연패 기록</h3>

          <div class="member-stats-grid">

            <div class="stat-card">
              <small>현재 연속 기록</small>

              <strong class="${currentResult || ""}">
                ${currentStreak
                  ? currentStreak +
                    (currentResult === "win"
                      ? "연승" : "연패")
                  : "-"}
              </strong>
            </div>

            <div class="stat-card">
              <small>최고 연승</small>
              <strong class="win">${bestWin}</strong>
            </div>

            <div class="stat-card">
              <small>최고 연패</small>
              <strong class="loss">${bestLoss}</strong>
            </div>

          </div>

        </section>

        <div class="detail-grid">

          <section class="panel">
            <div class="panel-heading">
              <h3>영웅별 통계</h3>
            </div>

            ${statsHTML("hero")}
          </section>

          <section class="panel">
            <div class="panel-heading">
              <h3>맵별 통계</h3>
            </div>

            ${statsHTML("map")}
          </section>

        </div>

        <section class="panel">

          <div class="panel-heading">
            <h3>경기 기록</h3>
            <small>${games.length}경기</small>
          </div>

          <div class="table-wrap">
            <table>

              <thead>
                <tr>
                  <th>날짜</th>
                  <th>계정</th>
                  <th>결과</th>
                  <th>포지션</th>
                  <th>전장</th>
                  <th>플레이 영웅</th>
                </tr>
              </thead>

              <tbody>

                ${games.map(m => `
                  <tr>

                    <td>
                      ${esc(m.date.replace("T", " "))}
                    </td>

                    <td>
                      ${esc(records.accounts.find(
                        a => a.id === m.account
                      )?.name || "-")}
                    </td>

                    <td class="${esc(m.result)}">
                      ${esc(results[m.result])}
                    </td>

                    <td>${esc(roles[m.role])}</td>

                    <td>${esc(m.map)}</td>

                    <td>
                      <div class="hero-images">

                        ${m.heroes.map(h => `
                          <img
                            class="hero-image small"
                            src="${esc(getHeroImage(h.name))}"
                            alt="${esc(h.name)}"
                            title="${esc(h.name)} · ${num(h.time)}분"
                            loading="lazy"
                            onerror="this.remove()"
                          >
                        `).join("")}

                      </div>
                    </td>

                  </tr>
                `).join("") || `
                  <tr>
                    <td colspan="6" class="empty-state">
                      등록된 경기 기록이 없습니다.
                    </td>
                  </tr>
                `}

              </tbody>

            </table>
          </div>

        </section>

      `;

      const accountSelect =
        document.getElementById("memberAccountSelect");

      const seasonSelect =
        document.getElementById("memberSeasonSelect");

      accountSelect.value = account;
      seasonSelect.value = season;

      accountSelect.onchange = () => {
        account = accountSelect.value;
        drawDetails();
      };

      seasonSelect.onchange = () => {
        season = seasonSelect.value;
        drawDetails();
      };

      content.querySelectorAll(
        "[data-member-role]"
      ).forEach(button => {

        button.onclick = () => {
          role = button.dataset.memberRole;
          drawDetails();
        };

      });
    }

    drawDetails();

  } catch (error) {
    if (currentPage === "member-details") {
      content.textContent =
        "상세 전적 불러오기 실패: " + error.message;
    }
  }
}


// ========================================
// 11. 상세 전적 페이지 열기
// ========================================

document.addEventListener("click", e => {
  const button = e.target.closest(
    "[data-member-details]"
  );

  if (!button) return;

  renderMemberDetails(button.dataset.memberDetails);
  window.scrollTo(0, 0);
});
