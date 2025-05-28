import React from 'react';

/**
 * 날짜 표시 컴포넌트
 */
export const DateCell = (props) => {
  const formattedDate = props.dataItem[props.field] 
    ? new Date(props.dataItem[props.field]).toLocaleDateString('ko-KR')
    : '';
  return <td>{formattedDate}</td>;
};

/**
 * 내원 여부 셀
 */
export const VisitStatusCell = (props) => {
  return (
    <td>
      {props.dataItem.has_visit ? '내원' : '비내원'}
    </td>
  );
};

/**
 * 보험 여부 셀 (있음을 강조)
 */
export const InsuranceCell = (props) => {
  if (!props.dataItem.has_insurance) {
    return <td style={{ color: '#757575' }}>없음</td>;
  }
  return (
    <td style={{ 
      backgroundColor: '#e8f5e9',
      padding: '4px'
    }}>
      <div style={{ 
        display: 'flex',
        flexDirection: 'column',
        gap: '2px'
      }}>
        <span style={{ 
          color: '#388e3c', 
          fontWeight: '500',
          fontSize: '13px'
        }}>
          있음
        </span>
        {props.dataItem.insurance_period ? 
          <span style={{ 
            fontSize: '13px', 
            color: '#388e3c'
          }}>
            ({props.dataItem.insurance_period})
          </span> : 
          null
        }
      </div>
    </td>
  );
};

/**
 * 상담 결과 셀 (라벨화)
 */
export const ConsultResultCell = (props) => {
  if (!props.dataItem.consultation_result) {
    return <td>-</td>;
  }
  
  let bgColor, textColor;
  
  switch(props.dataItem.consultation_result) {
    case '전체동의':
      bgColor = '#e8f5e9';
      textColor = '#388e3c';
      break;
    case '부분동의':
      bgColor = '#fff8e5';
      textColor = '#975a00';
      break;
    case '미동의':
      bgColor = '#ffeae5';
      textColor = '#c72600';
      break;
    default:
      bgColor = '#f5f5f5';
      textColor = '#757575';
  }
  
  return (
    <td>
      <span style={{
        backgroundColor: bgColor,
        color: textColor,
        padding: '2px 8px',
        borderRadius: '4px',
        fontWeight: '500',
        fontSize: '13px'
      }}>
        {props.dataItem.consultation_result}
      </span>
    </td>
  );
};

/**
 * 이름 셀 컴포넌트 (볼드체로 표시)
 */
export const NameCell = (props) => {
  return (
    <td style={{ fontWeight: 'bold' }}>
      {props.dataItem.name}
    </td>
  );
};

/**
 * 주의 셀 컴포넌트 (붉은색으로 표시)
 */
export const CautionCell = (props) => {
  if (!props.dataItem.caution || props.dataItem.caution === '없음') {
    return <td>-</td>;
  }
  return (
    <td style={{ color: '#d32f2f', fontWeight: '500' }}>
      {props.dataItem.caution}
    </td>
  );
};

/**
 * 치료 상태에 따른 배지 스타일 적용
 */
export const getTreatmentStatusBadge = (status) => {
  let bgColor, textColor;
  
  switch(status) {
    case '치료대기':
      bgColor = '#e8f5e9';
      textColor = '#388e3c';
      break;
    case '치료중':
      bgColor = '#e3f2fd';
      textColor = '#0d47a1';
      break;
    case '치료종결':
      bgColor = '#f8e8f9';
      textColor = '#600071';
      break;
    case '치료중단':
      bgColor = '#ffeae5';
      textColor = '#c72600';
      break;
    case '환불':
      bgColor = '#ffebee';
      textColor = '#c62828';
      break;
    default:
      bgColor = '#f5f5f5';
      textColor = '#757575';
  }
  
  return (
    <span style={{
      backgroundColor: bgColor,
      color: textColor,
      padding: '2px 6px',
      borderRadius: '4px',
      fontSize: '11px',
      fontWeight: 'bold',
      marginLeft: '8px'
    }}>
      {status}
    </span>
  );
};

/**
 * 상태 표시 컴포넌트
 */
export const StatusCell = (props) => {
  const status = props.dataItem.status;
  let statusText, statusClass;
  
  switch(status) {
    case '0':
      statusText = '문진요청';
      statusClass = 'bg-green-100 text-green-800';
      break;
    case '1':
      statusText = '작성중';
      statusClass = 'bg-yellow-100 text-yellow-800';
      break;
    case '2':
      statusText = '작성완료';
      statusClass = 'bg-purple-100 text-purple-800';
      break;
    case '3':
      statusText = '상담연결';
      statusClass = 'bg-blue-100 text-blue-800';
      break;
    default:
      statusText = '알 수 없음';
      statusClass = 'bg-gray-100 text-gray-800';
  }
  
  return (
    <td {...props.tdProps}>
      <span className={`BadgeSpan ${statusClass}`}>{statusText}</span>
    </td>
  );
}; 