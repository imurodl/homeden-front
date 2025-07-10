import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

function TreatmentEndDateGuide() {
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
    <div className="treatment-end-date-guide-content-container">
      <h1 className="treatment-end-date-guide-main-title" id="intro">✅ <span className="treatment-end-date-guide-bold">8. 예상 치료 종료 시기</span></h1>

      {/* 메인 섹션 */}
      <section className="treatment-end-date-guide-section" id="overview">
        <ul className="treatment-end-date-guide-list">
          <li>예를 들어 임플란트 등 장기 치료 환자에게<br/>
            <b>"언제쯤 모든 치료가 완료되는지"</b> 미리 안내할 수 있는 항목
          </li>
          <li>종단 앱에서도 환자가 직접 확인 기능</li>
        </ul>

        <img 
          src="/front_resource/guide_page/treatment_end_page1.png" 
          alt="예상 치료 종료 시기" 
          className="treatment-end-date-guide-image clickable image-dashboard"
          onClick={() => openModal('/front_resource/guide_page/treatment_end_page1.png', '예상 치료 종료 시기')}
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

export default TreatmentEndDateGuide;