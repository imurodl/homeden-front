import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

function PaymentRedirect() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Parse query parameters from redirect
    const params = new URLSearchParams(location.search);
    const paymentId = params.get('paymentId');
    const code = params.get('code');
    const message = params.get('message');

    if (code) {
      // Payment failed
      alert(`결제 실패: ${message || '결제 처리 중 오류가 발생했습니다.'}`);
      navigate('/');
    } else if (paymentId) {
      // Payment successful
      alert('결제가 성공적으로 완료되었습니다!');
      navigate('/');
    } else {
      // No payment information
      alert('잘못된 접근입니다.');
      navigate('/');
    }
  }, [location, navigate]);

  return (
    <div style={styles.container}>
      <div style={styles.loader}>
        <h2>결제 처리 중...</h2>
        <p>잠시만 기다려주세요.</p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: '#f8fafc',
  },
  loader: {
    textAlign: 'center',
    padding: 40,
    background: '#fff',
    borderRadius: 16,
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
};

export default PaymentRedirect;