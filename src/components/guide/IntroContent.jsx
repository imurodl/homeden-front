import React from 'react';

// Content for "홈덴 커넥트 소개"
export const IntroContent = () => (
  <div style={introStyles.contentContainer}>
    <h2 id="what-is-homden" style={introStyles.h2}>🔍 홈덴 & 홈덴 커넥트란?</h2>
    
    <h3 id="homden-app" style={introStyles.h3}>🦷 홈덴 앱 (환자용)</h3>
    <p>환자는 집에서 AI로 셀프 구강체크하고, 전문의 상담 및 치과 연결까지 할 수 있어요</p>
    <ul style={introStyles.ul}>
      <li>AI 셀프 구강체크</li>
      <li>전문의 사진 상담</li>
      <li>매거진(치과정보)</li>
      <li>단골치과 등록 및 연결</li>
    </ul>

    <h3 id="homden-connect" style={introStyles.h3}>💻 홈덴 커넥트 (병원용)</h3>
    <p>홈덴 사용자(환자)와 병원을 연결하는 전용 관리자 플랫폼으로, 환자 유치와 매출 성장을 동시에 실현하는 올-인-원 웹 플랫폼입니다.</p>
    <p>💡 홈덴 커넥트는 설치가 필요 없는 웹 기반 플랫폼입니다. <a href="https://front.homeden.kr" target="_blank" rel="noopener noreferrer">https://front.homeden.kr</a> 에 접속해, 병원 전용 계정을 생성하고 바로 시작할 수 있습니다.</p>
    
    <hr style={introStyles.hr} />

    <h2 id="main-features" style={introStyles.h2}>💡 홈덴 커넥트 주요 기능</h2>
    <ol style={introStyles.ol}>
      <li>
        <h4 id="feature-wait" style={introStyles.h4}>대기 ZERO 전자문진</h4>
        <ul>
          <li>방문 전부터 환자-병원 연결이 즉시 시작됩니다.</li>
          <li>노쇼, 대기시간은 줄고 매출은 상승!</li>
        </ul>
      </li>
      <li>
        <h4 id="feature-ai" style={introStyles.h4}>AI 1차 스크리닝</h4>
        <ul>
          <li>분석은 AI가, 설득은 원장님이!</li>
          <li>신뢰도는 2배 UP, 고가 치료 전환도 쉬워집니다.</li>
        </ul>
      </li>
      <li>
        <h4 id="feature-digital" style={introStyles.h4}>디지털화된 진단, 상담</h4>
        <ul>
          <li>진단 및 상담 과정을 시각화하여 오류 없이 전달</li>
          <li>직원 업무는 줄이고, 환자 동의율은 높일 수 있습니다.</li>
        </ul>
      </li>
       <li>
        <h4 id="feature-comm" style={introStyles.h4}>💬 진료중 환자와의 소통 강화</h4>
      </li>
      <li>
        <h4 id="feature-crm" style={introStyles.h4}>🧠 AI 기반 개인 맞춤형 CRM</h4>
        <ul>
          <li>고객 충성도를 올리는 스마트한 CRM</li>
          <li>AI가 생성하는 환자별 맞춤 문자로 충성 고객 확보</li>
        </ul>
      </li>
      <li>
        <h4 id="feature-recall" style={introStyles.h4}>♻️ AI 구환 부활 프로젝트</h4>
        <ul>
          <li>구환 이벤트 추천 및 자동 생성</li>
          <li>잊힌 환자도 AI가 다시 호출!</li>
          <li>마케팅 비용 0원으로 구환 유치율 상승</li>
        </ul>
      </li>
    </ol>

    <hr style={introStyles.hr} />

    <h2 id="pricing" style={introStyles.h2}>💰 유료 기능 안내</h2>
    <p style={{textAlign: 'center', marginBottom: '20px'}}>치과 규모에 맞는 최적의 플랜을 선택하세요. 홈덴 커넥트는 월간 또는 연간 결제로 이용할 수 있으며, <br/> <span style={{color: '#e53e3e', fontWeight: 'bold'}}>연간 결제 시 20% 할인이 적용됩니다.</span></p>

    <img src="/front_resource/guide_page/prices_guide.png" alt="Pricing plans" style={introStyles.pricingImage} />
    
    <p style={introStyles.footerNote}>✔️ 연간 결제 시 약정 기준으로 할인이 적용됩니다. 자세한 내용은 고객 지원 또는 상담을 통해 확인해주세요.</p>
  </div>
);

// Styles for the introduction content
const introStyles = {
  contentContainer: {
    maxWidth: '900px',
    margin: '0 auto',
    lineHeight: '1.7',
    color: '#333',
  },
  h2: {
    fontSize: '28px',
    fontWeight: 'bold',
    marginBottom: '20px',
    paddingBottom: '10px',
    borderBottom: '2px solid #eee',
  },
  h3: {
    fontSize: '22px',
    fontWeight: '600',
    marginTop: '30px',
    marginBottom: '10px',
  },
  h4: {
    fontSize: '18px',
    fontWeight: '600',
    marginBottom: '8px',
  },
  ul: {
    paddingLeft: '20px',
    marginBottom: '20px',
  },
  ol: {
    paddingLeft: '20px',
  },
  hr: {
    border: 0,
    borderTop: '1px solid #e0e0e0',
    margin: '40px 0',
  },
  pricingImage: {
    width: '100%',
    borderRadius: '8px',
    marginTop: '20px',
  },
  footerNote: {
    textAlign: 'center',
    marginTop: '30px',
    color: '#555',
    fontSize: '14px',
  },
}; 