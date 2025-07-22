import {
  logoutIcon,
  userIcon,
  replaceSingleIcon,
} from "@progress/kendo-svg-icons";

export const backImageUrl = `${process.env.PUBLIC_URL}/front_resource/background/base.jpeg`;
export const backImageUrl2 = `${process.env.PUBLIC_URL}/front_resource/background/base2.jpeg`;
export const logoUrl = `${process.env.PUBLIC_URL}/front_resource/static/homeden_connect.png`;
export const emptyImage = `${process.env.PUBLIC_URL}/front_resource/static/emptyImage.png`;
export const defaultAvatar = `${process.env.PUBLIC_URL}/front_resource/svg-icons/default_avatar_icon.svg`;

export const userSideItems = [
  {
    name: "",
    text: "내 프로필",
    type: "profile",
    image: "profile_icon.svg",
    route: "",
    selected: false,
  },
  { separator: true },
  {
    name: "myProfile",
    text: "내 프로필",
    type: "image",
    image: "profile_icon.svg",
    route: "/main/profile",
    selected: false,
  },
  {
    name: "changePassword",
    text: "비밀번호 변경",
    type: "image",
    image: "password_icon.svg",
    route: "/main/changePasspord",
    selected: false,
  },

  // hide user guide for now
  // 지금은 사용자 가이드를 숨깁니다
  {
    name: "userGuide",
    text: "사용 가이드",
    type: "image",
    image: "guide_icon.png",
    route: "/guide",
    selected: false,
    openInNewTab: true,
  },

  {
    name: "productInfo",
    text: "상품 정보",
    type: "image",
    image: "product_info_icon.png",
    route: "/main/product-info",
    selected: false,
  },
  { separator: true },
  {
    name: "createHospital",
    text: "의료기관",
    type: "image",
    image: "hospital2_icon.svg",
    route: "/main/hospital",
    selected: false,
    auth: ["A", "O", "D", "S"],
  },
  { separator: true },
  {
    name: "terms",
    text: "서비스 약관",
    type: "text",
    route: "/legal/terms",
    selected: false,
    openInNewTab: true,
  },
  {
    name: "privacy",
    text: "개인정보 보호정책",
    type: "text",
    route: "/legal/privacy",
    selected: false,
    openInNewTab: true,
  },
  { separator: true },
  {
    text: "로그 아웃",
    name: "signOut",
    type: "image",
    image: "logout_icon.svg",
    route: "",
    selected: false,
  },
];

export const leftSideItems = [
  {
    name: "dashboard",
    text: "대시보드",
    type: "image",
    image: "ic_chart.png",
    route: "/main/dashboard",
    selected: false,
    auth: ["A", "O", "D", "S"],
  },
  {
    name: "consultReceive",
    text: "문진접수",
    type: "image",
    image: "ic_1.png",
    route: "/main/consultReceive",
    selected: false,
    auth: ["A", "O", "D", "S"],
  },
  {
    name: "a",
    text: "치아 상담",
    type: "image",
    image: "ic_2.png",
    route: "/main/onlinecheckup",
    selected: false,
    auth: ["A", "O", "D", "S"],
  },
  {
    name: "b",
    text: "스마트검진",
    type: "image",
    image: "ic_exam.png",
    route: "/main/inhospitalcheckup",
    selected: false,
    auth: ["A", "O", "D", "S"],
  },
  {
    name: "orthodontic",
    text: "교정일기",
    type: "image",
    image: "ic_6.png",
    route: "/main/orthodontic-diary",
    selected: false,
    auth: ["A", "O", "D", "S"],
  },
  //{ name: 'c', text: '국가검진', type: 'image', image: 'national_exam_icon.svg', route: '/main/nationalcheckup',  selected: false, auth:["A","O","D"] },
  // { name: 'patientCRM', text: '구환 CRM', type: 'image', image: 'ic_3.png', route: '/main/patientcrm',  selected: false, auth:["A","O","D","S"] },
  {
    name: "management",
    text: "관리",
    type: "image",
    image: "ic_5.png",
    route: "/main/hpmanagement",
    selected: false,
    auth: ["D", "S"],
  },
  { separator: true },
  {
    name: "patients",
    text: "환자목록(A)",
    type: "image",
    image: "patients list_icon.svg",
    route: "/main/patients",
    selected: false,
    auth: ["A", "O"],
  },
  {
    name: "members",
    text: "멤버목록(A)",
    type: "image",
    image: "members list_icon.svg",
    route: "/main/members",
    selected: false,
    auth: ["A", "O"],
  },
  {
    name: "hospitalmanage",
    text: "의료기관(A)",
    type: "image",
    image: "hospital2_icon.svg",
    route: "/main/hospitalmanage",
    selected: false,
    auth: ["A", "O"],
  },
  {
    name: "treatmentitemmanage",
    text: "치료항목관리(A)",
    type: "image",
    image: "treatment_items_icon.svg",
    route: "/main/treatmentitemmanage",
    selected: false,
    auth: ["A", "O"],
  },
];

