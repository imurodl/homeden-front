/**
 * PatientInfoCard
 * 환자 기본 정보를 표시하는 카드 컴포넌트
 * 환자의 개인정보, 의료정보, 설문답변 등을 시각적으로 표현
 */
import React from 'react';
import { Card, CardBody } from "@progress/kendo-react-layout";
import { SvgIcon } from '@progress/kendo-react-common';
import { userIcon } from '@progress/kendo-svg-icons';
import {
  InfoIcon, CalendarIcon, WalkingIcon, BullseyeIcon, ShieldIcon,
  HeartIcon, PillsIcon, SyringeIcon, WarningIcon
} from 'components/icons/Icons';

// 날짜 형식화 함수
const formatDate = (date) => {
  if (!date) return '';
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return '';
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(dateObj);
  } catch (error) {
    return '';
  }
};

const PatientInfoCard = ({ patient }) => {
  if (!patient) return null;

  return (
    <Card style={{ 
      background: '#ffffff',
      marginBottom: '12px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      borderRadius: '12px',
      border: '1px solid #e5e7eb',
      overflow: 'hidden'
    }}>
      {/* 헤더 섹션 - 그라디언트 배경 */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '16px',
        color: 'white'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ 
            width: '56px', 
            height: '56px',
            background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.1) 100%)',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
          }}>
            <SvgIcon icon={userIcon} size="xlarge" style={{ color: '#ffffff' }} />
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '22px', fontWeight: '700', margin: 0, marginBottom: '4px' }}>
              {patient.name || '-'}
            </h2>
            <p style={{ fontSize: '14px', opacity: 0.9, margin: 0 }}>
              {patient.birthday ? new Date().getFullYear() - new Date(patient.birthday).getFullYear() : '-'}세 • 
              {patient.gender === 1 ? '남성' : '여성'} • 
              {patient.phoneNumber || '-'}
            </p>
          </div>
        </div>
      </div>

      <CardBody style={{ padding: '20px' }}>
        {/* 기본 정보 그리드 */}
        <div style={{ marginBottom: '20px' }}>
          <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '16px', display: 'flex', alignItems: 'center' }}>
            <InfoIcon size={18} style={{ marginRight: '8px' }} />
            기본 정보
          </h4>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
            gap: '12px'
          }}>
            {/* 등록일 */}
            <InfoCard 
              bgColor="#f3f4f6"
              borderColor="#e5e7eb"
              icon={<CalendarIcon />}
              label="등록일"
              labelColor="#6b7280"
              value={patient.created ? formatDate(patient.created) : '-'}
              valueColor="#111827"
            />
            
            {/* 내원경로 */}
            <InfoCard 
              bgColor="#fef3c7"
              borderColor="#fde68a"
              icon={<WalkingIcon />}
              label="내원경로"
              labelColor="#92400e"
              value={patient.answers?.find(a => a.id === 'q13')?.answer || '-'}
              valueColor="#78350f"
            />
            
            {/* 내원목적 */}
            <InfoCard 
              bgColor="#dbeafe"
              borderColor="#93c5fd"
              icon={<BullseyeIcon />}
              label="내원목적"
              labelColor="#1e3a8a"
              value={patient.answers?.find(a => a.id === 'q11')?.answer || '-'}
              valueColor="#1e40af"
            />
            
            {/* 보험 */}
            <InfoCard 
              bgColor={patient.answers?.find(a => a.id === 'q6')?.answer === '가입했어요' ? '#d1fae5' : '#fee2e2'}
              borderColor={patient.answers?.find(a => a.id === 'q6')?.answer === '가입했어요' ? '#6ee7b7' : '#fca5a5'}
              icon={<ShieldIcon />}
              label="보험"
              labelColor={patient.answers?.find(a => a.id === 'q6')?.answer === '가입했어요' ? '#065f46' : '#991b1b'}
              value={
                <>
                  {patient.answers?.find(a => a.id === 'q6')?.answer === '가입했어요' ? '가입' : '미가입'}
                  {patient.answers?.find(a => a.id === 'q7')?.answer && ` (${patient.answers.find(a => a.id === 'q7').answer})`}
                </>
              }
              valueColor={patient.answers?.find(a => a.id === 'q6')?.answer === '가입했어요' ? '#047857' : '#dc2626'}
            />
          </div>
        </div>
        
        {/* 의료 정보 */}
        <div>
          <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '16px', display: 'flex', alignItems: 'center' }}>
            <HeartIcon size={18} style={{ marginRight: '8px' }} />
            의료 정보
          </h4>
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '12px'
          }}>
            {/* 전신질환 */}
            <MedicalInfoCard 
              bgColor="#fef2f2"
              borderColor="#fecaca"
              decorColor="rgba(239, 68, 68, 0.1)"
              icon={<PillsIcon />}
              label="전신질환"
              labelColor="#7f1d1d"
              value={patient.answers?.find(a => a.id === 'q19')?.answer?.[0] || '특이사항 없음'}
              valueColor="#991b1b"
            />
            
            {/* 복용약물 */}
            <MedicalInfoCard 
              bgColor="#f0fdf4"
              borderColor="#bbf7d0"
              decorColor="rgba(34, 197, 94, 0.1)"
              icon={<SyringeIcon />}
              label="복용약물"
              labelColor="#14532d"
              value={patient.answers?.find(a => a.id === 'q18')?.answer?.[0] || '복용약물 없음'}
              valueColor="#166534"
            />
            
            {/* 알레르기 */}
            <MedicalInfoCard 
              bgColor="#fff7ed"
              borderColor="#fed7aa"
              decorColor="rgba(251, 146, 60, 0.1)"
              icon={<WarningIcon />}
              label="알레르기"
              labelColor="#7c2d12"
              value={patient.answers?.find(a => a.id === 'q20')?.answer?.[0] || '없음'}
              valueColor="#9a3412"
            />
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

// 기본 정보 카드 컴포넌트
const InfoCard = ({ bgColor, borderColor, icon, label, labelColor, value, valueColor }) => (
  <div style={{ 
    backgroundColor: bgColor,
    borderRadius: '8px',
    padding: '12px 16px',
    border: `1px solid ${borderColor}`,
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '80px' }}>
      {React.cloneElement(icon, { size: 16 })}
      <span style={{ fontSize: '14px', color: labelColor, fontWeight: '600' }}>
        {label}
      </span>
    </div>
    <span style={{ fontSize: '15px', fontWeight: '700', color: valueColor }}>
      {value}
    </span>
  </div>
);

// 의료 정보 카드 컴포넌트
const MedicalInfoCard = ({ bgColor, borderColor, decorColor, icon, label, labelColor, value, valueColor }) => (
  <div style={{ 
    backgroundColor: bgColor,
    borderRadius: '8px',
    padding: '12px 16px',
    border: `1px solid ${borderColor}`,
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  }}>
    <div style={{
      position: 'absolute',
      top: '-20px',
      right: '-20px',
      width: '60px',
      height: '60px',
      borderRadius: '50%',
      background: decorColor
    }}></div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '90px', position: 'relative', zIndex: 1 }}>
      {React.cloneElement(icon, { size: 16 })}
      <span style={{ fontSize: '14px', color: labelColor, fontWeight: '600' }}>
        {label}
      </span>
    </div>
    <span style={{ fontSize: '15px', fontWeight: '700', color: valueColor, position: 'relative', zIndex: 1 }}>
      {value}
    </span>
  </div>
);

export default PatientInfoCard;