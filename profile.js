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
