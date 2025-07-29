import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

export function QuestionnaireGuide() {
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
    <div className="questionnaire-guide-content-container">
      <h1 className="questionnaire-guide-main-title" id="link">📋 <span className="questionnaire-guide-bold">[문진 접수]</span></h1>
      <div className="questionnaire-guide-margin-bottom-18">
        환자 문진표 등록 및 확인 기능으로, 내원 전 환자의 상태와 요청사항을 미리 파악할 수 있습니다.
      </div>

      {/* 1. 문진표 링크 생성하기 */}
      <section className="questionnaire-guide-section">
        <div className="questionnaire-guide-step-title"><span className="questionnaire-guide-green-check">✅</span> 1. 문진표 링크 생성하기</div>
        <div className="questionnaire-guide-pin"><span className="questionnaire-guide-red">📍</span> 위치: 좌측 메뉴 {'>'} 문진접수 → 상단 우측 <b>[문진표 링크 생성]</b> 클릭</div>
        <img 
          src="/front_resource/guide_page/munjin_page1.png" 
          alt="문진표 링크 생성" 
          className="questionnaire-guide-image clickable image-dashboard"
          onClick={() => openModal('/front_resource/guide_page/munjin_page1.png', '문진표 링크 생성')}
        />
        <ul className="questionnaire-guide-list">
          <li>병원 고유 문진 링크와 QR코드가 표시됨</li>
          <li>환자에게 전달하는 2가지 방법:
            <ol className="questionnaire-guide-ol">
              <li><b>QR 코드 보여주기</b> (환자 스캔)</li>
              <li><b>링크 복사 후 환자에게 전송</b></li>
            </ol>
          </li>
        </ul>
        <img 
          src="/front_resource/guide_page/munjin_page2.png" 
          alt="문진표 QR코드 및 링크" 
          className="questionnaire-guide-image clickable image-qr-modal"
          onClick={() => openModal('/front_resource/guide_page/munjin_page2.png', '문진표 QR코드 및 링크')}
        />
      </section>

      {/* TIP & 2. 문진표 작성 후 업로드되면? */}
      <section className="questionnaire-guide-section" id="upload">
        <div className="questionnaire-guide-tip-box"><span className="questionnaire-guide-tip">💡 TIP</span> 환자가 병원 도착 전에 미리 작성할 수 있도록 <b>내원 예약 시 링크 문자 전송</b>을 추천합니다.</div>
        <div className="questionnaire-guide-step-title"><span className="questionnaire-guide-green-check">✅</span> 2. 환자가 문진표 작성 후 업로드되면?</div>
        <ul className="questionnaire-guide-list">
          <li>환자가 작성 완료하면, <b>자동으로 환자 목록에 등록</b>됩니다.</li>
        </ul>
      </section>

      {/* 흐름 요약 */}
      <section className="questionnaire-guide-section" id="flow">
        <div className="questionnaire-guide-sub-title"><span className="questionnaire-guide-icon">📝</span> 흐름 요약</div>
        <ol className="questionnaire-guide-ol">
          <li>문진표 링크 생성</li>
          <li>환자에게 전송 or QR 안내</li>
          <li>환자 작성 후 문진접수 환자목록에 자동 등록</li>
        </ol>
      </section>

      {/* 3. 홈덴 초대 링크 생성 */}
      <section className="questionnaire-guide-section" id="invite">
        <div className="questionnaire-guide-step-title"><span className="questionnaire-guide-green-check">✅</span> 3. 📩 홈덴 초대 링크 생성 [단골치과등록]</div>
        <div className="questionnaire-guide-margin-bottom-8">
          홈덴 커넥트에서는 환자들이 홈덴 앱을 쉽게 설치하고, 우리 병원을 단골치과로 자동 등록할 수 있는 초대 링크를 만들 수 있습니다.
        </div>
        <div className="questionnaire-guide-sub-title">초대 링크 만드는 방법</div>
        <ol className="questionnaire-guide-ol">
          <li>홈덴 커넥트 로그인</li>
          <li>좌측 메뉴에서 <b>[문진접수]</b> 클릭</li>
          <li>우측 상단의 <b>[초대 링크 생성]</b> 버튼 클릭</li>
          <li>자동으로 생성된 전용 초대 링크 복사</li>
        </ol>
        <div className="questionnaire-guide-note">복사한 링크는 문자, SNS, 홈페이지 등 어디든 붙여넣어 공유할 수 있어요!</div>
        <img 
          src="/front_resource/guide_page/munjin_page3.png" 
          alt="초대 링크 생성" 
          className="questionnaire-guide-image clickable image-table"
          onClick={() => openModal('/front_resource/guide_page/munjin_page3.png', '초대 링크 생성')}
        />
      </section>

      {/* 환자는 이 링크를 클릭하면? */}
      <section className="questionnaire-guide-section" id="patient-link">
        <div className="questionnaire-guide-sub-title"><span className="questionnaire-guide-icon">🔗</span> 환자는 이 링크를 클릭하면?</div>
        <ol className="questionnaire-guide-ol">
          <li>홈덴 앱 다운로드 페이지로 이동</li>
          <li>앱 설치 후 자동으로 우리 병원과 연결된 상태로 시작</li>
          <li>환자는 병원을 별도로 검색하거나 선택할 필요 없이, 바로 <span className="questionnaire-guide-blue">'나의 단골치과'</span>로 우리 병원이 등록됩니다!</li>
        </ol>
      </section>

      {/* Tip / 주의사항 */}
      <section className="questionnaire-guide-section" id="tip-caution">
        <div className="questionnaire-guide-step-title">💡 Tip / 주의사항</div>
        <ul className="questionnaire-guide-list">
          <li>이미 홈덴 앱이 설치되어 있는 경우, 초대 링크를 눌러도 단골치과가 자동 등록되지 않습니다.</li>
          <li>병원 삽당님이 직접 테스트하실 때, 앱이 기기에 이미 깔려 있다면 단골 등록이 되지 않아 
              오작동처럼 보일 수 있습니다. 테스트 전에는 기존 앱 삭제 후 다시 설치하거나, 다른 기기에서 
              확인하시는 것을 권장드립니다.</li>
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

export default QuestionnaireGuide; 