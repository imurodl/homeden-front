

import { logoutIcon, userIcon, replaceSingleIcon } from "@progress/kendo-svg-icons";

export const backImageUrl =  `${process.env.PUBLIC_URL}/front_resource/background/base.jpeg`; 
export const backImageUrl2 =  `${process.env.PUBLIC_URL}/front_resource/background/base2.jpeg`; 
export const logoUrl =  `${process.env.PUBLIC_URL}/front_resource/static/homeden_connect.png`; 
export const emptyImage = `${process.env.PUBLIC_URL}/front_resource/static/emptyImage.png`;
export const defaultAvatar = `${process.env.PUBLIC_URL}/front_resource/svg-icons/default_avatar_icon.svg`;

export const userSideItems = [
	{ name: '', text: '내 프로필', type: 'profile', image: 'profile_icon.svg', route: '', selected: false},
	{ separator: true},
	{ name: 'myProfile', text: '내 프로필', type: 'image', image: 'profile_icon.svg', route: '/main/profile',  selected: false},
	{ name: 'changePassword', text: '비빌번호 변경', type: 'image', image: 'password_icon.svg', route: '/main/changePasspord',  selected: false},
	{ separator: true},
	{ name: 'createHospital',text: '의료기관', type: 'image', image: "hospital2_icon.svg", route: '/main/hospital',  selected: false, auth:["A","O","D","S"] },
	{ separator: true},
	{ name: 'terms', text: '서비스 약관', type: 'text',  route: '/main/view/tos',  selected: false},
	{ name: 'terms', text: '개인정보 보호정책',type: 'text',  route: '/main/view/ps',  selected: false},
	{ separator: true},
	{ text: '로그 아웃', name: 'signOut',type: 'image', image: 'logout_icon.svg', route: '',  selected: false},
	
];


export const leftSideItems = [
	{ name: 'dashboard', text: '대시보드', type: 'image', image: 'dashboard_icon.svg', route: '/main/dashboard',  selected: false},
	//{ name: 'a', text: '비대면 정기 검진', type: 'image', image: 'calll_healthcare_icon.svg', route: '/main/onlinecheckup',  selected: false, auth:["A","O","D","S",]},
	{ name: 'b', text: '원내검진', type: 'image', image: 'inhospital_exam_icon.svg', route: '/main/inhospitalcheckup',  selected: false, auth:["A","O","D"] },
	{ name: 'c', text: '국가검진', type: 'image', image: 'national_exam_icon.svg', route: '/main/nationalcheckup',  selected: false, auth:["A","O","D"] },
	//{ name: 'management', text: '관리', type: 'image', image: 'setting2_icon.svg', route: '/main/management',  selected: false, auth:["A","O","D","S"] },
	{ name: 'management', text: '관리', type: 'image', image: 'setting2_icon.svg', route: '/main/hpmanagement',  selected: false, auth:["A","O","D","S"] },
	{ separator: true},
	{ name: 'patients', text: '환자목록(A)', type: 'image', image: 'patients list_icon.svg', route: '/main/patients',  selected: false, auth:["A","O"] },
	{ name: 'members', text: '멤버목록(A)', type: 'image', image: 'members list_icon.svg', route: '/main/members',  selected: false, auth:["A","O"] },
	{ name: 'hospitalmanage', text: '의료기관(A)', type: 'image', image: 'hospital2_icon.svg', route: '/main/hospitalmanage',  selected: false, auth:["A","O"] },	
	{ name: 'treatmentitemmanage', text: '치료항목관리(A)', type: 'image', image: 'treatment_items_icon.svg', route: '/main/treatmentitemmanage',  selected: false, auth:["A","O"] },	
	{ separator: true},
];

export const pgLeftSideItems = [
	{ text: '이미지업로드', image: "image_upload_icon.svg", svgIcon: null, route: '/pg/img-upload',  selected: false },
	{ separator: true }
];

