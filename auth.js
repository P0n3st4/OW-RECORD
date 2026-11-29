
// ========================================
// OW-RECORD 회원가입 및 로그인
// ========================================

let authMode = "login";
let currentUser = null;
let currentProfile = null;

const SITE_URL =
  "https://p0n3st4.github.io/OW-RECORD/";


// ========================================
// 01. 로그인 화면 디자인
// ========================================

const authStyle = document.createElement("style");

authStyle.textContent = `
  #authScreen {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: var(--bg);
    display: flex;
    justify-content: center;
    align-items: center;
    overflow-y: auto;
    padding: 30px 20px;
  }

  .auth-container {
    width: 100%;
    max-width: 400px;
    margin: auto;
  }

  .auth-title {
    font-size: 34px;
    font-weight: 800;
    letter-spacing: 2px;
    color: var(--accent);
    text-align: center;
    margin-bottom: 28px;
  }

  .auth-card {
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: 16px;
    padding: 28px;
  }

  .auth-tabs {
    display: flex;
    gap: 8px;
    margin-bottom: 24px;
  }

  .auth-tab {
    flex: 1;
    padding: 12px;
    border-radius: 8px;
    background: var(--input);
    color: var(--muted);
    border: 1px solid var(--line);
    cursor: pointer;
  }

  .auth-tab.active {
    background: var(--accent);
    color: #17151b;
    border-color: var(--accent);
    font-weight: 700;
  }

  .auth-field {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 17px;
  }

  .auth-field label {
    font-size: 13px;
    color: var(--text);
  }

  .auth-field input {
    width: 100%;
    padding: 13px;
    border: 1px solid var(--line);
    border-radius: 8px;
    background: var(--input);
    color: var(--text);
    font-size: 14px;
  }

  .auth-field input:focus {
    outline: none;
    border-color: var(--accent);
  }

  .auth-submit {
    width: 100%;
    padding: 14px;
    margin-top: 5px;
    background: var(--accent);
    color: #17151b;
    border: none;
    border-radius: 8px;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
  }

  .auth-submit:disabled {
    opacity: .5;
    cursor: wait;
  }

  .auth-notice {
    text-align: center;
    font-size: 12px;
    color: var(--muted);
    line-height: 1.7;
    margin-top: 20px;
    word-break: keep-all;
  }

  .auth-message {
    font-size: 13px;
    line-height: 1.7;
    margin-top: 15px;
    white-space: pre-wrap;
    color: var(--loss);
  }

  .auth-message.success {
    color: var(--win);
  }

  .auth-message:empty {
    display: none;
  }

  .auth-secondary {
    width: 100%;
    margin-top: 10px;
    padding: 12px;
  }
`;

document.head.appendChild(authStyle);


// ========================================
// 02. 로그인 및 회원가입 화면
// ========================================

function renderAuth(mode = "login") {
  authMode = mode;

  document.getElementById("authScreen")?.remove();

  const screen = document.createElement("div");

  screen.id = "authScreen";

  screen.innerHTML = `
    <div class="auth-container">

      <h1 class="auth-title">OW-RECORD</h1>

      <div class="auth-card">

        <div class="auth-tabs">
          <button type="button"
            class="auth-tab ${mode === "login" ? "active" : ""}"
            id="showLogin">
            로그인
          </button>

          <button type="button"
            class="auth-tab ${mode === "signup" ? "active" : ""}"
            id="showSignup">
            회원가입
          </button>
        </div>

        <form id="authForm">

          ${mode === "signup" ? `
            <div class="auth-field">
              <label>닉네임</label>
              <input name="nickname"
                placeholder="닉네임 입력"
                maxlength="30"
                required>
            </div>
          ` : ""}

          <div class="auth-field">
            <label>이메일</label>
            <input name="email"
              type="email"
              placeholder="example@email.com"
              autocomplete="email"
              required>
          </div>

          <div class="auth-field">
            <label>비밀번호</label>
            <input name="password"
              type="password"
              placeholder="비밀번호 입력"
              autocomplete="${mode === "signup"
                ? "new-password" : "current-password"}"
              minlength="8"
              required>
          </div>

          ${mode === "signup" ? `
            <div class="auth-field">
              <label>비밀번호 확인</label>
              <input name="passwordConfirm"
                type="password"
                placeholder="비밀번호 재입력"
                autocomplete="new-password"
                required>
            </div>

            <div class="auth-field">
              <label>초대 코드</label>
              <input name="inviteCode"
                placeholder="초대 코드 입력"
                autocomplete="off"
                required>
            </div>
          ` : ""}

          <button class="auth-submit" id="authSubmit">
            ${mode === "login" ? "로그인" : "회원가입"}
          </button>

          <div class="auth-message"
            id="authMessage"></div>

        </form>

        <p class="auth-notice">
          초대 코드를 보유한 유저만 이용할 수 있습니다.
        </p>

      </div>
    </div>
  `;

  document.body.appendChild(screen);

  document.getElementById("showLogin").onclick =
    () => renderAuth("login");

  document.getElementById("showSignup").onclick =
    () => renderAuth("signup");

  document.getElementById("authForm").onsubmit =
    handleAuthSubmit;
}


// ========================================
// 03. 안내 및 오류 메시지
// ========================================

function authMessage(message, success = false) {
  const el = document.getElementById("authMessage");

  if (!el) return;

  el.textContent = message;
  el.classList.toggle("success", success);
}

