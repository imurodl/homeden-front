import React from 'react';

export function ManagementTreatment() {
  return (
    <div style={styles.contentContainer}>
      <h1 style={styles.mainTitle}>🦷 <span style={styles.bold}>[치료 항목 및 옵션 설정 가이드]</span></h1>
      <div style={{marginBottom: 18}}>
        AI 검진과 상담 시 사용되는 치료 항목 및 재료 옵션을 등록·편집할 수 있는 기능입니다. (예: 크라운, 인레이, 임플란트 재료 등)
      </div>

      {/* 1. 치료 항목 선택 */}
      <section id="item" style={styles.section}>
        <div style={styles.subTitle}><span style={styles.greenCheck}>✅</span> ① 치료 항목 선택</div>
        <div style={{marginBottom: 6}}>
          <span style={styles.pin}>📍</span>위치: 좌측 "치료 항목" 리스트
        </div>
        <ul style={styles.list}>
          <li>예: resin(레진), crown(크라운), implant(임플란트) 등</li>
          <li>항목 클릭 시 해당 치료 항목에 대한 설정 화면이 열림</li>
        </ul>
        <img src="/front_resource/guide_page/treatment_items.png" alt="치료 항목 리스트" style={styles.image} />
        <div style={styles.grayBox}>
          <span style={styles.icon}>✍️</span>현재 화면은 병원에서 치료 항목의 옵션/설명을 수정하는 용도입니다. 치료 항목 자체(예: '스케일링', '심미보철' 등)를 새로 추가하고 싶은 경우, 관리자에게 별도로 요청해주셔야 합니다.
        </div>
      </section>

      {/* 2. 치료 상세 정보 입력 */}
      <section id="detail" style={styles.section}>
        <div style={styles.subTitle}><span style={styles.greenCheck}>✅</span> ② 치료 상세 정보 입력</div>
        <div style={{marginBottom: 6}}>
          <span style={styles.pin}>📍</span>위치: 우측 "상세 정보" 박스
        </div>
        <ul style={styles.list}>
          <li>이 설명은 환자에게 앱/상담 시 보여지는 치료 설명입니다</li>
        </ul>
        <div style={{marginBottom: 6, marginTop: 6}}>
          <span style={styles.bold}>내용 구성 예시:</span>
        </div>
        <ul style={styles.subList}>
          <li>언제 필요한 치료인가요?</li>
          <li>어떻게 하나요?</li>
          <li>주의사항은 무엇인가요?</li>
        </ul>
        <div style={styles.tipBox}><span style={styles.tip}>✅ TIP:</span> 너무 의학적이기보다는, 환자가 이해할 수 있게 <span style={styles.bold}>쉽고 친절하게</span> 작성해 주세요.</div>
        <div style={{margin: '18px 0 0 0', fontWeight: 500}}>
          <span style={styles.icon}>📝</span>작성 예시:
        </div>
        <div style={styles.grayBox}>
          <span style={styles.bold}>언제 필요한가요?</span> 레진은 작은 충치나 치아의 미세한 손상을 치료할 때 사용됩니다. 또한, 치아의 외관을 개선하기 위해서도 사용됩니다.<br/><br/>
          <span style={styles.bold}>어떻게 하나요?</span> 손상된 부분을 제거한 후, 레진 재료로 충전을 채워 넣고 특수 광선을 이용해 굳힙니다. 이후 치아 모양에 맞게 다듬고 연마하여 자연스러운 외관을 만듭니다.<br/><br/>
          <span style={styles.bold}>주의사항은 무엇인가요?</span> 치료 후 바로 식사를 할 수 있지만, 레진은 착색이 될 수 있으므로 커피, 차, 담배 등은 섭취를 줄이는 것이 좋습니다. 장기적인 치아 관리를 통해 레진의 상태를 유지하세요. 치료 후 시린증이나 과민한 증상이 레진 재료의 특성상 있을 수 있으며 증상이 지속된다면 병원에 문의하세요.
        </div>
      </section>

      {/* 3. 치료 옵션 설정 */}
      <section id="option" style={styles.section}>
        <div style={styles.subTitle}><span style={styles.greenCheck}>✅</span> ③ 치료 옵션 설정</div>
        <div style={{marginBottom: 6}}>
          <span style={styles.pin}>📍</span>위치: 하단 "치료 옵션" 영역
        </div>
        <ul style={styles.list}>
          <li>하나의 항목에 대해 여러 가지 옵션(종류/비용)을 등록할 수 있습니다</li>
        </ul>
        <div style={{margin: '18px 0 0 0', fontWeight: 500}}>
          <span style={styles.icon}>📝</span>작성 예시:
        </div>
        <div style={styles.grayBox}>
          • 구치부레진: 100,000원<br/>
          • 전치부레진: 200,000원<br/>
          <br/>
          [편집] 버튼 클릭 → 옵션명과 비용 수정 가능
        </div>
        <div style={{margin: '10px 0 0 0', color: '#666', fontSize: '15px'}}>
          <span style={styles.yellow}>💡</span>구분은 <span style={styles.bold}>부위, 재료 종류, 보험/비급여 여부</span> 등으로 나누면 좋아요
        </div>
      </section>

      {/* 중요사항 */}
      <section id="important" style={styles.section}>
        <div style={{...styles.subTitle, color: '#e53e3e'}}><span>⚠️</span> 중요사항</div>
        <div style={styles.warningBox}>
          병원에서는 <span style={styles.bold}>직접 치료 옵션을 추가하거나 삭제할 수 없습니다.</span><br/>
          치료 옵션 항목은 <span style={styles.bold}>관리자(Admin)</span>가 사전 등록한 것만 사용 가능합니다.<br/>
          병원에서는 각 옵션에 대해 <span style={styles.bold}>비용(수가)</span>만 편집할 수 있으며, <span style={styles.bold}>옵션명 수정은 불가</span>합니다.<br/>
          원하는 옵션이 없는 경우, 병원은 <span style={styles.bold}>관리자에게 옵션 추가 요청</span>이 가능합니다.
        </div>
      </section>

      {/* 4. 이미지 & 영상 추가 */}
      <section id="media" style={styles.section}>
        <div style={styles.subTitle}><span style={styles.greenCheck}>✅</span> ④ 이미지 & 영상 추가</div>
        <div style={{marginBottom: 6}}>우측 하단</div>
        <ul style={styles.list}>
          <li>설명 보완용 이미지나 YouTube 영상 추가 가능</li>
          <li>환자가 직접 보는 화면에도 노출됨<br/>예: 레진 치료 전후, 시술 영상</li>
        </ul>
        <div style={{margin: '18px 0 0 0', fontWeight: 500}}>
          <span style={styles.icon}>✍️</span>공유 URL
        </div>
        <ul style={styles.list}>
          <li>레진 : <a href="https://youtu.be/URb57_Ex2f0" style={styles.link} target="_blank" rel="noopener noreferrer">https://youtu.be/URb57_Ex2f0</a></li>
          <li>인레이 : <a href="https://youtu.be/kqqXBkSUmrU" style={styles.link} target="_blank" rel="noopener noreferrer">https://youtu.be/kqqXBkSUmrU</a></li>
          <li>크라운+신경치료 : <a href="https://youtu.be/tUN4aXLsOBM" style={styles.link} target="_blank" rel="noopener noreferrer">https://youtu.be/tUN4aXLsOBM</a></li>
          <li>임플란트 : <a href="https://youtu.be/kqqXBkSUmrU" style={styles.link} target="_blank" rel="noopener noreferrer">https://youtu.be/kqqXBkSUmrU</a></li>
          <li>턱관절장애 : <a href="https://youtu.be/KXabtKPpPhg" style={styles.link} target="_blank" rel="noopener noreferrer">https://youtu.be/KXabtKPpPhg</a></li>
          <li>치주치료 : <a href="https://www.youtube.com/watch?v=0zOyQUllpHY" style={styles.link} target="_blank" rel="noopener noreferrer">https://www.youtube.com/watch?v=0zOyQUllpHY</a></li>
        </ul>
      </section>

      {/* 5. 저장하기 */}
      <section id="save" style={styles.section}>
        <div style={styles.subTitle}><span style={styles.greenCheck}>✅</span> ⑤ 저장하기</div>
        <div style={{marginBottom: 6}}>
          모든 입력이 완료되면 우측 파란 [저장] 버튼 클릭
        </div>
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
  warningBox: {
    background: '#fff5f5',
    border: '1.5px solid #e53e3e',
    borderRadius: '10px',
    padding: '18px 22px',
    margin: '18px 0',
    fontSize: '15px',
    color: '#e53e3e',
    lineHeight: 1.8,
    fontWeight: 500,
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
  yellow: {
    color: '#eab308',
    fontWeight: 'bold',
    marginRight: '4px',
  },
  link: {
    color: '#2563eb',
    textDecoration: 'underline',
    fontWeight: 500,
  },
};