import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Checkbox } from '@progress/kendo-react-inputs';

function SubscriptionConfirm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isChecked, setIsChecked] = useState(false);
  
  // Get plan info from location state or default values
  // 위치 상태에서 플랜 정보를 가져오거나 기본값을 사용합니다.
  const planName = location.state?.planName || 'HOMEDEN CONNECT';
  const planPrice = location.state?.planPrice || '₩22,000';
  const planPeriod = location.state?.planPeriod || 'month';
  const yearlyTotal = location.state?.yearlyTotal || '₩22,000';
  const subscriptionPrice = location.state?.subscriptionPrice || '₩20,000';
  const subtotal = location.state?.subtotal || '₩20,000';
  const vat = location.state?.vat || '₩2,000';
  const total = location.state?.total || '₩22,000';

  const handleSubscribe = () => {
    if (isChecked) {
      // TODO: Implement payment logic | 결제 로직 구현
      console.log('Proceeding to payment...');
    }
  };

  return (
    <div style={styles.container}>
      {/* Back Button */}
      <button 
        style={styles.backButton}
        onClick={() => navigate(-1)}
      >
        ←
      </button>

      {/* Logo */}
      <div style={styles.logoContainer}>
        <img 
          src="/front_resource/static/homeden_connect.png" 
          alt="HOMEDEN" 
          style={styles.logo}
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'block';
          }}
        />
        <div style={{ ...styles.logoText, display: 'none' }}>HOMEDEN</div>
      </div>

      {/* Receipt Card */}
      <div style={styles.receiptCard}>
        
        <div style={styles.subscriptionInfo}>
          <div style={styles.planBadge}>HomeDen {planName}</div>
          <div style={styles.priceRow}>
            <span style={styles.price}>{planPeriod === 'month' ? planPrice : yearlyTotal}</span>
          </div>
        </div>
      </div>

      {/* Terms Checkbox */}
      <div style={styles.checkboxContainer}>
        <Checkbox
          value={isChecked}
          onChange={(e) => setIsChecked(e.value)}
          label={
            <span style={styles.checkboxLabel}>
              위에 명시된 금액으로 1회 결제가 진행됩니다. 선택하신 플랜은 결제일로부터 {planPeriod === 'month' ? '1개월' : '1년'}간 이용 가능하며, 
              만료 시 서비스를 계속 이용하시려면 재결제가 필요합니다. 가격은{' '} 
              <a href="/legal/terms" target="_blank" rel="noopener noreferrer" style={styles.termsLink}>이용약관</a>에 따라 변경될 수 있으며,{' '}
              <a href="/legal/refund" target="_blank" rel="noopener noreferrer" style={styles.termsLink}>환불 정책</a>이 적용됩니다.
              결제 시 HomeDen의{' '}
              <a href="/legal/terms" target="_blank" rel="noopener noreferrer" style={styles.termsLink}>이용약관</a> 및{' '}
              <a href="/legal/privacy" target="_blank" rel="noopener noreferrer" style={styles.termsLink}>개인정보처리방침</a>에 동의하게 됩니다.
            </span>
          }
        />
      </div>

      {/* Subscribe Button */}
      <button
        style={{
          ...styles.subscribeButton,
          ...(isChecked ? {} : styles.subscribeButtonDisabled)
        }}
        onClick={handleSubscribe}
        disabled={!isChecked}
        onMouseEnter={(e) => {
          if (isChecked) {
            e.target.style.background = '#e53e3e';
            e.target.style.transform = 'translateY(-1px)';
            e.target.style.boxShadow = '0 4px 12px 0 rgba(255,77,79,0.20)';
          }
        }}
        onMouseLeave={(e) => {
          if (isChecked) {
            e.target.style.background = '#ff4d4f';
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 2px 8px 0 rgba(255,77,79,0.10)';
          }
        }}
      >
        결제하기
      </button>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: 600,
    margin: '0 auto',
    padding: '60px 20px 40px',
    fontFamily: 'Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
    minHeight: '100vh',
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    background: 'transparent',
    border: 'none',
    fontSize: 24,
    color: '#666',
    cursor: 'pointer',
    padding: '8px 16px',
    borderRadius: 8,
    transition: 'all 0.2s ease',
    ':hover': {
      background: '#f3f4f6',
    }
  },
  logoContainer: {
    textAlign: 'center',
    marginBottom: 40,
  },
  logo: {
    height: 40,
    width: 'auto',
  },
  logoText: {
    fontSize: 28,
    fontWeight: 800,
    color: '#ff4d4f',
    letterSpacing: '-0.5px',
  },
  receiptCard: {
    background: '#ffffff',
    borderRadius: 16,
    padding: '40px 32px',
    marginBottom: 32,
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    border: '1px solid #f0f0f0',
  },
  subscriptionInfo: {
    textAlign: 'center',
    padding: '20px 0',
  },
  planBadge: {
    display: 'inline-block',
    background: '#ff4d4f',
    color: '#fff',
    padding: '6px 20px',
    borderRadius: 20,
    fontSize: 14,
    fontWeight: 600,
    marginBottom: 20,
  },
  priceRow: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 4,
    justifyContent: 'center',
    marginBottom: 12,
  },
  price: {
    fontSize: 48,
    fontWeight: 800,
    color: '#223046',
    letterSpacing: '-1px',
  },
  period: {
    fontSize: 20,
    color: '#666',
    fontWeight: 500,
  },
  checkboxContainer: {
    marginBottom: 24,
    padding: '16px',
    background: '#ffffff',
    borderRadius: 8,
    border: '1px solid #e1e4e8',
  },
  checkboxLabel: {
    fontSize: 13,
    color: '#666',
    lineHeight: 1.6,
    marginLeft: 8,
  },
  termsLink: {
    color: '#3b82f6',
    textDecoration: 'underline',
  },
  subscribeButton: {
    width: '100%',
    padding: '16px 0',
    background: '#ff4d4f',
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 700,
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px 0 rgba(255,77,79,0.10)',
  },
  subscribeButtonDisabled: {
    background: '#d1d5db',
    cursor: 'not-allowed',
    boxShadow: 'none',
  },
};

export default SubscriptionConfirm;