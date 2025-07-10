import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

function PaymentScheduleGuide() {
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
    <div className="payment-schedule-guide-content-container">
      <h1 className="payment-schedule-guide-main-title" id="intro">✅ <span className="payment-schedule-guide-bold">7. 수납 일정 등록</span></h1>

      {/* 섹션 1: 개요 */}
      <section className="payment-schedule-guide-section" id="overview">
        <div className="payment-schedule-guide-info-text">
          수납 일정 등록 기능은 상담 시 환자의 결제 일정을 미리 정리해두는 항목입니다.향후 수납 계획을 병원과 환자 모두 명확히 공유할 수 있으며, 등록된 일정은 <b>홈덴 앱을 통해 자동 알림</b>으로 발송됩니다.
        </div>

        <div className="payment-schedule-guide-feature-box">
          <div className="payment-schedule-guide-icon">✏️</div>
          <span className="payment-schedule-guide-feature-title">등록 방법</span>
        </div>
        <ul className="payment-schedule-guide-list">
          <li>[일정 추가] 버튼 클릭 → 아래 정보 입력 기능:
            <ul className="payment-schedule-guide-sub-list">
              <li>일정 날짜</li>
              <li>수납 (완불/미완불)</li>
              <li>설명란에 상세 내용 기재 가능 (예: '오르토 인레이 치료' 등)</li>
              <li>결제 금액</li>
            </ul>
          </li>
        </ul>

        <img 
          src="/front_resource/guide_page/storage_schedule1.png" 
          alt="수납일정 등록 화면" 
          className="payment-schedule-guide-image clickable image-medium"
          onClick={() => openModal('/front_resource/guide_page/storage_schedule1.png', '수납일정 등록 화면')}
        />
      </section>

      {/* 섹션 2: 수정 이력 확인 */}
      <section className="payment-schedule-guide-section" id="history">
        <div className="payment-schedule-guide-step-title">⭕ 수정 이력 확인</div>
        <ul className="payment-schedule-guide-list">
          <li>[수정 이력] 버튼 클릭 시, 변경된 일정 이력 확인 기능
            <ul className="payment-schedule-guide-sub-list">
              <li>등록자, 수정자, 등록일, 수정일 모두 기록</li>
              <li>실수로 변경해도 추적 가능하므로 투명한 일정 관리 기능</li>
            </ul>
          </li>
        </ul>

        <img 
          src="/front_resource/guide_page/storage_schedule2.png" 
          alt="수정 이력 확인" 
          className="payment-schedule-guide-image clickable image-dashboard"
          onClick={() => openModal('/front_resource/guide_page/storage_schedule2.png', '수정 이력 확인')}
        />
      </section>

      {/* 섹션 3: 환자 수납 안내 노출 영역 */}
      <section className="payment-schedule-guide-section" id="patient-view">
        <div className="payment-schedule-guide-step-title">📱환자 수납 안내 노출 영역</div>
        <div className="payment-schedule-guide-info-text">
          수납 일정 저장 시, 홈덴 앱에서 환자 홈 화면 상단에 자동 노출됩니다.
        </div>
        <ul className="payment-schedule-guide-list">
          <li>별도의 알림 메시지가 아니라, 시용자가 홈앱 앱에 접속했을 때 가장 먼저 보이는 화면에서 다음 수납 관련 정보를 확인할 수 있습니다.</li>
        </ul>

        <div className="payment-schedule-guide-phone-container">
          <img 
            src="/front_resource/guide_page/storage_schedule3.png" 
            alt="환자 앱 수납 안내" 
            className="payment-schedule-guide-image clickable image-phone"
            onClick={() => openModal('/front_resource/guide_page/storage_schedule3.png', '환자 앱 수납 안내')}
          />
        </div>

        <div className="payment-schedule-guide-tip-box">
          <div className="payment-schedule-guide-icon">💡</div>
          <span className="payment-schedule-guide-bold"> TIP</span>
        </div>
        <div className="payment-schedule-guide-tip-text">
          필요 시 <b>"계약서 전송"</b> 버튼을 통해 전체 상담 내달과 합계 앱에 한번 반영할 수 있습니다. 이후 환자는 앱에서 본인의 치료 상태와 수납 정보를 한눈에 관리할 수 있습니다.
        </div>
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

export default PaymentScheduleGuide;