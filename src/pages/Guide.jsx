import React, { useState, lazy, Suspense } from 'react';

// Dynamically import all guide components
const guideComponents = {
  'start-intro': lazy(() => import('../components/guide/IntroContent').then(module => ({ default: module.IntroContent }))),
  'start-signup': lazy(() => import('../components/guide/StartSignup').then(module => ({ default: module.StartSignup }))),
  'management-members': lazy(() => import('../components/guide/ManagementMembers').then(module => ({ default: module.ManagementMembers }))),
  'management-hospital': lazy(() => import('../components/guide/ManagementHospital').then(module => ({ default: module.ManagementHospital }))),
  'management-treatment': lazy(() => import('../components/guide/ManagementTreatment').then(module => ({ default: module.ManagementTreatment }))),
  'management-settings': lazy(() => import('../components/guide/ManagementSettings').then(module => ({ default: module.ManagementSettings }))),
  'questionnaire': lazy(() => import('../components/guide/QuestionnaireGuide').then(module => ({ default: module.QuestionnaireGuide }))),
  'consultation': lazy(() => import('../components/guide/DentalConsultGuide').then(module => ({ default: module.default }))),
  'smart-checkup-upload': lazy(() => import('../components/guide/SmartCheckupUpload').then(module => ({ default: module.default }))),
  'smart-checkup-list': lazy(() => import('../components/guide/SmartCheckupList').then(module => ({ default: module.default }))),
  'smart-checkup-edit': lazy(() => import('../components/guide/SmartCheckupEdit').then(module => ({ default: module.default }))),
  'smart-checkup-plan': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.SmartCheckupPlan }))),
  'smart-checkup-notes': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.SmartCheckupNotes }))),
  'smart-checkup-consult': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.SmartCheckupConsult }))),
  'smart-checkup-payment': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.SmartCheckupPayment }))),
  'smart-checkup-end-date': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.SmartCheckupEndDate }))),
  'smart-checkup-contract': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.SmartCheckupContract }))),
  'smart-checkup-warranty': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.SmartCheckupWarranty }))),
  'smart-checkup-complete': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.SmartCheckupComplete }))),
};

// Guide menu data structure
const guideMenuData = [
  {
    id: 'start',
    title: '설치/시작',
    children: [
      { id: 'start-intro', title: '홈덴 커넥트 소개' },
      { id: 'start-signup', title: '회원가입 안내' }
    ]
  },
  {
    id: 'management',
    title: '관리',
    children: [
      { id: 'management-members', title: '소속멤버관리' },
      { id: 'management-hospital', title: '병원 소개 관리' },
      { id: 'management-treatment', title: '치료 항목 및 옵션 관리' },
      { id: 'management-settings', title: '의료기관 설정 관리' }
    ]
  },
  { id: 'questionnaire', title: '문진' },
  { id: 'consultation', title: '치아 상담' },
  {
    id: 'smart-checkup',
    title: '스마트 검진',
    children: [
      { id: 'smart-checkup-upload', title: '1. 사진 업로드' },
      { id: 'smart-checkup-list', title: '2. 스마트검진 환자목록 확인' },
      { id: 'smart-checkup-edit', title: '3. 검진수정' },
      { id: 'smart-checkup-plan', title: '4. 치료계획 설정' },
      { id: 'smart-checkup-notes', title: '5. 상담 전달 사항' },
      { id: 'smart-checkup-consult', title: '6. 상담하기' },
      { id: 'smart-checkup-payment', title: '7. 수납 일정' },
      { id: 'smart-checkup-end-date', title: '8. 예상 치료 종료 시기' },
      { id: 'smart-checkup-contract', title: '9. 계약상 주의사항' },
      { id: 'smart-checkup-warranty', title: '10. 치료보증 안내 및 발급' },
      { id: 'smart-checkup-complete', title: '11. 상담완료·계약서 전송' }
    ]
  }
];

