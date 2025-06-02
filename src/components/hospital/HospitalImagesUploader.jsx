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
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
          padding: 24px;
          transition: all 0.3s ease;
          border: 1px solid #e8f5e8;
        }
        
        .intro-photos-section:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        
        .section-title {
          font-size: 18px;
          font-weight: 600;
          color: #2e7d32;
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
          background: linear-gradient(to bottom, #2e7d32, #66bb6a);
          border-radius: 4px;
        }
        
        .image-upload-wrapper {
          background: #f8fff8;
          border-radius: 8px;
          padding: 8px;
          border: 1px solid #e8f5e8;
        }
        
        .image-guidelines {
          margin-top: 16px;
          padding: 16px;
          background-color: #f1f8e9;
          border-radius: 8px;
          font-size: 13px;
          border: 1px solid #e8f5e8;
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
          border: 2px dashed #81c784 !important;
          border-radius: 8px !important;
          transition: all 0.3s ease !important;
        }
        
        .image-upload-wrapper :global(.drag-drop-zone:hover) {
          border-color: #66bb6a !important;
          background: #f8fff8 !important;
        }
        
        .image-upload-wrapper :global(.drag-drop-zone.dragging) {
          border-color: #2e7d32 !important;
          background: #e8f5e8 !important;
        }
        
        .image-upload-wrapper :global(.k-button) {
          background: #2e7d32 !important;
          border: none !important;
          border-radius: 6px !important;
          padding: 10px 20px !important;
          font-weight: 500 !important;
          transition: all 0.3s ease !important;
        }
        
        .image-upload-wrapper :global(.k-button:hover) {
          background: #1b5e20 !important;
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
        
        .image-upload-wrapper :global(.image-preview-container) {
          background: rgba(248,255,248,0.5) !important;
          border-radius: 8px !important;
          padding: 12px !important;
          margin-top: 12px !important;
        }
        
        .image-upload-wrapper :global(.image-preview-container h5) {
          color: #2e7d32 !important;
          font-weight: 600 !important;
          text-align: center !important;
          margin-bottom: 12px !important;
        }
      `}</style>
    </div>
  );
}; 