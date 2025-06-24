/**
 * OrthodonticImageUploadPanel
 *-------------------------------------------------------------------------------------------
 * 교정일기 이미지 업로드 패널
 * 부위별 라벨과 업로드 버튼이 있는 썸네일 UI
 * 스마트 검진 API 활용
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { Card, CardBody } from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { SvgIcon } from '@progress/kendo-react-common';
import { plusIcon, xIcon } from '@progress/kendo-svg-icons';
import { ImageUploader } from 'components/common/ImageUploader';
import { ShowImageImg, usePut } from 'libs';

export const OrthodonticImageUploadPanel = ({ 
  images, 
  onImageUpdate, 
  imageType = 'oral', // 'oral' or 'xray'
  editMode = true,
  currentReportType = 'checkup_result',
  checkup3Data
}) => {
  const [hoveredIndex, setHoveredIndex] = React.useState(null);

  // 스마트 검진 API 업데이트
  const { mutate: updateCheckup3Report } = usePut(
    [`updateOrthodonticImages`], 
    [], 
    0, 
    (data) => {
      console.log('이미지 업데이트 성공:', data);
    }, 
    (error) => {
      console.error('이미지 업데이트 실패:', error);
    }
  );

  // 이미지 업로드 처리 (스마트 검진 API 사용)
  const handleImageUpload = React.useCallback((index, fileId) => {
    if (fileId && onImageUpdate) {
      // 로컬 상태 업데이트
      const updatedImages = [...images];
      updatedImages[index] = {
        ...updatedImages[index],
        file_id: fileId,
        image_type: 'notEmpty'
      };
      onImageUpdate(updatedImages);
      
      // 스마트 검진 API로 업데이트
      if (checkup3Data) {
        let body = {};
        
        if (imageType === 'oral') {
          // checkup_image 업데이트
          const updatedCheckupImage = { ...checkup3Data.checkup_image };
          updatedImages.forEach(img => {
            if (img.file_id && img.filename) {
              updatedCheckupImage[img.filename] = {
                file_id: img.file_id,
                file_url: img.file_url,
                size: img.size || ''
              };
            }
          });
          
          body = {
            checkup_image: JSON.stringify(updatedCheckupImage),
            checkup_result: checkup3Data.checkup_result ? JSON.stringify(checkup3Data.checkup_result) : null,
            additional_image: checkup3Data.additional_image ? JSON.stringify(checkup3Data.additional_image) : null,
            checkup_status: checkup3Data.checkup_status === 0 ? 1 : checkup3Data.checkup_status
          };
        } else {
          // additional_image 업데이트 (X-ray)
          const updatedAdditionalImage = updatedImages
            .filter(img => img.file_id && img.file_url)
            .map(img => ({
              file_id: img.file_id,
              filename: img.filename,
              file_url: img.file_url,
              size: img.size || ''
            }));
          
          body = {
            additional_image: JSON.stringify(updatedAdditionalImage),
            checkup_result: checkup3Data.checkup_result ? JSON.stringify(checkup3Data.checkup_result) : null,
            checkup_image: checkup3Data.checkup_image ? JSON.stringify(checkup3Data.checkup_image) : null,
            checkup_status: checkup3Data.checkup_status === 0 ? 1 : checkup3Data.checkup_status
          };
        }
        
        updateCheckup3Report({ 
          url: `/v1/dentist/checkup3-report/report/checkup/${checkup3Data.id}`, 
          body 
        });
      }
    }
  }, [images, onImageUpdate, checkup3Data, imageType, updateCheckup3Report]);

  // 이미지 삭제 처리
  const handleImageDelete = React.useCallback((index) => {
    if (onImageUpdate) {
      const updatedImages = [...images];
      updatedImages[index] = {
        ...updatedImages[index],
        file_id: 0,
        file_url: null,
        image_type: 'empty'
      };
      onImageUpdate(updatedImages);
      
      // 스마트 검진 API로 업데이트
      if (checkup3Data) {
        let body = {};
        
        if (imageType === 'oral') {
          const updatedCheckupImage = { ...checkup3Data.checkup_image };
          // 삭제된 이미지 제거
          delete updatedCheckupImage[updatedImages[index].filename];
          
          body = {
            checkup_image: JSON.stringify(updatedCheckupImage),
            checkup_result: checkup3Data.checkup_result ? JSON.stringify(checkup3Data.checkup_result) : null,
            additional_image: checkup3Data.additional_image ? JSON.stringify(checkup3Data.additional_image) : null
          };
        } else {
          const updatedAdditionalImage = updatedImages
            .filter((img, idx) => idx !== index && img.file_id && img.file_url)
            .map(img => ({
              file_id: img.file_id,
              filename: img.filename,
              file_url: img.file_url,
              size: img.size || ''
            }));
          
          body = {
            additional_image: JSON.stringify(updatedAdditionalImage),
            checkup_result: checkup3Data.checkup_result ? JSON.stringify(checkup3Data.checkup_result) : null,
            checkup_image: checkup3Data.checkup_image ? JSON.stringify(checkup3Data.checkup_image) : null
          };
        }
        
        updateCheckup3Report({ 
          url: `/v1/dentist/checkup3-report/report/checkup/${checkup3Data.id}`, 
          body 
        });
      }
    }
  }, [images, onImageUpdate, checkup3Data, imageType, updateCheckup3Report]);

  return (
    <>
      <div className="orthodontic-image-grid">
        {images.map((image, index) => (
          <div 
            key={index} 
            className="image-card-wrapper"
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <Card className="image-card">
              <CardBody className="p-0">
                <div className="image-container">
                  {image.file_url ? (
                    <>
                      <ShowImageImg 
                        fileId={image.file_id}
                        filePath={image.file_url}
                        isPopup={true}
                        title={image.label}
                        style={{ 
                          width: '100%', 
                          height: '100%', 
                          objectFit: image.filename === 'cephalometric' ? 'contain' : 'cover',
                          borderRadius: '8px'
                        }}
                      />
                      {editMode && hoveredIndex === index && (
                        <Button
                          className="delete-button"
                          onClick={() => handleImageDelete(index)}
                          fillMode="flat"
                          style={{
                            position: 'absolute',
                            top: '8px',
                            right: '8px',
                            minWidth: '32px',
                            width: '32px',
                            height: '32px',
                            padding: '0',
                            backgroundColor: 'rgba(239, 68, 68, 0.9)',
                            color: 'white',
                            borderRadius: '50%',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                          }}
                        >
                          <SvgIcon icon={xIcon} size="small" />
                        </Button>
                      )}
                      {currentReportType === 'ai_report' && image.ai_detection && (
                        <div className="ai-detection-indicator">
                          <span className="detection-badge">
                            AI 검출: {image.ai_detection}개
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="empty-image-container">
                      {editMode ? (
                        <div style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <ImageUploader 
                            data={image} 
                            width="100%" 
                            height="100%" 
                            prefix={imageType === 'oral' ? 'orthodontic' : 'orthodontic-xray'} 
                            onChangeFileId={(fileId) => handleImageUpload(index, fileId)} 
                            isResize={true} 
                            resizeWidth={1500} 
                            resizeHeight={1500} 
                            resizeImageType={'PNG'} 
                            resizeImageQuality={100} 
                            resizeRotation={0} 
                            resizeOutputType={'base64'}
                          />
                        </div>
                      ) : (
                        <div style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: '#f9fafb',
                          borderRadius: '8px',
                          color: '#9ca3af',
                          fontSize: '14px'
                        }}>
                          사진 없음
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <div className="image-label">
                  <span className="label-text">{image.label}</span>
                  {image.file_url && (
                    <span className="label-status">✓</span>
                  )}
                </div>
              </CardBody>
            </Card>
          </div>
        ))}
      </div>

      <style jsx>{`
        .orthodontic-image-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          gap: 16px;
          padding: 16px;
        }

        .image-card-wrapper {
          position: relative;
        }

        .image-card {
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          overflow: hidden;
          transition: all 0.2s ease;
          height: 100%;
        }

        .image-card:hover {
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }

        .image-container {
          position: relative;
          width: 100%;
          height: 160px;
          background-color: #f9fafb;
        }

        .empty-image-container {
          width: 100%;
          height: 100%;
        }

        .empty-image-container :global(.k-button) {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background-color: #f9fafb;
          border: 2px dashed #d1d5db;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .empty-image-container :global(.k-button:hover) {
          background-color: #f3f4f6;
          border-color: #9ca3af;
        }

        .empty-image-container :global(.k-icon) {
          font-size: 48px;
          color: #6b7280;
          margin-bottom: 8px;
        }

        .empty-image-container :global(.k-button .k-button-text) {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .empty-image-container :global(.k-button .k-button-text::after) {
          content: "사진 추가";
          font-size: 14px;
          color: #6b7280;
        }

        .image-label {
          padding: 12px;
          background-color: white;
          border-top: 1px solid #f3f4f6;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .label-text {
          font-size: 14px;
          font-weight: 500;
          color: #374151;
        }

        .label-status {
          color: #10b981;
          font-size: 16px;
        }

        .ai-detection-indicator {
          position: absolute;
          bottom: 8px;
          left: 8px;
          right: 8px;
        }

        .detection-badge {
          display: inline-block;
          padding: 4px 8px;
          background-color: rgba(251, 146, 60, 0.9);
          color: white;
          font-size: 12px;
          font-weight: 500;
          border-radius: 4px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }

        @media (max-width: 768px) {
          .orthodontic-image-grid {
            grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
            gap: 12px;
            padding: 12px;
          }

          .image-container {
            height: 120px;
          }
        }
      `}</style>
    </>
  );
};