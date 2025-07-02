import React, { useState, lazy, Suspense } from 'react';

// Dynamically import all guide components
const guideComponents = {
  'start-intro': lazy(() => import('../components/guide/IntroContent').then(module => ({ default: module.IntroContent }))),
  'start-signup': lazy(() => import('../components/guide/StartSignup').then(module => ({ default: module.StartSignup }))),
  'management-members': lazy(() => import('../components/guide/ManagementMembers').then(module => ({ default: module.ManagementMembers }))),
  'management-hospital': lazy(() => import('../components/guide/ManagementHospital').then(module => ({ default: module.ManagementHospital }))),
  'management-treatment': lazy(() => import('../components/guide/ManagementTreatment').then(module => ({ default: module.ManagementTreatment }))),
  'management-settings': lazy(() => import('../components/guide/ManagementSettings').then(module => ({ default: module.ManagementSettings }))),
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

// Table of Contents for IntroContent
const introToc = [
  { id: 'what-is-homden', text: '🔍 홈덴 & 홈덴 커넥트란?' },
  { id: 'main-features', text: '💡 홈덴 커넥트 주요 기능' },
  { id: 'pricing', text: '💰 유료 기능 안내' },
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
        {/* Right: TOC (only for start-intro) */}
        {activeItem === 'start-intro' && (
          <aside style={styles.tocSidebar}>
            <div style={styles.tocHeader}>콘텐츠</div>
            <nav>
              <ul style={styles.tocList}>
                {introToc.map(item => (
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