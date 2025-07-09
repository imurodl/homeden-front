import React from 'react';

export function ManagementSettings() {
  return (
    <div style={styles.contentContainer}>
      <h1 style={styles.mainTitle}>⚙️ <span style={styles.bold}>[의료기관 설정 관리 가이드]</span></h1>
      <div style={{marginBottom: 24}}>
        상담 전달 키워드, 계약상 주의사항, 보증서 발급 여부 등을 병원 정책에 따라 설정하는 메뉴입니다.
      </div>

      {/* 1. 상담 전달사항 체크박스 관리 */}
      <section id="checkbox" style={styles.section}>
        <div style={styles.subTitle}><span style={styles.greenCheck}>✅</span> 1. 상담 전달사항 체크박스 관리</div>
        <div style={{marginBottom: 6}}>
          <span style={styles.pin}>위치:</span> 좌측 상담
        </div>
        <ul style={styles.list}>
          <li>상담 시 자주 사용되는 항목들을 <span style={styles.bold}>체크박스 형태로 미리 등록</span>할 수 있습니다.</li>
          <li>실장님이 상담할 때 클릭만으로 빠르게 선택 가능.</li>
        </ul>
        <div style={{margin: '10px 0 0 0', fontWeight: 500}}>예시 항목:</div>
        <ul style={styles.list}>
          <li>발치 / TD / 플리퍼 / 네비 / 수면 등</li>
        </ul>
        <div style={{margin: '10px 0 0 0', fontWeight: 500}}>사용 방법:</div>
        <ol style={{paddingLeft: 28, margin: '8px 0 8px 0'}}>
          <li>입력창에 텍스트 작성 → [추가] 버튼 클릭</li>
          <li>기존 항목은 수정 없이 자동 저장됨</li>
          <li>실 사용자는 상담 화면에서 해당 항목 체크 가능</li>
        </ol>
        <img src="/front_resource/guide_page/counsil_keyword_manage.png" alt="상담 전달사항 체크박스 관리" style={styles.image} />
        <div style={{margin: '10px 0 0 0', fontWeight: 500}}>
          <span style={styles.icon}>✍️</span>치료계획 수정 {'>'} 상담 전달 사항에 실제로 반영된 모습 :
        </div>
        <img src="/front_resource/guide_page/treatment_result_manage1.png" alt="상담 전달사항 실제 반영" style={styles.image} />
      </section>

      {/* 2. 상담 전달사항 상용구 관리 */}
      <section id="phrase" style={styles.section}>
        <div style={styles.subTitle}><span style={styles.greenCheck}>✅</span> 2. 상담 전달사항 상용구 관리</div>
        <div style={{marginBottom: 6}}>
          <span style={styles.pin}>위치:</span> 좌측 하단
        </div>
        <ul style={styles.list}>
          <li>상담 시 자주 사용하는 <span style={styles.bold}>문장을 저장해두고 바로 선택</span>할 수 있는 기능입니다.</li>
          <li>실장/상담자가 텍스트를 매번 입력하지 않아도 되도록 도와줍니다.</li>
        </ul>
        <div style={{margin: '10px 0 0 0', fontWeight: 500}}>예시 상용구:</div>
        <ul style={styles.list}>
          <li>치과공포 있음</li>
          <li>마취 무서워함</li>
          <li>교정 관심 있음</li>
        </ul>
        <div style={{margin: '10px 0 0 0', fontWeight: 500}}>사용 방법:</div>
        <ol style={{paddingLeft: 28, margin: '8px 0 8px 0'}}>
          <li>문장 입력 → [추가] 버튼 클릭</li>
          <li>상담 중 드롭다운에서 선택 가능</li>
        </ol>
        <img src="/front_resource/guide_page/counsil_keyword_items.png" alt="상담 전달사항 상용구 관리" style={styles.image} />
        <div style={{margin: '10px 0 0 0', fontWeight: 500}}>
          <span style={styles.icon}>✍️</span>치료계획 수정 {'>'} 상담 전달 사항에 실제로 반영된 모습 :
        </div>
        <img src="/front_resource/guide_page/treatment_result_manage2.png" alt="상담 전달사항 상용구 실제 반영" style={styles.image} />
      </section>

      {/* 3. 계약상 주의사항 관리 */}
      <section id="contract" style={styles.section}>
        <div style={styles.subTitle}><span style={styles.greenCheck}>✅</span> 3. 계약상 주의사항 관리 -오류로 인한 수정필요</div>
        <div style={{marginBottom: 6}}>
          위치: 우측 영역
        </div>
        <ul style={styles.list}>
          <li>환자와 상담 또는 진료 계약 시 안내해야 할 내용을 <span style={styles.bold}>미리 작성</span>해두는 공간입니다.</li>
          <li>작성된 내용은 상담 기록에 첨부 가능하거나, 출력용으로 활용 가능</li>
        </ul>
        <div style={{margin: '10px 0 0 0', fontWeight: 500}}><span style={styles.icon}>✍️</span>작성 예시:</div>
        <div style={styles.grayBox}>
          <span style={styles.bold}>환불 규정</span><br/>
          진료 시작 이후에는 환불이 불가합니다.<br/>
          장기 치료의 경우, 중도 해지 시 진행된 진료 내역을 정산한 후 잔여 금액 환불이 가능합니다.<br/><br/>
          <span style={styles.bold}>A/S 규정</span><br/>
          보철물(크라운/인레이 등)은 시술일 기준 <span style={styles.bold}>1년 이내 1회 무상 A/S</span>가 가능합니다.<br/>
          단, 환자 부주의(의상, 사용 중 파손 등)로 인한 문제는 <span style={styles.bold}>보상에서 제외</span>됩니다.
        </div>
        <div style={{margin: '10px 0 0 0', color: '#666', fontSize: '15px'}}>
          <span style={styles.icon}>✦</span>텍스트 입력 시 별도 저장 버튼 없이 자동 저장됩니다 (Ctrl+S 없이도 저장됨)
        </div>
        <div style={styles.tableTitle}>항목별 정리</div>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>항 목</th>
              <th style={styles.th}>설 명</th>
              <th style={styles.th}>활용 위치</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={styles.td}>상담 체크박스</td>
              <td style={styles.leftTd}>주요 시술 전 요구사항</td>
              <td style={styles.leftTd}>상담 시 체크</td>
            </tr>
            <tr>
              <td style={styles.td}>상담 상용구</td>
              <td style={styles.leftTd}>반복되는 상담 멘트</td>
              <td style={styles.leftTd}>드롭다운 선택</td>
            </tr>
            <tr>
              <td style={styles.td}>계약 주의사항</td>
              <td style={styles.leftTd}>환자 고지용 텍스트</td>
              <td style={styles.leftTd}>상담 메모 또는 출력용</td>
            </tr>
          </tbody>
        </table>
        <div style={styles.note}><span>📌</span>계약상 안내 문구는 사전에 등록해두면, 상담자들이 일관된 내용으로 환자에게 안내할 수 있어 신뢰도가 향상됩니다.</div>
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
    color: '#22c55e',
    fontWeight: 'bold',
    marginRight: '4px',
  },
  tipBox: {
    margin: '10px 0 0 0',
    display: 'flex',
    alignItems: 'center',
    color: '#22c55e',
    fontWeight: 'bold',
    fontSize: '15px',
    gap: '6px',
  },
  warning: {
    color: '#e53e3e',
    fontWeight: 'bold',
    marginRight: '4px',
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
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    margin: '18px 0',
    fontSize: '15px',
    background: '#fff',
  },
  th: {
    border: '1.5px solid #bbb',
    background: '#f3f3f3',
    padding: '10px 8px',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  td: {
    border: '1.5px solid #bbb',
    padding: '10px 8px',
    textAlign: 'center',
    background: '#fff',
  },
  leftTd: {
    border: '1.5px solid #bbb',
    padding: '10px 8px',
    textAlign: 'left',
    background: '#fff',
  },
  tableTitle: {
    fontWeight: 'bold',
    margin: '10px 0 4px 0',
    fontSize: '16px',
  },
  note: {
    color: '#e53e3e',
    fontWeight: 'bold',
    marginTop: '10px',
    fontSize: '15px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
};