export const adLeftSideItems = [
	{ text: '관리기능', image: "image_upload_icon.svg", svgIcon: null, route: '/mian/about',  selected: false },
	{ separator: true }
];

export const DR_CHECKUP_COLORS = {
	caries_resin: '#93E59A',
	caries_inlay: '#FFDD66',
	caries_crown_rct: '#FE8E7F',
	caries_ext_implant: '#B5B6B8',
	suspected_cavity: '#4F5052',
	restoration: '#B175FF',
	missing: '#338FFF',
  };


 //검진항목 종류
 export const drawItems =["caries_resin","caries_inlay","caries_crown_rct","caries_ext_implant","suspected_cavity", "restoration", "missing","etc"];
 export const drawInfoItems =["caries_resin","caries_inlay","caries_crown_rct","caries_ext_implant","suspected_cavity", "restoration", "missing"];
 export const stringItems =["hygiene_status","malocclusion","gingivitis","calculus"];
 export const boolItems =["bruxism","wisdom_tooth","ulcer","attrition","supernumerary_tooth", "primary_retention"];


export const defItemNameKor = {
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
}

export const linkMemberTypes = [
	"D",
	"S"
]

export const memberTypeDef = {
	A:'관리자',
	O:'운영자',
	D:'의사',
	S:'스텝/실장',
	E:'촬영기사'
}
export const statusDef = {
	0:'가입대기',
	1:'활성',
	2:'비활성',
	3:'탈퇴',
}
export const treatmentUnitDef = {
	0:'치아단위',
	1:'악단위',
	2:'전악',
}
export const treatmentUnitArray = [
	{key:0, value:'치아단위'}	,
	{key:1, value:'악단위'},
	{key:2, value:'전악'},
]
export const hospitalTypeDef = {
  0:'일반',
  1:'네트워크'
}
export const roleTypeDef = {
  0:'일반',
  1:'관리'
}

export const linkTypeDef = {
  0:'미소속',
	1:'승인대기',
	2:'소속'
}
export const report2StatusDef = {
	0:'질문',
	1:'답변',
}

export const defaultTypeDef = {
  0:'',
	1:'기본',
}

/* 멤버 유형 */
export const memberTypeDefs = [
	{
		text: `${memberTypeDef?.D}`,
		value: `D`,
		avatar: {
			image: `${process.env.PUBLIC_URL}/front_resource/svg-icons/dentist_avatar.svg`,
			imageAlt: `${memberTypeDef?.D}`,
			rounded: 'full',
			fillMode:'outline',
			border: true
		}
	}, 
	{
		text: `${memberTypeDef?.S}`,
		value: `S`,
		avatar: {
			image: `${process.env.PUBLIC_URL}/front_resource/svg-icons/staff_avatar.svg`,
			imageAlt: `${memberTypeDef?.S}`,
			rounded: 'full',
			fillMode:'outline',
			border: true
		}
	}, 
	{
		text: `${memberTypeDef?.P}`,
		value: `P`,
		avatar: {
			image: `${process.env.PUBLIC_URL}/front_resource/svg-icons/photographer_avatar.svg`,
			imageAlt: `${memberTypeDef?.P}`,
			rounded: 'full',
			fillMode:'outline',
			border: true
		}
	}
];


/* 가입 기본 정보 */
export const accountInfoDef = {
	email:'',
	password:'',
	name:'',
	phone_number:'',	
	member_type: 'D',
	status: 0,
	is_agree: false,
	identity_verification_id: ''
};

/* 의사 추가 정보 */
export const dentistOnlyInfoDef = {
	rrn:'',
	license_number:'',
	license_file_id: null,	
	license_file_url: '',
	signature_file_id: null,
	signature_file_url: '',
	photo_file_id: null,
	photo_file_url: '',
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
	error_code:null,
	error_msg:null,
	imp_uid:"",
	merchant_uid: "",
	pg_provider: "",
	pg_type: "",
	success: true
}