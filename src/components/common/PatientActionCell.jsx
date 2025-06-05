import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getTreatmentStatusBadge } from './PatientGridCells';

/**
 * 액션 버튼 컴포넌트
 * 상담 기록 유무에 따라 "상담하기" 또는 "상담자 이름 + 치료진행상태"를 표시합니다.
 */
export const ActionCell = (props) => {
  const navigate = useNavigate();
  const { dataItem, setSelectedPatient } = props;
  
  const handleConsultClick = () => {
    setSelectedPatient(dataItem);
    
    // 환자 ID를 URL에 포함하여 상담 상세 페이지로 이동
    navigate(`/main/consultation-detail/${dataItem.id}`);
  };
  
  return (
    <td className="k-command-cell">
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {/* 상담 버튼/정보 */}
        <div onClick={handleConsultClick} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          {dataItem.has_consultation ? (
            <>
              <span className="click-text">{dataItem.consultant}</span>
              {dataItem.treatment_status && getTreatmentStatusBadge(dataItem.treatment_status)}
            </>
          ) : (
            <span className="click-text">상담하기</span>
          )}
        </div>
      </div>
    </td>
  );
}; 