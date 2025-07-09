import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

export function ManagementMembers() {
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
    <div className="management-members-content-container">
      <h1 className="management-members-main-title">👥 <span className="management-members-bold">[소속 멤버 관리] 사용자 가이드</span></h1>
      <div className="management-members-margin-bottom-32">
        HomeDen Connect의 <span className="management-members-bold">"소속 멤버 관리"</span> 기능은 병원별 사용자(의사, <span className="management-members-red">상담자</span>, 실장 등)의 소속 및 권한을 효율적으로 관리할 수 있는 기능입니다.
      </div>

      {/* 1. 신규 소속 요청 방법 */}
      <section id="request" className="management-members-section">
        <div className="management-members-step-title"><span className="management-members-green-check">✅</span> <span className="management-members-bold">1. 신규 소속 요청 방법</span></div>
        <div className="management-members-plus-note">➕ 선생님이 먼저 '소속 요청' 해주세요</div>
        <ul className="management-members-list">
          <li><span className="management-members-blue">홈덴 커넥트</span>에 회원가입 후 로그인</li>
          <li>상단 메뉴 <span className="management-members-bold">[의료기관]</span> 클릭</li>
          <li>병원 이름을 검색해서, <span className="management-members-bold">우측의 [소속요청]</span> 버튼을 눌러주세요.</li>
        </ul>
        <div className="management-members-check-note">✔ 내가 우리 병원 소속이라는 걸 먼저 알려주는 과정입니다.</div>
        <img 
          src="/front_resource/guide_page/medical_institution_add.png" 
          alt="신규 소속 요청 방법" 
          className="management-members-image image-table clickable"
          onClick={() => openModal('/front_resource/guide_page/medical_institution_add.png', '신규 소속 요청 방법')}
        />
      </section>

      {/* 2. 병원에서 소속 멤버 목록 확인 */}
      <section id="list" className="management-members-section">
        <div className="management-members-step-title"><span className="management-members-green-check">✅</span> <span className="management-members-bold">2. 병원에서 소속 멤버 목록 확인</span></div>
        <div className="management-members-plus-note">➕ 원장님이 로그인해서 '승인'해 주세요</div>
        <ul className="management-members-list">
          <li>병원에서 사용하는 <span className="management-members-bold">원장님 계정</span>으로 로그인</li>
          <li>좌측 메뉴에서 <span className="management-members-bold">[관리(톱니바퀴)] → [소속 멤버 관리]</span> 클릭</li>
          <li>'가입대기' 상태로 표시된 실장님을 찾아 <span className="management-members-bold">[승인]</span> 버튼을 눌러주시면 연결 완료!</li>
        </ul>
        <img 
          src="/front_resource/guide_page/medical_institution_management.png" 
          alt="병원에서 소속 멤버 목록 확인" 
          className="management-members-image image-table clickable"
          onClick={() => openModal('/front_resource/guide_page/medical_institution_management.png', '병원에서 소속 멤버 목록 확인')}
        />
      </section>

      {/* 3. 멤버 상세 정보 확인 및 관리자 권한 부여 */}
      <section id="detail" className="management-members-section">
        <div className="management-members-step-title"><span className="management-members-green-check">✅</span> <span className="management-members-bold">3. 멤버 상세 정보 확인 및 관리자 권한 부여</span></div>
        <ul className="management-members-list">
          <li>멤버 이름 왼쪽의 <span className="management-members-bold">[+ 버튼]</span> 클릭 시 상세 정보 확인 가능</li>
          <li>프로필, 이름, 번호, 권한 상태 등 표시</li>
          <li>하단의 <span className="management-members-bold">[관리자 권한 부여]</span> 버튼 클릭 시 해당 멤버에게 관리자 권한 부여 가능</li>
        </ul>
        <div className="management-members-pin-note">📌 관리자 권한자만 병원 설정, 멤버 승인, 소속관리 등 가능</div>
        <img 
          src="/front_resource/guide_page/medical_inquiry_management.png" 
          alt="멤버 상세 정보 확인 및 관리자 권한 부여" 
          className="management-members-image image-member-detail clickable"
          onClick={() => openModal('/front_resource/guide_page/medical_inquiry_management.png', '멤버 상세 정보 확인 및 관리자 권한 부여')}
        />
      </section>

      {/* 주의사항 */}
      <section id="warning" className="management-members-warning-section">
        <div className="management-members-warning-title"><span>⚠️</span> <span className="management-members-bold">주의사항</span></div>
        <ul className="management-members-warning-list">
          <li>권한은 <span className="management-members-bold">일반 → 관리자</span>만 가능하며, <span className="management-members-bold">관리자 → 일반</span>으로는 직접 변경 불가
            <ul className="management-members-warning-sub-list">
              <li>잘못 지정된 권한 변경은 시스템 관리자에게 별도 요청 필요</li>
            </ul>
          </li>
          <li>소속된 병원의 멤버(관리자/의사/실장)는 병원 측에서 소속 해제할 수 없음
            <ul className="management-members-warning-sub-list">
              <li>퇴사자 등 정리가 필요한 경우 추후 관리자 기능 개선 예정</li>
            </ul>
          </li>
          <li>단, 치위생사(실장/상담사) 권한 계정은 <span className="management-members-bold">[소속 의료기관]</span> 탭에서 본인이 소속탈퇴 가능
            <ul className="management-members-warning-sub-list">
              <li>경로: 내 정보 → 의료기관 → 소속 의료기관 탭 → <span className="management-members-bold">[소속탈퇴]</span> 버튼 클릭</li>
              <li>탈퇴 즉시 해당 병원과의 연동이 종료되며, 다시 소속요청 필요함</li>
            </ul>
          </li>
        </ul>
        <img 
          src="/front_resource/guide_page/medical_institution_manag.png" 
          alt="주의사항" 
          className="management-members-image image-table clickable"
          onClick={() => openModal('/front_resource/guide_page/medical_institution_manag.png', '주의사항')}
        />
      </section>

      <div id="info" className="management-members-info">
        <span className="management-members-green-check">✅</span>
        이 가이드는 HomeDen Connect 내 소속 멤버 설정 및 승인 절차를 쉽게 이해하고, 병원 내 인력 관리가 원활하게 이루어지도록 돕기 위한 목적입니다.
      </div>
      <ImageModal 
        isOpen={modalState.isOpen}
        imageSrc={modalState.imageSrc}
        imageAlt={modalState.imageAlt}
        onClose={closeModal}
      />
    </div>
  );
}