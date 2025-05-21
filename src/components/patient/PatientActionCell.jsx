import React from 'react';
import { Button } from '@progress/kendo-react-buttons';

const PatientActionCell = (props) => {
  const { dataItem } = props;
  
  const handleDetail = () => {
    console.log('상세 정보 보기:', dataItem);
    // 실제로는 상세 페이지로 이동하는 로직 구현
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
      <div className="d-flex flex-wrap gap-1">
        <Button 
          look="flat" 
          onClick={handleDetail} 
          themeColor="info"
          style={{
            ...buttonStyle,
            backgroundColor: '#e3f2fd',
            color: '#2196f3',
            borderColor: '#bbdefb'
          }}
        >
          <i className="k-icon k-i-info" style={{ marginRight: '3px', fontSize: '12px' }}></i>
          상세
        </Button>
        <Button 
          look="flat" 
          onClick={handleMessage} 
          themeColor="warning"
          style={{
            ...buttonStyle,
            backgroundColor: '#fff8e1',
            color: '#ffc107',
            borderColor: '#ffecb3'
          }}
        >
          <i className="k-icon k-i-comment" style={{ marginRight: '3px', fontSize: '12px' }}></i>
          메시지
        </Button>
        <Button 
          look="flat" 
          onClick={handleMedicalInfo} 
          themeColor="success"
          style={{
            ...buttonStyle,
            backgroundColor: '#e8f5e9',
            color: '#4caf50',
            borderColor: '#c8e6c9'
          }}
        >
          <i className="k-icon k-i-file-txt" style={{ marginRight: '3px', fontSize: '12px' }}></i>
          문진정보
        </Button>
        <Button 
          look="flat" 
          onClick={handleConsultation} 
          themeColor="primary"
          style={{
            ...buttonStyle,
            backgroundColor: '#e1f5fe',
            color: '#03a9f4',
            borderColor: '#b3e5fc'
          }}
        >
          <i className="k-icon k-i-list-numbered" style={{ marginRight: '3px', fontSize: '12px' }}></i>
          상담관리
        </Button>
      </div>
    </td>
  );
};

export default PatientActionCell; 