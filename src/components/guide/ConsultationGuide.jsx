import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

function ConsultationGuide() {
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
    <div className="consultation-guide-content-container">
      <h1 className="consultation-guide-main-title" id="intro">✅ <span className="consultation-guide-bold">6.상담하기</span></h1>

      {/* 섹션 1: 개요 */}
      <section className="consultation-guide-section" id="overview">
        <div className="consultation-guide-info-text">
          상단 메뉴에서 [상담하기]를 클릭하면, 치료계획 수립 이후 환자와의 상담 및 동의 과정을 진행할 수 있습니다.
        </div>

        <div className="consultation-guide-feature-box">
          <div className="consultation-guide-icon">📋</div>
          <span className="consultation-guide-feature-title">주요 기능</span>
        </div>
        <ul className="consultation-guide-list">
          <li>치료계획에서 확정된 치식 기반으로 자동 비용 계산</li>
          <li>환자의 치료 항목, 비용, 정성 등에 대해 동의 여부 확인 및 기록</li>
          <li>상담 전달사항 및 예요 입력 기능</li>
          <li>수납일정(납부/결제), 예상 치료 종료 시기 설정 기능</li>
          <li>계약서 관련 주의사항 및 문서 업로드/발급 기능</li>
        </ul>

        <div className="consultation-guide-sub-section">
          <div className="consultation-guide-icon-text">💬 상담 스타일에 맞게 활용하세요!</div>
          <div className="consultation-guide-note">
            치료 설명 → 재료 선택 → 최종 금액 안내까지 상담 효율에 맞춰 가며 도시를 유연하게 조절
          </div>
        </div>

        <div className="consultation-guide-check-box">
          <span className="consultation-guide-check-icon">✅</span> 가격표시 기능이란?
        </div>
        <ul className="consultation-guide-list">
          <li>치료 계획 상담 시, <b>비용이 먼저 오른쪽에 있으면</b> 환자와의 시선이 금액에만 집중할 수 있습니다.</li>
          <li>이를 방지하기 위해, 상담 초기에는 <b>가격표시를 OFF</b> 해두고 <b>치료 및 재료 설명에 집중</b>할 수 있도록 설계되었습니다.</li>
        </ul>

        <img 
          src="/front_resource/guide_page/counseling_page1.png" 
          alt="상담하기 화면" 
          className="consultation-guide-image clickable image-wide"
          onClick={() => openModal('/front_resource/guide_page/counseling_page1.png', '상담하기 화면')}
        />
      </section>

      {/* 섹션 2: 치료 재료/품선 선정 */}
      <section className="consultation-guide-section" id="materials">
        <div className="consultation-guide-step-title">① 치료 재료/옵선 선정</div>
        <ul className="consultation-guide-list">
          <li>최대 오른쪽 치료 항목 리스트에서<br/>
            예: 레진 5개 760만원, 인레이 3개 980만원, 크라운 2개 등
          </li>
          <li>이 미리에 비스 재세를 클릭하면,<br/>
            치아별로 적용할 재료의 단가를 설정하는 화이 열립니다.
          </li>
        </ul>

        <img 
          src="/front_resource/guide_page/counseling_page2.png" 
          alt="치료 재료 선택" 
          className="consultation-guide-image clickable image-dashboard"
          onClick={() => openModal('/front_resource/guide_page/counseling_page2.png', '치료 재료 선택')}
        />

        <div className="consultation-guide-step-title">② 수가표에서 재료 옵션 선택</div>
        <div className="consultation-guide-note">
          많이 참에서 각 치료 항목별로 **해당 치아 번호(번호)**의 적용할 재료을 지정합니다.
        </div>
        <ul className="consultation-guide-list">
          <li><b>부위:</b> 해당 치료가 필요한 치아 번호 자동 표시됨</li>
          <li><b>옵션:</b> 재료 선택 필드 클릭 → 드롭다운에서 재료명 선택<br/>
            (예: 지르코니라, 골드, 오스템구치봉 등)
          </li>
          <li><b>가격:</b> 자동 단가가 입력되어 있지만, 필요 시 직접 수정도 가능<br/>
            (예: 800,000 → 750,000으로 조정 가능)
          </li>
        </ul>

        <img 
          src="/front_resource/guide_page/counseling_page3.png" 
          alt="수가표 옵션 선택" 
          className="consultation-guide-image clickable image-medium"
          onClick={() => openModal('/front_resource/guide_page/counseling_page3.png', '수가표 옵션 선택')}
        />

        <div className="consultation-guide-note-box">
          <span className="consultation-guide-red-icon">✓</span> 예시:
          <ul>
            <li>크라운 1개 클릭 → 24번 치아 → 재료: 지르코니아 → 가격: 500,000원</li>
            <li>인레이 3개 클릭 → 16, 27, 34번 치아 → 재료: 하이브리드, 골드 각각 선택 가능</li>
          </ul>
        </div>

        <div className="consultation-guide-step-title">③ 일괄 선택 & 단가 조정 기능</div>
        <ul className="consultation-guide-list">
          <li>상단의 <b>[전체 선택] 클릭 시 해당 항목 내 모든 치아에 동일한 재료와 가격을 일괄 적용 기능</b></li>
          <li>선택 후 <b>우측 최상단(△▽)</b>를 눌러 가격 조정도 손쉽게 기능</li>
          <li><span className="consultation-guide-stop-icon">🚫</span> 해당 치아 항목 클릭 시 제거됨</li>
        </ul>
      </section>

      {/* 섹션 3: 상담 전 치료 치료 자료 연동 */}
      <section className="consultation-guide-section" id="treatment-data">
        <div className="consultation-guide-step-title">④ 상담 전 치료 치료 자료 연동</div>
        <ul className="consultation-guide-list">
          <li>▶ 버튼 클릭 시 해당 치료 관련 설명 영상 및 텍스트 치료 자동 표시</li>
          <li>병원에서 직접 등록한 치료 시례도 함께 노출되어 신뢰도 상승</li>
        </ul>
        
        <div className="consultation-guide-sub-section">
          <div className="consultation-guide-path-text">치료 시례 등록: 관리 {'>'} 치료 항목 및 옵션 관리 {'>'} 상세 정보</div>
        </div>

        <div className="consultation-guide-step-title">⑤ 수정 후 '저장' 필수</div>
        <div className="consultation-guide-note">
          모든 항목 저장이 끝나면 꼭 <b>'저장' 버튼을 눌러야</b> 반영됩니다.<br/>
          → 저장하지 않으면 해당 항목 변경 사항이 초기화됩니다.
        </div>

        <div className="consultation-guide-step-title">⑥ 비용 및 동의 설정</div>
        <ul className="consultation-guide-list">
          <li>전체 치료 합계와 환자가 동의한 치료만 선택팜계를 표시합니다.</li>
          <li>동의 여부에 따라 [전체동의], [부분동의]로 구분됩니다.</li>
          <li>일부 치료만 진행할 경우, 선택하지 않은 치식은 <b>회색으로 표시</b>되어 제외됩니다.</li>
          <li>최종가격은 자동 계산되며, 수기로 수정하여 할인 반영도 가능합니다.</li>
        </ul>

        <img 
          src="/front_resource/guide_page/counseling_page4.png" 
          alt="비용 및 동의 설정" 
          className="consultation-guide-image clickable image-medium"
          onClick={() => openModal('/front_resource/guide_page/counseling_page4.png', '비용 및 동의 설정')}
        />

        <img 
          src="/front_resource/guide_page/counseling_page5.png" 
          alt="최종 가격 확인" 
          className="consultation-guide-image clickable image-medium"
          onClick={() => openModal('/front_resource/guide_page/counseling_page5.png', '최종 가격 확인')}
        />
        <img 
          src="/front_resource/guide_page/counseling_page6.png" 
          alt="상담 전달사항" 
          className="consultation-guide-image clickable image-medium"
          onClick={() => openModal('/front_resource/guide_page/counseling_page6.png', '상담 전달사항')}
        />
        <div className="consultation-guide-step-title">⑦ 상담 전달사항 등록</div>
        <div className="consultation-guide-note">
          의사 또는 치위생사가 <b>환자 상담 전 반드시 전달해야 할 내용을</b> 체크박스 및 메모로 등록 기능. 의성한 합목은 <b>상담 최전에 자동으로 연동</b>되어, 실수 없이 안내 기능
        </div>

        <div className="consultation-guide-feature-box">
          <div className="consultation-guide-icon">📝</div>
          <span className="consultation-guide-feature-title">전달사항 예시</span>
        </div>
        <ul className="consultation-guide-list">
          <li>수면 치료로 진행 예정</li>
          <li>치과 공포증 있음</li>
          <li>과거 임플란트 부작용 경험 있음</li>
        </ul>

        <div className="consultation-guide-highlight-box">
          <div className="consultation-guide-icon-text">📧 작성 위치 : 치료계획수정 {'>'} 상담 전달사항에서 체크 방식으로 선택 기능</div>
          <ul className="consultation-guide-sub-list">
            <li>추가 메모가 필요한 경우, '상담 메모' 칸에 직접 입력하여 자유롭게 기록도 가능</li>
          </ul>
        </div>
        <img 
          src="/front_resource/guide_page/counseling_page7.png" 
          alt="검출 추가 기능" 
          className="consultation-guide-image clickable image-medium"
          onClick={() => openModal('/front_resource/guide_page/counseling_page7.png', '검출 추가 기능')}
        />

        <div className="consultation-guide-note-section">
          <div className="consultation-guide-icon">🏥</div>
          <span className="consultation-guide-bold"> 실시용 예시</span>
          <ul className="consultation-guide-list">
            <li>"원금경제 시 5% 할인 요청함"</li>
            <li>"시보험 청구을 서류 요청 (치아번호 필수 기재)"</li>
            <li>"앞니는 임시치료로 먼저 원함"</li>
            <li>"아이와 진료 중, 보호자(엄마) 치료 추가 희망"</li>
            <li>"기존 타치과에서 교정 진행 중 (확인 필요)"</li>
          </ul>
        </div>
      </section>

      {/* 섹션 4: 검출 추가 기능 */}
      <section className="consultation-guide-section" id="additional">
        <div className="consultation-guide-step-title">⑧ 검출 추가 기능</div>
        <div className="consultation-guide-note">
          AI 분석 결과 외에 상담 중 추가로 발요한 치료 항목이 생길 경우, 직접 사전 위에 레진, 인레이, 크라운, 임플란트 등을 수동 표시할 수 있는 기능입니다.
        </div>

        <div className="consultation-guide-tip-box">
          <div className="consultation-guide-icon">✏️</div>
          <span className="consultation-guide-bold"> 검출 추가 사용 방법</span>
        </div>
        <ol className="consultation-guide-ordered-list">
          <li>화면 상단 [검출 추가] 클릭</li>
          <li>항목 선택 (예: 레진, 인레이, 크라운, 임플란트)</li>
          <li>사진 위에 박스 그리기로 해당 부위 표시</li>
          <li>자동으로 <b>최종 치료계획에 추가됨</b></li>
        </ol>

        <div className="consultation-guide-warning-box">
          <span className="consultation-guide-warning-icon">⚠️</span> 주의! 빨간 테두리는 <span className="consultation-guide-red">'치식 설정 누락'</span> 알림입니다
          <ul className="consultation-guide-list">
            <li>검출만 추가하고 치아 번호(치식)를 선택하지 않으면,<br/>
              → 빨간 테두리로 오류 알림이 뜹니다.
            </li>
            <li>이때는 해당 항목의 <b>치식 버튼 클릭</b> → <b>해당 치아 번호 체크</b> → <b>저장</b>해 주세요!</li>
          </ul>
        </div>

        <div className="consultation-guide-tip-section">
          <div className="consultation-guide-icon">💡</div>
          <span className="consultation-guide-bold"> 실장님 TIP</span>
          <ul className="consultation-guide-list">
            <li>추가 치료나 상담 중 변경사항이 생기면, 검출 추가로 바로 반영하세요!</li>
            <li>빨간 테두리가 보이면 꼭 치식 체크가 빠진 건 없는지 확인하세요.</li>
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

export default ConsultationGuide;