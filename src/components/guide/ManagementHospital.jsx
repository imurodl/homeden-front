import React from 'react';

export function ManagementHospital() {
  return (
    <div style={styles.contentContainer}>
      <h1 style={styles.mainTitle}>🏥 <span style={styles.bold}>[병원 소개 페이지 설정 가이드]</span></h1>
      <div style={{marginBottom: 24}}>
        병원 이름, 연락처, 운영시간, 병원 소개문, 사진 등 환자에게 노출되는 병원 기본 정보를 설정하는 기능입니다.
      </div>

      <div style={{display: 'flex', alignItems: 'center', marginBottom: 18}}>
        <span style={styles.greenCheck}>✅</span>
        <span>홈덴 커넥트 {'>'} <span style={styles.bold}>관리 {'>'} 병원 소개 관리 탭</span></span>
      </div>

      {/* 1. 병원 로고 업로드 */}
      <section id="logo" style={styles.section}>
        <div style={styles.subTitle}>① 병원 로고 업로드</div>
        <div style={{marginBottom: 6}}>
          <span style={styles.pin}>📍</span>위치: 병원 소개 페이지 관리 {'>'} "병원 로고" 영역
        </div>
        <div style={{marginBottom: 6, marginTop: 6}}>
          <span style={styles.bold}>방법:</span>
        </div>
        <ol style={{paddingLeft: 28, margin: '0 0 8px 0'}}>
          <li>'파일 선택' 클릭 또는 이미지 드래그</li>
          <li>권장 크기: <span style={styles.bold}>500x500px</span>, 최대 <span style={styles.bold}>5MB</span></li>
        </ol>
      </section>

      {/* 2. 병원 소개 사진 등록 */}
      <section id="photo" style={styles.section}>
        <div style={styles.subTitle}>② 병원 소개 사진 등록</div>
        <div style={{marginBottom: 6}}>
          <span style={styles.pin}>📍</span>위치: "병원 소개 사진" 영역
        </div>
        <div style={{marginBottom: 6, marginTop: 6}}>
          <span style={styles.bold}>방법:</span>
        </div>
        <ol style={{paddingLeft: 28, margin: '0 0 8px 0'}}>
          <li>병원 내부/외부 전경 사진 업로드 (최대 3장)</li>
          <li>등록된 이미지는 앱에서 환자에게 노출됨</li>
        </ol>
        <div style={styles.tipBox}><span style={styles.tip}>📌 TIP:</span> 전후 사진, 대기실/진료실 등 신뢰감을 줄 수 있는 이미지 추천</div>
      </section>

      {/* 3. 병원 소개 문구 입력 */}
      <section id="desc" style={styles.section}>
        <div style={styles.subTitle}>③ 병원 소개 문구 입력</div>
        <div style={{marginBottom: 6}}>
          <span style={styles.pin}>📍</span>위치: "병원 소개 문구" 항목
        </div>
        <div style={{marginBottom: 6, marginTop: 6}}>
          <span style={styles.icon}>📝</span>작성 예시:
        </div>
        <div style={styles.centeredExampleBox}>
          <div style={styles.exampleText}>
            우리 아이 첫 치과, 편안하고 믿을 수 있어야 합니다.<br/>
            산본어린이치과는 소아치과 전문의 3명이 함께 진료하며,<br/>
            아이들의 마음까지 살피는 진료를 6년째 이어가고 있습니다.<br/>
            경기 서남부 지역에서 아이들이 가장 많이 찾는 치과,<br/>
            작은 치료도 신중하게, 한 번의 내원이 좋은 기억이 될 수 있도록 노력합니다.
          </div>
        </div>
        <div style={styles.tipBox}><span style={styles.tip}>📌 TIP:</span> 첫 방문 환자가 읽는 글입니다. <span style={styles.bold}>신뢰 + 차별점</span> 중심으로 간단히!</div>
      </section>

      {/* 4. 진료시간/휴무일 입력 */}
      <section id="time" style={styles.section}>
        <div style={styles.subTitle}>④ 진료시간 / 휴무일 입력</div>
        <div style={{marginBottom: 6}}>
          <span style={styles.icon}>📝</span>작성 예시:
        </div>
        <ul style={styles.list}>
          <li>평일: 오전 10시 ~ 오후 7시</li>
          <li>토요일: 오전 10시 ~ 오후 2시</li>
          <li>휴게시간: 오후 1시 ~ 2시</li>
          <li><span style={styles.bold}>휴무일:</span> 수요일, 일요일 요일별로 지정 가능</li>
        </ul>
        <div style={styles.tipBox}><span style={styles.tip}>📌 TIP:</span> 앱에서 직접 노출되므로, 변경 시 바로 수정 필요</div>
        <img src="/front_resource/guide_page/treatment_time.png" alt="진료시간/휴무일 입력" style={styles.image} />
      </section>

      {/* 5. 의료진 소개 입력 */}
      <section id="staff" style={styles.section}>
        <div style={styles.subTitle}>⑤ 의료진 소개 입력</div>
        <div style={{marginBottom: 6}}>
          <span style={styles.icon}>✍️</span>작성 예시:
        </div>
        <div style={{margin: '10px 0 0 0', fontWeight: 'bold', fontSize: '17px'}}>의료진 소개</div>
        <div style={{margin: '8px 0 0 0'}}>
          <span style={styles.icon}>🩺</span>김진우 원장 보철과 전문의
          <ul style={styles.list}>
            <li>서울대학교 치과대학 졸업</li>
            <li>보철과 전문의 자격 취득</li>
            <li>전) 서울○○병원 보철과 과장</li>
            <li>대한치과보철학회 정회원</li>
            <li>기능과 심미를 고려한 맞춤 보철 치료 전문</li>
          </ul>
        </div>
        <div style={{margin: '8px 0 0 0'}}>
          <span style={styles.icon}>🩺</span><span style={{fontWeight: 'bold'}}>이유진 원장</span> 구강악안면외과 전문의
          <ul style={styles.list}>
            <li>연세대학교 치과대학 졸업</li>
            <li>구강악안면외과 전문의 수료</li>
            <li>대한악안면성형재건외과학회 정회원</li>
            <li>사랑니 발치, 턱관절, 임플란트 수술 중심 진료</li>
          </ul>
        </div>
        <div style={styles.tipBox}><span style={styles.tip}>📌 TIP:</span> 원장님 사진을 함께 등록하면 더 좋습니다.</div>
        <img src="/front_resource/guide_page/medical_staff_intro.png" alt="의료진 소개" style={styles.image} />
        <img src="/front_resource/guide_page/medical_intro_manage.png" alt="의료진 소개 관리" style={styles.image} />
      </section>

      {/* 6. 위치 및 교통 정보 입력 */}
      <section id="location" style={styles.section}>
        <div style={styles.subTitle}>⑥ 위치 및 교통 정보 입력</div>
        <div style={{marginBottom: 6}}>
          <span style={styles.icon}>✍️</span>작성 예시:
        </div>
        <div style={styles.grayBox}>
          서울 서초구 양재천로 00길 11, 2층\n(건물명 예: ○○메디컬타워 2층)\n\n🚇 지하철\n3호선 양재역 6번 출구에서 도보 약 5분 거리\n\n🚗 주차 안내\n건물 내 주차장 이용 가능
        </div>
        <div style={styles.tipBox}><span style={styles.tip}>📌 TIP:</span> 도보 & 차량 정보 둘 다 포함하면 환자 편의성이 높아집니다.</div>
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
  greenCheck: {
    color: '#22c55e',
    fontSize: '22px',
    marginRight: '6px',
    fontWeight: 'bold',
  },
  bold: {
    fontWeight: 'bold',
  },
  red: {
    color: '#e53e3e',
    fontWeight: 'bold',
  },
  blue: {
    color: '#2563eb',
    fontWeight: 'bold',
  },
  section: {
    marginBottom: '40px',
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
    marginRight: '4px',
  },
  tip: {
    color: '#e53e3e',
    fontWeight: 'bold',
    marginRight: '4px',
  },
  tipBox: {
    margin: '10px 0 0 0',
    display: 'flex',
    alignItems: 'center',
    color: '#e53e3e',
    fontWeight: 'bold',
    fontSize: '15px',
    gap: '6px',
  },
  list: {
    listStyle: 'disc',
    paddingLeft: '28px',
    margin: '8px 0 8px 0',
  },
  subList: {
    listStyle: 'circle',
    paddingLeft: '22px',
    margin: '4px 0 8px 0',
    color: '#444',
    fontSize: '15px',
  },
  image: {
    width: '100%',
    maxWidth: '800px',
    marginTop: '18px',
    marginBottom: '30px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
  },
  grayBox: {
    background: '#f5f5f5',
    borderRadius: '10px',
    padding: '18px 22px',
    margin: '16px 0',
    fontSize: '15px',
    color: '#222',
    lineHeight: 1.8,
    fontWeight: 400,
    whiteSpace: 'pre-line',
  },
  icon: {
    marginRight: '6px',
    fontSize: '18px',
    verticalAlign: 'middle',
  },
  centeredExampleBox: {
    background: '#fafafa',
    border: '4px solid #bdbdbd',
    borderRadius: '22px',
    padding: '32px 24px',
    margin: '22px 0',
    fontSize: '18px',
    color: '#222',
    textAlign: 'center',
    fontWeight: 500,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 2,
  },
  exampleQuote: {
    fontSize: '32px',
    color: '#bdbdbd',
    fontWeight: 'bold',
    marginBottom: '-12px',
    marginTop: '-12px',
  },
  exampleText: {
    fontSize: '18px',
    color: '#222',
    fontWeight: 500,
    margin: '0 0',
    textAlign: 'center',
    lineHeight: 2,
  },
};