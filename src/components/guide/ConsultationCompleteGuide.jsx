import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

function ConsultationCompleteGuide() {
  const [modalState, setModalState] = useState({
    isOpen: false,
    imageSrc: '',
    imageAlt: ''
  });

  const openModal = (src, alt) => {
    setModalState({
      isOpen: true,
      imageSrc: src,
      imageAlt: alt
    });
  };

  const closeModal = () => {
    setModalState({
      isOpen: false,
      imageSrc: '',
      imageAlt: ''
    });
  };

  return (
    <div className="consultation-complete-guide-content-container">
      <h1 className="consultation-complete-guide-main-title" id="intro">✅ <span className="consultation-complete-guide-bold">11. 상담 완료 - 계약서 전송</span></h1>

      {/* 메인 섹션 */}
      <section className="consultation-complete-guide-section" id="overview">
        <div className="consultation-complete-guide-info-text">
          상담이 끝나면, 우측 상단의 <span className="consultation-complete-guide-highlight">[계약서 전송]</span> 버튼을 클릭하세요. 환자에게 다음 항목이 <b>홈덴 앱을 통해 자동으로 공유</b>됩니다:
        </div>

        <ul className="consultation-complete-guide-list">
          <li>상담 모멘 내용</li>
          <li>치료 비용</li>
          <li>수납 일정</li>
          <li>예상 치료 종료 시기</li>
          <li>주의사항 및 발급된 서류</li>
        </ul>

        <img 
          src="/front_resource/guide_page/treatment_completion1.png" 
          alt="상담완료 계약서 전송" 
          className="consultation-complete-guide-image clickable image-dashboard"
          onClick={() => openModal('/front_resource/guide_page/treatment_completion1.png', '상담완료 계약서 전송')}
        />
      </section>

      <ImageModal 
        isOpen={modalState.isOpen}
        imageSrc={modalState.imageSrc}
        imageAlt={modalState.imageAlt}
        onClose={closeModal}
      />
    </div>
  );
}

export default ConsultationCompleteGuide;