import React from 'react';
import { Card, CardBody } from "@progress/kendo-react-layout";
import { ImageUpload } from 'components/common/ImageUpload';

export const LogoUploader = ({ logoImage, onUpdate }) => {
  return (
    <div className="logo-section">
      <h4 className="section-title">병원 로고</h4>
      <div className="image-upload-wrapper">
        <ImageUpload 
          title="" 
          images={logoImage} 
          onUpdate={onUpdate}
          maxImages={1} 
        />
      </div>
      <div className="image-guidelines">
        <ul>
          <li>권장 크기: 500x500 픽셀</li>
          <li>최대 파일 크기: 5MB</li>
          <li>jpg, jpeg, png, gif 형식의 이미지만 업로드 가능합니다.</li>
        </ul>
      </div>

      <style>{`
        .logo-section {
          flex: 4;
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          padding: 24px;
          transition: all 0.3s ease;
        }
        
        .logo-section:hover {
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
        
        .image-guidelines {
          margin-top: 16px;
          padding: 12px;
          background-color: #f0f7ff;
          border-radius: 8px;
          font-size: 13px;
        }
        
        .image-guidelines ul {
          margin: 0;
          padding-left: 18px;
          color: #555;
        }
        
        .image-guidelines li {
          margin-bottom: 4px;
        }
        
        .image-upload-wrapper :global(.k-card) {
          box-shadow: none !important;
          border: none !important;
          margin: 0 !important;
        }
        
        .image-upload-wrapper :global(.k-card-header) {
          display: none;
        }
      `}</style>
    </div>
  );
}; 