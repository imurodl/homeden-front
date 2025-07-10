import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

function SmartCheckupList() {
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
    <div className="smart-checkup-list-content-container">
      <h1 className="smart-checkup-list-main-title" id="intro">✅ <span className="smart-checkup-list-bold">2. 스마트검진 환자목록 확인</span></h1>
      <div className="smart-checkup-list-margin-bottom-18">
        <span className="smart-checkup-list-pin"><span className="smart-checkup-list-red">📍</span> 위치: 좌측 메뉴 → [스마트검진] 클릭</span>
      </div>
      <ul className="smart-checkup-list-list">
        <li>환자별 <b>등록일, 검진상태, 진단금액, 상담금액, 최종비용, 담당자</b> 등이 한눈에 확인 가능</li>
        <li>원하는 조건(예: 등록일, 상담종류, 담당자별 등)으로 필터링 가능</li>
        <li>
          [작업수행] 버튼에는 검진하기, 검진수정, 상담하기, 상담수정 구분되어 있어,
          <b>클릭 시 해당 작업 화면으로 바로 이동할 수 있습니다.</b>
        </li>
      </ul>
      <img 
        src="/front_resource/guide_page/smartcheck_page1.png" 
        alt="스마트검진 환자목록 화면" 
        className="smart-checkup-list-image clickable image-dashboard"
        onClick={() => openModal('/front_resource/guide_page/smartcheck_page1.png', '스마트검진 환자목록 화면')}
      />
      <ImageModal 
        isOpen={modalState.isOpen}
        imageSrc={modalState.imageSrc}
        imageAlt={modalState.imageAlt}
        onClose={closeModal}
      />
    </div>
  );
}

export default SmartCheckupList; 