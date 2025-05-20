import React from 'react';

/**
 * 페이지 헤더 컴포넌트
 * 
 * @param {Object} props - 컴포넌트 프로퍼티
 * @param {string} props.hospitalName - 병원 이름
 * @param {string} props.pageTitle - 페이지 제목
 * @returns {JSX.Element} 페이지 헤더 컴포넌트
 */
export const PageHeader = ({ hospitalName, pageTitle }) => {
  return (
    <div className="page-header">
      <div className="hospital-title-container">
        <h2 className="hospital-name">{hospitalName}</h2>
        <div className="hospital-divider"></div>
        <h3 className="hospital-page-title">{pageTitle}</h3>
      </div>
    </div>
  );
};

export default PageHeader; 