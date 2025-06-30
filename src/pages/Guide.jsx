import React, { useState, lazy, Suspense } from 'react';

// Dynamically import all guide components
const guideComponents = {
  'start-intro': lazy(() => import('../components/guide/IntroContent').then(module => ({ default: module.IntroContent }))),
  'start-signup': lazy(() => import('../components/guide/StartSignup').then(module => ({ default: module.StartSignup }))),
  'management-members': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.ManagementMembers }))),
  'management-hospital': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.ManagementHospital }))),
  'management-treatment': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.ManagementTreatment }))),
  'management-settings': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.ManagementSettings }))),
  'questionnaire': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.Questionnaire }))),
  'consultation': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.Consultation }))),
  'smart-checkup-upload': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.SmartCheckupUpload }))),
  'smart-checkup-list': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.SmartCheckupList }))),
  'smart-checkup-edit': lazy(() => import('../components/guide/Placeholders').then(module => ({ default: module.SmartCheckupEdit }))),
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
      { id: 'smart-checkup-upload', title: '사진 업로드' },
      { id: 'smart-checkup-list', title: '스마트검진 환자목록 확인' },
      { id: 'smart-checkup-edit', title: '검진수정' },
      { id: 'smart-checkup-plan', title: '치료계획 설정' },
      { id: 'smart-checkup-notes', title: '상담 전달 사항' },
      { id: 'smart-checkup-consult', title: '상담하기' },
      { id: 'smart-checkup-payment', title: '수납 일정' },
      { id: 'smart-checkup-end-date', title: '예상 치료 종료 시기' },
      { id: 'smart-checkup-contract', title: '계약상 주의사항' },
      { id: 'smart-checkup-warranty', title: '치료보증 안내 및 발급' },
      { id: 'smart-checkup-complete', title: '상담완료·계약서 전송' }
    ]
  }
];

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
    <div style={styles.container}>
      <aside style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <h2>가이드 목록</h2>
        </div>
        <nav style={styles.nav}>
          <ul>
            {guideMenuData.map(item => (
              <li key={item.id} style={styles.navItem}>
                <div 
                  style={item.children ? styles.parentItem : styles.singleItem(activeItem === item.id)} 
                  onClick={() => item.children ? handleParentClick(item.id) : handleItemClick(item.id)}
                >
                  {item.title}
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
      <main style={styles.content}>
        <Suspense fallback={<div>Loading...</div>}>
          {renderContent()}
        </Suspense>
      </main>
    </div>
  );
};

// Styles for the main guide layout
const styles = {
  container: {
    display: 'flex',
    height: 'calc(100vh - 60px)', // Adjust 60px based on your header height
    fontFamily: 'sans-serif',
  },
  sidebar: {
    width: '280px',
    borderRight: '1px solid #e0e0e0',
    backgroundColor: '#f9fafb',
    display: 'flex',
    flexDirection: 'column',
  },
  sidebarHeader: {
    padding: '20px',
    borderBottom: '1px solid #e0e0e0',
    fontSize: '18px',
    fontWeight: '600',
  },
  nav: {
    flex: 1,
    overflowY: 'auto',
    padding: '10px 0',
  },
  navItem: {
    listStyle: 'none',
  },
  parentItem: {
    padding: '12px 20px',
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    color: '#333',
    userSelect: 'none',
  },
  singleItem: (isActive) => ({
    padding: '12px 20px',
    fontWeight: isActive ? 'bold' : 'normal',
    cursor: 'pointer',
    backgroundColor: isActive ? '#e9ecef' : 'transparent',
    color: isActive ? '#007bff' : '#333',
    borderLeft: isActive ? '3px solid #007bff' : '3px solid transparent',
    paddingLeft: '17px',
  }),
  nestedNav: {
    paddingLeft: '0',
    listStyle: 'none',
    backgroundColor: '#fff',
  },
  childItem: (isActive) => ({
    padding: '10px 20px 10px 35px',
    cursor: 'pointer',
    backgroundColor: isActive ? '#e9f7ff' : 'transparent',
    color: isActive ? '#007bff' : '#495057',
    fontWeight: isActive ? '500' : 'normal',
    borderLeft: isActive ? '3px solid #007bff' : '3px solid transparent',
    paddingLeft: '32px',
    transition: 'all 0.2s',
  }),
  arrow: (isExpanded) => ({
    transition: 'transform 0.2s',
    transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
    fontSize: '10px',
  }),
  content: {
    flex: 1,
    padding: '40px',
    overflowY: 'auto',
  }
}; 