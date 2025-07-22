import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { plans } from '../data/defineDatas.js'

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
    <div className="product-info-wrapper">
      <h1 className="title">가격 안내</h1>
      <p className="subtitle">치과 규모에 맞는 최적의 플랜을 선택하세요</p>
      <div className="toggle-outer-wrap">
        <div className="toggle-pill">
          <div className={`toggle-slider ${isYearly ? 'yearly' : ''}`} />
          <button
            className={`toggle-btn ${!isYearly ? 'active' : ''}`}
            onClick={() => setIsYearly(false)}
          >월간 결제</button>
          <button
            className={`toggle-btn ${isYearly ? 'active' : ''}`}
            onClick={() => setIsYearly(true)}
          >연간 결제</button>
          {isYearly && <span className="discount-badge">20% 할인</span>}
        </div>
      </div>
      <div className="plans-wrap">
        {plans.map((plan) => {
          const isPro = plan.popular;
          return (
            <div
              key={plan.name}
              className={`plan-card ${isPro ? 'pro-card' : ''}`}
            >
              {isPro && <div className="popular-badge">가장 인기</div>}
              <div className={`plan-header ${isPro ? 'popular' : ''}`}>
                <span className="plan-name">{plan.name}</span>
                <span className="plan-desc">{plan.description}</span>
              </div>
              {plan.name !== 'Enterprise' ? (
                <>
                  <div className="plan-price-wrap">
                    <span className="plan-price">{isYearly ? plan.yearly : plan.monthly}</span>
                    {isYearly && <span className="per-month">/월</span>}
                  </div>
                  {isYearly && <div className="yearly-note">{plan.yearlyNote}</div>}
                </>
              ) : (
                <div className="plan-price-wrap">
                  <span className="contact-text">맞춤 견적</span>
                </div>
              )}
              <ul className="feature-list">
                {plan.features.map(f => (
                  <li key={f} className="feature-item"><span className="red-dot"></span>{f}</li>
                ))}
              </ul>
              <button
                className={plan.name === 'Pro' ? 'start-btn' : 'outline-btn'}
                onClick={() => plan.name === 'Enterprise' ? handleEnterpriseClick() : handleStartClick(plan)}
              >
                {plan.name === 'Enterprise' ? '문의하기' : '시작하기'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}