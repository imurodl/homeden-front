import React from 'react';

function DentalConsultGuide() {
  return (
    <div style={styles.contentContainer}>
      <h1 style={styles.mainTitle}>💬 <span style={styles.bold}>치아 상담</span></h1>
      <div style={{marginBottom: 18}}>
        문의 응답하기(답변대기 → 답변완료까지) 상담 요청에 대해 담당자가 답변을 작성하고, 환자와의 소통을 완료할 수 있는 기능입니다.
      </div>

      {/* 1. 치아 상담 목록 확인 */}
      <section id="list" style={styles.section}>
        <div style={styles.stepTitle}><span style={styles.greenCheck}>✅</span> 1. 치아 상담 목록 확인</div>
        <div style={styles.pin}><span style={styles.red}>📍</span> 위치: 좌측 메뉴 → <b>[치아 상담]</b></div>
        <ul style={styles.list}>
          <li>환자들이 홈덴 앱을 통해 등록한 상담 질문 목록이 표시됩니다.</li>
          <li><b>등록일, 환자명, 제목, 상태(답변대기/답변완료)</b> 등을 확인할 수 있습니다.</li>
        </ul>
        <img src="/front_resource/guide_page/dental_consult_page1.png" alt="치아 상담 목록" style={styles.image} />
      </section>

      {/* 2. 답변대기 상태 상담 열기 */}
      <section id="open" style={styles.section}>
        <div style={styles.stepTitle}><span style={styles.greenCheck}>✅</span> 2. 답변대기 상태 상담 열기</div>
        <ul style={styles.list}>
          <li>상태가 <b>답변대기</b>인 상담을 클릭하면 👉 <b>[답변하기]</b> 화면이 열립니다.</li>
        </ul>
      </section>

      {/* 3. 상담 답변 작성하기 */}
      <section id="write" style={styles.section}>
        <div style={styles.stepTitle}><span style={styles.greenCheck}>✅</span> 3. 상담 답변 작성하기</div>
        <div style={styles.subTitle}>🖥️ 화면 구성:</div>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>구역</th>
              <th style={styles.th}>기능</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={styles.td}><span style={{color:'#a259f7', fontWeight:'bold'}}>좌측</span></td>
              <td style={styles.td}>환자의 질문 내용 / 이름 / 등록일 / 첨부 이미지</td>
            </tr>
            <tr>
              <td style={styles.td}><span style={{color:'#a259f7', fontWeight:'bold'}}>우측</span></td>
              <td style={styles.td}>실제 답변 입력란 + 이미지 첨부 가능</td>
            </tr>
          </tbody>
        </table>
        <div style={styles.tipBox}><span style={styles.tip}>✏️ 답변 작성 팁:</span> 전문용어보다는 환자가 이해하기 쉬운 말로 작성 권장</div>
        <img src="/front_resource/guide_page/dental_consult_page2.png" alt="상담 답변 작성 화면" style={styles.image} />
        <img src="/front_resource/guide_page/dental_consult_page3.png" alt="상담 답변 예시" style={styles.image} />
      </section>

      {/* 4. 저장하면 상태가 답변완료로 자동 변경 */}
      <section id="complete" style={styles.section}>
        <div style={styles.stepTitle}><span style={styles.greenCheck}>✅</span> 4. 저장하면 상태가 <span style={styles.blue}>'답변완료'</span>로 자동 변경</div>
        <ul style={styles.list}>
          <li>하단 <b>[저장]</b> 버튼 클릭 시, 해당 상담의 상태가 → 자동으로 <b>답변완료</b>로 변경됩니다.</li>
          <li>환자는 홈덴 앱에서 실시간으로 답변 내용을 확인할 수 있으며, <span style={styles.red}>푸시 알림</span>이 자동 전송됩니다.</li>
        </ul>
        <img src="/front_resource/guide_page/dental_consult_page4.png" alt="답변완료 및 푸시알림" style={styles.image} />
      </section>

      {/* 관리 팁 */}
      <section id="tips" style={styles.section}>
        <div style={styles.stepTitle}><span style={styles.greenCheck}>✅</span> 관리 팁</div>
        <ul style={styles.list}>
          <li>별점이 있는 상담은 환자가 <b>답변에 만족도 평가</b>를 남긴 항목입니다.</li>
          <li>답변 내용은 환자의 차트나 상담기록으로 남지 않으며, <b>문의에 대한 일회성 대응</b>에 활용됩니다.</li>
          <li>48시간 이내 답변하지 않은 문의는 자동으로 상위에 표시됩니다.</li>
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
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    margin: '18px 0',
    fontSize: '15px',
  },
  th: {
    border: '1px solid #e0e0e0',
    background: '#f8fafc',
    padding: '8px',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  td: {
    border: '1px solid #e0e0e0',
    padding: '8px',
    textAlign: 'center',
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
  greenCheck: {
    color: '#22c55e',
    fontSize: '22px',
    marginRight: '6px',
    fontWeight: 'bold',
  },
};

export default DentalConsultGuide; 