
// ========================================
// 01. 공식 영웅 이미지
// ========================================

const OW_IMAGE_BASE =
  "https://d15f34w2p8l1cc.cloudfront.net/overwatch/";

const heroImageFiles = {
  "독트린": "2492a15c575c12314907d0d77501ec337b4d56796bc7f03e5dfb50d415612bae",
  "D.MON": "a46c60b8562fdbd0b8308396d0808f7606fba208bc67cccf3f82fe56d2c73b9d",
  "D.Va": "df5a5532862d9292634fb3dc0e51a4705aa601de65e5e815513ccc663d84de56",
  "겐지": "156b12c20b1aea872c1eeb5bb37a7de1047b2ab30ecefd0663a8925badde1ea8",
  "도미나": "1161c112292c56c052c0ae711792fcde06e3251b98bc9709e582dd7585b5dcd6",
  "둠피스트": "ff5c54f43ad253c7faeda9c4ed31d42582ea6b19205d197866f3dd0c0aa14c16",
  "라마트라": "ddef7c9fb8ce4256e8508196b486f81950efe7aaa6cf27fec4668beb4cd15774",
  "라이프위버": "3376515cebed0904012e67e956f6d1b9c12e03da642845eeaf787b7e4c7b339d",
  "라인하르트": "551fbe070c16fdfcc17f7f1de63af22c53e7d2f1340fc2f3172441504527bc4e",
  "레킹볼": "9ef1d58867136e0b26f928d896000b9dab216118f6e2f59e53f2e975e1e27afa",
  "로드호그": "89ddf07e4b619ed96169042e296a1b8856d102746f35add88284b44a9a5a6a03",
  "루시우": "040bb13f5123ab93faad2f95627ba184608aef4b2469a4d3003859c7087df044",
  "리퍼": "dc6ff07ac790c00dc95a40882449617bb6e0e38906b353a630cffe0c815270a9",
  "마우가": "33d39bb439c08975197fc52eff4874716839711b5356c4fdc174f9c24bac1d0e",
  "메르시": "3bfb8bd8ec827e53d870f1238ab73d8aa1f5dbfbcfaaf7f96ffcd35b5c6102ab",
  "메이": "4a55ced3bd597fb08e0fde9dc007f8543ac616ba98ca3db9b0e4d871a8ae17f8",
  "모이라": "f48f8485056d5d00dad195859188d23e50f7126b8b08b5646f46ef1b42f5e1de",
  "미즈키": "a9733c2367e0cbd70b9316fd2e1e17028653ec56d0051ea6ff098531dc4f99fc",
  "바스티온": "4ede795c2a681aaccfa72d0c901cba0cb8a2c292fd6a97b2ba9faed161c2d184",
  "바티스트": "d4e6f1ca45d9f88fa89260787397f141a6f007b14e5b26698883b6a17bab9680",
  "벤데타": "cf8ffb52b6f315546d5e94e9d6defad5a2c570798776956de23f47536f9529da",
  "벤처": "dcab9123f5f55df22e54d4e797de43c71b917e0149dd059a7fd6136f48464cd0",
  "브리기테": "795fba91376d87d441a7f359ae12a3175dfa95825ccc4414cc6b95b129fc4cb0",
  "소전": "82b8c1b8765dcb9a0ba16e343c3516bf324c771ac81e9878473280216e70a889",
  "솔저: 76": "c93b5f0a528c40473188f77cc2a267aee7d5b6cf5c9e104105d634b4388674e2",
  "솜브라": "47727b02a16e3bd7b2447d86ae1edf11587bc320b2aecb4f2f16a7ca4ad4e8a0",
  "시그마": "a4c032fa466c9a6d9c6974747635d7ef910027f91cd58892af0c899db565f92d",
  "시메트라": "ebec57e8bd68b3d4383edfeb34f8f52dd0b94a6467d594c2fee722e8a97c32aa",
  "시에라": "4bfd3d8b95844231115cb5bf4db03344c71bc3e865189c52403b2dc51438e63a",
  "시온": "070481cf871590a2b45a51d1335f9fe3d65eb4e4d361ecdd998b34fae2ed65d5",
  "아나": "985b06beae46b7ba3ca87d1512d0fc62ca7f206ceca58ef16fc44d43a1cc84ed",
  "안란": "2c38b41d79a1ce9a08b9ad8eb7edf3ff819bd448af16a5815be8c7fdb7203aa0",
  "애쉬": "4076bbaa2eb52a0bfe612434071e56e7702d5454473dbbea2f9e392a9d997a94",
  "에코": "d4f2d5b0c2b7e82d61353186c5f23152ccba9d3569b50839aa580dca3e9114ba",
  "엠레": "c51e2f698138861c0e3b6cfab3c3ca9d67fd709be175e7c397aa6f2649712a30",
  "오리사": "a73958a28551f5254f3ab3f97c5f5f8d698a95c0b6a515d1a2b1caac169205a6",
  "우양": "4959500b495b35c0908be2abda56b53f2601b2c5cc39a1cfde8df1bffd38d66d",
  "위도우메이커": "6e4702b45f196aaf51555cf57327322721f45458b17f5f0643ed008a88378259",
  "윈스턴": "46a10db3aa908c590ddc4e7606376a88143d1f1306ecfbea043263040f9529a5",
  "일리아리": "ce42d1455e03e79f321345fea84b27a8918b5db8bd7ab9b2ca9e569606ede9e4",
  "자리야": "9b6f63cc66ddf9d5e0862173c733cc0d2e574c5c89357798d91b93b2f95a7080",
  "정커퀸": "06eeecb359f311f43a8f5121d4f9f3a93c565d70b30e94ef543c05596c9a39dc",
  "정크랫": "7660b9fc6f25f30858fdd8797fe0d52b2306f1e78fef99843f58a274e69af046",
  "제트팩 캣": "03a184cd0de27091e0099ac22635ad9615a8f6997881a5c25cc5f2444764f729",
  "젠야타": "7d1546b1541a8afc39353f9337a408d6275a141b0432b7e560ef61579996b0fc",
  "주노": "c0167d251e57b0aa2b1e16c37d87f0e7c77263db9dd0503d77b5f2589bf3e4a0",
  "캐서디": "9240cd64cc8ef58df9acbf55204ab1b5d8578f743fda5931f0dbccbd75ab841b",
  "키리코": "408603fe037e8576078eaac5eab2fb251489ced4003b11f5f522776d43d0b83d",
  "토르비욘": "ce17118cedc29b0d2ac1e059666bed36b9531c85079b0b894bb402d12c917ba9",
  "트레이서": "4504f6f15cb3feaa92ecd38e01dcf751cb5abdac2e0bb52d0555727e53277502",
  "파라": "60ac2d5de4a6d34644d8872233da402f1436c87f804bb11a21661bb30bf4a51f",
  "프레야": "811963897c352d9f178bec882d94bd0281074feee7c429c5145b6b8ea8ebe862",
  "한조": "78b61c3e806fb26b02b8980fba62189155074fc15bd865b0883268e546030be5",
  "해저드": "ca48b96dbae6ea7f58ce8a5e73513c8c62b1685bdbf258020fb78bb21a008b5f"
};


