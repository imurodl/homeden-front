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
          <span style={styles.subscribeToText}>HomeDen {planName} 플랜 구독 신청</span>
          <div style={styles.priceRow}>
            <span style={styles.price}>{planPrice}</span>
            <span style={styles.period}>{planPeriod === 'month' ? '월' : '연'}</span>
          </div>
        </div>

        <div style={styles.divider}></div>

        <div style={styles.billingDetails}>
          <div style={styles.billingRow}>
            <span style={styles.billingLabel}>HomeDen {planName} 플랜</span>
            <span style={styles.billingAmount}>{subscriptionPrice}</span>
          </div>
          <div style={styles.billingRowSub}>
            <span style={styles.billingLabelSub}>{planPeriod === 'month' ? '매월 자동 결제' : '매년 자동 결제'}</span>
          </div>
          
          <div style={styles.subtotalRow}>
            <span style={styles.billingLabel}>소계</span>
            <span style={styles.billingAmount}>{subtotal}</span>
          </div>
          
          <div style={styles.vatRow}>
            <span style={styles.billingLabel}>부가세 (10%)</span>
            <span style={styles.vatAmount}>{vat}</span>
          </div>
          
          <div style={styles.totalRow}>
            <span style={styles.totalLabel}>오늘 결제 금액</span>
            <span style={styles.totalAmount}>{total}</span>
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
              위에 명시된 금액과 주기로 자동 결제됩니다. 가격은{' '} 
              <a href="/legal/terms" target="_blank" rel="noopener noreferrer" style={styles.termsLink}>이용약관</a>에 따라 변경될 수 있으며, 언제든지{' '}
              <a href="/legal/refund" target="_blank" rel="noopener noreferrer" style={styles.termsLink}>취소</a>할 수 있습니다.
              구독 시 HomeDen의{' '}
              <a href="/legal/terms" target="_blank" rel="noopener noreferrer" style={styles.termsLink}>이용약관</a> 및{' '}
              <a href="/legal/privacy" target="_blank" rel="noopener noreferrer" style={styles.termsLink}>개인정보처리방침</a>에 동의하게 되며,
              갱신 및 기타 구매에 대해 등록하신 결제 수단으로 청구됨을 인지하고 동의합니다.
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
        구독하기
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
  planTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: '#ff4d4f',
    marginBottom: 24,
    textAlign: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  subscriptionInfo: {
    marginBottom: 24,
  },
  subscribeToText: {
    fontSize: 15,
    color: '#666',
    display: 'block',
    marginBottom: 12,
    textAlign: 'center',
  },
  priceRow: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 8,
    justifyContent: 'center',
  },
  price: {
    fontSize: 40,
    fontWeight: 800,
    color: '#223046',
  },
  period: {
    fontSize: 16,
    color: '#666',
    fontWeight: 500,
  },
  divider: {
    height: 1,
    background: '#e1e4e8',
    margin: '24px 0',
  },
  billingDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  billingRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  billingLabel: {
    fontSize: 14,
    color: '#666',
  },
  billingAmount: {
    fontSize: 14,
    color: '#223046',
    fontWeight: 500,
  },
  subtotalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTop: '1px solid #e1e4e8',
  },
  vatRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  vatAmount: {
    fontSize: 14,
    color: '#666',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTop: '2px solid #223046',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 700,
    color: '#223046',
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: 800,
    color: '#223046',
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
  billingRowSub: {
    paddingLeft: 0,
    marginTop: -8,
    marginBottom: 8,
  },
  billingLabelSub: {
    fontSize: 13,
    color: '#999',
    fontStyle: 'italic',
  },
};

export default SubscriptionConfirm;