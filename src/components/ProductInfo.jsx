import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const plans = [
  {
    name: 'Basic',
    description: '소규모 치과를 위한 기본 패키지',
    monthly: '₩99,000',
    yearly: '₩82,500',
    yearlyNote: '연간 ₩990,000 (20% 할인)',
    features: [
      'AI 구강 분석 (월 100회)',
      '스마트 검진 전체 프로세스 (검진, 치료계획수립, 상담, 환자 앱전송)',
      '주치의 상담',
      '홈덴 앱 내 단골치과 노출(반경 5km 이내)',
      '기본 통계 리포트',
      '이메일 지원',
    ],
  },
  {
    name: 'Pro',
    description: '중규모 치과를 위한 전문가 패키지',
    monthly: '₩199,000',
    yearly: '₩165,800',
    yearlyNote: '연간 ₩1,990,000 (20% 할인)',
    features: [
      'AI 구강 분석 (무제한)',
      '스마트 검진 전체 프로세스 (검진, 치료계획수립, 상담, 환자 앱전송)',
      '주치의 상담',
      '홈덴 앱 내 단골치과 노출(반경 10km 이내)',
      '전자문진',
      'AI 기반 환자 맞춤형 CRM(이벤트 생성 및 맞춤 문자)',
      '기본 통계 리포트',
      '이메일 지원',
    ],
    popular: true,
  },
  {
    name: 'Enterprise',
    description: '대형 치과 및 체인점을 위한 엔터프라이즈',
    monthly: '₩399,000',
    yearly: '₩332,500',
    yearlyNote: '연간 ₩3,990,000 (20% 할인)',
    features: [
      'Pro 플랜의 모든 기능',
      '홈덴 앱 내 전문의 상담 인증치과 노출 및 우선 배정',
      '멀티 지점 관리',
      '커스텀 브랜딩',
      'API 연동',
      '전화 지원',
      '맞춤형 교육 프로그램',
    ],
  },
];

const redDot = <span style={{display:'inline-block',width:8,height:8,background:'#ff4d4f',borderRadius:'50%',marginRight:10,verticalAlign:'middle'}}></span>;

