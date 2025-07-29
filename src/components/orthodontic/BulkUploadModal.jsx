import React, { useState } from 'react';
import { Dialog, DialogActionsBar } from '@progress/kendo-react-dialogs';
import { Button } from '@progress/kendo-react-buttons';
import './BulkUploadModal.scss';

export const BulkUploadModal = ({ 
  isOpen, 
  onClose, 
  pendingPhotos, 
  images, 
  onAssignPhoto, 
  onApply,
  isClassifying,
  photoCategories 
}) => {
  const [dragOverType, setDragOverType] = useState(null);

  if (!isOpen) return null;

  return (
    <Dialog
      title={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <span>사진 배치하기</span>
          <Button onClick={onClose} className="cancel-button">
            취소
          </Button>
        </div>
      }
      onClose={onClose}
      width="90%"
      height="85%"
      className="bulk-upload-modal-modern"
    >
      <div className="bulk-upload-content">
        {/* 헤더 정보 섹션 */}
        <div className="upload-header-section">
          <div className="header-content">
            <div className="icon-wrapper">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="header-text">
              <h3>AI 자동 배치</h3>
              <p>
                업로드한 사진을 각 위치에 드래그하여 배치해주세요. 
                {isClassifying && <span className="ai-status">AI가 사진을 자동으로 분류하고 있습니다...</span>}
              </p>
            </div>
          </div>
        </div>

        {/* 대기중인 사진들 */}
        <div className="pending-photos-section">
          <h4>대기중인 사진</h4>
          <div className={`pending-photos-container ${pendingPhotos.filter(p => !p.assignedType).length === 0 ? 'empty' : ''}`}>
            {pendingPhotos.filter(p => !p.assignedType).length > 0 ? (
              <div className="pending-photos-grid">
                {pendingPhotos.filter(p => !p.assignedType).map(photo => (
                  <div
                    key={photo.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('photoId', photo.id)}
                    className={`pending-photo-item ${photo.aiConfidence ? 'ai-classified' : ''}`}
                  >
                    <img src={photo.preview} alt="" />
                    {photo.aiConfidence && (
                      <div className="ai-indicator">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                          <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" fill="currentColor"/>
                        </svg>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                  <path d="M9 11L12 14L22 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M21 12V19C21 20.1 20.1 21 19 21H5C3.9 21 3 20.1 3 19V5C3 3.9 3.9 3 5 3H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <p>{isClassifying ? 'AI가 사진을 분류중입니다...' : '모든 사진이 배치되었습니다'}</p>
              </div>
            )}
          </div>
        </div>

        {/* 배치 영역 */}
        <div className="placement-sections-container">
          {Object.entries(photoCategories).map(([category, categoryData]) => (
            <div key={category} className={`placement-category ${category}`}>
              <div className="category-header">
                <div className="category-icon">{categoryData.icon}</div>
                <h4>{categoryData.label}</h4>
              </div>
              <div className={`placement-grid ${category}-grid`}>
                {Object.entries(categoryData.types).map(([type, info]) => {
                  const existingImage = images[type];
                  const assignedPhoto = pendingPhotos.find(p => p.assignedType === type);
                  const hasImage = assignedPhoto || existingImage;
                  const isDragOver = dragOverType === type;
                  
                  return (
                    <div
                      key={type}
                      className={`placement-slot ${assignedPhoto?.aiConfidence ? 'ai-placed' : ''} ${isDragOver ? 'drag-over' : ''}`}
                      data-type={type}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverType(type);
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        setDragOverType(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverType(null);
                        const photoId = e.dataTransfer.getData('photoId');
                        onAssignPhoto(photoId, type);
                      }}
                    >
                      {hasImage ? (
                        <div className="slot-content has-image">
                          <img 
                            src={assignedPhoto ? assignedPhoto.preview : (existingImage.preview || existingImage.url)}
                            alt={info.label}
                          />
                          <button
                            className="remove-button"
                            onClick={() => {
                              if (assignedPhoto) {
                                onAssignPhoto(assignedPhoto.id, null);
                              }
                            }}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </button>
                          {assignedPhoto?.aiConfidence && (
                            <div className="ai-confidence">
                              AI {Math.round(assignedPhoto.aiConfidence * 100)}%
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="slot-content empty">
                          <div className="empty-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                              <path d="M21 15V19C21 20.1 20.1 21 19 21H5C3.9 21 3 20.1 3 19V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              <path d="M7 10L12 15L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              <path d="M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </div>
                          <span className="slot-label">{info.label}</span>
                          <span className="slot-hint">드래그하여 배치</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <DialogActionsBar>
        <Button 
          themeColor="primary"
          onClick={onApply}
          disabled={pendingPhotos.filter(p => p.assignedType).length === 0}
          className="apply-button"
        >
          적용하기
        </Button>
      </DialogActionsBar>
    </Dialog>
  );
};