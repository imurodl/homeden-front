import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Checkbox } from '@progress/kendo-react-inputs';
import * as PortOne from '@portone/browser-sdk/v2';
import { useLoginInfoStore } from 'libs';
import { MessageDialog } from '../components/common/MessageDialog';

function SubscriptionConfirm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isChecked, setIsChecked] = useState(false);
  const [msg, setMsg] = useState({visible: false});
  const { loginInfo } = useLoginInfoStore();
  
  // Get plan info from location state or default values
  const planName = location.state?.planName || 'HOMEDEN CONNECT';
  const planPrice = location.state?.planPrice || '₩22,000';
  const planPeriod = location.state?.planPeriod || 'month';
  const yearlyTotal = location.state?.yearlyTotal || '₩22,000';

  const handlePayment = async () => {
    if (!isChecked) return;

    // Get user information
    const savedEmail = localStorage.getItem('HOMEDEN_ACCOUNT');
    const userEmail = savedEmail || "customer@example.com";
    const userName = loginInfo?.name || "고객";
    const userPhone = loginInfo?.phone_number || "010-0000-0000";

    try {
      // Generate unique payment ID
      const paymentId = `payment-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      
      // Extract price number from formatted string
      const priceString = planPeriod === 'month' ? planPrice : yearlyTotal;
      const amount = parseInt(priceString.replace(/[^\d]/g, ''));
      
      // Create order name with plan details
      const orderName = `HomeDen ${planName} - ${planPeriod === 'month' ? '월간' : '연간'} 결제`;

      // Request payment through PortOne
      const response = await PortOne.requestPayment({
        storeId: process.env.REACT_APP_PORTONE_STORE_ID,
        channelKey: process.env.REACT_APP_PORTONE_CHANNEL_KEY,
        paymentId: paymentId,
        orderName: orderName,
        totalAmount: amount,
        currency: "CURRENCY_KRW",
        payMethod: "CARD",
        customer: {
          email: userEmail,
          phoneNumber: userPhone,
          fullName: userName
        },
        isTestChannel: true,
        redirectUrl: `${window.location.origin}/payment-redirect`,
      });

      // Handle payment response
      if (response.code !== undefined) {
        // Payment failed
        setMsg({
          visible: true,
          title: "결제 실패",
          msg: response.message || '결제 처리 중 오류가 발생했습니다.'
        });
      } else {
        // Payment successful
        setMsg({
          visible: true,
          title: "결제 완료",
          msg: '결제가 성공적으로 완료되었습니다!',
          onOk: () => navigate('/')
        });
      }
    } catch (error) {
      console.error('Payment error:', error);
      setMsg({
        visible: true,
        title: "오류",
        msg: '결제 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
      });
    }
  };

  return (
    <div style={styles.container}>
      <MessageDialog 
        msg={msg} 
        setMsg={setMsg} 
        onOk={msg.onOk || (() => setMsg({visible: false}))}
      />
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
        onClick={handlePayment}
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