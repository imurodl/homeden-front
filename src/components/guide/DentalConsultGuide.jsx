import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

function DentalConsultGuide() {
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
    <div className="dental-consult-guide-content-container">
      <h1 className="dental-consult-guide-main-title">💬 <span className="dental-consult-guide-bold">치아 상담</span></h1>
      <div className="dental-consult-guide-margin-bottom-18">
        문의 응답하기(답변대기 → 답변완료까지) 상담 요청에 대해 담당자가 답변을 작성하고, 환자와의 소통을 완료할 수 있는 기능입니다.
      </div>

      {/* 1. 치아 상담 목록 확인 */}
      <section id="list" className="dental-consult-guide-section">
        <div className="dental-consult-guide-step-title"><span className="dental-consult-guide-green-check">✅</span> 1. 치아 상담 목록 확인</div>
        <div className="dental-consult-guide-pin"><span className="dental-consult-guide-red">📍</span> 위치: 좌측 메뉴 → <b>[치아 상담]</b></div>
        <ul className="dental-consult-guide-list">
          <li>환자들이 홈덴 앱을 통해 등록한 상담 질문 목록이 표시됩니다.</li>
          <li><b>등록일, 환자명, 제목, 상태(답변대기/답변완료)</b> 등을 확인할 수 있습니다.</li>
        </ul>
        <img 
          src="/front_resource/guide_page/dental_consult_page1.png" 
          alt="치아 상담 목록" 
          className="dental-consult-guide-image clickable image-dashboard"
          onClick={() => openModal('/front_resource/guide_page/dental_consult_page1.png', '치아 상담 목록')}
        />
      </section>

      {/* 2. 답변대기 상태 상담 열기 */}
      <section id="open" className="dental-consult-guide-section">
        <div className="dental-consult-guide-step-title"><span className="dental-consult-guide-green-check">✅</span> 2. 답변대기 상태 상담 열기</div>
        <ul className="dental-consult-guide-list">
          <li>상태가 <b>답변대기</b>인 상담을 클릭하면 👉 <b>[답변하기]</b> 화면이 열립니다.</li>
        </ul>
      </section>

      {/* 3. 상담 답변 작성하기 */}
      <section id="write" className="dental-consult-guide-section">
        <div className="dental-consult-guide-step-title"><span className="dental-consult-guide-green-check">✅</span> 3. 상담 답변 작성하기</div>
        <div className="dental-consult-guide-tip-box"><span className="dental-consult-guide-tip">✏️ 답변 작성 팁:</span> 전문용어보다는 환자가 이해하기 쉬운 말로 작성 권장</div>
        <img 
          src="/front_resource/guide_page/dental_consult_page2.png" 
          alt="상담 답변 작성 화면" 
          className="dental-consult-guide-image clickable image-wide"
          onClick={() => openModal('/front_resource/guide_page/dental_consult_page2.png', '상담 답변 작성 화면')}
        />
      </section>

      {/* 4. 저장하면 상태가 답변완료로 자동 변경 */}
      <section id="complete" className="dental-consult-guide-section">
        <div className="dental-consult-guide-step-title"><span className="dental-consult-guide-green-check">✅</span> 4. 저장하면 상태가 <span className="dental-consult-guide-blue">'답변완료'</span>로 자동 변경</div>
        <ul className="dental-consult-guide-list">
          <li>하단 <b>[저장]</b> 버튼 클릭 시, 해당 상담의 상태가 → 자동으로 <b>답변완료</b>로 변경됩니다.</li>
          <li>환자는 홈덴 앱에서 실시간으로 답변 내용을 확인할 수 있으며, <span className="dental-consult-guide-red">푸시 알림</span>이 자동 전송됩니다.</li>
        </ul>
        <div className="dental-consult-guide-phone-images">
          <img 
            src="/front_resource/guide_page/dental_consult_page3.png" 
            alt="상담 답변 예시" 
            className="dental-consult-guide-image clickable image-phone"
            onClick={() => openModal('/front_resource/guide_page/dental_consult_page3.png', '상담 답변 예시')}
          />
          <img 
            src="/front_resource/guide_page/dental_consult_page4.png" 
            alt="답변완료 및 푸시알림" 
            className="dental-consult-guide-image clickable image-phone"
            onClick={() => openModal('/front_resource/guide_page/dental_consult_page4.png', '답변완료 및 푸시알림')}
          />
        </div>
      </section>

      {/* 관리 팁 */}
      <section id="tips" className="dental-consult-guide-section">
        <div className="dental-consult-guide-step-title"><span className="dental-consult-guide-green-check">✅</span> 관리 팁</div>
        <ul className="dental-consult-guide-list">
          <li>별점이 있는 상담은 환자가 <b>답변에 만족도 평가</b>를 남긴 항목입니다.</li>
          <li>답변 내용은 환자의 차트나 상담기록으로 남지 않으며, <b>문의에 대한 일회성 대응</b>에 활용됩니다.</li>
          <li>48시간 이내 답변하지 않은 문의는 자동으로 상위에 표시됩니다.</li>
        </ul>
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

export default DentalConsultGuide; 