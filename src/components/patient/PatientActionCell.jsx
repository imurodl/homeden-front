import React, { useState } from 'react';
import { Button, ButtonGroup } from '@progress/kendo-react-buttons';
import PatientDetailModal from './PatientDetailModal';

const PatientActionCell = (props) => {
  const [showDetailModal, setShowDetailModal] = useState(false);
  const { dataItem, styles } = props;
  
  const handleDetailClick = () => {
    setShowDetailModal(true);
  };

  const handleCloseModal = () => {
    setShowDetailModal(false);
  };
  
  const handleMessage = () => {
    console.log('메시지 보내기:', dataItem);
    // TODO: 메시지 모달 표시 로직 구현
    alert('메시지 기능은 추후 구현 예정입니다.');
  };
  
  const handleConsultation = () => {
    console.log('상담 관리:', dataItem);
    // TODO: 상담 관리 페이지로 이동하는 로직 구현
    alert('상담 관리 기능은 추후 구현 예정입니다.');
  };
  
  return (
    <td style={{ padding: '8px' }}>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
        <Button
          onClick={handleDetailClick}
          style={{
            ...styles?.actionButton?.base,
            ...styles?.actionButton?.detail,
            padding: '6px 12px',
            fontSize: '0.75rem',
            fontWeight: '600',
            borderRadius: '6px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s ease',
            border: 'none',
            cursor: 'pointer',
            backgroundColor: '#e0e7ff',
            color: '#4f46e5'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#c7d2fe';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#e0e7ff';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <i className="k-icon k-i-eye" style={{ fontSize: '14px' }}></i>
          상세
        </Button>
        
        <Button
          onClick={handleMessage}
          style={{
            ...styles?.actionButton?.base,
            ...styles?.actionButton?.message,
            padding: '6px 12px',
            fontSize: '0.75rem',
            fontWeight: '600',
            borderRadius: '6px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s ease',
            border: 'none',
            cursor: 'pointer',
            backgroundColor: '#d1fae5',
            color: '#059669'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#a7f3d0';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#d1fae5';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <i className="k-icon k-i-email" style={{ fontSize: '14px' }}></i>
          메시지
        </Button>
        
        <Button
          onClick={handleConsultation}
          style={{
            ...styles?.actionButton?.base,
            ...styles?.actionButton?.consultation,
            padding: '6px 12px',
            fontSize: '0.75rem',
            fontWeight: '600',
            borderRadius: '6px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s ease',
            border: 'none',
            cursor: 'pointer',
            backgroundColor: '#fef3c7',
            color: '#d97706'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#fde68a';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#fef3c7';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <i className="k-icon k-i-comment" style={{ fontSize: '14px' }}></i>
          상담
        </Button>
      </div>

      {showDetailModal && (
        <PatientDetailModal
          patient={dataItem}
          onClose={handleCloseModal}
          styles={styles}
        />
      )}
    </td>
  );
};

export default PatientActionCell;