export const pgLeftSideItems = [
  {
    text: "이미지업로드",
    image: "image_upload_icon.svg",
    svgIcon: null,
    route: "/pg/img-upload",
    selected: false,
  },
  { separator: true },
];

export const adLeftSideItems = [
  {
    text: "관리기능",
    image: "image_upload_icon.svg",
    svgIcon: null,
    route: "/mian/about",
    selected: false,
  },
  { separator: true },
];

/*export const DR_CHECKUP_COLORS = {
	caries_resin: '#93E59A',
	caries_inlay: '#FFDD66',
	caries_crown_rct: '#FE8E7F',
	caries_ext_implant: '#B5B6B8',
	suspected_cavity: '#4F5052',
	restoration: '#B175FF',
	missing: '#338FFF',
  };*/

export const DR_CHECKUP_COLORS = {
  resin: "#93E59A",
  inlay: "#FFDD66",
  crown: "#FE8E7F",
  implant: "#B5B6B8",
};
export const DRAW_INFO_ITEMS = ["resin", "inlay", "crown", "implant"];

//검진항목 종류
export const drawItems = ["resin", "inlay", "crown", "implant", "etc"];
//export const drawItems =["caries_resin","caries_inlay","caries_crown_rct","caries_ext_implant","suspected_cavity", "restoration", "missing","etc"];
export const drawInfoItems = ["resin", "inlay", "crown", "implant"];
//export const drawInfoItems =["caries_resin","caries_inlay","caries_crown_rct","caries_ext_implant","suspected_cavity", "restoration", "missing"];
export const stringItems = [
  "hygiene_status",
  "malocclusion",
  "gingivitis",
  "calculus",
];
export const boolItems = [
  "bruxism",
  "wisdom_tooth",
  "ulcer",
  "attrition",
  "supernumerary_tooth",
  "primary_retention",
];

/*export const defItemNameKor = {
	caries_resin: "우식 | 레진",
	caries_inlay: "우식 | 인레이",
	caries_crown_rct: "우식 | 크라운&신경치료",
	caries_ext_implant: "우식 | 발치&임플란트",
	suspected_cavity: "충치의심치아",
	restoration: "수복치아",
	missing:"상실치아",

	hygiene_status: "구강위생",
	malocclusion: "부정교합",
	gingivitis: "치은염증",
	calculus: "치석",
	
	bruxism: "구강 악습관 의심",
	wisdom_tooth: "발치필요 사랑니",
	ulcer: "구내염 및 연조직 질환",
	attrition:"치아마모증",
	supernumerary_tooth: "과잉치",
	primary_retention: "유치잔존"		
}*/
export const defItemNameKor = {
  resin: "충치 | 레진",
  inlay: "충치 | 인레이",
  crown: "충치 | 크라운",
  implant: "충치 | 임플란트",
};
export const linkMemberTypes = [
  //"A",
  //"O",
  "D",
  "S",
];

