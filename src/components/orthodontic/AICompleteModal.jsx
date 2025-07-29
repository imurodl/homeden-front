import React from 'react';
import { Dialog } from '@progress/kendo-react-dialogs';
import { Button } from '@progress/kendo-react-buttons';
import './AICompleteModal.scss';

export const AICompleteModal = ({ isOpen, onClose, onNext }) => {
  if (!isOpen) return null;

  return (
    <Dialog
      title=""
      onClose={onClose}
      width="520px"
      className="ai-complete-modal-modern"
    >
      <div className="ai-complete-content">
        {/* 성공 애니메이션 */}
        <div className="success-animation-container">
          <div className="success-circle">
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none">
              <path 
                d="M20 6L9 17L4 12" 
                stroke="currentColor" 
                strokeWidth="3" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                className="checkmark"
              />
            </svg>
          </div>
          <div className="success-ripple ripple-1"></div>
          <div className="success-ripple ripple-2"></div>
          <div className="success-ripple ripple-3"></div>
          
          {/* 반짝이는 별 효과 */}
          <div className="sparkle sparkle-1">✨</div>
          <div className="sparkle sparkle-2">✨</div>
          <div className="sparkle sparkle-3">✨</div>
        </div>
        
        {/* 컨텐츠 */}
        <div className="complete-header">
          <h2>AI 검진이 완료되었습니다!</h2>
          <p>
            상악과 하악 사진의 AI 분석이 성공적으로 완료되었습니다.<br/>
            이제 검진 결과를 확인하고 수정할 수 있습니다.
          </p>
        </div>
        
        {/* 진행 단계 */}
        <div className="progress-steps">
          <div className="step-item completed">
            <div className="step-number">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="step-label">사진 업로드</span>
          </div>
          
          <div className="step-connector completed"></div>
          
          <div className="step-item active">
            <div className="step-number">2</div>
            <span className="step-label">AI 검진 결과</span>
          </div>
          
          <div className="step-connector"></div>
          
          <div className="step-item">
            <div className="step-number">3</div>
            <span className="step-label">검진 확인</span>
          </div>
        </div>
        
        {/* 다음 단계 안내 */}
        <div className="next-step-info">
          <div className="info-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M13 16H12V12H11M12 8H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <p>다음 단계에서는 AI가 분석한 치아 상태를 확인하고 필요시 수정할 수 있습니다.</p>
        </div>
        
        {/* 액션 버튼 */}
        <div className="action-buttons">
          <Button
            onClick={onClose}
            className="later-button"
          >
            나중에 확인
          </Button>
          <Button
            onClick={onNext}
            themeColor="primary"
            className="check-button"
          >
            검진 결과 보기
          </Button>
        </div>
      </div>
    </Dialog>
  );
};