export default function ProductInfo() {
  const [isYearly, setIsYearly] = useState(false);
  const navigate = useNavigate();

  const handleStartClick = (plan) => {
    // Get the base price without any tax calculations
    const basePrice = isYearly ? plan.yearly : plan.monthly;
    const priceNumber = parseInt(basePrice.replace(/[^\d]/g, ''));
    
    // Extract yearly total from yearlyNote (e.g., "연간 ₩1,990,000 (20% 할인)" -> 1990000)
    let yearlyTotal = priceNumber;
    if (isYearly && plan.yearlyNote) {
      const yearlyMatch = plan.yearlyNote.match(/₩([\d,]+)/);
      if (yearlyMatch) {
        yearlyTotal = parseInt(yearlyMatch[1].replace(/,/g, ''));
      }
    }
    
    // Navigate to subscription confirmation page with plan details
    navigate('/subscription-confirm', {
      state: {
        planName: plan.name,
        planPrice: `₩${priceNumber.toLocaleString()}`,
        planPeriod: isYearly ? 'year' : 'month',
        yearlyTotal: `₩${yearlyTotal.toLocaleString()}`,
        subscriptionPrice: `₩${priceNumber.toLocaleString()}`,
        subtotal: `₩${priceNumber.toLocaleString()}`,
        vat: `₩0`,
        total: isYearly ? `₩${yearlyTotal.toLocaleString()}` : `₩${priceNumber.toLocaleString()}`,
      }
    });
  };

  const handleEnterpriseClick = () => {
    // Navigate to internal contact page
    navigate('/contact');
  };

  return (
    <div style={styles.wrapper}>
      <h1 style={styles.title}>가격 안내</h1>
      <p style={styles.subtitle}>치과 규모에 맞는 최적의 플랜을 선택하세요</p>
      <div style={styles.toggleOuterWrap}>
        <div style={styles.togglePill}>
          <div
            style={{
              ...styles.toggleSlider,
              left: isYearly ? '50%' : 0,
            }}
          />
          <button
            style={{
              ...styles.toggleBtn,
              color: !isYearly ? '#223046' : '#b0b8c1',
              fontWeight: !isYearly ? 700 : 500,
            }}
            onClick={() => setIsYearly(false)}
          >월간 결제</button>
          <button
            style={{
              ...styles.toggleBtn,
              color: isYearly ? '#223046' : '#b0b8c1',
              fontWeight: isYearly ? 700 : 500,
            }}
            onClick={() => setIsYearly(true)}
          >연간 결제</button>
          {isYearly && <span style={styles.discountBadge}>20% 할인</span>}
        </div>
      </div>
      <div style={styles.plansWrap}>
        {plans.map((plan) => {
          const isPro = plan.popular;
          return (
            <div
              key={plan.name}
              style={{
                ...styles.planCard,
                ...(isPro ? styles.proCard : {}),
              }}
              className="product-plan-card"
            >
              {isPro && <div style={styles.popularBadge}>가장 인기</div>}
              <div style={styles.planHeader(isPro)}>
                <span style={styles.planName}>{plan.name}</span>
                <span style={styles.planDesc}>{plan.description}</span>
              </div>
              {plan.name !== 'Enterprise' ? (
                <>
                  <div style={styles.planPriceWrap}>
                    <span style={styles.planPrice}>{isYearly ? plan.yearly : plan.monthly}</span>
                    {isYearly && <span style={styles.perMonth}>/월</span>}
                  </div>
                  {isYearly && <div style={styles.yearlyNote}>{plan.yearlyNote}</div>}
                </>
              ) : (
                <div style={styles.planPriceWrap}>
                  <span style={styles.contactText}>맞춤 견적</span>
                </div>
              )}
              <ul style={styles.featureList}>
                {plan.features.map(f => (
                  <li key={f} style={styles.featureItem}>{redDot}{f}</li>
                ))}
              </ul>
              <button
                style={plan.name === 'Pro' ? styles.startBtn : styles.outlineBtn}
                className={plan.name === 'Pro' ? 'product-plan-btn' : 'product-plan-btn outline'}
                onClick={() => plan.name === 'Enterprise' ? handleEnterpriseClick() : handleStartClick(plan)}
              >
                {plan.name === 'Enterprise' ? '문의하기' : '시작하기'}
              </button>
            </div>
          );
        })}
      </div>
      <style>{`
        .product-plan-card {
          transition: transform 0.18s cubic-bezier(.4,1.3,.5,1), box-shadow 0.18s cubic-bezier(.4,1.3,.5,1);
        }
        .product-plan-card:hover {
          transform: scale(1.02) translateY(-4px);
          box-shadow: 0 8px 32px 0 rgba(34,48,70,0.10);
          z-index: 10;
        }
        .product-plan-btn.outline {
          border-color: #cfd8dc !important;
          color: #223046 !important;
        }
        .product-plan-btn.outline:hover {
          background: #223046 !important;
          color: #fff !important;
          border-color: #223046 !important;
        }
        .product-plan-btn {
          font-weight: 700;
        }
        .product-plan-btn:hover {
          background: #e53e3e !important;
          color: #fff !important;
        }
      `}</style>
    </div>
  );
}

