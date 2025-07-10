import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

function TreatmentPlanGuide() {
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
    <div className="treatment-plan-guide-content-container">
      <h1 className="treatment-plan-guide-main-title" id="intro">✅ <span className="treatment-plan-guide-bold">4. 치료계획 설정</span></h1>

      {/* 기본 정보 및 안내 */}
      <section className="treatment-plan-guide-section" id="overview">
        <div className="treatment-plan-guide-info-text">
          상단 메뉴에서 <span className="treatment-plan-guide-highlight">[치료계획수정]</span> 클릭 → AI 분석 결과 기반의 치료항목과 치식이 자동 로딩됩니다.
        </div>
        <div className="treatment-plan-guide-warning-box">
          ⚠️ 원장님께서 검증한 항목은 치아번호가 입력되어 있으나, 구강내 촬영만으로 인해 <span className="treatment-plan-guide-red">수정이 필요한 경우도 있음</span>
        </div>

        <div className="treatment-plan-guide-step-title">치료 항목 및 치식 확인</div>
        <ul className="treatment-plan-guide-list">
          <li><b>항목 숫자 방식:</b> 치통 감지된 치료 치식 번호가 표시됩니다.<br/>
            → 예: 레진 5개일 경우, 5개의 치식 번호가 나열됨
          </li>
          <li><b>오른쪽 회색 항목 방식:</b> 해당 치료 항목과 치통 제외된 개수가 표시됩니다.</li>
        </ul>

        <div className="treatment-plan-guide-step-title">오류 알림 (빨간 테두리)</div>
        <ul className="treatment-plan-guide-list">
          <li>항목에 빨간색 테두리가 생기면 <b>치식 입력 개수와 치통 감지 개수가 불일치</b>한 경우입니다.</li>
          <li>숫자 박스를 클릭하여 치아 번호를 정확히 입력해 주세요.<br/>
            → 치식 번호은 입력에서 클릭으로 간단하게 수정 가능<br/>
            → 입력 완료 후 반드시 [저장] 클릭!
          </li>
        </ul>
        
        <img 
          src="/front_resource/guide_page/treatment_plan_page1.png" 
          alt="치료계획 설정 화면" 
          className="treatment-plan-guide-image clickable image-medium"
          onClick={() => openModal('/front_resource/guide_page/treatment_plan_page1.png', '치료계획 설정 화면')}
        />
      </section>

      {/* 치료계획 입력 */}
      <section className="treatment-plan-guide-section" id="input">
        <img 
          src="/front_resource/guide_page/treatment_plan_page2.png" 
          alt="검진예약 달력 및 치료계획" 
          className="treatment-plan-guide-image clickable image-medium"
          onClick={() => openModal('/front_resource/guide_page/treatment_plan_page2.png', '검진예약 달력 및 치료계획')}
        />
        <img 
          src="/front_resource/guide_page/treatment_plan_page3.png" 
          alt="치료항목 추가" 
          className="treatment-plan-guide-image clickable image-medium"
          onClick={() => openModal('/front_resource/guide_page/treatment_plan_page3.png', '치료항목 추가')}
        />
      </section>

      {/* 치료 항목 추가 방법 */}
      <section className="treatment-plan-guide-section" id="add-treatment">
        <div className="treatment-plan-guide-step-title">치료 항목 추가 방법</div>
        
        <div className="treatment-plan-guide-question">📝 치료항목은 어떻게 추가하나요?</div>
        <ul className="treatment-plan-guide-list">
          <li>치료계획 설정 화면의 상단 드롭다운 메뉴에서 [치료항목 추가] 버튼을 클릭하여 미리 등록된 치료항목 리스트가 가나다순으로 정렬되어 표시됩니다.</li>
          <li><b>방법 ①:</b> 상단 드롭다운 메뉴에서 치료항목 추가 클릭 → 원하는 항목 선택</li>
        </ul>
        <img 
          src="/front_resource/guide_page/treatment_plan_page4.png" 
          alt="치료항목 추가" 
          className="treatment-plan-guide-image clickable image-medium"
          onClick={() => openModal('/front_resource/guide_page/treatment_plan_page3.png', '치료항목 추가')}
        />
        <img 
          src="/front_resource/guide_page/treatment_plan_page5.png" 
          alt="치료항목 추가" 
          className="treatment-plan-guide-image clickable image-medium"
          onClick={() => openModal('/front_resource/guide_page/treatment_plan_page3.png', '치료항목 추가')}
        />
      </section>

      {/* 방법 2 */}
      <section className="treatment-plan-guide-section" id="method2">
        <ul className="treatment-plan-guide-list">
          <li><b>방법 ②:</b> 항목 옆 [+] 버튼 클릭<br/>
            → 예: 임플란트 옆 + 버튼을 누르면 자동으로 페이지 항목 추가됨
          </li>
        </ul>

        <img 
          src="/front_resource/guide_page/treatment_plan_page6.png" 
          alt="치료항목 추가 방법 2" 
          className="treatment-plan-guide-image clickable image-medium"
          onClick={() => openModal('/front_resource/guide_page/treatment_plan_page4.png', '치료항목 추가 방법 2')}
        />

         <img 
          src="/front_resource/guide_page/treatment_plan_page7.png" 
          alt="치료항목 추가 방법 2" 
          className="treatment-plan-guide-image clickable image-medium"
          onClick={() => openModal('/front_resource/guide_page/treatment_plan_page4.png', '치료항목 추가 방법 2')}
        />
      </section>

      {/* 주의사항 및 세분화 항목 요청 */}
      <section className="treatment-plan-guide-section" id="notes">
        <div className="treatment-plan-guide-step-title">주의사항 & 세분화 항목 요청</div>
        <ul className="treatment-plan-guide-list">
          <li>AI가 감지된 치식은 자동 입력되지만, 구강 내 상황에 따라 <b>치과의사가 수동 수정 필요할 수 있음</b></li>
          <li><b>저장 후에야 치료계획이 확정</b>되며, 다음 단계(상담/수납)로 연동됩니다.</li>
        </ul>
        
        <div className="treatment-plan-guide-note-box">
          <span className="treatment-plan-guide-plus-icon">➕</span> <b>새로운 치료항목이 필요한 경우?</b>
          <ul>
            <li>현재 목록에 없는 치료 항목은 관리자에게 요청해 주세요.</li>
            <li>요청이 접수되면 내부 검토 후 반영됩니다.</li>
          </ul>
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

export default TreatmentPlanGuide;