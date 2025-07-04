import React, { useState } from 'react';
import { Button, ButtonGroup } from '@progress/kendo-react-buttons';
import PatientDetailModal from './PatientDetailModal';

const PatientActionCell = (props) => {
  const [showDetailModal, setShowDetailModal] = useState(false);
  const { dataItem } = props;
  
  const handleDetailClick = () => {
    setShowDetailModal(true);
  };

  const handleCloseModal = () => {
    setShowDetailModal(false);
  };
  
  const handleMessage = () => {
    console.log('메시지 보내기:', dataItem);
    // 실제로는 메시지 모달 표시 로직 구현
  };
  
  const handleMedicalInfo = () => {
    console.log('문진 정보 보기:', dataItem);
    // 실제로는 문진 정보 페이지로 이동하는 로직 구현
  };
  
  const handleConsultation = () => {
    console.log('상담 관리:', dataItem);
    // 실제로는 상담 관리 페이지로 이동하는 로직 구현
  };
  
  const buttonStyle = {
    fontSize: '12px',
    padding: '4px 8px',
    margin: '2px',
    borderRadius: '4px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
  };
  
  return (
    <td>
      <ButtonGroup>
        <Button
          themeColor="primary"
          fillMode="outline"
          size="small"
          onClick={handleDetailClick}
        >
          <i className="k-icon k-i-eye" style={{ marginRight: '4px' }}></i>
          상세
        </Button>
        <Button
          themeColor="primary"
          fillMode="outline"
          size="small"
        >
          <i className="k-icon k-i-edit" style={{ marginRight: '4px' }}></i>
          수정
        </Button>
        <Button
          themeColor="primary"
          fillMode="outline"
          size="small"
        >
          <i className="k-icon k-i-calendar" style={{ marginRight: '4px' }}></i>
          예약
        </Button>
      </ButtonGroup>

      {showDetailModal && (
        <PatientDetailModal
          patient={dataItem}
          onClose={handleCloseModal}
        />
      )}
    </td>
  );
};

export default PatientActionCell; 