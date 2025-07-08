import React from 'react';

export function QuestionnaireGuide() {
  return (
    <div style={styles.contentContainer}>
      <h1 style={styles.mainTitle} id="link">📋 <span style={styles.bold}>[문진 접수] 사용자 가이드</span></h1>
      <div style={{marginBottom: 18}}>
        환자 문진표 등록 및 확인 기능으로, 내원 전 환자의 상태와 요청사항을 미리 파악할 수 있습니다.
      </div>

      {/* 1. 문진표 링크 생성하기 */}
      <section style={styles.section}>
        <div style={styles.stepTitle}><span style={styles.greenCheck}>✅</span> 1. 문진표 링크 생성하기</div>
        <div style={styles.pin}><span style={styles.red}>📍</span> 위치: 좌측 메뉴 {'>'} 문진접수 → 상단 우측 <b>[문진표 링크 생성]</b> 클릭</div>
        <img src="/front_resource/guide_page/munjin_page1.png" alt="문진표 링크 생성" style={styles.image} />
        <ul style={styles.list}>
          <li>병원 고유 문진 링크와 QR코드가 표시됨</li>
          <li>환자에게 전달하는 2가지 방법:
            <ol style={styles.ol}>
              <li><b>QR 코드 보여주기</b> (환자 스캔)</li>
              <li><b>링크 복사 후 환자에게 전송</b></li>
            </ol>
          </li>
        </ul>
        <img src="/front_resource/guide_page/munjin_page2.png" alt="문진표 QR코드 및 링크" style={styles.image}/>
      </section>

      {/* TIP & 2. 문진표 작성 후 업로드되면? */}
      <section style={styles.section} id="upload">
        <div style={styles.tipBox}><span style={styles.tip}>💡 TIP</span> 환자가 병원 도착 전에 미리 작성할 수 있도록 <b>내원 예약 시 링크 문자 전송</b>을 추천합니다.</div>
        <div style={styles.stepTitle}><span style={styles.greenCheck}>✅</span> 2. 환자가 문진표 작성 후 업로드되면?</div>
        <ul style={styles.list}>
          <li>환자가 작성 완료하면, <b>자동으로 환자 목록에 등록</b>됩니다.</li>
        </ul>
        <img src="/front_resource/guide_page/munjin_page3.png" alt="문진표 업로드 후 환자 목록" style={styles.image} />
      </section>

      {/* 흐름 요약 */}
      <section style={styles.section} id="flow">
        <div style={styles.subTitle}><span style={styles.icon}>📝</span> 흐름 요약</div>
        <ol style={styles.ol}>
          <li>문진표 링크 생성</li>
          <li>환자에게 전송 or QR 안내</li>
          <li>환자 작성 후 문진접수 환자목록에 자동 등록</li>
        </ol>
      </section>

      {/* 3. 홈덴 초대 링크 생성 */}
      <section style={styles.section} id="invite">
        <div style={styles.stepTitle}><span style={styles.greenCheck}>✅</span> 3. 📩 홈덴 초대 링크 생성 [단골치과등록]</div>
        <div style={{marginBottom: 8}}>
          홈덴 커넥트에서는 환자들이 홈덴 앱을 쉽게 설치하고, 우리 병원을 단골치과로 자동 등록할 수 있는 초대 링크를 만들 수 있습니다.
        </div>
        <div style={styles.subTitle}>초대 링크 만드는 방법</div>
        <ol style={styles.ol}>
          <li>홈덴 커넥트 로그인</li>
          <li>좌측 메뉴에서 <b>[문진접수]</b> 클릭</li>
          <li>우측 상단의 <b>[초대 링크 생성]</b> 버튼 클릭</li>
          <li>자동으로 생성된 전용 초대 링크 복사</li>
        </ol>
        <div style={styles.note}>복사한 링크는 문자, SNS, 홈페이지 등 어디든 붙여넣어 공유할 수 있어요!</div>
        <img src="/front_resource/guide_page/munjin_page1.png" alt="초대 링크 생성" style={styles.image} />
      </section>

      {/* 환자는 이 링크를 클릭하면? */}
      <section style={styles.section} id="patient-link">
        <div style={styles.subTitle}><span style={styles.icon}>🔗</span> 환자는 이 링크를 클릭하면?</div>
        <ol style={styles.ol}>
          <li>홈덴 앱 다운로드 페이지로 이동</li>
          <li>앱 설치 후 자동으로 우리 병원과 연결된 상태로 시작</li>
          <li>환자는 병원을 별도로 검색하거나 선택할 필요 없이, 바로 <span style={styles.blue}>'나의 단골치과'</span>로 우리 병원이 등록됩니다!</li>
        </ol>
      </section>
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
    marginBottom: '40px',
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
  subTitle: {
    fontWeight: 'bold',
    fontSize: '18px',
    margin: '18px 0 8px 0',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  pin: {
    color: '#e53e3e',
    fontWeight: 'bold',
    margin: '8px 0',
  },
  tip: {
    color: '#eab308',
    fontWeight: 'bold',
    marginRight: '4px',
  },
  tipBox: {
    margin: '10px 0 18px 0',
    display: 'flex',
    alignItems: 'center',
    color: '#eab308',
    fontWeight: 'bold',
    fontSize: '15px',
    gap: '6px',
  },
  list: {
    listStyle: 'disc',
    paddingLeft: '28px',
    margin: '8px 0 8px 0',
  },
  ol: {
    paddingLeft: '28px',
    margin: '8px 0 8px 0',
  },
  image: {
    width: '100%',
    maxWidth: '600px',
    marginTop: '18px',
    marginBottom: '30px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
  },
  icon: {
    fontSize: '18px',
    marginRight: '6px',
  },
  note: {
    color: '#666',
    fontSize: '15px',
    margin: '10px 0 0 0',
  },
  blue: {
    color: '#2563eb',
    fontWeight: 'bold',
  },
  red: {
    color: '#e53e3e',
    fontWeight: 'bold',
  },
  bold: {
    fontWeight: 'bold',
  },
};

export default QuestionnaireGuide; 