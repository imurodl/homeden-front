import React from 'react';
import { Button } from '@progress/kendo-react-buttons';

const StatsCard = ({ title, count, description, onViewList }) => {
  // 카드마다 다른 색상 부여
  const getCardColor = (title) => {
    switch(title) {
      case '임플란트 보험 혜택 대상':
        return { 
          bg: '#ebf8ff', 
          icon: 'dental-chair',
          color: '#3498db',
          iconBg: '#3498db'
        };
      case '장기 미내원 환자':
        return { 
          bg: '#fff5f5', 
          icon: 'calendar-x',
          color: '#e74c3c',
          iconBg: '#e74c3c'
        };
      case 'VIP 환자':
        return { 
          bg: '#fffaf0', 
          icon: 'star',
          color: '#f39c12',
          iconBg: '#f39c12'
        };
      case '임플란트 대상자':
        return { 
          bg: '#f0fff4', 
          icon: 'user-check',
          color: '#27ae60',
          iconBg: '#27ae60'
        };
      default:
        return { 
          bg: '#f7fafc', 
          icon: 'user',
          color: '#718096',
          iconBg: '#718096'
        };
    }
  };

  const cardStyle = getCardColor(title);
  
  return (
    <div className="stats-card" style={{ 
      backgroundColor: cardStyle.bg, 
      borderRadius: '6px', 
      padding: '12px',
      boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
      border: `1px solid ${cardStyle.color}20`,
      overflow: 'hidden',
      position: 'relative'
    }}>
      <div style={{ 
        position: 'absolute', 
        top: '-10px', 
        right: '-10px', 
        width: '60px', 
        height: '60px', 
        borderRadius: '50%', 
        backgroundColor: `${cardStyle.color}15`,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        opacity: 0.5
      }}>
        <i className={`k-icon k-i-${cardStyle.icon}`} style={{ fontSize: '22px', color: cardStyle.color, opacity: 0.8 }}></i>
      </div>
      
      <div style={{ marginBottom: '8px', display: 'flex', alignItems: 'center' }}>
        <div style={{ 
          width: '28px', 
          height: '28px', 
          borderRadius: '50%', 
          backgroundColor: cardStyle.iconBg, 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          marginRight: '8px'
        }}>
          <i className={`k-icon k-i-${cardStyle.icon}`} style={{ color: 'white', fontSize: '14px' }}></i>
        </div>
        <h3 style={{ 
          margin: 0, 
          fontSize: '15px', 
          fontWeight: '600', 
          color: cardStyle.color
        }}>
          {title}
        </h3>
      </div>
      
      <p style={{ 
        fontSize: '13px', 
        lineHeight: '1.4', 
        color: '#4a5568', 
        marginBottom: '10px', 
        minHeight: '50px' 
      }}>
        {description}
      </p>
      
      <Button 
        onClick={onViewList} 
        style={{ 
          backgroundColor: 'white', 
          color: cardStyle.color,
          borderColor: `${cardStyle.color}50`,
          borderRadius: '4px',
          padding: '5px 10px',
          fontSize: '12px',
          fontWeight: '500',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
        }}
      >
        <i className="k-icon k-i-list" style={{ marginRight: '5px', fontSize: '11px' }}></i>
        목록 보기
      </Button>
    </div>
  );
};

const PatientStatCards = ({ stats }) => {
  const handleViewList = (statId) => {
    console.log(`Viewing list for: ${statId}`);
    // 실제로는 이 함수가 해당 환자 목록을 보여주는 기능을 구현합니다
  };

  return (
    <div className="patient-stats-container">
      <div className="stats-cards" style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', 
        gap: '12px' 
      }}>
        {stats.map((stat) => (
          <StatsCard
            key={stat.id}
            title={stat.title}
            count={stat.count}
            description={stat.description}
            onViewList={() => handleViewList(stat.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default PatientStatCards; 