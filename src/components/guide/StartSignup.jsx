import React from 'react';

export const StartSignup = () => (
  <div style={styles.contentContainer}>
    <h1 style={styles.mainTitle}>🖥️ 홈덴 커넥트 병원 회원가입 안내</h1>

    <section id="step1" style={styles.section}>
      <h2 style={styles.stepTitle}>
        <span style={styles.checkmark}>✅</span> STEP 1. 회원 유형 선택 및 기본 정보 입력
      </h2>
      <p style={styles.description}>: 홈덴 커넥트 첫 화면에서 '신규가입'을 클릭해 주세요.</p>
      
      <img 
        src="/front_resource/guide_page/homepage_guide.png" 
        alt="홈덴 커넥트 첫 화면" 
        style={styles.image}
      />
      <ul style={styles.list}>
        <li>회원 유형 선택
          <ul style={styles.subList}>
            <li>의사 / 스탭(실장) / 촬영기사 중 해당 항목 클릭</li>
          </ul>
        </li>
        <li>본인 인증 후 이름, 휴대폰 번호, 이메일, 비밀번호 입력
          <ul style={styles.subList}>
            <li>일부 항목은 본인 인증을 통해 자동 입력됩니다.</li>
          </ul>
        </li>
      </ul>
    </section>

    <section id="step2" style={styles.section}>
      <h2 style={styles.stepTitle}>
        <span style={styles.checkmark}>✅</span> STEP 2. 의사 정보 및 자격 증빙 입력
      </h2>
      <ol style={styles.numberedList}>
        <li>면허 번호 및 서명 작성</li>
        <li>프로필 사진 및 면허증 이미지 업로드</li>
      </ol>
      <p style={styles.redText}>제출 후 가입 완료 - 수정되야 할 부분 있음(주민번호 삭제필요)</p>
      <img 
        src="/front_resource/guide_page/profile_create.png" 
        alt="프로필 생성 화면" 
        style={styles.image}
      />
    </section>

    <section id="step3" style={styles.section}>
      <h2 style={styles.stepTitle}>
        <span style={styles.checkmark}>✅</span> STEP 3. 병원(의료기관) 정보 등록
      </h2>
      <p>1. 우측 상단에 [마이페이지] → [의료기관] 클릭</p>
      <img 
        src="/front_resource/guide_page/profile_look.png" 
        alt="프로필 정보 화면" 
        style={styles.image}
      />
      
      <p>2. 의료기관 [신규등록] 클릭</p>
      <img 
        src="/front_resource/guide_page/medical_institution.png" 
        alt="의료기관 메뉴" 
        style={styles.image}
      />
      
      
      <div style={styles.subsection}>
        <p style={styles.subheading}>3. 의료기관명 검색 및 선택</p>
        <ul style={styles.subList}>
          <li>병원명 입력 후 Enter 키를 눌러주세요.</li>
          <li>해당 병원이 검색이 되지 않는 경우, 직접 입력 가능</li>
        </ul>
        <img 
        src="/front_resource/guide_page/medical_management.png" 
        alt="의료기관 관리" 
        style={styles.image}
      />
        <p style={styles.note}>: 의료기관 선택시 주소, 번호 등 자동으로 입력됩니다.</p>
      </div>
    </section>

    <section id="step4" style={styles.section}>
      <h2 style={styles.stepTitle}>4. 추가정보 입력</h2>
      <p style={styles.description}>: 요양기관번호, 이메일, 사업자등록번호 사업자등록증 파일 첨부 후 [등록] 클릭</p>
      <img 
        src="/front_resource/guide_page/add_info_institution.png" 
        alt="추가 정보 입력" 
        style={styles.image}
      />
    </section>

    <p id="signup-warning" style={styles.warning}>
      📌 홈덴 커넥트 가입 후, 병원 정보 및 자격 서류 제출이 완료되면 내부 관리자 검토를 통해 승인 절차가 진행됩니다.
    </p>
  </div>
);

const styles = {
  contentContainer: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '20px',
    color: '#333',
  },
  mainTitle: {
    fontSize: '32px',
    fontWeight: 'bold',
    marginBottom: '40px',
    color: '#2D3748',
    borderBottom: '3px solid #E2E8F0',
    paddingBottom: '15px',
  },
  section: {
    marginBottom: '50px',
  },
  stepTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '20px',
    color: '#2D3748',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  checkmark: {
    fontSize: '24px',
  },
  description: {
    fontSize: '16px',
    marginBottom: '20px',
    lineHeight: '1.6',
  },
  image: {
    width: '100%',
    maxWidth: '800px',
    marginTop: '20px',
    marginBottom: '30px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  list: {
    listStyle: 'none',
    padding: '0',
    margin: '20px 0',
  },
  numberedList: {
    margin: '20px 0',
  },
  subList: {
    listStyle: 'disc',
    paddingLeft: '20px',
    marginTop: '5px',
    marginBottom: '15px',
  },
  redText: {
    color: '#E53E3E',
    marginBottom: '20px',
  },
  note: {
    fontSize: '14px',
    color: '#4A5568',
    marginTop: '10px',
  },
  warning: {
    backgroundColor: '#FFF5F5',
    color: '#E53E3E',
    padding: '15px',
    borderRadius: '8px',
    marginTop: '30px',
    fontWeight: '500',
  },
  subsection: {
    marginTop: '20px',
  },
  subheading: {
    fontSize: '18px',
    fontWeight: '600',
    marginBottom: '10px',
  },
}; 