function translateAuthError(error) {
  const message = error?.message || String(error);

  if (message.includes("Invalid login credentials")) {
    return "이메일 또는 비밀번호가 올바르지 않습니다.";
  }

  if (message.includes("Email not confirmed")) {
    return "이메일 인증을 먼저 완료해주세요.";
  }

  if (message.includes("already registered")) {
    return "이미 가입된 이메일입니다.";
  }

  if (message.includes("rate limit")) {
    return "요청 횟수가 초과되었습니다. 잠시 후 다시 시도해주세요.";
  }

  return message;
}


// ========================================
// 04. 초대 코드 승인
// ========================================

async function joinMember(code, nickname) {
  const { error } = await supabaseClient.rpc(
    "join_with_invite",
    {
      p_code: code.trim(),
      p_nickname: nickname.trim()
    }
  );

  if (error) throw error;
}


// ========================================
// 05. 회원가입 및 로그인 처리
// ========================================

async function handleAuthSubmit(e) {
  e.preventDefault();

  const form = new FormData(e.target);
  const button = document.getElementById("authSubmit");

  const email = form.get("email").trim();
  const password = form.get("password");

  button.disabled = true;
  button.textContent = "처리 중...";

  authMessage("");

  try {
    if (authMode === "signup") {

      const nickname = form.get("nickname").trim();
      const inviteCode = form.get("inviteCode").trim();

      if (!nickname || !inviteCode) {
        throw new Error("닉네임과 초대 코드를 입력해주세요.");
      }

      if (password !== form.get("passwordConfirm")) {
        throw new Error("비밀번호가 일치하지 않습니다.");
      }

      const { data, error } =
        await supabaseClient.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: SITE_URL
          }
        });

      if (error) throw error;

      if (data.session) {
        await joinMember(inviteCode, nickname);
        await checkAuth();
      } else {
        authMessage(
          "이메일 인증을 완료한 후 로그인해주세요.\n" +
          "로그인 후 닉네임과 초대 코드를 다시 입력해야 합니다.",
          true
        );
      }

    } else {

      const { error } =
        await supabaseClient.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      await checkAuth();
    }

  } catch (error) {
    authMessage(translateAuthError(error));
  } finally {
    button.disabled = false;
    button.textContent =
      authMode === "signup" ? "회원가입" : "로그인";
  }
}


// ========================================
// 06. 미승인 회원의 초대 코드 입력
// ========================================

function renderInviteScreen() {
  document.getElementById("authScreen")?.remove();

  const screen = document.createElement("div");

  screen.id = "authScreen";

  screen.innerHTML = `
    <div class="auth-container">

      <h1 class="auth-title">OW-RECORD</h1>

      <div class="auth-card">

        <form id="inviteForm">

          <div class="auth-field">
            <label>닉네임</label>
            <input name="nickname"
              placeholder="닉네임 입력"
              maxlength="30"
              required>
          </div>

          <div class="auth-field">
            <label>초대 코드</label>
            <input name="inviteCode"
              placeholder="초대 코드 입력"
              autocomplete="off"
              required>
          </div>

          <button class="auth-submit">
            가입 승인
          </button>

          <div class="auth-message"
            id="authMessage"></div>

        </form>

        <button class="auth-secondary"
          id="inviteLogout">로그아웃</button>

        <p class="auth-notice">
          초대 코드를 보유한 유저만 이용할 수 있습니다.
        </p>

      </div>
    </div>
  `;

  document.body.appendChild(screen);

  document.getElementById("inviteForm").onsubmit =
    async e => {

      e.preventDefault();

      const form = new FormData(e.target);
      const button = e.target.querySelector("button");

      button.disabled = true;

      try {
        await joinMember(
          form.get("inviteCode"),
          form.get("nickname")
        );

        await checkAuth();

      } catch (error) {
        authMessage(translateAuthError(error));
      } finally {
        button.disabled = false;
      }
    };

  document.getElementById("inviteLogout").onclick =
    logout;
}


// ========================================
// 07. 로그인 및 회원 상태 확인
// ========================================

async function checkAuth() {
  const { data, error } =
    await supabaseClient.auth.getSession();

  if (error || !data.session) {
    currentUser = null;
    currentProfile = null;

    renderAuth("login");
    return;
  }

  currentUser = data.session.user;

  const { data: profile, error: profileError } =
    await supabaseClient
      .from("profiles")
      .select("id, nickname")
      .eq("id", currentUser.id)
      .maybeSingle();

  if (profileError) {
    renderAuth("login");
    authMessage(profileError.message);
    return;
  }

  if (!profile) {
    currentProfile = null;
    renderInviteScreen();
    return;
  }

  currentProfile = profile;

  document.getElementById("authScreen")?.remove();

  const loginButton =
    document.getElementById("loginButton");

  loginButton.textContent = "로그아웃";
  loginButton.onclick = logout;

  console.log("회원 인증 성공");

  document.dispatchEvent(
    new CustomEvent("ow-auth-ready")
  );
}


// ========================================
// 08. 로그아웃
// ========================================

async function logout() {
  const { error } =
    await supabaseClient.auth.signOut();

  if (error) {
    alert(translateAuthError(error));
    return;
  }

  currentUser = null;
  currentProfile = null;

  location.reload();
}


// ========================================
// 09. 초기 실행
// ========================================

document.title = "OW-RECORD";

document.querySelector(".logo h1").textContent =
  "OW-RECORD";

document.querySelector(".logo span")?.remove();

renderAuth("login");

checkAuth().catch(error => {
  authMessage(translateAuthError(error));
});
