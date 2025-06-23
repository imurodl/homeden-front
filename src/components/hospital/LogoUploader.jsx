import React from 'react';
import { Card, CardBody } from "@progress/kendo-react-layout";
import { ImageUpload } from 'components/common/ImageUpload';

export const LogoUploader = ({ logoImage, onUpdate }) => {
  return (
    <div className="logo-uploader-section">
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
        .logo-uploader-section {
          flex: 4;
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
          padding: 24px;
          transition: all 0.3s ease;
          border: 1px solid #e6effd;
        }
        
        .logo-uploader-section:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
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
        
        .image-upload-wrapper {
          background: #f8faff;
          border-radius: 8px;
          padding: 8px;
          border: 1px solid #e3f2fd;
        }
        
        .image-guidelines {
          margin-top: 16px;
          padding: 16px;
          background-color: #f0f7ff;
          border-radius: 8px;
          font-size: 13px;
          border: 1px solid #e3f2fd;
        }
        
        .image-guidelines ul {
          margin: 0;
          padding-left: 18px;
          color: #555;
        }
        
        .image-guidelines li {
          margin-bottom: 6px;
          line-height: 1.5;
        }
        
        .image-upload-wrapper :global(.k-card) {
          box-shadow: none !important;
          border: none !important;
          margin: 0 !important;
          border-radius: 8px !important;
        }
        
        .image-upload-wrapper :global(.k-card-header) {
          display: none;
        }
        
        .image-upload-wrapper :global(.drag-drop-zone) {
          background: #ffffff !important;
          border: 2px dashed #90caf9 !important;
          border-radius: 8px !important;
          transition: all 0.3s ease !important;
        }
        
        .image-upload-wrapper :global(.drag-drop-zone:hover) {
          border-color: #42a5f5 !important;
          background: #f8faff !important;
        }
        
        .image-upload-wrapper :global(.drag-drop-zone.dragging) {
          border-color: #1976d2 !important;
          background: #e3f2fd !important;
        }
        
        .image-upload-wrapper :global(.k-button) {
          background: #1976d2 !important;
          border: none !important;
          border-radius: 6px !important;
          padding: 10px 20px !important;
          font-weight: 500 !important;
          transition: all 0.3s ease !important;
        }
        
        .image-upload-wrapper :global(.k-button:hover) {
          background: #1565c0 !important;
          transform: translateY(-1px) !important;
        }
        
        .image-upload-wrapper :global(.preview-image) {
          border-radius: 8px !important;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1) !important;
          transition: all 0.3s ease !important;
        }
        
        .image-upload-wrapper :global(.preview-image:hover) {
          box-shadow: 0 4px 12px rgba(0,0,0,0.15) !important;
        }
      `}</style>
    </div>
  );
}; 