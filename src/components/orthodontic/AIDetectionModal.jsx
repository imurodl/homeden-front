import React from 'react';
import { Dialog } from '@progress/kendo-react-dialogs';
import './AIDetectionModal.scss';

export const AIDetectionModal = ({ isOpen, detectionProgress, hasMaxilla, hasMandible }) => {
  if (!isOpen) return null;

  const getProgressPercentage = (status) => {
    if (status === 'completed') return 100;
    if (status === 'detecting') return 70;
    if (status === 'failed') return 100;
    return 0;
  };

  const getStatusText = (status) => {
    if (status === 'completed') return '완료';
    if (status === 'failed') return '실패';
    if (status === 'detecting') return '분석중';
    return '대기중';
  };

  const getStatusColor = (status) => {
    if (status === 'completed') return '#10b981';
    if (status === 'failed') return '#ef4444';
    if (status === 'detecting') return '#3b82f6';
    return '#9ca3af';
  };

  return (
    <Dialog
      title=""
      closable={false}
      width="480px"
      className="ai-detection-modal-modern"
    >
      <div className="ai-detection-content">
        {/* 메인 애니메이션 */}
        <div className="ai-animation-container">
          <div className="ai-brain-icon">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C13.6569 2 15 3.34315 15 5C15 5.55228 14.7761 6.05228 14.4142 6.41421C14.0523 6.77614 13.5523 7 13 7H11C10.4477 7 9.94772 6.77614 9.58579 6.41421C9.22386 6.05228 9 5.55228 9 5C9 3.34315 10.3431 2 12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 7V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 2C10.3431 2 9 3.34315 9 5C9 5.55228 8.77614 6.05228 8.41421 6.41421C8.05228 6.77614 7.55228 7 7 7H5C4.44772 7 3.94772 6.77614 3.58579 6.41421C3.22386 6.05228 3 5.55228 3 5C3 3.34315 4.34315 2 6 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 2C13.6569 2 15 3.34315 15 5C15 5.55228 15.2239 6.05228 15.5858 6.41421C15.9477 6.77614 16.4477 7 17 7H19C19.5523 7 20.0523 6.77614 20.4142 6.41421C20.7761 6.05228 21 5.55228 21 5C21 3.34315 19.6569 2 18 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M9 13C9 11.3431 7.65685 10 6 10C4.34315 10 3 11.3431 3 13C3 14.6569 4.34315 16 6 16C7.65685 16 9 14.6569 9 13Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M15 13C15 11.3431 16.3431 10 18 10C19.6569 10 21 11.3431 21 13C21 14.6569 19.6569 16 18 16C16.3431 16 15 14.6569 15 13Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M9 13H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 16V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          
          <div className="rotating-ring ring-1"></div>
          <div className="rotating-ring ring-2"></div>
          <div className="pulse-effect"></div>
        </div>
        
        {/* 제목 */}
        <div className="detection-header">
          <h2>AI 검진 진행 중</h2>
          <p>치아 상태를 정밀하게 분석하고 있습니다</p>
        </div>
        
        {/* 진행 상태 */}
        <div className="progress-section">
          {hasMaxilla && (
            <div className="progress-item">
              <div className="progress-header">
                <div className="progress-label">
                  <span className="tooth-icon upper">🦷</span>
                  <span>상악</span>
                </div>
                <span 
                  className="progress-status"
                  style={{ color: getStatusColor(detectionProgress.upper) }}
                >
                  {getStatusText(detectionProgress.upper)}
                </span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-track">
                  <div 
                    className="progress-bar-fill"
                    style={{
                      width: `${getProgressPercentage(detectionProgress.upper)}%`,
                      background: getStatusColor(detectionProgress.upper)
                    }}
                  >
                    <div className="progress-glow"></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {hasMandible && (
            <div className="progress-item">
              <div className="progress-header">
                <div className="progress-label">
                  <span className="tooth-icon lower">🦷</span>
                  <span>하악</span>
                </div>
                <span 
                  className="progress-status"
                  style={{ color: getStatusColor(detectionProgress.lower) }}
                >
                  {getStatusText(detectionProgress.lower)}
                </span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-track">
                  <div 
                    className="progress-bar-fill"
                    style={{
                      width: `${getProgressPercentage(detectionProgress.lower)}%`,
                      background: getStatusColor(detectionProgress.lower)
                    }}
                  >
                    <div className="progress-glow"></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* 안내 메시지 */}
        <div className="detection-footer">
          <div className="loading-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <p>잠시만 기다려 주세요</p>
        </div>
      </div>
    </Dialog>
  );
};