import React from 'react';
import { EditItem } from 'components/management/EditItem';

export const IntroContentEditor = ({ data, onUpdate }) => {
  const handleUpdate = (content) => {
    console.log('[IntroContentEditor] EditItem에서 받은 content:', content);
    onUpdate(content);
  };

  return (
    <div className="intro-editor-section">
      <h4 className="section-title">병원 소개 내용</h4>
      <div className="section-wrapper editor-wrapper">
        <EditItem 
          title="" 
          data={data} 
          onUpdate={handleUpdate}
          showSaveButton={false}
        />
      </div>
      <div className="section-guidelines">
        <ul>
          <li>병원의 역사, 철학, 주요 특징 등을 자유롭게 작성해주세요.</li>
          <li>환자들이 병원에 대해 더 잘 이해하고 신뢰를 가질 수 있도록 상세하고 친절하게 작성하는 것이 좋습니다.</li>
          <li>가독성을 높이기 위해 문단 나누기, 글머리 기호 등을 적절히 활용하세요.</li>
        </ul>
      </div>

      <style>{`
        .intro-editor-section {
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          padding: 24px;
          transition: all 0.3s ease;
        }
        
        .intro-editor-section:hover {
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
        }
        
        .section-title {
          font-size: 18px;
          font-weight: 600;
          color: #1976d2;
          margin-bottom: 16px;
          position: relative;
          padding-left: 12px;
        }
        
        .section-title:before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          height: 100%;
          width: 4px;
          background: linear-gradient(to bottom, #1976d2, #64b5f6);
          border-radius: 4px;
        }
        
        .editor-wrapper :global(.k-card) {
          box-shadow: none !important;
          border: none !important;
          margin: 0 !important;
        }
        
        .editor-wrapper :global(.k-card-header) {
          display: none;
        }
        
        .section-guidelines {
          margin-top: 16px;
          padding: 12px;
          background-color: #f0f7ff;
          border-radius: 8px;
          font-size: 13px;
        }
        
        .section-guidelines ul {
          margin: 0;
          padding-left: 18px;
          color: #555;
        }
        
        .section-guidelines li {
          margin-bottom: 4px;
        }
      `}</style>
    </div>
  );
}; 