export const memberTypeDef = {
  A: "관리자",
  O: "운영자",
  D: "의사",
  S: "스텝/실장",
  E: "촬영기사",
};
export const statusDef = {
  0: "가입대기",
  1: "활성",
  2: "비활성",
  3: "탈퇴",
};
export const statusArray = [
  { key: 0, value: "가입대기" },
  { key: 1, value: "활성" },
  { key: 2, value: "비활성" },
  { key: 3, value: "탈퇴" },
];
export const checkupStatusDef = {
  0: "검진신청",
  1: "검진중",
  2: "검진완료",
};
export const checkupStatusArray = [
  { key: 0, value: "검진신청" },
  { key: 1, value: "검진중" },
  { key: 2, value: "검진완료" },
];
export const consultantStatusDef = {
  0: "상담대기",
  1: "상담중",
  2: "상담완료",
};
export const consultantStatusArray = [
  { key: 0, value: "상담대기" },
  { key: 1, value: "상담중" },
  { key: 2, value: "상담완료" },
];

export const treatmentStatusDef = {
  0: "치료대기",
  1: "치료중",
  2: "치료종료",
  3: "치료중단",
  4: "환불",
};
export const treatmentStatusArray = [
  { key: 0, value: "치료대기" },
  { key: 1, value: "치료중" },
  { key: 2, value: "치료종료" },
  { key: 3, value: "치료중단" },
  { key: 4, value: "환불" },
];

export const paymentStatusDef = {
  0: "미납",
  1: "일부납부",
  2: "완납",
};
export const paymentStatusArray = [
  { key: 0, value: "미납" },
  { key: 1, value: "일부납부" },
  { key: 2, value: "완납" },
];

export const agreeContractStatusDef = {
  0: "미동의",
  1: "동의",
};
export const agreeContractStatusArray = [
  { key: 0, value: "미동의" },
  { key: 1, value: "동의" },
];

export const treatmentUnitDef = {
  0: "치아단위",
  1: "악단위",
  2: "전악",
};
export const treatmentUnitArray = [
  { key: 0, value: "치아단위" },
  { key: 1, value: "악단위" },
  { key: 2, value: "전악" },
];
export const hospitalTypeDef = {
  0: "일반",
  1: "네트워크",
};
export const roleTypeDef = {
  0: "일반",
  1: "관리",
};

export const linkTypeDef = {
  0: "미소속",
  1: "승인대기",
  2: "소속",
};
export const report2StatusDef = {
  0: "답변대기",
  1: "답변완료",
};

export const defaultTypeDef = {
  0: "",
  1: "기본",
};

/* 멤버 유형 */
export const memberTypeDefs = [
  {
    text: `${memberTypeDef?.D}`,
    value: `D`,
    avatar: {
      image: `${process.env.PUBLIC_URL}/front_resource/svg-icons/dentist_avatar.svg`,
      imageAlt: `${memberTypeDef?.D}`,
      rounded: "full",
      fillMode: "outline",
      border: true,
    },
  },
  {
    text: `${memberTypeDef?.S}`,
    value: `S`,
    avatar: {
      image: `${process.env.PUBLIC_URL}/front_resource/svg-icons/staff_avatar.svg`,
      imageAlt: `${memberTypeDef?.S}`,
      rounded: "full",
      fillMode: "outline",
      border: true,
    },
  },
  {
    text: `${memberTypeDef?.E}`,
    value: `E`,
    avatar: {
      image: `${process.env.PUBLIC_URL}/front_resource/svg-icons/photographer_avatar.svg`,
      imageAlt: `${memberTypeDef?.P}`,
      rounded: "full",
      fillMode: "outline",
      border: true,
    },
  },
];

/* 가입 기본 정보 */
export const accountInfoDef = {
  email: "",
  password: "",
  name: "",
  phone_number: "",
  member_type: "D",
  status: 0,
  is_agree: false,
  identity_verification_id: "",
};

/* 의사 추가 정보 */
export const dentistOnlyInfoDef = {
  rrn: "",
  license_number: "",
  license_file_id: null,
  license_file_url: "",
  signature_file_id: null,
  signature_file_url: "",
  photo_file_id: null,
  photo_file_url: "",
};

export const emptyExtInfo = {
  license_file_id: null,
  license_file_url: null,
  license_number: null,
  photo_file_id: null,
  photo_file_url: null,
  rrn: null,
  signature_file_id: null,
  signature_file_url: null,
};

export const iamportCertificationResultDef = {
  error_code: null,
  error_msg: null,
  imp_uid: "",
  merchant_uid: "",
  pg_provider: "",
  pg_type: "",
  success: true,
};