// ========================================
// 02. 공식 맵 이미지
// ========================================

const MAP_IMAGE_BASE =
  "https://blz-contentstack-images.akamaized.net/v3/assets/blt2477dcaf4ebd440c/";

const WIKI_IMAGE_BASE =
  "https://static.wikia.nocookie.net/overwatch_gamepedia/images/";

const mapImages = {
  "뉴 퀸 스트리트": MAP_IMAGE_BASE + "bltf202967c61b34df7/62298aff6d53b1303d8b0011/new-queen-street_screenshot_01.png",

  "미드타운": MAP_IMAGE_BASE + "blt32ee2e586ba508c5/62298aff9485354f9b460bd0/midtown_screenshot_01.png",

  "콜로세오": MAP_IMAGE_BASE + "blt936abd4cd2e98231/62298aff04503350d255bce8/colosseo_screenshot_01.png",

  "서킷 로얄": MAP_IMAGE_BASE + "blt81bc002795797cb2/62298aff91f4232f0085d406/circuit-royal_screenshot_01.png",

  "하바나": MAP_IMAGE_BASE + "bltd4bb17d09610b2c1/5cef20eb578308e409457310/havana-screenshot-001.jpg",

  "부산": MAP_IMAGE_BASE + "blt19018333ac53fdb0/5cef20c34e4776020a333ecb/busan-screenshot-001.jpg",

  "리알토": MAP_IMAGE_BASE + "blt73edbb0e4d505987/5cef212d486d1c3d0af7232e/rialto-screenshot-001.jpg",

  "블리자드 월드": MAP_IMAGE_BASE + "bltbc50eba1da1b9318/5cf19e1a425980470abcaaf1/blizzardworld-screenshot-001.jpg",

  "쓰레기촌": MAP_IMAGE_BASE + "blt6b5fca909650413d/5cef20eb72eb37ee09921912/junkertown-screenshot-001.jpg",

  "오아시스": MAP_IMAGE_BASE + "blt3ab49562cd62947a/5cf15eb37b48be290a7f8d29/oasis-screenshot-001.jpg",

  "아이헨발데": MAP_IMAGE_BASE + "blt3566dd8cc9e86910/5cef20d54e4776020a333ee5/eichenwalde-screenshot-001.jpg",

  "할리우드": MAP_IMAGE_BASE + "blt9998bbb8c8fae89a/5cef20eb7b48be290a7f8722/hollywood-screenshot-001.jpg",

  "도라도": MAP_IMAGE_BASE + "blt8721798fe5c08ca8/5cef20d072eb37ee099218e8/dorado-screenshot-001.jpg",

  "눔바니": MAP_IMAGE_BASE + "bltd045e827335fa56d/5cef2118425980470abca511/numbani-screenshot-001.jpg",

  "감시 기지: 지브롤터": MAP_IMAGE_BASE + "blt121c29c626560fc2/5cef20e072eb37ee09921900/gibraltar-screenshot-001.jpg",

  "왕의 길": MAP_IMAGE_BASE + "bltec2e7d9feb13ee24/5cef20f6cf7aa6330ac66489/kings-row-screenshot-001.jpg",

  "일리오스": WIKI_IMAGE_BASE + "3/3e/Ilios_Well.png/revision/latest/scale-to-width-down/1000?cb=20190506070248",

  "리장 타워": WIKI_IMAGE_BASE + "3/3e/Festive_Lijiang_Tower.png/revision/latest/scale-to-width-down/1000?cb=20190415005045",

  "사모아": WIKI_IMAGE_BASE + "f/f7/Samoa_downtown.jpeg/revision/latest/scale-to-width-down/1000?cb=20250624195403",

  "남극 반도": WIKI_IMAGE_BASE + "b/b1/New_Antarctic_Peninsula.webp/revision/latest?cb=20260718185125",

  "66번 국도": WIKI_IMAGE_BASE + "d/d1/Advertising_for_The_Panorama_Diner.png/revision/latest/scale-to-width-down/1000?cb=20220821163311",

  "파라이수": WIKI_IMAGE_BASE + "6/69/OW2_ClubeSinestesia.png/revision/latest/scale-to-width-down/1000?cb=20240113020236",

  "이스페란사": WIKI_IMAGE_BASE + "f/f5/PortugalPush.jpg/revision/latest/scale-to-width-down/1000?cb=20220926215956",

  "루나사피": WIKI_IMAGE_BASE + "0/07/Runasapi_2.jpg/revision/latest/scale-to-width-down/1000?cb=20240623180847",

  "뉴 정크 시티": WIKI_IMAGE_BASE + "8/80/New_Junk_City.png/revision/latest/scale-to-width-down/1000?cb=20230911160933",

  "아틀리스": WIKI_IMAGE_BASE + "0/08/Aatlis_003-small.png/revision/latest/scale-to-width-down/1000?cb=20250622114137",

  // 이미지 준비 중
  "네팔": "",
  "샴발리 수도원": "",
  "그림스뵈튼": "",
  "네온 교차로": "",
  "수라바사": ""
};

// 기존 전적의 정크타운 표기 호환
mapImages["정크타운"] = mapImages["쓰레기촌"];


// ========================================
// 03. 이미지 주소 불러오기
// ========================================

function getHeroImage(name) {
  const key = Object.keys(heroImageFiles).find(
    k => k.toLowerCase() === String(name).trim().toLowerCase()
  );

  return key
    ? OW_IMAGE_BASE + heroImageFiles[key] + ".png"
    : "";
}

function getMapImage(name) {
  return Object.hasOwn(mapImages, name)
    ? mapImages[name]
    : "";
}
