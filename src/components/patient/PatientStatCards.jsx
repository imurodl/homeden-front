import React from 'react';

const StatsCard = ({ title, count, description, onViewList, styles }) => {
  // 카드마다 다른 색상과 아이콘 부여
  const getCardStyle = (title) => {
    switch(title) {
      case '전체 환자':
        return { 
          iconBg: '#e0e7ff',
          iconColor: '#4f46e5',
          icon: 'user',
          hoverBg: '#ede9fe'
        };
      case '신환':
        return { 
          iconBg: '#dbeafe',
          iconColor: '#3b82f6',
          icon: 'user-add',
          hoverBg: '#e0f2fe'
        };
      case '구환':
        return { 
          iconBg: '#d1fae5',
          iconColor: '#10b981',
          icon: 'user-check',
          hoverBg: '#a7f3d0'
        };
      case 'VIP 환자':
        return { 
          iconBg: '#fef3c7',
          iconColor: '#f59e0b',
          icon: 'star',
          hoverBg: '#fde68a'
        };
      case '임플란트 보험 혜택 대상':
        return { 
          iconBg: '#f3e8ff',
          iconColor: '#9333ea',
          icon: 'health',
          hoverBg: '#e9d5ff'
        };
      case '장기 미내원 환자':
        return { 
          iconBg: '#fee2e2',
          iconColor: '#ef4444',
          icon: 'calendar',
          hoverBg: '#fecaca'
        };
      case '임플란트 대상자':
        return { 
          iconBg: '#ccfbf1',
          iconColor: '#14b8a6',
          icon: 'gear',
          hoverBg: '#99f6e4'
        };
      default:
        return { 
          iconBg: '#f3f4f6',
          iconColor: '#6b7280',
          icon: 'user',
          hoverBg: '#e5e7eb'
        };
    }
  };

  const cardStyle = getCardStyle(title);
  
  return (
    <div style={{
      ...styles?.statsCard,
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      padding: '20px',
      textAlign: 'center',
      border: '1px solid #e5e7eb',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      position: 'relative',
      overflow: 'hidden'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-4px)';
      e.currentTarget.style.boxShadow = '0 10px 20px -5px rgba(0, 0, 0, 0.1)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = 'none';
    }}
    onClick={onViewList}
    >
      <div style={{
        width: '48px',
        height: '48px',
        borderRadius: '12px',
        backgroundColor: cardStyle.iconBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 12px',
        transition: 'all 0.3s ease'
      }}>
        <i className={`k-icon k-i-${cardStyle.icon}`} style={{ 
          fontSize: '24px', 
          color: cardStyle.iconColor 
        }}></i>
      </div>
      
      <h4 style={{
        ...styles?.statsTitle,
        fontSize: '0.875rem',
        fontWeight: '600',
        color: '#6b7280',
        marginBottom: '4px',
        margin: 0
      }}>
        {title}
      </h4>
      
      <div style={{
        ...styles?.statsCount,
        fontSize: '2rem',
        fontWeight: '700',
        color: '#111827',
        lineHeight: '1.2',
        marginBottom: '4px'
      }}>
        {count.toLocaleString()}
      </div>
      
      <p style={{
        ...styles?.statsDescription,
        fontSize: '0.75rem',
        color: '#9ca3af',
        margin: 0
      }}>
        {description}
      </p>
      
      {/* 호버 시 나타나는 오버레이 */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '3px',
        backgroundColor: cardStyle.iconColor,
        transform: 'scaleX(0)',
        transformOrigin: 'left',
        transition: 'transform 0.3s ease'
      }}
      className="hover-indicator" />
      
      <style>
        {`
          div:hover .hover-indicator {
            transform: scaleX(1) !important;
          }
        `}
      </style>
    </div>
  );
};

const PatientStatCards = ({ stats, styles }) => {
  const handleViewList = (statId) => {
    console.log(`Viewing list for: ${statId}`);
    // TODO: 해당 환자 목록을 필터링하여 보여주는 기능 구현
    alert(`${statId} 환자 목록 보기 기능은 추후 구현 예정입니다.`);
  };

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
      gap: '16px',
      marginBottom: '24px'
    }}>
      {stats.map((stat) => (
        <StatsCard
          key={stat.id}
          title={stat.title}
          count={stat.count}
          description={stat.description}
          onViewList={() => handleViewList(stat.id)}
          styles={styles}
        />
      ))}
    </div>
  );
};

export default PatientStatCards;