export const tooth_item = [
  //top-left
  { number: 11, name: "1" },
  { number: 12, name: "2" },
  { number: 13, name: "3" },
  { number: 14, name: "4" },
  { number: 15, name: "5" },
  { number: 16, name: "6" },
  { number: 17, name: "7" },
  { number: 18, name: "8" },

  //top-right
  { number: 21, name: "1" },
  { number: 22, name: "2" },
  { number: 23, name: "3" },
  { number: 24, name: "4" },
  { number: 25, name: "5" },
  { number: 26, name: "6" },
  { number: 27, name: "7" },
  { number: 28, name: "8" },

  //bottom-right
  { number: 31, name: "1" },
  { number: 32, name: "2" },
  { number: 33, name: "3" },
  { number: 34, name: "4" },
  { number: 35, name: "5" },
  { number: 36, name: "6" },
  { number: 37, name: "7" },
  { number: 38, name: "8" },

  //bottom-left
  { number: 41, name: "1" },
  { number: 42, name: "2" },
  { number: 43, name: "3" },
  { number: 44, name: "4" },
  { number: 45, name: "5" },
  { number: 46, name: "6" },
  { number: 47, name: "7" },
  { number: 48, name: "8" },

  //유치 top-left
  { number: 51, name: "a" },
  { number: 52, name: "b" },
  { number: 53, name: "c" },
  { number: 54, name: "d" },
  { number: 55, name: "e" },

  //유치 top-right
  { number: 61, name: "a" },
  { number: 62, name: "b" },
  { number: 63, name: "c" },
  { number: 64, name: "d" },
  { number: 65, name: "e" },

  //유치 bottom-right
  { number: 71, name: "a" },
  { number: 72, name: "b" },
  { number: 73, name: "c" },
  { number: 74, name: "d" },
  { number: 75, name: "e" },

  //유치 bottom-left
  { number: 81, name: "a" },
  { number: 82, name: "b" },
  { number: 83, name: "c" },
  { number: 84, name: "d" },
  { number: 85, name: "e" },
];

export const DENTAL_DOCUMENT_NAMES = [
  "진료비 영수증",
  "세부 진료비 영수증",
  "진단서",
  "통원확인서",
  "진료확인서",
  "소견서",
  "치료계획서",
  "처방전",
  "진료의뢰서",
];

export const plans = [
  {
    name: "Basic",
    description: "소규모 치과를 위한 기본 패키지",
    monthly: "₩99,000",
    yearly: "₩82,500",
    yearlyNote: "연간 ₩990,000 (20% 할인)",
    features: [
      "AI 구강 분석 (월 100회)",
      "스마트 검진 전체 프로세스 (검진, 치료계획수립, 상담, 환자 앱전송)",
      "주치의 상담",
      "홈덴 앱 내 단골치과 노출(반경 5km 이내)",
      "기본 통계 리포트",
      "이메일 지원",
    ],
  },
  {
    name: "Pro",
    description: "중규모 치과를 위한 전문가 패키지",
    monthly: "₩199,000",
    yearly: "₩165,800",
    yearlyNote: "연간 ₩1,990,000 (20% 할인)",
    features: [
      "AI 구강 분석 (무제한)",
      "스마트 검진 전체 프로세스 (검진, 치료계획수립, 상담, 환자 앱전송)",
      "주치의 상담",
      "홈덴 앱 내 단골치과 노출(반경 10km 이내)",
      "전자문진",
      "AI 기반 환자 맞춤형 CRM(이벤트 생성 및 맞춤 문자)",
      "기본 통계 리포트",
      "이메일 지원",
    ],
    popular: true,
  },
  {
    name: "Enterprise",
    description: "대형 치과 및 체인점을 위한 엔터프라이즈",
    monthly: "₩399,000",
    yearly: "₩332,500",
    yearlyNote: "연간 ₩3,990,000 (20% 할인)",
    features: [
      "Pro 플랜의 모든 기능",
      "홈덴 앱 내 전문의 상담 인증치과 노출 및 우선 배정",
      "멀티 지점 관리",
      "커스텀 브랜딩",
      "API 연동",
      "전화 지원",
      "맞춤형 교육 프로그램",
    ],
  },
];
