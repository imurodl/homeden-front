import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

function CounselingNotice() {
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
    <div className="counseling-notice-content-container">
      <h1 className="counseling-notice-main-title" id="intro">✅ <span className="counseling-notice-bold">5. 상담 전달 사항 기능 안내</span></h1>

      {/* 섹션 1 */}
      <section className="counseling-notice-section" id="overview">
        <div className="counseling-notice-info-text">
          위치: 홈덴 커넥트 {'>'} 스마트검진 {'>'} 치료계획수정 화면 (우측)
        </div>

        <div className="counseling-notice-step-title">1. 체크박스 항목 설정 방법</div>
        <div className="counseling-notice-check-item">
          ✓ 자주 사용하는 상담 전달 카테드(예: 발음, 수면 등)는 관리자 메뉴에서 사전 등록이 가능합니다.
        </div>

        <div className="counseling-notice-sub-section">
          <div className="counseling-notice-icon-text">📧 치료 등록 위치</div>
          <div className="counseling-notice-path-text">
            관리 {'>'} 의료기관 설정 관리 {'>'} 상담 전달사항 체크박스 관리
          </div>
          <div className="counseling-notice-note">
            → 업력 후 [추가] 클릭 시 자동 저장되어 치료계획 화면에서 <b>체크박스 형태로 표시</b>됩니다.
          </div>
        </div>

        <img 
          src="/front_resource/guide_page/counseling_notice1.png" 
          alt="상담 전달 사항 설정" 
          className="counseling-notice-image clickable image-dashboard"
          onClick={() => openModal('/front_resource/guide_page/counseling_notice1.png', '상담 전달 사항 설정')}
        />

        <div className="counseling-notice-step-title">2. 상담 상볼구 문구 등록</div>
        <div className="counseling-notice-check-item">
          ✓ 상담 시 자주 사용하는 문장이나 표현은 <span className="counseling-notice-highlight">상담 전달사항 상볼구 관리를</span> 통해
        </div>
        <div className="counseling-notice-indent">
          선택된 문구로 등록 가능합니다.
        </div>
      </section>

      {/* 섹션 2 */}
      <section className="counseling-notice-section" id="features">
        <div className="counseling-notice-feature-list">
          <div className="counseling-notice-icon-text">✏️ 동록된 예시:</div>
          <ul className="counseling-notice-list">
            <li>"치과 공포"</li>
            <li>"교정 관심 있음"</li>
            <li>"보호자와 상의후 결정 예정"</li>
          </ul>
        </div>

        <div className="counseling-notice-step-title">3. 직접 문구 추가 기능</div>
        <div className="counseling-notice-check-item">
          ✓ 상황에 따라 사전 문구 외의 내용을 입력할 수 있도록 [직접추가] 기능이 제공됩니다.
        </div>
        <div className="counseling-notice-note">
          입력 후 [추가] 시, 이해 칸에 자동 기록되어 <b>상담 진행 시향으로 저장</b>됩니다.
        </div>

        <img 
          src="/front_resource/guide_page/counseling_notice2.png" 
          alt="상담 상볼구 문구" 
          className="counseling-notice-image clickable image-dashboard"
          onClick={() => openModal('/front_resource/guide_page/counseling_notice2.png', '상담 상볼구 문구')}
        />

        <div className="counseling-notice-check-result">
          <span className="counseling-notice-check-icon">✔️</span> 정리
        </div>

        <table className="counseling-notice-table">
          <thead>
            <tr>
              <th>항목</th>
              <th>설명</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>체크박스</td>
              <td>발음, 수면 등 자주스는 단어 등록용</td>
            </tr>
            <tr>
              <td>상담 상볼구</td>
              <td>상담 중 미비해 쓰는 문장형 항목</td>
            </tr>
            <tr>
              <td>직접 입력</td>
              <td>개별 환자 상황에 맞는 수기 메모</td>
            </tr>
          </tbody>
        </table>

        <div className="counseling-notice-step-title">4. [저장] 클릭 후 → '상담하기' 단계로 이동</div>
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

export default CounselingNotice;