// Table of Contents for IntroContent
const introToc = [
  { id: 'what-is-homden', text: '🔍 홈덴 & 홈덴 커넥트란?' },
  { id: 'main-features', text: '💡 홈덴 커넥트 주요 기능' },
  { id: 'pricing', text: '💰 유료 기능 안내' },
];

// Table of Contents for StartSignup
const signupToc = [
  { id: 'step1', text: 'STEP 1. 회원 유형 선택 및 기본 정보 입력' },
  { id: 'step2', text: 'STEP 2. 의사 정보 및 자격 증빙 입력' },
  { id: 'step3', text: 'STEP 3. 병원(의료기관) 정보 등록' },
  { id: 'step4', text: 'STEP 4. 추가정보 입력' },
];

// Table of Contents for ManagementMembers
const membersToc = [
  { id: 'request', text: '1. 신규 소속 요청 방법' },
  { id: 'list', text: '2. 병원에서 소속 멤버 목록 확인' },
  { id: 'detail', text: '3. 멤버 상세 정보 확인 및 관리자 권한 부여' },
  { id: 'warning', text: '주의사항' },
];

// Table of Contents for ManagementHospital
const hospitalToc = [
  { id: 'logo', text: '① 병원 로고 업로드' },
  { id: 'photo', text: '② 병원 소개 사진 등록' },
  { id: 'desc', text: '③ 병원 소개 문구 입력' },
  { id: 'time', text: '④ 진료시간/휴무일 입력' },
  { id: 'staff', text: '⑤ 의료진 소개 입력' },
  { id: 'location', text: '⑥ 위치 및 교통 정보 입력' },
];

// Table of Contents for ManagementTreatment
const treatmentToc = [
  { id: 'item', text: '① 치료 항목 선택' },
  { id: 'detail', text: '② 치료 상세 정보 입력' },
  { id: 'option', text: '③ 치료 옵션 설정' },
  { id: 'media', text: '④ 이미지 & 영상 추가' },
  { id: 'save', text: '⑤ 저장하기' },
];

// Table of Contents for ManagementSettings
const settingsToc = [
  { id: 'checkbox', text: '1. 상담 전달사항 체크박스 관리' },
  { id: 'phrase', text: '2. 상담 전달사항 상용구 관리' },
  { id: 'contract', text: '3. 계약상 주의사항 관리' },
];

// Table of Contents for Questionnaire
const questionnaireToc = [
  { id: 'link', text: '1. 문진표 링크 생성하기' },
  { id: 'upload', text: '2. 문진표 작성 후 업로드되면?' },
  { id: 'flow', text: '흐름 요약' },
  { id: 'invite', text: '3. 홈덴 초대 링크 생성' },
  { id: 'patient-link', text: '환자는 이 링크를 클릭하면?' },
];

// Table of Contents for Dental Consultation
const consultationToc = [
  { id: 'list', text: '1. 치아 상담 목록 확인' },
  { id: 'open', text: '2. 답변대기 상태 상담 열기' },
  { id: 'write', text: '3. 상담 답변 작성하기' },
  { id: 'complete', text: "4. 저장하면 상태가 '답변완료'로 자동 변경" },
];

// Table of Contents for SmartCheckupUpload
const smartCheckupUploadToc = [
  { id: 'intro', text: '1. 사진 업로드' },
  { id: 'procedure', text: '홈덴 앱 사용자 절차' },
  { id: 'method', text: '촬영 방법' },
  { id: 'upload-method', text: '사진 업로드 방법' },
  { id: 'after-patient', text: '이후 환자 핸드폰에서' },
  { id: 'flow', text: '업로드 완료 시 흐름' },
  { id: 'caution', text: '유의사항' },
];

// Table of Contents for SmartCheckupList
const smartCheckupListToc = [
  { id: 'intro', text: '스마트검진 환자목록 확인' },
];

// Table of Contents for SmartCheckupEdit
const smartCheckupEditToc = [
  { id: 'intro', text: '3. 검진수정' },
  // { id: 'screen', text: '화면 구성' },
  // { id: 'tools', text: '도구 기능' },
  // { id: 'treatment-type', text: '치료 유형 설정' },
  // { id: 'materials', text: '치료 자료 보기 및 항목별 설명' },
  // { id: 'after-diagnosis', text: '진단 이후 프로세스' },
];

