import React from 'react';

export function ManagementMembers() {
  return (
    <div style={styles.contentContainer}>
      <h1 style={styles.mainTitle}>👥 <span style={styles.bold}>[소속 멤버 관리] 사용자 가이드</span></h1>
      <div style={{marginBottom: 32}}>
        HomeDen Connect의 <span style={styles.bold}>"소속 멤버 관리"</span> 기능은 병원별 사용자(의사, <span style={styles.red}>상담자</span>, 실장 등)의 소속 및 권한을 효율적으로 관리할 수 있는 기능입니다.
      </div>

      {/* 1. 신규 소속 요청 방법 */}
      <section id="request" style={styles.section}>
        <div style={styles.stepTitle}><span style={styles.greenCheck}>✅</span> <span style={styles.bold}>1. 신규 소속 요청 방법</span></div>
        <div style={styles.plusNote}>➕ 선생님이 먼저 '소속 요청' 해주세요</div>
        <ul style={styles.list}>
          <li><span style={styles.blue}>홈덴 커넥트</span>에 회원가입 후 로그인</li>
          <li>상단 메뉴 <span style={styles.bold}>[의료기관]</span> 클릭</li>
          <li>병원 이름을 검색해서, <span style={styles.bold}>우측의 [소속요청]</span> 버튼을 눌러주세요.</li>
        </ul>
        <div style={styles.checkNote}>✔ 내가 우리 병원 소속이라는 걸 먼저 알려주는 과정입니다.</div>
        <img src="/front_resource/guide_page/medical_institution_add.png" alt="신규 소속 요청 방법" style={styles.image} />
      </section>

      {/* 2. 병원에서 소속 멤버 목록 확인 */}
      <section id="list" style={styles.section}>
        <div style={styles.stepTitle}><span style={styles.greenCheck}>✅</span> <span style={styles.bold}>2. 병원에서 소속 멤버 목록 확인</span></div>
        <div style={styles.plusNote}>➕ 원장님이 로그인해서 '승인'해 주세요</div>
        <ul style={styles.list}>
          <li>병원에서 사용하는 <span style={styles.bold}>원장님 계정</span>으로 로그인</li>
          <li>좌측 메뉴에서 <span style={styles.bold}>[관리(톱니바퀴)] → [소속 멤버 관리]</span> 클릭</li>
          <li>'가입대기' 상태로 표시된 실장님을 찾아 <span style={styles.bold}>[승인]</span> 버튼을 눌러주시면 연결 완료!</li>
        </ul>
        <img src="/front_resource/guide_page/medical_institution_management.png" alt="병원에서 소속 멤버 목록 확인" style={styles.image} />
      </section>

      {/* 3. 멤버 상세 정보 확인 및 관리자 권한 부여 */}
      <section id="detail" style={styles.section}>
        <div style={styles.stepTitle}><span style={styles.greenCheck}>✅</span> <span style={styles.bold}>3. 멤버 상세 정보 확인 및 관리자 권한 부여</span></div>
        <ul style={styles.list}>
          <li>멤버 이름 왼쪽의 <span style={styles.bold}>[+ 버튼]</span> 클릭 시 상세 정보 확인 가능</li>
          <li>프로필, 이름, 번호, 권한 상태 등 표시</li>
          <li>하단의 <span style={styles.bold}>[관리자 권한 부여]</span> 버튼 클릭 시 해당 멤버에게 관리자 권한 부여 가능</li>
        </ul>
        <div style={styles.pinNote}>📌 관리자 권한자만 병원 설정, 멤버 승인, 소속관리 등 가능</div>
        <img src="/front_resource/guide_page/medical_inquiry_management.png" alt="멤버 상세 정보 확인 및 관리자 권한 부여" style={styles.image} />
      </section>

      {/* 주의사항 */}
      <section id="warning" style={styles.warningSection}>
        <div style={styles.warningTitle}><span>⚠️</span> <span style={styles.bold}>주의사항</span></div>
        <ul style={styles.warningList}>
          <li>권한은 <span style={styles.bold}>일반 → 관리자</span>만 가능하며, <span style={styles.bold}>관리자 → 일반</span>으로는 직접 변경 불가
            <ul style={styles.warningSubList}>
              <li>잘못 지정된 권한 변경은 시스템 관리자에게 별도 요청 필요</li>
            </ul>
          </li>
          <li>소속된 병원의 멤버(관리자/의사/실장)는 병원 측에서 소속 해제할 수 없음
            <ul style={styles.warningSubList}>
              <li>퇴사자 등 정리가 필요한 경우 추후 관리자 기능 개선 예정</li>
            </ul>
          </li>
          <li>단, 치위생사(실장/상담사) 권한 계정은 <span style={styles.bold}>[소속 의료기관]</span> 탭에서 본인이 소속탈퇴 가능
            <ul style={styles.warningSubList}>
              <li>경로: 내 정보 → 의료기관 → 소속 의료기관 탭 → <span style={styles.bold}>[소속탈퇴]</span> 버튼 클릭</li>
              <li>탈퇴 즉시 해당 병원과의 연동이 종료되며, 다시 소속요청 필요함</li>
            </ul>
          </li>
        </ul>
        <img src="/front_resource/guide_page/medical_institution_manag.png" alt="주의사항" style={styles.image} />
      </section>

      <div id="info" style={styles.info}>
        <span style={styles.greenCheck}>✅</span>
        이 가이드는 HomeDen Connect 내 소속 멤버 설정 및 승인 절차를 쉽게 이해하고, 병원 내 인력 관리가 원활하게 이루어지도록 돕기 위한 목적입니다.
      </div>
    </div>
  );
} 

const styles = {
  contentContainer: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '20px',
    color: '#222',
    lineHeight: 1.7,
    fontSize: '16px',
  },
  mainTitle: {
    fontSize: '28px',
    fontWeight: 'bold',
    marginBottom: '28px',
    color: '#222',
    letterSpacing: '-1px',
  },
  section: {
    marginBottom: '48px',
  },
  stepTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '10px',
    color: '#222',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  plusNote: {
    color: '#222',
    fontWeight: 500,
    marginBottom: 6,
    marginLeft: 2,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  checkNote: {
    color: '#222',
    fontWeight: 500,
    marginTop: 6,
    marginLeft: 24,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  pinNote: {
    color: '#e53e3e',
    fontWeight: 500,
    marginTop: 6,
    marginLeft: 24,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  list: {
    listStyle: 'disc',
    paddingLeft: '32px',
    margin: '10px 0 10px 0',
  },
  image: {
    width: '100%',
    maxWidth: '800px',
    marginTop: '18px',
    marginBottom: '30px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
  },
  warningSection: {
    marginBottom: '40px',
  },
  warningTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#e53e3e',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '10px',
  },
  warningList: {
    listStyle: 'disc',
    paddingLeft: '32px',
    margin: '10px 0 10px 0',
  },
  warningSubList: {
    listStyle: 'circle',
    paddingLeft: '22px',
    margin: '4px 0 8px 0',
    color: '#444',
    fontSize: '15px',
  },
  info: {
    backgroundColor: '#e6f9e6',
    color: '#222',
    padding: '18px',
    borderRadius: '8px',
    marginTop: '30px',
    fontWeight: '500',
    fontSize: '17px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  greenCheck: {
    color: '#22c55e',
    fontSize: '22px',
    marginRight: '6px',
  },
  bold: {
    fontWeight: 'bold',
  },
  blue: {
    color: '#2563eb',
    fontWeight: 'bold',
  },
  red: {
    color: '#e53e3e',
    fontWeight: 'bold',
  },
};