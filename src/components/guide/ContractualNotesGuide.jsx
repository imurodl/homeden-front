import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

function ContractualNotesGuide() {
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
    <div className="contractual-notes-guide-content-container">
      <h1 className="contractual-notes-guide-main-title" id="intro">✅ <span className="contractual-notes-guide-bold">9. 계약상 주의사항</span></h1>

      {/* 메인 섹션 */}
      <section className="contractual-notes-guide-section" id="overview">
        <ul className="contractual-notes-guide-list">
          <li>환불 및 AS 기준 등 병원 정책을 <b>관리자 설정</b>에서 사전 등록해두면 상담화면에서 자동 표시됨</li>
          <li>추가 규정의 있으면 직접 작성 후 [저장화] 버튼 클릭 시 바로 반영됨</li>
        </ul>

        <div className="contractual-notes-guide-path-box">
          <span className="contractual-notes-guide-icon">👉</span>
          <span className="contractual-notes-guide-path-text">작성 위치 : 관리 {'>'} 의료기관 설정 관리 {'>'} 계약상 주의사항 관리</span>
        </div>

        <img 
          src="/front_resource/guide_page/contractual_notes1.png" 
          alt="계약상 주의사항" 
          className="contractual-notes-guide-image clickable image-dashboard"
          onClick={() => openModal('/front_resource/guide_page/contractual_notes1.png', '계약상 주의사항')}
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

export default ContractualNotesGuide;