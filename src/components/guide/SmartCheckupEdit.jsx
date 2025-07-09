import React from 'react';

function SmartCheckupEdit() {
  return (
    <div style={styles.contentContainer}>
      <h1 style={styles.mainTitle} id="intro">✅ <span style={styles.bold}>3. 검진수정</span></h1>

      {/* 화면 구성 */}
      <section style={styles.section} id="screen">
        <div style={styles.stepTitle}>🖥️ 화면 구성 - [검진하기] 클릭 → 검사 이미지 화면 진입</div>
        <ul style={styles.list}>
          <li><b>좌측:</b> 실제 환자의 <span style={styles.blue}>구강 촬영 이미지</span></li>
          <li style={{marginTop: 4, marginBottom: 4, fontSize: '15px', color: '#444'}}>하단 썸네일에서 <b>상악(maxilla) / 하악(mandible)</b> 전환 가능</li>
          <li><b>우측:</b> 파노라마 X-ray 이미지 <span style={styles.note}>(선택적으로 업로드 가능)</span><br/>
            <span style={{fontSize:'15px'}}>👉 [+ 버튼] 클릭 시 버튼 클릭 → PC에서 파노라마 X-ray 이미지 업로드</span>
          </li>
          <li><b>하단:</b> AI 분석 결과 요약</li>
        </ul>
        <div style={styles.subTitle}>📝작성 예시:</div>
        <ul style={styles.list}>
          <li>레진 5개</li>
          <li>인레이 4개</li>
          <li>크라운 3개</li>
          <li>임플란트 6개</li>
        </ul>
        <img src="/front_resource/guide_page/checkup_edit_page1.png" alt="검진수정 화면" style={styles.image} />
        <div style={styles.greenCheckBox}>✔️ AI가 자동으로 감지한 항목은 <span style={styles.bold}>색상 박스</span>로 표시되며, 필요 시 수동으로 치료유형 변경, 박스 추가/삭제 가능함</div>
      </section>

      {/* 도구 기능 */}
      <section style={styles.section} id="tools">
        <div style={styles.stepTitle}>✏️ 도구 기능</div>
        <img src="/front_resource/guide_page/checkup_edit_page2.png" alt="도구 기능" style={styles.image} />
        <ul style={styles.list}>
          <li><span style={styles.icon}>🖊️</span> <b>펜 도구:</b> 상단 툴바에서 펜 아이콘 클릭 → 직접 그리며 설명 가능</li>
          <li><span style={styles.icon}>🎨</span> <b>색상 변경:</b> 색상 아이콘 클릭 → 원하는 색 지정 후 적용</li>
          <li><span style={styles.icon}>🧽</span> <b>드로잉 삭제:</b> 지우개 아이콘 클릭 시 모든 드로잉 삭제됨<br/><span style={styles.note}>※ 선택 삭제 불가, 그린 선 전체 삭제됨</span></li>
          <li><span style={styles.icon}>👁️</span> <b>박스 숨기기:</b> AI 감지된 모든 박스 일괄 숨김</li>
          <li><span style={styles.icon}>🔁</span> <b>복원 버튼:</b> AI 검출 원본 상태로 되돌리기 (수정 내용 초기화됨)</li>
        </ul>
      </section>

      {/* 치료 유형 설정 */}
      <section style={styles.section} id="treatment-type">
        <div style={styles.stepTitle}>🦷 치료 유형 설정</div>
        <div style={{marginBottom: 8}}><b>박스 선택 및 치료유형 확인</b></div>
        <ul style={styles.list}>
          <li>구강 이미지에서 <span style={styles.bold}>박스를 왼쪽 마우스로 클릭</span>하면 박스가 선택됩니다.</li>
          <li>선택된 박스 위에서 <span style={styles.bold}>오른쪽 마우스를 클릭</span>하면 치료유형이 변경됩니다.</li>
          <li>예를 들어, 기존에 <b>R (레진)</b>으로 표시된 박스를 <b>I (인레이)</b>로 변경하려면:<br/>
            <span style={styles.greenCheckBox}>✔️ 해당 박스를 왼쪽 클릭 → 박스 선택</span><br/>
            <span style={styles.greenCheckBox}>✔️ 이후 오른쪽 클릭 → I (인레이) 선택</span>
          </li>
        </ul>
        <div style={styles.subTitle}>2. 치료유형 코드 및 색상 {'>'} 코드 변경 예정</div>
        <ul style={styles.list}>
          <li><span style={styles.treatmentR}>R</span> → 레진 <span style={styles.treatmentR}>(초록색)</span></li>
          <li><span style={styles.treatmentI}>I</span> → 인레이 <span style={styles.treatmentI}>(노란색)</span></li>
          <li><span style={styles.treatmentC}>C</span> → 크라운 <span style={styles.treatmentC}>(다홍색)</span></li>
          <li><span style={styles.treatmentIM}>IM</span> → 임플란트 <span style={styles.treatmentIM}>(회색)</span></li>
        </ul>
        <div style={styles.redText}>❌ 박스 삭제<br/>오른쪽 클릭으로 선택한 박스의 모서리에 X 버튼이 나타납니다. 클릭하면 해당 박스가 삭제됩니다.</div>
        <div style={styles.blueText}>➕ 박스 수동 추가<br/>하단의 임플란트 아이콘(사각형 또는 원형)을 클릭 후, 이미지 상 원하는 치아 위치를 클릭하면 새 박스가 생성됩니다.</div>
      </section>

      {/* 치료 자료 보기 및 항목별 설명 */}
      <section style={styles.section} id="materials">
        <div style={styles.stepTitle}>치료 관련 자료 보기 기능 안내 🦷</div>
        <div style={styles.blueText}>▶️ [화살표 버튼 클릭 시 활성화]</div>
        <img src="/front_resource/guide_page/checkup_edit_page3.png" alt="치료 유형 설정" style={styles.image} />
        <div style={styles.subTitle}>✅ 구성 항목별 설명</div>
        <ul style={styles.list}>
          <li><b>치료 관련 동영상</b><br/>선택한 치료 항목에 따라 관련된 설명 영상이 자동으로 재생됩니다.<br/>예를 들어, 환자에게 레진 치료가 필요한 경우, '홈덴 레진 치료' 영상이 연결되어 보여집니다.</li>
          <li><b>치료 설명</b><br/>환자에게 치료 전에 간단하게 전달할 수 있는 텍스트 설명이 제공됩니다. 설명에는 해당 치료가 필요한 상황, 치료 방식, 주의사항 등이 포함되어 있어 진료 전 안내용으로 활용하기 좋습니다.</li>
          <li><b>치료 사례</b><br/>병원에서 직접 등록한 치료 전·후 사진을 통해 실제 사례를 보여줄 수 있습니다.<br/><span style={styles.icon}>✍</span> 예를 들어, 인레이 또는 크라운 시술 전후 사진을 등록하면, 환자가 실제 치료 결과를 확인할 수 있어 신뢰도를 높일 수 있습니다.<br/><span style={styles.greenCheckBox}>✔️ 병원에서 사례 이미지를 등록하지 않은 경우, "치료 사례 이미지가 없습니다"라는 안내 문구가 표시됩니다.</span></li>
        </ul>
        <img src="/front_resource/guide_page/checkup_edit_page4.png" alt="치료 자료 보기" style={styles.image} />
        <div style={styles.note}>🏷️ 자료 등록 위치<br/>홈덴 커넥트 {'>'} ⚙️관리 {'>'} 치료 항목 및 옵션 설정 메뉴에서 치료 항목별 자료 등록 가능</div>
        <div style={styles.subTitle}>🎥 치료 자료 활용 예시 (체어사이드 설명)</div>
        <div style={styles.greenCheckBox}>✔️ 원장님 진료 전 체어타임 동안<br/>AI 분석 결과와 치료 정보를 활용해 환자에게 친절하게 설명 가능<br/>→ 라포 형성 & 환자 이해도 상승</div>
        <div style={styles.icon}>🗣️ 실제 설명 멘트 예시:</div>
        <div style={styles.mentBox}>
          “원장님 오시기 전에 AI 검진 결과 간단히 설명드릴게요.<br/>
          AI가 사진을 분석해서 충치나 치료가 필요한 부분을 미리 체크해준 거예요.<br/>
          최종 진단은 원장님이 직접 확인 후 정확히 안내해주실 예정이에요.”<br/>
          “예를 들어 이쪽은 레진 치료가 필요한데요,<br/>
          치료가 어떻게 진행되는지 영상으로 먼저 보여드릴게요.”
        </div>
      </section>

      {/* 진단 이후 프로세스 */}
      <section style={styles.section} id="after-diagnosis">
        <div style={styles.stepTitle}>원장님 진단 이후 프로세스 안내</div>
        <div style={{marginBottom: 8}}>
          환자 구강 사진과 AI 분석 내용을 확인한 뒤, <b>원장님이 최종 진단 내용을 직접 확인 및 수정하고 ‘저장’ 버튼을 눌러야</b> 다음 단계인 ‘치료계획 설정’ 화면으로 넘어갈 수 있습니다.
        </div>
        <div style={styles.greenCheckBox}>✔️ 원장님의 저장 작업이 완료되어야 이후 치료 항목 설정 및 상담 연동이 가능합니다</div>
        <img src="/front_resource/guide_page/checkup_edit_page5.png" alt="치료 자료 예시" style={styles.image} />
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
    maxWidth: '900px',
    marginTop: '18px',
    marginBottom: '30px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
  },
  icon: {
    fontSize: '18px',
    marginRight: '6px',
    verticalAlign: 'middle',
  },
  note: {
    color: '#666',
    fontSize: '15px',
    margin: '10px 0 0 0',
    display: 'inline-block',
  },
  blue: {
    color: '#2563eb',
    fontWeight: 'bold',
  },
  blueText: {
    color: '#2563eb',
    fontWeight: 'bold',
    margin: '12px 0 6px 0',
  },
  greenCheckBox: {
    color: '#22c55e',
    fontWeight: 'bold',
    margin: '8px 0',
    fontSize: '15px',
    display: 'block',
  },
  treatmentR: {
    color: '#22c55e',
    fontWeight: 'bold',
    fontSize: '16px',
    marginRight: '6px',
  },
  treatmentI: {
    color: '#eab308',
    fontWeight: 'bold',
    fontSize: '16px',
    marginRight: '6px',
  },
  treatmentC: {
    color: '#f87171',
    fontWeight: 'bold',
    fontSize: '16px',
    marginRight: '6px',
  },
  treatmentIM: {
    color: '#6b7280',
    fontWeight: 'bold',
    fontSize: '16px',
    marginRight: '6px',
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
  mentBox: {
    background: '#f8fafc',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '16px',
    margin: '16px 0',
    color: '#374151',
    fontSize: '15px',
    lineHeight: 1.7,
  },
};

export default SmartCheckupEdit; 