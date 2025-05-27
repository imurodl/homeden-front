/**
 * SignUp
 *-------------------------------------------------------------------------------------------
 * SignUp 페이지
 * 멤버타입별 회원가입 페이지
 * 멤버타입에 따라 가입 단계 변경
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SignUpForm } from 'components/common/SignUpForm';
import { logoUrl } from 'data/defineDatas';

export const SignUp = () => {
  const navigate = useNavigate();

  return (
    <div className="signup-container">
      <div className="signup-layout">
        {/* 왼쪽: 일러스트레이션 영역 */}
        <div className="signup-illustration">
          <div className="illustration-content">
            <h1>환영합니다<br />홈덴과 함께하세요</h1>
            <p>회원가입을 통해 홈덴의 다양한 서비스를 경험하세요</p>
            
            {/* 치과 의사 이미지 */}
            <div className="illustration-image">
              <img src={`${process.env.PUBLIC_URL}/front_resource/illustration/doctor-kid-illustration.png`} alt="의사와 아이 일러스트레이션" />
            </div>
          </div>
        </div>
        
        {/* 오른쪽: 회원가입 폼 영역 */}
        <div className="signup-form-container">
          <div className="signup-form-content">
            <div className="signup-logo" onClick={() => navigate("/")}>
              <img src={logoUrl} alt="홈덴 로고" />
            </div>
            
            <div className="signup-welcome">
              <h2>회원가입</h2>
              <p>홈덴 서비스 이용을 위한 계정을 만들어보세요</p>
            </div>
            
            <div className="signup-login-prompt">
              <p>이미 계정이 있으신가요? <span onClick={() => navigate("/signin")}>로그인</span></p>
            </div>
            
            <div className="signup-form-wrapper">
              <SignUpForm isCreate={true} />
            </div>
          </div>
        </div>
      </div>
      
      <style jsx="true">{`
        .signup-container {
          width: 100%;
          min-height: 100vh;
          font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        
        .signup-layout {
          display: flex;
          min-height: 100vh;
        }
        
        /* 일러스트레이션 영역 스타일 */
        .signup-illustration {
          flex: 1;
          background: linear-gradient(135deg, #5B6DCD 0%, #56CCF2 100%);
          color: white;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          position: relative;
          overflow: hidden;
          padding-top: 6rem;
        }
        
        .illustration-content {
          padding: 2rem 3rem;
          max-width: 500px;
          z-index: 2;
          text-align: center;
          margin-top: 2rem;
        }
        
        .illustration-content h1 {
          font-size: 2.4rem;
          font-weight: 700;
          margin-bottom: 1rem;
          line-height: 1.2;
        }
        
        .illustration-content p {
          font-size: 1.05rem;
          margin-bottom: 1.5rem;
          opacity: 0.9;
        }
        
        .illustration-image {
          max-width: 450px;
          margin: 0 auto;
          margin-top: 0.5rem;
        }
        
        .illustration-image img {
          width: 100%;
          height: auto;
          border-radius: 10px;
          filter: drop-shadow(0 10px 15px rgba(0, 0, 0, 0.15));
        }
        
        /* 회원가입 폼 영역 스타일 */
        .signup-form-container {
          flex: 1;
          background-color: white;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        
        .signup-form-content {
          width: 100%;
          max-width: 450px;
          padding: 2rem;
        }
        
        .signup-logo {
          margin-bottom: 2rem;
          cursor: pointer;
          text-align: center;
        }
        
        .signup-logo img {
          height: 2.5rem;
          object-fit: contain;
        }
        
        .signup-welcome {
          margin-bottom: 1.5rem;
          text-align: center;
        }
        
        .signup-welcome h2 {
          font-size: 1.8rem;
          font-weight: 600;
          color: #2D3142;
          margin-bottom: 0.5rem;
        }
        
        .signup-welcome p {
          font-size: 1rem;
          color: #6B7280;
        }
        
        .signup-login-prompt {
          text-align: center;
          margin-bottom: 1.5rem;
        }
        
        .signup-login-prompt p {
          color: #6B7280;
          font-size: 0.95rem;
        }
        
        .signup-login-prompt span {
          color: #5B6DCD;
          font-weight: 500;
          cursor: pointer;
          text-decoration: underline;
        }
        
        .signup-form-wrapper {
          display: flex;
          justify-content: center;
        }
        
        /* 반응형 스타일 */
        @media (max-width: 1024px) and (min-width: 769px) {
          /* 태블릿 스타일 */
          .signup-layout {
            flex-direction: row;
          }
          
          .signup-illustration {
            flex: 0.4;
            padding-top: 3rem;
          }
          
          .illustration-content {
            padding: 1.5rem 2rem;
            margin-top: 1rem;
          }
          
          .illustration-content h1 {
            font-size: 2rem;
            margin-bottom: 0.8rem;
          }
          
          .illustration-content p {
            font-size: 0.95rem;
            margin-bottom: 1rem;
          }
          
          .illustration-image {
            max-width: 350px;
            margin-top: 0.3rem;
          }
          
          .signup-form-container {
            flex: 0.6;
            padding: 1rem;
          }
          
          .signup-form-content {
            max-width: 100%;
            padding: 1.5rem;
          }
          
          .signup-logo img {
            height: 2.2rem;
          }
          
          .signup-welcome h2 {
            font-size: 1.6rem;
          }
        }
        
        @media (max-width: 768px) {
          .signup-layout {
            flex-direction: column;
          }
          
          .signup-illustration {
            display: none;
          }
          
          .signup-form-container {
            padding: 2rem 1rem;
          }
        }
      `}</style>
    </div>
  );
}