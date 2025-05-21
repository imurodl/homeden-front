// 필터링 옵션 데이터
export const filterData = {
  patientTypes: ['전체', '신환', '구환', 'Implant 환자', '교정 환자', '미백 환자'],
  visitPaths: ['전체', '인터넷(사랑니)', '인터넷(검색어적어주세요)', '환자소개', '지인소개', '간판보고', '기타'],
  doctors: ['전체', '박대웅', '공성배', '김지현', '이승훈'],
  recentVisitDates: ['전체', '1개월 이내', '3개월 이내', '6개월 이내', '1년 이내', '1년 이상'],
  visitCounts: ['전체', '1회', '2회', '3회', '4회', '5회 이상'],
  patientAges: ['전체', '10대 이하', '20대', '30대', '40대', '50대', '60대', '70대 이상'],
  patientTypes2: ['전체', '일반', 'VIP', '블랙리스트'],
  lastTreatments: ['전체', '스케일링', '충치치료', '신경치료', '크라운', '임플란트', '교정', '미백'],
  dentalhygienists: ['전체', '김철수', '이영희', '박지영'],
};

// 샘플 환자 데이터
export const patientData = [
  { 
    id: 1,
    chartNumber: '02010902', 
    name: '남', 
    phone: '010-9277-3334', 
    patientType: '구환', 
    recentVisitDate: '2024.04.08', 
    doctor: '박대웅', 
    visitPath: '인터넷(사랑니)',
    patientType2: '일반',
    lastTreatment: '스케일링',
    dentalhygienist: '김철수',
    hasNextAppointment: true,
    hasNextRecall: false,
    isVIP: false,
    age: 45,
    firstVisitDate: '2020.01.09',
    visitCount: 8
  },
  { 
    id: 2,
    chartNumber: '79062301', 
    name: '쩡', 
    phone: '010-8395-8988', 
    patientType: 'Implant 환자', 
    recentVisitDate: '2025.04.24', 
    doctor: '공성배', 
    visitPath: '환자소개',
    patientType2: 'VIP',
    lastTreatment: '임플란트',
    dentalhygienist: '이영희',
    hasNextAppointment: true,
    hasNextRecall: true,
    isVIP: true,
    age: 63,
    firstVisitDate: '2019.06.23',
    visitCount: 15
  },
  { 
    id: 3,
    chartNumber: '72101401', 
    name: '가평', 
    phone: '010-5695-2888', 
    patientType: 'Implant 환자', 
    recentVisitDate: '2025.04.29', 
    doctor: '박대웅', 
    visitPath: '인터넷(검색어적어주세요)',
    patientType2: '일반',
    lastTreatment: '임플란트',
    dentalhygienist: '박지영',
    hasNextAppointment: false,
    hasNextRecall: true,
    isVIP: false,
    age: 70,
    firstVisitDate: '2017.10.14',
    visitCount: 22
  },
  { 
    id: 4,
    chartNumber: '83042201', 
    name: '김철수', 
    phone: '010-1234-5678', 
    patientType: '교정 환자', 
    recentVisitDate: '2023.11.15', 
    doctor: '김지현', 
    visitPath: '지인소개',
    patientType2: '일반',
    lastTreatment: '교정',
    dentalhygienist: '김철수',
    hasNextAppointment: true,
    hasNextRecall: false,
    isVIP: false,
    age: 25,
    firstVisitDate: '2023.04.22',
    visitCount: 5
  },
  { 
    id: 5,
    chartNumber: '92031501', 
    name: '이영희', 
    phone: '010-9876-5432', 
    patientType: '미백 환자', 
    recentVisitDate: '2024.01.20', 
    doctor: '이승훈', 
    visitPath: '간판보고',
    patientType2: 'VIP',
    lastTreatment: '미백',
    dentalhygienist: '이영희',
    hasNextAppointment: false,
    hasNextRecall: true,
    isVIP: true,
    age: 32,
    firstVisitDate: '2022.03.15',
    visitCount: 3
  }
];

// 통계 데이터
export const statsData = [
  {
    id: 'implant-insurance',
    title: '임플란트 보험 혜택 대상',
    count: 111,
    description: '111명의 환자가 만 65세 이상, 1년이상 미내원 상태인 임플란트 보험 적용대상자입니다.'
  },
  {
    id: 'long-term-no-visit',
    title: '장기 미내원 환자',
    count: 21086,
    description: '21,086명의 환자가 2년 이상 내원하지 않았습니다.'
  },
  {
    id: 'vip-patients',
    title: 'VIP 환자',
    count: 6384,
    description: '총 6,384명의 VIP 등급 환자가 있습니다.'
  },
  {
    id: 'implant-candidates',
    title: '임플란트 대상자',
    count: 0,
    description: '0명의 환자가 발치 후 예약이 없습니다.'
  }
]; 