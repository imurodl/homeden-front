import React from 'react';
import { PatientDetailCards } from './PatientDetailCards';

/**
 * 확장된 환자 행 컴포넌트
 * 환자 상세 정보를 보여주는 확장 행을 렌더링합니다.
 */
export const ExpandedPatientRow = ({ dataItem }) => {
  return (
    <tr className="expanded-row">
      <td colSpan={13}>
        <PatientDetailCards patient={dataItem} />
      </td>
    </tr>
  );
};

/**
 * 환자 행 렌더링 로직
 * 기본 행과 확장된 행을 조건부로 렌더링합니다.
 */
export const patientRowRender = (trElement, props, expandedPatientId, selectedPatient, setExpandedPatientId, setSelectedPatient) => {
  const trProps = { ...trElement.props };
  const dataItem = props.dataItem;
  
  const isExpanded = dataItem.id === expandedPatientId;
  
  return (
    <React.Fragment>
      {React.cloneElement(trElement, { ...trProps })}
      {isExpanded && <ExpandedPatientRow dataItem={dataItem} />}
    </React.Fragment>
  );
};

/**
 * 상세 버튼 셀 컴포넌트
 * 행 확장/축소를 위한 버튼을 제공합니다.
 */
export const DetailButtonCell = (props) => {
  const { expandedPatientId, setExpandedPatientId, setSelectedPatient } = props;
  
  const handleDetailClick = () => {
    // 이미 확장된 행인 경우 축소, 아닌 경우 확장
    setExpandedPatientId(expandedPatientId === props.dataItem.id ? null : props.dataItem.id);
    setSelectedPatient(props.dataItem);
  };
  
  return (
    <td className="k-command-cell">
      <span 
        className="click-text" 
        onClick={handleDetailClick} 
        style={{ cursor: 'pointer' }}
      >
        {expandedPatientId === props.dataItem.id ? '접기' : '상세'}
      </span>
    </td>
  );
}; 