function scrollToAnchor(id) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// Main Guide Component
export const Guide = () => {
  const [activeItem, setActiveItem] = useState('start-intro');
  const [expandedItems, setExpandedItems] = useState(['start', 'management', 'smart-checkup']);

  const handleItemClick = (id) => {
    setActiveItem(id);
  };

  const handleParentClick = (id) => {
    setExpandedItems(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const renderContent = () => {
    const Component = guideComponents[activeItem];
    return Component ? <Component /> : <div><h1>Welcome to the User Guide</h1><p>Please select a topic from the menu.</p></div>;
  };
  
  return (
    <div style={styles.outerContainer}>
      <div style={styles.container}>
        {/* Left: Menu */}
        <aside style={styles.sidebar}>
          <div style={styles.sidebarHeader}>
            <div style={styles.headerContent}>
              <h2 style={styles.headerTitle}>가이드 목록</h2>
            </div>
          </div>
          <nav style={styles.nav}>
            <ul style={styles.navList}>
              {guideMenuData.map(item => (
                <li key={item.id} style={styles.navItem}>
                  <div 
                    style={item.children ? styles.parentItem : styles.singleItem(activeItem === item.id)} 
                    onClick={() => item.children ? handleParentClick(item.id) : handleItemClick(item.id)}
                  >
                    <span style={styles.itemText}>{item.title}</span>
                    {item.children && <span style={styles.arrow(expandedItems.includes(item.id))}>▼</span>}
                  </div>
                  {item.children && expandedItems.includes(item.id) && (
                    <ul style={styles.nestedNav}>
                      {item.children.map(child => (
                        <li 
                          key={child.id} 
                          style={styles.childItem(activeItem === child.id)} 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleItemClick(child.id);
                          }}
                        >
                          {child.title}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        {/* Center: Content */}
        <main style={styles.content}>
          <div style={styles.contentWrapper}>
            <Suspense fallback={<div style={styles.loading}>Loading...</div>}>
              {renderContent()}
            </Suspense>
          </div>
        </main>
        {/* Right: TOC (for all guide pages with content) */}
        {(activeItem === 'start-intro' || activeItem === 'start-signup' || activeItem === 'management-members' || activeItem === 'management-hospital' || activeItem === 'management-treatment' || activeItem === 'management-settings' || activeItem === 'questionnaire' || activeItem === 'consultation' || activeItem === 'smart-checkup-upload' || activeItem === 'smart-checkup-list' || activeItem === 'smart-checkup-edit') && (
          <aside style={styles.tocSidebar}>
            <div style={styles.tocHeader}>콘텐츠</div>
            <nav>
              <ul style={styles.tocList}>
                {(activeItem === 'start-intro' ? introToc :
                  activeItem === 'start-signup' ? signupToc :
                  activeItem === 'management-members' ? membersToc :
                  activeItem === 'management-hospital' ? hospitalToc :
                  activeItem === 'management-treatment' ? treatmentToc :
                  activeItem === 'management-settings' ? settingsToc :
                  activeItem === 'questionnaire' ? questionnaireToc :
                  activeItem === 'consultation' ? consultationToc :
                  activeItem === 'smart-checkup-upload' ? smartCheckupUploadToc :
                  activeItem === 'smart-checkup-list' ? smartCheckupListToc :
                  smartCheckupEditToc).map(item => (
                  <li
                    key={item.id}
                    style={{ ...styles.tocItem, ...(item.level === 2 ? styles.tocItemSub : {}) }}
                    onClick={() => scrollToAnchor(item.id)}
                  >
                    {item.text}
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        )}
      </div>
    </div>
  );
};

// Styles for the main guide layout
const styles = {
  outerContainer: {
    width: '100%',
    minHeight: '100vh',
    background: '#fff',
    display: 'block',
  },
  container: {
    display: 'flex',
    maxWidth: '1400px',
    margin: '0 auto',
    minHeight: '100vh',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    backgroundColor: '#ffffff',
    boxSizing: 'border-box',
  },
  sidebar: {
    width: '320px',
    borderRight: '1px solid #e5e7eb',
    backgroundColor: '#f8fafc',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '2px 0 8px rgba(0, 0, 0, 0.05)',
  },
  sidebarHeader: {
    padding: '32px 24px 24px',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: '#ffffff',
  },
  headerContent: {
    textAlign: 'center',
  },
  headerTitle: {
    fontSize: '28px',
    fontWeight: '700',
    margin: '0 0 8px 0',
    color: '#1f2937',
    letterSpacing: '-0.025em',
  },
  headerSubtitle: {
    fontSize: '14px',
    color: '#6b7280',
    margin: '0',
    fontWeight: '400',
  },
  nav: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px 0',
  },
  navList: {
    margin: '0',
    padding: '0',
    listStyle: 'none',
  },
  navItem: {
    listStyle: 'none',
    margin: '0',
  },
  parentItem: {
    padding: '0',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    color: '#374151',
    userSelect: 'none',
    fontSize: '15px',
    borderBottom: '1px solid #f3f4f6',
    transition: 'all 0.2s ease',
  },
  singleItem: (isActive) => ({
    padding: '12px 0',
    fontWeight: isActive ? '600' : '500',
    cursor: 'pointer',
    backgroundColor: isActive ? '#eff6ff' : 'transparent',
    color: isActive ? '#2563eb' : '#374151',
    borderLeft: isActive ? '4px solid #2563eb' : '4px solid transparent',
    fontSize: '15px',
    transition: 'all 0.2s ease',
  }),
  nestedNav: {
    margin: '0',
    padding: '0',
    listStyle: 'none',
    backgroundColor: '#ffffff',
    borderTop: '1px solid #f3f4f6',
  },
  childItem: (isActive) => ({
    padding: '12px 24px 12px 48px',
    cursor: 'pointer',
    backgroundColor: isActive ? '#eff6ff' : 'transparent',
    color: isActive ? '#2563eb' : '#6b7280',
    fontWeight: isActive ? '500' : '400',
    borderLeft: isActive ? '4px solid #2563eb' : '4px solid transparent',
    fontSize: '14px',
    transition: 'all 0.2s ease',
    borderBottom: '1px solid #f9fafb',
  }),
  arrow: (isExpanded) => ({
    transition: 'transform 0.2s ease',
    transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
    fontSize: '12px',
    color: '#9ca3af',
    marginRight: '16px',
  }),
  content: {
    flex: 1,
    padding: '0',
    overflowY: 'auto',
    backgroundColor: '#ffffff',
  },
  contentWrapper: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '48px 32px',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '200px',
    fontSize: '16px',
    color: '#6b7280',
  },
  itemText: {
    flex: '1',
    padding: '16px 24px',
    fontWeight: 'inherit',
    cursor: 'pointer',
    color: 'inherit',
    userSelect: 'none',
    transition: 'all 0.2s ease',
  },
  tocSidebar: {
    width: '260px',
    minWidth: '200px',
    background: '#fcfcfd',
    borderLeft: '1px solid #e5e7eb',
    padding: '32px 24px',
    position: 'sticky',
    top: 0,
    height: '100vh',
    boxShadow: '-2px 0 8px rgba(0,0,0,0.03)',
    display: 'flex',
    flexDirection: 'column',
  },
  tocHeader: {
    fontWeight: '700',
    fontSize: '15px',
    letterSpacing: '0.08em',
    color: '#22223b',
    marginBottom: '18px',
  },
  tocList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  tocItem: {
    fontSize: '15px',
    color: '#4b5563',
    marginBottom: '10px',
    cursor: 'pointer',
    padding: '4px 0',
    borderRadius: '4px',
    transition: 'background 0.15s',
  },
  tocItemSub: {
    fontSize: '14px',
    color: '#6b7280',
    marginLeft: '18px',
  },
}; 