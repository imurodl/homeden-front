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
    <div className="subscription-confirm-container">
      <MessageDialog 
        msg={msg} 
        setMsg={setMsg} 
        onOk={msg.onOk || (() => setMsg({visible: false}))}
      />
      {/* Back Button */}
      <button 
        className="back-button"
        onClick={() => navigate(-1)}
      >
        ←
      </button>

      {/* Logo */}
      <div className="logo-container">
        <img 
          src="/front_resource/static/homeden_connect.png" 
          alt="HOMEDEN" 
          className="logo"
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'block';
          }}
        />
        <div className="logo-text">HOMEDEN</div>
      </div>

      {/* Receipt Card */}
      <div className="receipt-card">
        <div className="subscription-info">
          <div className="plan-badge">HomeDen {planName}</div>
          <div className="price-row">
            <span className="price">{planPeriod === 'month' ? planPrice : yearlyTotal}</span>
          </div>
        </div>
      </div>

      {/* Terms Checkbox */}
      <div className="checkbox-container">
        <Checkbox
          value={isChecked}
          onChange={(e) => setIsChecked(e.value)}
          label={
            <span className="checkbox-label">
              위에 명시된 금액으로 1회 결제가 진행됩니다. 선택하신 플랜은 결제일로부터 {planPeriod === 'month' ? '1개월' : '1년'}간 이용 가능하며, 
              만료 시 서비스를 계속 이용하시려면 재결제가 필요합니다. 가격은{' '} 
              <a href="/legal/terms" target="_blank" rel="noopener noreferrer" className="terms-link">이용약관</a>에 따라 변경될 수 있으며,{' '}
              <a href="/legal/refund" target="_blank" rel="noopener noreferrer" className="terms-link">환불 정책</a>이 적용됩니다.
              결제 시 HomeDen의{' '}
              <a href="/legal/terms" target="_blank" rel="noopener noreferrer" className="terms-link">이용약관</a> 및{' '}
              <a href="/legal/privacy" target="_blank" rel="noopener noreferrer" className="terms-link">개인정보처리방침</a>에 동의하게 됩니다.
            </span>
          }
        />
      </div>

      {/* Subscribe Button */}
      <button
        className={`subscribe-button ${!isChecked ? 'disabled' : ''}`}
        onClick={handlePayment}
        disabled={!isChecked}
      >
        결제하기
      </button>
    </div>
  );
}

export default SubscriptionConfirm;