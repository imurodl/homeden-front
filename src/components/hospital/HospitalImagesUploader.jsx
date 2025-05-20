import React from 'react';
import { Card, CardBody } from "@progress/kendo-react-layout";
import { ImageUpload } from 'components/common/ImageUpload';

export const HospitalImagesUploader = ({ images, onUpdate }) => {
  return (
    <div className="intro-photos-section">
      <h4 className="section-title">병원 소개 사진</h4>
      <div className="image-upload-wrapper">
        <ImageUpload 
          title="" 
          images={images} 
          onUpdate={onUpdate}
          maxImages={5} 
        />
      </div>
      <div className="image-guidelines">
        <ul>
          <li>병원 내/외부, 진료 환경 등의 사진</li>
          <li>고해상도 이미지 권장 (최소 1200x800)</li>
          <li>최대 5장까지 등록 가능</li>
        </ul>
      </div>

      <style>{`
        .intro-photos-section {
          flex: 6;
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          padding: 24px;
          transition: all 0.3s ease;
        }
        
        .intro-photos-section:hover {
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