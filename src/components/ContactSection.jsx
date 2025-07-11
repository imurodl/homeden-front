import React, { useState } from 'react';

const ContactSection = () => {
  const [formData, setFormData] = useState({
    name: '',
    hospital: '',
    phone: '',
    email: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Simple validation
    if (!formData.name || !formData.phone || !formData.email) {
      alert('이름, 연락처, 이메일은 필수 입력 항목입니다.');
      return;
    }

    setIsSubmitting(true);

    try {
      const submitData = {
        name: formData.name,
        hospital: formData.hospital || '',
        phone: formData.phone,
        email: formData.email,
        message: formData.message || '',
      };

      console.log('Sending data:', submitData);

      // Submit to Google Apps Script endpoint
      const response = await fetch(
        'https://script.google.com/macros/s/AKfycbw9RT5IZ3FZHuQF8Vxi1lwrTPOrbch7GrlAxHtaL9JDScKVQ9_ykrJ0X0y_DiEBFiD4/exec',
        {
          method: 'POST',
          mode: 'no-cors', // Google Apps Script doesn't support CORS
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(submitData),
        }
      );

      // Since mode is 'no-cors', we can't read the response
      // We assume success if no error is thrown
      alert('문의가 성공적으로 전송되었습니다! 24시간 내에 담당자가 연락드리겠습니다.');

      // Reset form
      setFormData({
        name: '',
        hospital: '',
        phone: '',
        email: '',
        message: '',
      });
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('상담 신청에 실패했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>문의 & 데모 신청</h2>
        <p style={styles.subtitle}>
          HomeDen 솔루션에 대해 더 자세히 알고 싶으시거나
          <br />
          무료 데모를 체험해보고 싶으시다면 언제든 연락주세요
        </p>
      </div>

      <div style={styles.content}>
        {/* Contact Form */}
        <div style={styles.formSection}>
          <h3 style={styles.formTitle}>무료 상담 신청</h3>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>이름 *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="홍길동"
                  required
                  style={styles.input}
                  onFocus={(e) => e.target.style.borderColor = '#ff4d4f'}
                  onBlur={(e) => e.target.style.borderColor = '#ddd'}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>병원명</label>
                <input
                  type="text"
                  name="hospital"
                  value={formData.hospital}
                  onChange={handleChange}
                  placeholder="서울대치과의원"
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>연락처 *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="010-1234-5678"
                  required
                  style={styles.input}
                  onFocus={(e) => e.target.style.borderColor = '#ff4d4f'}
                  onBlur={(e) => e.target.style.borderColor = '#ddd'}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>이메일 *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                  required
                  style={styles.input}
                  onFocus={(e) => e.target.style.borderColor = '#ff4d4f'}
                  onBlur={(e) => e.target.style.borderColor = '#ddd'}
                />
              </div>
            </div>

            <div style={styles.formGroupFull}>
              <label style={styles.label}>문의사항</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="궁금한 점이나 요청사항을 자유롭게 작성해주세요"
                rows={4}
                style={styles.textarea}
                onFocus={(e) => e.target.style.borderColor = '#ff4d4f'}
                onBlur={(e) => e.target.style.borderColor = '#ddd'}
              />
            </div>

            <button 
              type="submit" 
              style={{
                ...styles.submitButton,
                ...(isSubmitting ? styles.submitButtonDisabled : {})
              }}
              disabled={isSubmitting}
              onMouseEnter={(e) => {
                if (!isSubmitting) {
                  e.target.style.background = '#e53e3e';
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 12px rgba(255,77,79,0.20)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSubmitting) {
                  e.target.style.background = '#ff4d4f';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }
              }}
            >
              {isSubmitting ? '전송 중...' : '지금 상담받기'}
            </button>
          </form>
        </div>

        {/* Contact Information */}
        <div style={styles.infoSection}>
          <h3 style={styles.infoTitle}>연락처 정보</h3>
          
          <div style={styles.infoItem}>
            <div style={styles.infoIcon}>📧</div>
            <div>
              <div style={styles.infoLabel}>이메일</div>
              <div style={styles.infoValue}>info@iclocorp.com</div>
            </div>
          </div>

          <div style={styles.infoItem}>
            <div style={styles.infoIcon}>📞</div>
            <div>
              <div style={styles.infoLabel}>대표번호</div>
              <div style={styles.infoValue}>070-4147-2804</div>
            </div>
          </div>

          <div style={styles.infoItem}>
            <div style={styles.infoIcon}>📍</div>
            <div>
              <div style={styles.infoLabel}>주소</div>
              <div style={styles.infoValue}>
                <div style={styles.addressItem}>
                  <strong>본사:</strong> 제주도 제주시 첨단로330 A동 C11호
                </div>
                <div style={styles.addressItem}>
                  <strong>서울지사:</strong> 서울특별시 강서구 양천로 424
                  <br />
                  데시앙플렉스 지식산업센터 931-932호
                </div>
                <div style={styles.addressItem}>
                  <strong>광주지사:</strong> 광주광역시 동구 금남로 193-22
                  <br />
                  광주AI창업캠프 1호 601호
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '60px 20px',
    fontFamily: 'Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
  },
  header: {
    textAlign: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 36,
    fontWeight: 800,
    color: '#223046',
    marginBottom: 16,
    letterSpacing: '-1px',
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    lineHeight: 1.6,
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 48,
    '@media (max-width: 768px)': {
      gridTemplateColumns: '1fr',
    },
  },
  formSection: {
    background: '#fff',
    borderRadius: 16,
    padding: 32,
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    border: '1px solid #f0f0f0',
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 700,
    color: '#223046',
    marginBottom: 24,
    textAlign: 'center',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 16,
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  formGroupFull: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    fontSize: 14,
    fontWeight: 500,
    color: '#333',
    marginBottom: 8,
  },
  input: {
    padding: '12px 16px',
    border: '1px solid #ddd',
    borderRadius: 8,
    fontSize: 16,
    fontFamily: 'Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
    transition: 'border-color 0.2s',
    outline: 'none',
  },
  textarea: {
    padding: '12px 16px',
    border: '1px solid #ddd',
    borderRadius: 8,
    fontSize: 16,
    fontFamily: 'Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
    transition: 'border-color 0.2s',
    outline: 'none',
    resize: 'vertical',
  },
  submitButton: {
    width: '100%',
    padding: '16px 0',
    background: '#ff4d4f',
    color: '#fff',
    fontSize: 18,
    fontWeight: 700,
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginTop: 8,
  },
  submitButtonDisabled: {
    background: '#ccc',
    cursor: 'not-allowed',
  },
  infoSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
  },
  infoTitle: {
    fontSize: 24,
    fontWeight: 700,
    color: '#223046',
    marginBottom: 8,
  },
  infoItem: {
    display: 'flex',
    gap: 16,
    alignItems: 'flex-start',
    background: '#fff',
    padding: 24,
    borderRadius: 12,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    border: '1px solid #f0f0f0',
  },
  infoIcon: {
    fontSize: 32,
    width: 48,
    height: 48,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: 600,
    color: '#666',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#223046',
  },
  addressItem: {
    marginBottom: 12,
    lineHeight: 1.5,
  },
};

export default ContactSection;