const styles = {
  wrapper: {
    maxWidth: 1440,
    margin: '0 auto',
    padding: '60px 20px',
    fontFamily: 'Pretendard, sans-serif',
    background: '#f8fafc',
    minHeight: '100vh',
  },
  title: {
    fontSize: 40,
    fontWeight: 800,
    textAlign: 'center',
    marginBottom: 10,
    color: '#223046',
    letterSpacing: '-1px',
  },
  subtitle: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 38,
    color: '#555',
  },
  toggleOuterWrap: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: 38,
  },
  togglePill: {
    position: 'relative',
    width: 320,
    height: 38,
    background: '#f3f5f7',
    borderRadius: 20,
    boxShadow: '0 1px 4px 0 rgba(0,0,0,0.03)',
    display: 'flex',
    alignItems: 'center',
    padding: 3,
    gap: 0,
  },
  toggleSlider: {
    position: 'absolute',
    top: 3,
    left: 0,
    width: '50%',
    height: 32,
    background: '#fff',
    borderRadius: 16,
    transition: 'left 0.18s cubic-bezier(.4,1.3,.5,1)',
    zIndex: 1,
    boxShadow: '0 1px 4px 0 rgba(0,0,0,0.04)',
  },
  toggleBtn: {
    flex: 1,
    fontSize: 16,
    height: 32,
    border: 'none',
    background: 'transparent',
    borderRadius: 16,
    cursor: 'pointer',
    fontWeight: 700,
    outline: 'none',
    transition: 'color 0.2s',
    position: 'relative',
    zIndex: 2,
  },
  discountBadge: {
    position: 'absolute',
    right: -70,
    top: '50%',
    transform: 'translateY(-50%)',
    background: '#ff4d4f',
    color: '#fff',
    fontWeight: 700,
    fontSize: 13,
    borderRadius: 12,
    padding: '2px 10px',
    marginLeft: 10,
    zIndex: 2,
    height: 24,
    display: 'flex',
    alignItems: 'center',
  },
  plansWrap: {
    display: 'flex',
    gap: 48,
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 20,
  },
  planCard: {
    background: '#fff',
    border: '1.5px solid #ececec',
    borderRadius: 24,
    width: 425,
    padding: '38px 36px 32px 36px',
    boxShadow: '0 2px 12px 0 rgba(34,48,70,0.06)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 24,
    minHeight: 480,
    transition: 'box-shadow 0.18s cubic-bezier(.4,1.3,.5,1), transform 0.18s cubic-bezier(.4,1.3,.5,1)',
  },
  proCard: {
    border: '2px solid #ff4d4f',
    boxShadow: '0 4px 24px 0 rgba(255,77,79,0.08)',
    zIndex: 2,
  },
  popularBadge: {
    position: 'absolute',
    top: -18,
    left: '50%',
    transform: 'translateX(-50%)',
    background: '#ff4d4f',
    color: '#fff',
    fontWeight: 700,
    fontSize: 13,
    borderRadius: 10,
    padding: '3px 16px',
    zIndex: 3,
    boxShadow: '0 1px 4px 0 rgba(255,77,79,0.10)',
    height: 26,
    display: 'flex',
    alignItems: 'center',
  },
  planHeader: (isPopular) => ({
    textAlign: 'center',
    marginBottom: 10,
    marginTop: isPopular ? 18 : 0,
  }),
  planName: {
    fontSize: 26,
    fontWeight: 800,
    color: '#223046',
    marginBottom: 2,
    letterSpacing: '-0.5px',
    display: 'block',
  },
  planDesc: {
    fontSize: 15,
    color: '#888',
    marginBottom: 0,
    textAlign: 'center',
    minHeight: 24,
    fontWeight: 400,
    display: 'block',
  },
  planPriceWrap: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    margin: '18px 0 6px 0',
  },
  planPrice: {
    fontSize: 36,
    fontWeight: 800,
    color: '#223046',
    marginRight: 4,
    letterSpacing: '-1px',
  },
  perMonth: {
    fontSize: 16,
    fontWeight: 600,
    color: '#888',
    marginLeft: 2,
    marginBottom: 2,
  },
  yearlyNote: {
    fontSize: 14,
    color: '#ff4d4f',
    marginBottom: 10,
    fontWeight: 700,
    textAlign: 'center',
  },
  featureList: {
    listStyle: 'none',
    padding: 0,
    margin: '18px 0 24px 0',
    width: '100%',
    color: '#223046',
  },
  featureItem: {
    fontSize: 15,
    marginBottom: 10,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 0,
    color: '#223046',
    fontWeight: 400,
  },
  startBtn: {
    width: '100%',
    padding: '13px 0',
    background: '#ff4d4f',
    color: '#fff',
    fontWeight: 700,
    fontSize: 17,
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    marginTop: 8,
    transition: 'background 0.2s',
    boxShadow: '0 2px 8px 0 rgba(255,77,79,0.10)',
  },
  outlineBtn: {
    width: '100%',
    padding: '13px 0',
    background: '#fff',
    color: '#223046',
    fontWeight: 700,
    fontSize: 17,
    border: '2px solid #cfd8dc',
    borderRadius: 8,
    cursor: 'pointer',
    marginTop: 8,
    transition: 'background 0.2s',
  },
  contactText: {
    fontSize: 28,
    fontWeight: 700,
    color: '#666',
    letterSpacing: '-0.5px',
  },
}; 