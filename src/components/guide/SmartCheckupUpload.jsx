import React from 'react';

function SmartCheckupUpload() {
  return (
    <div style={styles.contentContainer}>
      <h1 style={styles.mainTitle} id="intro">✅ <span style={styles.bold}>1. 사진 업로드</span></h1>
      <div style={{marginBottom: 18}}>
        환자가 병원에 내원하면, 다음 절차에 따라 스마트 검진을 진행할 수 있습니다.
      </div>

      {/* 홈덴 앱 사용자 절차 */}
      <section style={styles.section} id="procedure">
        <div style={styles.subTitle}><span style={styles.greenDot}>🟢</span> 홈덴 앱 사용자 절차</div>
        <div style={styles.redText}>사진 촬영 먼저 → 스마트 검진 시작 순서로 진행합니다.</div>
        <ol style={styles.ol}>
          <li>진료실에서 치위생사가 상악 / 하악 구강 사진을 먼저 촬영</li>
          <li>이후 홈덴 앱 실행 → '나의 단골치과' 선택 → <b>해당 병원 선택</b></li>
          <li>홈화면에서 '스마트 검진' 버튼 클릭</li>
          <li>스마트 구강검진 화면에서 '시작하기' 클릭</li>
          <li>환자 또는 병원 핸드폰으로 촬영된 사진을 업로드</li>
        </ol>
      </section>

      {/* 촬영 방법 */}
      <section style={styles.section} id="method">
        <div style={styles.subTitle}><span style={styles.icon}>📸</span> 촬영 방법</div>
        <div style={{marginBottom: 8}}>
          스마트 검진을 시작하기 전, 진료실에서 치위생사가 상악 / 하악 구강 사진을 먼저 촬영합니다.<br/>
          <b>촬영 기기</b>는 다음 중 하나를 사용합니다:
        </div>
        <ul style={styles.list}>
          <li>① 환자 본인 핸드폰으로 촬영</li>
          <li>② 병원용 핸드폰으로 촬영</li>
        </ul>
        <div style={{display:'flex', gap:16, flexWrap:'wrap', justifyContent:'center'}}>
          <img src="/front_resource/guide_page/photo_upload_page1.png" alt="촬영 방법 1" style={styles.image} />
        </div>
      </section>

      {/* 사진 업로드 방법 */}
      <section style={styles.section} id="upload-method">
        <div style={styles.subTitle}><span style={styles.icon}>🖼️</span> 사진 업로드 방법</div>
        <div style={styles.blueText}>환자 핸드폰으로 촬영한 경우</div>
        <ol style={styles.ol}>
          <li>홈덴 앱 실행</li>
          <li>[스마트 검진] → [시작하기] 클릭</li>
          <li>"갤러리 업로드" 선택 → 상악 / 하악 사진 업로드</li>
        </ol>
        <img src="/front_resource/guide_page/photo_upload_page2.png" alt="촬영 방법 2" style={styles.image} />
        <div style={styles.blueText}>병원 핸드폰으로 촬영한 경우 (홈덴 병원용 앱으로 업로드)</div>
        <ol style={styles.ol}>
          <li>홈덴 커넥트 병원용 앱 실행 → [이미지 업로드] 클릭</li>
          <li>구강 사진 선택 → 업로드 진행</li>
          <li>업로드 후 QR 코드 자동 생성</li>
        </ol>
        <img src="/front_resource/guide_page/photo_upload_page3.png" alt="환자 핸드폰 업로드" style={styles.image} />
      </section>

      {/* 이후 환자 핸드폰에서 */}
      <section style={styles.section} id="after-patient">
        <div style={styles.subTitle}><span style={styles.greenCheck}>✅</span> 이후 환자 핸드폰에서</div>
        <ol style={styles.ol}>
          <li>홈덴 앱 실행 → [스마트 검진] → [시작하기]</li>
          <li>[QR 업로드] 선택 → 병원에서 생성한 QR 코드 스캔</li>
          <li>자동으로 사진 연동 및 업로드 완료</li>
        </ol>
        <img src="/front_resource/guide_page/photo_upload_page4.png" alt="QR 업로드" style={styles.image} />
      </section>

      {/* 업로드 완료 시 흐름 */}
      <section style={styles.section} id="flow">
        <div style={styles.subTitle}><span style={styles.icon}>📋</span> 업로드 완료 시 흐름</div>
        <ul style={styles.list}>
          <li>사진 업로드가 완료되면 스마트 검진 항목이 <b>자동 등록</b>됩니다.</li>
          <li>홈덴 커넥트 '스마트 검진' 란에 환자 정보와 사진이 자동 표시됩니다.</li>
          <li>이후 검진 결과 확인, 진단, 상담, 치료계획 설정까지 연계 가능</li>
        </ul>
      </section>

      {/* 유의사항 */}
      <section style={styles.section} id="caution">
        <div style={styles.subTitle}><span style={styles.icon}>⚠️</span> 유의사항</div>
        <ul style={styles.list}>
          <li>사진은 <b>상악 1장, 하악 1장</b> 촬영하여 업로드 해야 검진이 원활히 진행됩니다.</li>
          <li>밝고 선명하게, 구강 구조와 치아가 명확하게 보이도록 촬영하세요.</li>
          <li>업로드 <span style={styles.red}>실효</span> 잘못된 사진은 검진이 되지 않으므로 반드시 확인 후 등록해주세요.</li>
        </ul>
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
  blueText: {
    color: '#2563eb',
    fontWeight: 'bold',
    margin: '12px 0 6px 0',
  },
  greenDot: {
    fontSize: '18px',
    marginRight: '6px',
  },
  greenCheck: {
    color: '#22c55e',
    fontSize: '22px',
    marginRight: '6px',
    fontWeight: 'bold',
  },
  red: {
    color: '#e53e3e',
    fontWeight: 'bold',
  },
  redText: {
    color: '#e53e3e',
    fontWeight: 'bold',
    margin: '8px 0',
  },
  bold: {
    fontWeight: 'bold',
  },
};

export default SmartCheckupUpload; 