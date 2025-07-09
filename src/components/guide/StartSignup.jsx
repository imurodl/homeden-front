import React, { useState } from 'react';
import { ImageModal } from './ImageModal';

export const StartSignup = () => {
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
  <div className="start-signup">
    <h1 className="main-title">🖥️ 홈덴 커넥트 병원 회원가입 안내</h1>

    <section id="step1" className="section">
      <h2 className="step-title">
        <span className="checkmark">✅</span> STEP 1. 회원 유형 선택 및 기본 정보 입력
      </h2>
      <p className="description">: 홈덴 커넥트 첫 화면에서 '신규가입'을 클릭해 주세요.</p>
      
      <img 
        src="/front_resource/guide_page/homepage_guide.png" 
        alt="홈덴 커넥트 첫 화면" 
        className="image image-full clickable"
        onClick={() => openModal('/front_resource/guide_page/homepage_guide.png', '홈덴 커넥트 첫 화면')}
      />
      <ul className="list">
        <li>회원 유형 선택
          <ul className="sub-list">
            <li>의사 / 스탭(실장) / 촬영기사 중 해당 항목 클릭</li>
          </ul>
        </li>
        <li>본인 인증 후 이름, 휴대폰 번호, 이메일, 비밀번호 입력
          <ul className="sub-list">
            <li>일부 항목은 본인 인증을 통해 자동 입력됩니다.</li>
          </ul>
        </li>
      </ul>
    </section>

    <section id="step2" className="section">
      <h2 className="step-title">
        <span className="checkmark">✅</span> STEP 2. 의사 정보 및 자격 증빙 입력
      </h2>
      <ol className="numbered-list">
        <li>면허 번호 및 서명 작성</li>
        <li>프로필 사진 및 면허증 이미지 업로드</li>
      </ol>
    </section>

    <section id="step3" className="section">
      <h2 className="step-title">
        <span className="checkmark">✅</span> STEP 3. 병원(의료기관) 정보 등록
      </h2>
      <p>1. 우측 상단에 [마이페이지] → [의료기관] 클릭</p>
      <img 
        src="/front_resource/guide_page/profile_look.png" 
        alt="프로필 정보 화면" 
        className="image image-profile clickable"
        onClick={() => openModal('/front_resource/guide_page/profile_look.png', '프로필 정보 화면')}
      />
      
      <p>2. 의료기관 [신규등록] 클릭</p>
      <img 
        src="/front_resource/guide_page/medical_institution.png" 
        alt="의료기관 메뉴" 
        className="image image-medium clickable"
        onClick={() => openModal('/front_resource/guide_page/medical_institution.png', '의료기관 메뉴')}
      />
      
      
      <div className="subsection">
        <p className="subheading">3. 의료기관명 검색 및 선택</p>
        <ul className="sub-list">
          <li>병원명 입력 후 Enter 키를 눌러주세요.</li>
          <li>해당 병원이 검색이 되지 않는 경우, 직접 입력 가능</li>
        </ul>
        <img 
        src="/front_resource/guide_page/medical_management.png" 
        alt="의료기관 관리" 
        className="image image-form clickable"
        onClick={() => openModal('/front_resource/guide_page/medical_management.png', '의료기관 관리')}
      />
        <p className="note">: 의료기관 선택시 주소, 번호 등 자동으로 입력됩니다.</p>
      </div>
    </section>

    <section id="step4" className="section">
      <h2 className="step-title">4. 추가정보 입력</h2>
      <p className="description">: 요양기관번호, 이메일, 사업자등록번호 사업자등록증 파일 첨부 후 [등록] 클릭</p>
      <img 
        src="/front_resource/guide_page/add_info_institution.png" 
        alt="추가 정보 입력" 
        className="image image-form clickable"
        onClick={() => openModal('/front_resource/guide_page/add_info_institution.png', '추가 정보 입력')}
      />
    </section>

    <p id="signup-warning" className="warning">
      📌 홈덴 커넥트 가입 후, 병원 정보 및 자격 서류 제출이 완료되면 내부 관리자 검토를 통해 승인 절차가 진행됩니다.
    </p>
    <ImageModal 
      isOpen={modalState.isOpen}
      imageSrc={modalState.imageSrc}
      imageAlt={modalState.imageAlt}
      onClose={closeModal}
    />
  </div>
  );
}; 