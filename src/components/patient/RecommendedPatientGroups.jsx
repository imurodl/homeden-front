import React from 'react';
import { Button } from '@progress/kendo-react-buttons';

const GroupCard = ({ title, count, description, color, icon, onClick }) => {
  const colorStyles = {
    blue: {
      bg: '#eff6ff',
      border: '#3b82f6',
      text: '#1e40af',
      iconBg: '#dbeafe',
      btnBg: '#3b82f6',
      btnHover: '#2563eb'
    },
    orange: {
      bg: '#fff7ed',
      border: '#f97316',
      text: '#c2410c',
      iconBg: '#fed7aa',
      btnBg: '#f97316',
      btnHover: '#ea580c'
    },
    purple: {
      bg: '#faf5ff',
      border: '#9333ea',
      text: '#6b21a8',
      iconBg: '#e9d5ff',
      btnBg: '#9333ea',
      btnHover: '#7c3aed'
    },
    green: {
      bg: '#f0fdf4',
      border: '#10b981',
      text: '#065f46',
      iconBg: '#d1fae5',
      btnBg: '#10b981',
      btnHover: '#059669'
    }
  };

  const style = colorStyles[color] || colorStyles.blue;

  return (
    <div style={{
      backgroundColor: style.bg,
      border: `1px solid ${style.border}30`,
      borderRadius: '12px',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      height: '100%',
      transition: 'all 0.3s ease',
      cursor: 'pointer'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-2px)';
      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = 'none';
    }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '10px',
          backgroundColor: style.iconBg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}>
          <i className={`k-icon k-i-${icon}`} style={{ 
            fontSize: '20px', 
            color: style.border 
          }}></i>
        </div>
        <div style={{ flex: 1 }}>
          <h4 style={{
            fontSize: '1rem',
            fontWeight: '700',
            color: style.text,
            margin: '0 0 4px 0',
            lineHeight: '1.4'
          }}>
            {title}
          </h4>
          <p style={{
            fontSize: '0.875rem',
            color: '#6b7280',
            margin: 0,
            lineHeight: '1.5'
          }}>
            {count}의 환자가 {description}
          </p>
        </div>
      </div>
      
      <Button
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        style={{
          backgroundColor: style.btnBg,
          color: '#ffffff',
          border: 'none',
          borderRadius: '8px',
          padding: '8px 16px',
          fontSize: '0.875rem',
          fontWeight: '600',
          marginTop: 'auto',
          transition: 'all 0.2s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = style.btnHover;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = style.btnBg;
        }}
      >
        목록 보기
      </Button>
    </div>
  );
};

const RecommendedPatientGroups = ({ onGroupClick }) => {
  const groups = [
    {
      id: 'insurance-implant',
      title: '임플란트 보험 혜택 대상',
      count: '59명',
      description: '만 65세 이상, 1년이상 미내원 상태인 임플란트 보험 적용대상자입니다.',
      color: 'blue',
      icon: 'shield'
    },
    {
      id: 'long-absent',
      title: '장기 미내원 환자',
      count: '2,239명',
      description: '2년 이상 내원하지 않았습니다.',
      color: 'orange',
      icon: 'calendar'
    },
    {
      id: 'vip',
      title: 'VIP 환자',
      count: '총 4,438명',
      description: 'VIP 등급 환자가 있습니다.',
      color: 'purple',
      icon: 'star'
    },
    {
      id: 'implant-candidate',
      title: '임플란트 대상자',
      count: '1,136명',
      description: '발치 후 예방이 없습니다.',
      color: 'green',
      icon: 'gear'
    }
  ];

  return (
    <div style={{ marginBottom: '24px' }}>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
        gap: '16px' 
      }}>
        {groups.map(group => (
          <GroupCard
            key={group.id}
            {...group}
            onClick={() => onGroupClick(group.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default RecommendedPatientGroups;