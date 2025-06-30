/**
 * Home
 *-------------------------------------------------------------------------------------------
 * Home 페이지
 * 로그인과 상관 없는 사이트 소개 페이지
 * 로그인 여부에 따라 로그인 체크 후 Main 페이지로 이동
 *-------------------------------------------------------------------------------------------
 */
/**
 * SignUp
 *-------------------------------------------------------------------------------------------
 * SignUp 페이지
 * 멤버타입별 회원가입 페이지
 * 멤버타입에 따라 가입 단계 변경
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import { useNavigate } from "react-router-dom";
import { logoUrl } from "data/defineDatas";
import { useInView } from "react-intersection-observer";
import homeImage from "assets/home.png";
import moment from "moment";

export const Home = () => {
  const navigate = useNavigate();

  // 인터섹션 옵저버 설정으로 스크롤 애니메이션 효과 구현
  const { ref: heroRef, inView: heroInView } = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });
  const { ref: featureRef1, inView: feature1InView } = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });
  const { ref: featureRef2, inView: feature2InView } = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });
  const { ref: featureRef3, inView: feature3InView } = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });
  const { ref: ctaRef, inView: ctaInView } = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });

  return (
    <div className="home-container">
      {/* 네비게이션 바 */}
      <nav className="navbar">
        <div className="navbar-logo">
          <img src={logoUrl} alt="홈덴 로고" />
        </div>
        <div className="navbar-links">
          <button className="btn-login" onClick={() => navigate("/signin")}>
            로그인
          </button>
          <button className="btn-signup" onClick={() => navigate("/signup")}>
            신규가입
          </button>
        </div>
      </nav>

      {/* 히어로 섹션 */}
      <section
        ref={heroRef}
        className={`hero-section ${heroInView ? "fade-in" : ""}`}
        style={{
          backgroundImage: `url(${homeImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="hero-content">
          <h1>단골치과와 환자를 잇다</h1>
          <p className="hero-subtitle">
            미소가 아름다운 건강한 삶을 위한 현명한 선택
          </p>
          <div className="hero-cta">
            <button className="btn-primary" onClick={() => navigate("/signup")}>
              시작하기
            </button>
            <button
              className="btn-secondary"
              onClick={() => {
                document
                  .getElementById("features")
                  .scrollIntoView({ behavior: "smooth" });
              }}
            >
              더 알아보기
            </button>
          </div>
        </div>
      </section>

      {/* 특징 섹션 */}
      <section id="features" className="features-section">
        <div className="section-title">
          <h2>HomeDen의 특별한 기능</h2>
          <p>디지털 솔루션으로 치과 건강 관리의 새 시대를 열어갑니다</p>
        </div>

        {/* 특징 1 */}
        <div
          ref={featureRef1}
          className={`feature-card ${feature1InView ? "slide-in-right" : ""}`}
        >
          <div className="feature-image">
            <img
              src={`${process.env.PUBLIC_URL}/front_resource/background/intro2.jpeg`}
              alt="AI 구강검진"
            />
          </div>
          <div className="feature-content">
            <h2>AI로 간편해진 비대면 구강검진</h2>
            <p className="feature-highlight">
              한 번의 촬영으로 간편하고 정확하게.
            </p>
            <p>
              홈덴의 AI 구강 검진과 치과 전문의 이중 검진으로 빠르고 신뢰할 수
              있는 비대면 진료를 경험하세요.
            </p>
            <p className="feature-note">
              (서비스: 국가구강검진 & 비대면 정기검진)
            </p>
          </div>
        </div>

        {/* 특징 2 */}
        <div
          ref={featureRef2}
          className={`feature-card reverse ${
            feature2InView ? "slide-in-left" : ""
          }`}
        >
          <div className="feature-content">
            <h2>공정하고 착한 치과 플랫폼</h2>
            <p>
              홈덴은 과도한 홍보 경쟁 대신{" "}
              <span className="feature-highlight">
                좋은 진료와 체계적인 관리
              </span>
              로 인정받는 동네치과를 공정하게 소개합니다.
            </p>
            <p>단골 환자와의 신뢰를 쌓고, 지속 가능한 성장을 함께하세요.</p>
          </div>
          <div className="feature-image">
            <img
              src={`${process.env.PUBLIC_URL}/front_resource/background/intro3.jpeg`}
              alt="공정한 치과 플랫폼"
            />
          </div>
        </div>

        {/* 특징 3 */}
        <div
          ref={featureRef3}
          className={`feature-card ${feature3InView ? "slide-in-right" : ""}`}
        >
          <div className="feature-image">
            <img
              src={`${process.env.PUBLIC_URL}/front_resource/background/intro4.jpeg`}
              alt="디지털 소통"
            />
          </div>
          <div className="feature-content">
            <h2>디지털화로 편리한 소통과 관리</h2>
            <p>
              검진부터 상담, 치료계획, 문서 발송까지 모든 과정을 디지털로
              통합하여 병원 업무를 간소화하고 환자와의 실시간 소통을 지원합니다.
            </p>
            <p>환자의 만족도를 높이고, 꾸준한 재방문을 유도할 수 있습니다.</p>
          </div>
        </div>
      </section>

      {/* 통계 섹션 */}
      <section className="stats-section">
        <div className="stats-container">
          <div className="stat-item">
            <h3>98%</h3>
            <p>환자 만족도</p>
          </div>
          <div className="stat-item">
            <h3>250+</h3>
            <p>협력 치과</p>
          </div>
          <div className="stat-item">
            <h3>50,000+</h3>
            <p>검진 건수</p>
          </div>
        </div>
      </section>

      {/* CTA 섹션 */}
      <section
        ref={ctaRef}
        className={`cta-section ${ctaInView ? "fade-in" : ""}`}
      >
        <div className="cta-content">
          <h2>지금 HomeDen과 함께 시작하세요</h2>
          <p>더 나은 치과 경험을 위한 첫 걸음입니다</p>
          <button className="btn-primary" onClick={() => navigate("/signup")}>
            무료로 시작하기
          </button>
        </div>
      </section>

      {/* 푸터 영역 */}
      <footer className="footer">
        <div className="footer-content modern-footer">
          <div className="footer-logo-col">
            <img src={logoUrl} alt="홈덴 로고" />
            <div className="footer-company-info">
              <p><strong>주식회사 아이클로</strong></p>
              <p><strong>대표이사: </strong> 김준배</p>
              <p><strong>본사: </strong> 제주도 제주시 첨단로330 A동 C11호</p>
              <p><strong>서울지사: </strong> 서울특별시 강서구 양천로 424 데시앙플렉스 지식산업센터 931-932호</p>
              <p><strong>광주지사: </strong> 광주광역시 동구 금남로 193-22 광주AI창업캠프 1호 601호</p>
              <p><strong>사업자등록번호: </strong> 423-88-01350</p>
              <p><strong>통신판매신고번호: </strong> 2023-제주대륜-80</p>
            </div>
          </div>
          {/* <div className="footer-links-col">
            <h4>바로가기</h4>
            <ul>
              <li>서비스 소개</li>
              <li>주요 기능</li>
              <li>가격 안내</li>
              <li>문의하기</li>
            </ul>
          </div> */}
          <div className="footer-contact-col">
            <h4>연락처</h4>
            <div className="footer-contact-block">
              <div className="footer-contact-item">
                <span className="footer-contact-label">이메일</span>
                <a href="mailto:info@iclcorp.com" className="footer-contact-link prominent">info@iclcorp.com</a>
              </div>
              <div className="footer-contact-item">
                <span className="footer-contact-label">대표번호</span>
                <a href="tel:070-4147-2804" className="footer-contact-link prominent">070-4147-2804</a>
              </div>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {moment().format('YYYY')} 아이클로. 모든 권리 보유.</p>
        </div>
      </footer>

      <style jsx="true">{`
        /* 기본 스타일 및 리셋 */
        .home-container {
          font-family: "Pretendard", -apple-system, BlinkMacSystemFont,
            "Segoe UI", Roboto, sans-serif;
          color: #333;
          margin: 0;
          padding: 0;
          overflow-x: hidden;
          width: 100%;
        }

        /* 네비게이션 바 */
        .navbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 5%;
          background-color: #ffffff;
          position: sticky;
          top: 0;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
          z-index: 100;
        }

        .navbar-logo img {
          height: 2.5rem;
        }

        .navbar-links {
          display: flex;
          gap: 1rem;
        }

        .btn-login,
        .btn-signup {
          border: none;
          padding: 0.6rem 1.2rem;
          border-radius: 0.5rem;
          font-weight: 500;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-login {
          background-color: transparent;
          color: #5b6dcd;
        }

        .btn-login:hover {
          background-color: rgba(91, 109, 205, 0.05);
        }

        .btn-signup {
          background-color: #5b6dcd;
          color: white;
        }

        .btn-signup:hover {
          background-color: #4a5bb8;
        }

        /* 히어로 섹션 */
        .hero-section {
          position: relative;
          height: calc(100vh - 4.5rem);
          min-height: 600px;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          padding: 0 10%;
        }

        .hero-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(2px);
        }

        .hero-content {
          position: relative;
          z-index: 3;
          text-align: left;
          max-width: 1500px;
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 1s ease, transform 1s ease;
        }

        .hero-section.fade-in .hero-content {
          opacity: 1;
          transform: translateY(0);
        }

        .hero-content h1 {
          font-size: 3.5rem;
          font-weight: 700;
          margin-bottom: 1.5rem;
          color: #2d3142;
          line-height: 1.2;
          background: linear-gradient(135deg, #5b6dcd 0%, #56ccf2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          text-fill-color: transparent;
        }

        .hero-subtitle {
          font-size: 1.5rem;
          color: #666;
          margin-bottom: 2.5rem;
          line-height: 1.5;
        }

        .mobile-break {
          display: none;
        }

        .hero-cta {
          display: flex;
          gap: 1rem;
          justify-content: flex-start;
        }

        .btn-primary,
        .btn-secondary {
          padding: 0.8rem 1.8rem;
          border-radius: 0.5rem;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
        }

        .btn-primary {
          background-color: #5b6dcd;
          color: white;
        }

        .btn-primary:hover {
          background-color: #4a5bb8;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(91, 109, 205, 0.2);
        }

        .btn-secondary {
          background-color: transparent;
          color: #5b6dcd;
        }

        .btn-secondary:hover {
          background-color: rgba(91, 109, 205, 0.05);
          transform: translateY(-2px);
        }

        /* 특징 섹션 */
        .features-section {
          padding: 5rem 5%;
          display: flex;
          flex-direction: column;
          gap: 7rem;
        }

        .section-title {
          text-align: center;
          margin-bottom: 3rem;
        }

        .section-title h2 {
          font-size: 2.5rem;
          font-weight: 700;
          color: #2d3142;
          margin-bottom: 1rem;
        }

        .section-title p {
          font-size: 1.2rem;
          color: #666;
          max-width: 600px;
          margin: 0 auto;
        }

        .feature-card {
          display: flex;
          gap: 3rem;
          opacity: 0;
          transition: all 1s ease;
        }

        .feature-card.slide-in-right {
          opacity: 1;
          animation: slideInRight 1s ease forwards;
        }

        .feature-card.slide-in-left {
          opacity: 1;
          animation: slideInLeft 1s ease forwards;
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(-50px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(50px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .feature-card.reverse {
          flex-direction: row-reverse;
        }

        .feature-image {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .feature-image::after {
          content: "";
          position: absolute;
          top: 20px;
          left: 20px;
          width: 100%;
          height: 100%;
          border-radius: 1rem;
          background-color: rgba(91, 109, 205, 0.1);
          z-index: -1;
        }

        .feature-image img {
          width: 100%;
          max-width: 500px;
          height: auto;
          border-radius: 1rem;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
          object-fit: cover;
        }

        .feature-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .feature-content h2 {
          font-size: 2.2rem;
          font-weight: 700;
          margin-bottom: 1.5rem;
          color: #2d3142;
        }

        .feature-highlight {
          color: #5b6dcd;
          font-weight: 600;
          font-size: 1.2rem;
          margin-bottom: 1rem;
        }

        .feature-content p {
          font-size: 1.1rem;
          line-height: 1.6;
          color: #4f5d75;
          margin-bottom: 1rem;
        }

        .feature-note {
          font-size: 0.9rem;
          color: #888;
        }

        /* 통계 섹션 */
        .stats-section {
          background-color: #f5f7ff;
          padding: 4rem 5%;
        }

        .stats-container {
          display: flex;
          justify-content: space-around;
          max-width: 1200px;
          margin: 0 auto;
        }

        .stat-item {
          text-align: center;
        }

        .stat-item h3 {
          font-size: 3rem;
          font-weight: 700;
          color: #5b6dcd;
          margin-bottom: 0.5rem;
        }

        .stat-item p {
          font-size: 1.2rem;
          color: #4f5d75;
        }

        /* CTA 섹션 */
        .cta-section {
          padding: 6rem 5%;
          text-align: center;
          background: linear-gradient(
            135deg,
            rgba(91, 109, 205, 0.1) 0%,
            rgba(86, 204, 242, 0.1) 100%
          );
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 1s ease, transform 1s ease;
        }

        .cta-section.fade-in {
          opacity: 1;
          transform: translateY(0);
        }

        .cta-content {
          max-width: 600px;
          margin: 0 auto;
        }

        .cta-content h2 {
          font-size: 2.5rem;
          font-weight: 700;
          color: #2d3142;
          margin-bottom: 1rem;
        }

        .cta-content p {
          font-size: 1.2rem;
          color: #4f5d75;
          margin-bottom: 2rem;
        }

        /* 푸터 */
        .footer {
          background-color: #2d3142;
          color: white;
          padding: 4rem 5% 2rem;
        }

        .footer-content {
          display: flex;
          justify-content: space-between;
          max-width: 1200px;
          margin: 0 auto 3rem;
          flex-wrap: wrap;
        }

        .footer-logo img {
          height: 2rem;
          margin-bottom: 1rem;
        }

        .footer-links {
          display: flex;
          gap: 3rem;
          flex-wrap: wrap;
        }

        .footer-column h4 {
          font-size: 1.2rem;
          margin-bottom: 1.5rem;
          font-weight: 600;
        }

        .footer-column ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .footer-column li {
          margin-bottom: 0.8rem;
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.7);
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .footer-column li:hover {
          color: white;
        }

        .footer-bottom {
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          padding-top: 2rem;
          text-align: center;
        }

        .footer-bottom p {
          color: rgba(255, 255, 255, 0.5);
          font-size: 0.9rem;
        }

        /* 반응형 디자인 */
        @media (max-width: 1024px) {
          .hero-content h1 {
            font-size: 3rem;
          }

          .hero-subtitle {
            font-size: 1.3rem;
          }

          .hero-section {
            background-position: center center;
          }

          .feature-card {
            gap: 2rem;
          }

          .feature-content h2 {
            font-size: 1.8rem;
          }

          .section-title h2 {
            font-size: 2.2rem;
          }

          .cta-content h2 {
            font-size: 2.2rem;
          }
        }

        @media (max-width: 768px) {
          .navbar {
            padding: 0.8rem 3%;
          }

          .navbar-logo img {
            height: 2rem;
          }

          .navbar-links {
            gap: 0.5rem;
          }

          .btn-login,
          .btn-signup {
            padding: 0.5rem 1rem;
            font-size: 0.8rem;
          }

          .hero-section {
            height: 80vh;
            min-height: 500px;
            padding: 2rem 3% 2rem 5%;
            justify-content: flex-start;
            align-items: flex-end;
            background-size: cover !important;
            background-position: 70% center !important;
            background-repeat: no-repeat !important;
            position: relative;
          }

          .hero-section::before {
            content: "";
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(
              45deg,
              rgba(255, 255, 255, 0.7) 0%,
              transparent 60%
            );
            z-index: 1;
          }

          .hero-content {
            max-width: 95%;
            text-align: left;
            padding: 0;
            margin-right: auto;
            margin-top: 0;
            margin-bottom: 3rem;
            z-index: 2;
            position: relative;
          }

          .hero-content h1 {
            font-size: 2.225rem;
            margin-bottom: 1rem;
            background: linear-gradient(
              135deg,
              #5b6dcd 0%,
              #56ccf2 100%
            ) !important;
            -webkit-background-clip: text !important;
            -webkit-text-fill-color: transparent !important;
            background-clip: text !important;
            text-fill-color: transparent !important;
            font-weight: 800;
          }

          .hero-subtitle {
            font-size: 1.025rem;
            margin-bottom: 1.5rem;
            color: #6b7280 !important;
            text-shadow: 0 0 8px rgba(255, 255, 255, 0.7);
            font-weight: 600;
          }

          .mobile-break {
            display: inline;
          }

          .hero-cta {
            justify-content: flex-start;
            flex-direction: column;
            gap: 0.8rem;
            align-items: flex-start;
          }

          .btn-primary,
          .btn-secondary {
            width: auto;
            min-width: 160px;
            padding: 0.7rem 1.5rem;
            font-size: 0.9rem;
          }

          .btn-secondary {
            background-color: #ffffff !important;
            color: #5b6dcd !important;
            border: 2px solid #5b6dcd !important;
            font-weight: 600;
          }

          .btn-secondary:hover {
            background-color: #f8f9ff !important;
            color: #5b6dcd !important;
            transform: translateY(-2px);
          }

          .feature-card,
          .feature-card.reverse {
            flex-direction: column;
            gap: 2rem;
          }

          .feature-content {
            text-align: center;
          }

          .feature-image img {
            max-width: 100%;
          }

          .features-section {
            gap: 5rem;
          }

          .stats-container {
            flex-direction: column;
            gap: 3rem;
          }

          .footer-content {
            flex-direction: column;
            gap: 3rem;
          }

          .footer-links {
            gap: 2rem;
          }
        }

        .footer-contact {
          margin-top: 0.5rem;
        }
        .footer-contact-item {
          margin-bottom: 1.2rem;
        }
        .footer-contact-label {
          display: block;
          font-weight: 600;
          color: #fff;
          margin-bottom: 0.2rem;
        }
        .footer-contact-link {
          color: #ff7e6b;
          text-decoration: none;
          font-size: 1.05rem;
          font-weight: 500;
          transition: color 0.2s;
        }
        .footer-contact-link:hover {
          color: #ffb199;
        }

        /* Modern Footer Layout */
        .modern-footer {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 2.5rem;
        }
        .footer-logo-col {
          flex: 1.5;
          min-width: 220px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }
        .footer-logo-col img {
          height: 2.2rem;
          margin-bottom: 1.2rem;
        }
        .footer-company-info p {
          margin: 0 0 0.5rem 0;
          font-size: 0.97rem;
          color: #e0e6f7;
        }
        .footer-links-col {
          flex: 1;
          min-width: 150px;
          text-align: center;
        }
        .footer-links-col h4 {
          font-size: 1.1rem;
          margin-bottom: 1.1rem;
          font-weight: 700;
          color: #fff;
        }
        .footer-links-col ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }
        .footer-links-col li {
          margin-bottom: 0.7rem;
          font-size: 1rem;
          color: rgba(255,255,255,0.8);
          cursor: pointer;
          transition: color 0.2s;
        }
        .footer-links-col li:hover {
          color: #ffb199;
        }
        .footer-contact-col {
          flex: 1.2;
          min-width: 210px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }
        .footer-contact-col h4 {
          min-width: 200px;
          font-size: 1.1rem;
          margin-bottom: 1.1rem;
          font-weight: 700;
          color: #fff;
        }
        .footer-contact-block {
          // background: rgba(255,255,255,0.07);
          // border: 1.5px solid #3e4257;
          border-radius: 1.1rem;
          // padding: 1.2rem 1.5rem 1.1rem 1.5rem;
          min-width: 200px;
          // box-shadow: 0 2px 12px 0 rgba(0,0,0,0.04);
        }
        .footer-contact-item {
          margin-bottom: 1.1rem;
        }
        .footer-contact-item:last-child {
          margin-bottom: 0;
        }
        .footer-contact-label {
          display: block;
          font-weight: 600;
          color: #bfc7e3;
          margin-bottom: 0.18rem;
          font-size: 0.98rem;
        }
        .footer-contact-link.prominent {
          color: #ff7e6b;
          text-decoration: none;
          font-size: 1.13rem;
          font-weight: 700;
          letter-spacing: 0.01em;
          transition: color 0.2s;
          display: inline-block;
        }
        .footer-contact-link.prominent:hover {
          color: #ffb199;
        }
        @media (max-width: 900px) {
          .modern-footer {
            flex-direction: column;
            align-items: stretch;
            gap: 2.2rem;
          }
          .footer-contact-col {
            align-items: flex-start;
            margin-top: 1.5rem;
          }
          .footer-contact-block {
            min-width: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};
