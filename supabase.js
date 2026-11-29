
// ========================================
// OW RECORD - Supabase 연결 설정
// ========================================

const SUPABASE_URL =
  "https://fbfskwnstmfxtzrivdqn.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_XbUXxJZVGTlxwt-kUvtQ2A_0SCFKlDP";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// 연결 상태 확인
async function checkConnection() {
  try {
    const { data, error } =
      await supabaseClient.auth.getSession();

    if (error) throw error;

    console.log("Supabase 초기화 성공");
  } catch (error) {
    console.error("Supabase 초기화 실패:", error);
  }
}

checkConnection();
