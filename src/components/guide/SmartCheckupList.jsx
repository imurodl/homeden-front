import React from 'react';

function SmartCheckupList() {
  return (
    <div style={styles.contentContainer}>
      <h1 style={styles.mainTitle} id="intro">✅ <span style={styles.bold}>2. 스마트검진 환자목록 확인</span></h1>
      <div style={{marginBottom: 18}}>
        <span style={styles.pin}><span style={styles.red}>📍</span> 위치: 좌측 메뉴 → [스마트검진] 클릭</span>
      </div>
      <ul style={styles.list}>
        <li>환자별 <b>등록일, 검진상태, 진단금액, 상담금액, 최종비용, 담당자</b> 등이 한눈에 확인 가능</li>
        <li>원하는 조건(예: 등록일, 상담종류, 담당자별 등)으로 필터링 가능</li>
        <li>
          [작업수행] 버튼에는 검진하기, 검진수정, 상담하기, 상담수정 구분되어 있어,
          <b>클릭 시 해당 작업 화면으로 바로 이동할 수 있습니다.</b>
        </li>
      </ul>
      <img src="/front_resource/guide_page/smartcheck_page1.png" alt="스마트검진 환자목록 화면" style={styles.image} />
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
    maxWidth: '900px',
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

export default SmartCheckupList; 