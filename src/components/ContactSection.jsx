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
    <div className="contact-section-container">
      <div className="header">
        <h2 className="title">문의 & 데모 신청</h2>
        <p className="subtitle">
          HomeDen 솔루션에 대해 더 자세히 알고 싶으시거나
          <br />
          무료 데모를 체험해보고 싶으시다면 언제든 연락주세요
        </p>
      </div>

      <div className="content">
        {/* Contact Form */}
        <div className="form-section">
          <h3 className="form-title">무료 상담 신청</h3>
          <form onSubmit={handleSubmit} className="form">
            <div className="form-row">
              <div className="form-group">
                <label className="label">이름 *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="홍길동"
                  required
                  className="input"
                />
              </div>
              <div className="form-group">
                <label className="label">병원명</label>
                <input
                  type="text"
                  name="hospital"
                  value={formData.hospital}
                  onChange={handleChange}
                  placeholder="서울대치과의원"
                  className="input"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="label">연락처 *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="010-1234-5678"
                  required
                  className="input"
                />
              </div>
              <div className="form-group">
                <label className="label">이메일 *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                  required
                  className="input"
                />
              </div>
            </div>

            <div className="form-group full-width">
              <label className="label">문의사항</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="궁금한 점이나 요청사항을 자유롭게 작성해주세요"
                rows={4}
                className="textarea"
              />
            </div>

            <button 
              type="submit" 
              className={`submit-button ${isSubmitting ? 'disabled' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? '전송 중...' : '지금 상담받기'}
            </button>
          </form>
        </div>

        {/* Contact Information */}
        <div className="info-section">
          <h3 className="info-title">연락처 정보</h3>
          
          <div className="info-item">
            <div className="info-icon">📧</div>
            <div>
              <div className="info-label">이메일</div>
              <div className="info-value">info@iclocorp.com</div>
            </div>
          </div>

          <div className="info-item">
            <div className="info-icon">📞</div>
            <div>
              <div className="info-label">대표번호</div>
              <div className="info-value">070-4147-2804</div>
            </div>
          </div>

          <div className="info-item">
            <div className="info-icon">📍</div>
            <div>
              <div className="info-label">주소</div>
              <div className="info-value">
                <div className="address-item">
                  <strong>본사:</strong> 제주도 제주시 첨단로330 A동 C11호
                </div>
                <div className="address-item">
                  <strong>서울지사:</strong> 서울특별시 강서구 양천로 424
                  <br />
                  데시앙플렉스 지식산업센터 931-932호
                </div>
                <div className="address-item">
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

export default ContactSection;