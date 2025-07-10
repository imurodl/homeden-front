import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

function SmartCheckupUpload() {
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
    <div className="smart-checkup-upload-content-container">
      <h1 className="smart-checkup-upload-main-title" id="intro">✅ <span className="smart-checkup-upload-bold">1. 사진 업로드</span></h1>
      <div className="smart-checkup-upload-margin-bottom-18">
        환자가 병원에 내원하면, 다음 절차에 따라 스마트 검진을 진행할 수 있습니다.
      </div>

      {/* 홈덴 앱 사용자 절차 */}
      <section className="smart-checkup-upload-section" id="procedure">
        <div className="smart-checkup-upload-sub-title"><span className="smart-checkup-upload-green-dot">🟢</span> 홈덴 앱 사용자 절차</div>
        <div className="smart-checkup-upload-red-text">사진 촬영 먼저 → 스마트 검진 시작 순서로 진행합니다.</div>
        <ol className="smart-checkup-upload-ol">
          <li>진료실에서 치위생사가 상악 / 하악 구강 사진을 먼저 촬영</li>
          <li>이후 홈덴 앱 실행 → '나의 단골치과' 선택 → <b>해당 병원 선택</b></li>
          <li>홈화면에서 '스마트 검진' 버튼 클릭</li>
          <li>스마트 구강검진 화면에서 '시작하기' 클릭</li>
          <li>환자 또는 병원 핸드폰으로 촬영된 사진을 업로드</li>
        </ol>
      </section>

      {/* 촬영 방법 */}
      <section className="smart-checkup-upload-section" id="method">
        <div className="smart-checkup-upload-sub-title"><span className="smart-checkup-upload-icon">📸</span> 촬영 방법</div>
        <div className="smart-checkup-upload-margin-bottom-8">
          스마트 검진을 시작하기 전, 진료실에서 치위생사가 상악 / 하악 구강 사진을 먼저 촬영합니다.<br/>
          <b>촬영 기기</b>는 다음 중 하나를 사용합니다:
        </div>
        <ul className="smart-checkup-upload-list">
          <li>① 환자 본인 핸드폰으로 촬영</li>
          <li>② 병원용 핸드폰으로 촬영</li>
        </ul>
        <img 
          src="/front_resource/guide_page/photo_upload_page1.png" 
          alt="촬영 방법 1" 
          className="smart-checkup-upload-image clickable image-phone-row"
          onClick={() => openModal('/front_resource/guide_page/photo_upload_page1.png', '촬영 방법 1')}
        />
      </section>

      {/* 사진 업로드 방법 */}
      <section className="smart-checkup-upload-section" id="upload-method">
        <div className="smart-checkup-upload-sub-title"><span className="smart-checkup-upload-icon">🖼️</span> 사진 업로드 방법</div>
        <div className="smart-checkup-upload-blue-text">환자 핸드폰으로 촬영한 경우</div>
        <ol className="smart-checkup-upload-ol">
          <li>홈덴 앱 실행</li>
          <li>[스마트 검진] → [시작하기] 클릭</li>
          <li>"갤러리 업로드" 선택 → 상악 / 하악 사진 업로드</li>
        </ol>
        <img 
          src="/front_resource/guide_page/photo_upload_page2.png" 
          alt="촬영 방법 2" 
          className="smart-checkup-upload-image clickable image-phone"
          onClick={() => openModal('/front_resource/guide_page/photo_upload_page2.png', '촬영 방법 2')}
        />
        <div className="smart-checkup-upload-blue-text">병원 핸드폰으로 촬영한 경우 (홈덴 병원용 앱으로 업로드)</div>
        <ol className="smart-checkup-upload-ol">
          <li>홈덴 커넥트 병원용 앱 실행 → [이미지 업로드] 클릭</li>
          <li>구강 사진 선택 → 업로드 진행</li>
          <li>업로드 후 QR 코드 자동 생성</li>
        </ol>
        <img 
          src="/front_resource/guide_page/photo_upload_page3.png" 
          alt="환자 핸드폰 업로드" 
          className="smart-checkup-upload-image clickable image-phone-row-wide"
          onClick={() => openModal('/front_resource/guide_page/photo_upload_page3.png', '환자 핸드폰 업로드')}
        />
      </section>

      {/* 이후 환자 핸드폰에서 */}
      <section className="smart-checkup-upload-section" id="after-patient">
        <div className="smart-checkup-upload-sub-title"><span className="smart-checkup-upload-green-check">✅</span> 이후 환자 핸드폰에서</div>
        <ol className="smart-checkup-upload-ol">
          <li>홈덴 앱 실행 → [스마트 검진] → [시작하기]</li>
          <li>[QR 업로드] 선택 → 병원에서 생성한 QR 코드 스캔</li>
          <li>자동으로 사진 연동 및 업로드 완료</li>
        </ol>
        <img 
          src="/front_resource/guide_page/photo_upload_page4.png" 
          alt="QR 업로드" 
          className="smart-checkup-upload-image clickable image-phone"
          onClick={() => openModal('/front_resource/guide_page/photo_upload_page4.png', 'QR 업로드')}
        />
      </section>

      {/* 업로드 완료 시 흐름 */}
      <section className="smart-checkup-upload-section" id="flow">
        <div className="smart-checkup-upload-sub-title"><span className="smart-checkup-upload-icon">📋</span> 업로드 완료 시 흐름</div>
        <ul className="smart-checkup-upload-list">
          <li>사진 업로드가 완료되면 스마트 검진 항목이 <b>자동 등록</b>됩니다.</li>
          <li>홈덴 커넥트 '스마트 검진' 란에 환자 정보와 사진이 자동 표시됩니다.</li>
          <li>이후 검진 결과 확인, 진단, 상담, 치료계획 설정까지 연계 가능</li>
        </ul>
      </section>

      {/* 유의사항 */}
      <section className="smart-checkup-upload-section" id="caution">
        <div className="smart-checkup-upload-sub-title"><span className="smart-checkup-upload-icon">⚠️</span> 유의사항</div>
        <ul className="smart-checkup-upload-list">
          <li>사진은 <b>상악 1장, 하악 1장</b> 촬영하여 업로드 해야 검진이 원활히 진행됩니다.</li>
          <li>밝고 선명하게, 구강 구조와 치아가 명확하게 보이도록 촬영하세요.</li>
          <li>업로드 <span className="smart-checkup-upload-red">실패:</span> 잘못된 사진은 검진이 되지 않으므로 반드시 확인 후 등록해주세요.</li>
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

export default SmartCheckupUpload; 