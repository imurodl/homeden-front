import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

export function ManagementHospital() {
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
    <div className="management-hospital-content-container">
      <h1 className="management-hospital-main-title">🏥 <span className="management-hospital-bold">[병원 소개 페이지 설정 가이드]</span></h1>
      <div className="management-hospital-margin-bottom-24">
        병원 이름, 연락처, 운영시간, 병원 소개문, 사진 등 환자에게 노출되는 병원 기본 정보를 설정하는 기능입니다.
      </div>

      <div className="management-hospital-display-flex-center">
        <span className="management-hospital-green-check">✅</span>
        <span>홈덴 커넥트 {'>'} <span className="management-hospital-bold">관리 {'>'} 병원 소개 관리 탭</span></span>
      </div>

      {/* 1. 병원 로고 업로드 */}
      <section id="logo" className="management-hospital-section">
        <div className="management-hospital-sub-title">① 병원 로고 업로드</div>
        <div className="management-hospital-margin-bottom-6">
          <span className="management-hospital-pin">📍</span>위치: 병원 소개 페이지 관리 {'>'} "병원 로고" 영역
        </div>
        <div className="management-hospital-margin-bottom-6 management-hospital-margin-top-6">
          <span className="management-hospital-bold">방법:</span>
        </div>
        <ol className="management-hospital-padding-28">
          <li>'파일 선택' 클릭 또는 이미지 드래그</li>
          <li>권장 크기: <span className="management-hospital-bold">500x500px</span>, 최대 <span className="management-hospital-bold">5MB</span></li>
        </ol>
      </section>

      {/* 2. 병원 소개 사진 등록 */}
      <section id="photo" className="management-hospital-section">
        <div className="management-hospital-sub-title">② 병원 소개 사진 등록</div>
        <div className="management-hospital-margin-bottom-6">
          <span className="management-hospital-pin">📍</span>위치: "병원 소개 사진" 영역
        </div>
        <div className="management-hospital-margin-bottom-6 management-hospital-margin-top-6">
          <span className="management-hospital-bold">방법:</span>
        </div>
        <ol className="management-hospital-padding-28">
          <li>병원 내부/외부 전경 사진 업로드 (최대 3장)</li>
          <li>등록된 이미지는 앱에서 환자에게 노출됨</li>
        </ol>
        <div className="management-hospital-tip-box"><span className="management-hospital-tip">📌 TIP:</span> 전후 사진, 대기실/진료실 등 신뢰감을 줄 수 있는 이미지 추천</div>
      </section>

      {/* 3. 병원 소개 문구 입력 */}
      <section id="desc" className="management-hospital-section">
        <div className="management-hospital-sub-title">③ 병원 소개 문구 입력</div>
        <div className="management-hospital-margin-bottom-6">
          <span className="management-hospital-pin">📍</span>위치: "병원 소개 문구" 항목
        </div>
        <div className="management-hospital-margin-bottom-6 management-hospital-margin-top-6">
          <span className="management-hospital-icon">📝</span>작성 예시:
        </div>
        <div className="management-hospital-centered-example-box">
          <div className="management-hospital-example-text">
            우리 아이 첫 치과, 편안하고 믿을 수 있어야 합니다.<br/>
            산본어린이치과는 소아치과 전문의 3명이 함께 진료하며,<br/>
            아이들의 마음까지 살피는 진료를 6년째 이어가고 있습니다.<br/>
            경기 서남부 지역에서 아이들이 가장 많이 찾는 치과,<br/>
            작은 치료도 신중하게, 한 번의 내원이 좋은 기억이 될 수 있도록 노력합니다.
          </div>
        </div>
        <div className="management-hospital-tip-box"><span className="management-hospital-tip">📌 TIP:</span> 첫 방문 환자가 읽는 글입니다. <span className="management-hospital-bold">신뢰 + 차별점</span> 중심으로 간단히!</div>
      </section>

      {/* 4. 진료시간/휴무일 입력 */}
      <section id="time" className="management-hospital-section">
        <div className="management-hospital-sub-title">④ 진료시간 / 휴무일 입력</div>
        <div className="management-hospital-margin-bottom-6">
          <span className="management-hospital-icon">📝</span>작성 예시:
        </div>
        <ul className="management-hospital-list">
          <li>평일: 오전 10시 ~ 오후 7시</li>
          <li>토요일: 오전 10시 ~ 오후 2시</li>
          <li>휴게시간: 오후 1시 ~ 2시</li>
          <li><span className="management-hospital-bold">휴무일:</span> 수요일, 일요일 요일별로 지정 가능</li>
        </ul>
        <div className="management-hospital-tip-box"><span className="management-hospital-tip">📌 TIP:</span> 앱에서 직접 노출되므로, 변경 시 바로 수정 필요</div>
        <img 
          src="/front_resource/guide_page/treatment_time.png" 
          alt="진료시간/휴무일 입력" 
          className="management-hospital-image clickable"
          onClick={() => openModal('/front_resource/guide_page/treatment_time.png', '진료시간/휴무일 입력')}
        />
      </section>

      {/* 5. 의료진 소개 입력 */}
      <section id="staff" className="management-hospital-section">
        <div className="management-hospital-sub-title">⑤ 의료진 소개 입력</div>
        <div className="management-hospital-margin-bottom-6">
          <span className="management-hospital-icon">✍️</span>작성 예시:
        </div>
        <div className="management-hospital-margin-10-0 management-hospital-font-bold-17">의료진 소개</div>
        <div className="management-hospital-margin-8-0">
          <span className="management-hospital-icon">🩺</span>김진우 원장 보철과 전문의
          <ul className="management-hospital-list">
            <li>서울대학교 치과대학 졸업</li>
            <li>보철과 전문의 자격 취득</li>
            <li>전) 서울○○병원 보철과 과장</li>
            <li>대한치과보철학회 정회원</li>
            <li>기능과 심미를 고려한 맞춤 보철 치료 전문</li>
          </ul>
        </div>
        <div className="management-hospital-margin-8-0">
          <span className="management-hospital-icon">🩺</span><span className="management-hospital-bold">이유진 원장</span> 구강악안면외과 전문의
          <ul className="management-hospital-list">
            <li>연세대학교 치과대학 졸업</li>
            <li>구강악안면외과 전문의 수료</li>
            <li>대한악안면성형재건외과학회 정회원</li>
            <li>사랑니 발치, 턱관절, 임플란트 수술 중심 진료</li>
          </ul>
        </div>
        <div className="management-hospital-tip-box"><span className="management-hospital-tip">📌 TIP:</span> 원장님 사진을 함께 등록하면 더 좋습니다.</div>
        <img 
          src="/front_resource/guide_page/medical_staff_intro.png" 
          alt="의료진 소개" 
          className="management-hospital-image clickable"
          onClick={() => openModal('/front_resource/guide_page/medical_staff_intro.png', '의료진 소개')}
        />
        <img 
          src="/front_resource/guide_page/medical_intro_manage.png" 
          alt="의료진 소개 관리" 
          className="management-hospital-image clickable"
          onClick={() => openModal('/front_resource/guide_page/medical_intro_manage.png', '의료진 소개 관리')}
        />
      </section>

      {/* 6. 위치 및 교통 정보 입력 */}
      <section id="location" className="management-hospital-section">
        <div className="management-hospital-sub-title">⑥ 위치 및 교통 정보 입력</div>
        <div className="management-hospital-margin-bottom-6">
          <span className="management-hospital-icon">✍️</span>작성 예시:
        </div>
        <div className="management-hospital-gray-box">
          서울 서초구 양재천로 00길 11, 2층<br />
          (건물명 예: ○○메디컬타워 2층)
<br /><br />
          🚇 지하철<br />
          3호선 양재역 6번 출구에서 도보 약 5분 거리
<br /><br />
          🚗 주차 안내<br />
          건물 내 주차장 이용 가능
        </div>
        <div className="management-hospital-tip-box"><span className="management-hospital-tip">📌 TIP:</span> 도보 & 차량 정보 둘 다 포함하면 환자 편의성이 높아집니다.</div>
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