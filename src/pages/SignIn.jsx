/**
 * SignIn
 *-------------------------------------------------------------------------------------------
 * SignIn 페이지
 * 로그인 페이지
 * 이미 로그인 되어있으면 Main 페이지로 이동
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageDialog } from 'components/common/MessageDialog';
import { useLoginInfoStore, FullLoading, useLoginGet, getLocalStorageItem } from 'libs';
import { logoUrl } from 'data/defineDatas';
import { SignInForm } from 'components/common/SignInForm';


export const SignIn = () => {
	const navigate = useNavigate();
	const {loginInfo} = useLoginInfoStore();            //로그인정보
	const [msg, setMsg] = React.useState({visible:false}); 


	React.useEffect(() => {
		if(loginInfo) {
			 	/* 로그인 성공 후 이동 페이지 */
			 	const currentPage = getLocalStorageItem("HOMEDEN_ACCESS_CURRENT_PAGE");
				if(!currentPage || currentPage === '') {
					navigate('/main/inhospitalcheckup');
				} else {
					navigate(currentPage);
				}
		}
	},[loginInfo, navigate]);	

	return (
		<div className="signin-container">
			<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
			
			<div className="signin-layout">
				{/* 왼쪽: 일러스트레이션 영역 */}
				<div className="signin-illustration">
					<div className="illustration-content">
						<h1>건강한 미소를 위한<br />첫 걸음</h1>
						<p>홈덴과 함께 편리한 치과 경험을 시작하세요</p>
						
						{/* 치과 의사 이미지 */}
						<div className="illustration-image">
							<img src={`${process.env.PUBLIC_URL}/front_resource/illustration/dentist-illustration.png`} alt="치과 의사 일러스트레이션" />
						</div>
					</div>
				</div>
				
				{/* 오른쪽: 로그인 폼 영역 */}
				<div className="signin-form-container">
					<div className="signin-form-content">
						<div className="signin-logo" onClick={() => navigate("/")}>
							<img src={logoUrl} alt="홈덴 로고" />
						</div>
						
						<div className="signin-welcome">
							<h2>환영합니다</h2>
							<p>계정에 로그인하여 서비스를 이용하세요</p>
						</div>
						
						<div className="signin-form-wrapper">
							<SignInForm />
						</div>
					</div>
				</div>
			</div>
			
			<style jsx="true">{`
				.signin-container {
					width: 100%;
					min-height: 100vh;
					font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
				}
				
				.signin-layout {
					display: flex;
					min-height: 100vh;
				}
				
				/* 일러스트레이션 영역 스타일 */
				.signin-illustration {
					flex: 1;
					background: linear-gradient(135deg, #5B6DCD 0%, #56CCF2 100%);
					color: white;
					display: flex;
					justify-content: center;
					align-items: center;
					position: relative;
					overflow: hidden;
				}
				
				.illustration-content {
					padding: 3rem;
					max-width: 500px;
					z-index: 2;
					text-align: center;
				}
				
				.illustration-content h1 {
					font-size: 2.5rem;
					font-weight: 700;
					margin-bottom: 1.5rem;
					line-height: 1.2;
				}
				
				.illustration-content p {
					font-size: 1.1rem;
					margin-bottom: 2rem;
					opacity: 0.9;
				}
				
				.illustration-image {
					max-width: 500px;
					margin: 0 auto;
				}
				
				.illustration-image img {
					width: 100%;
					height: auto;
					border-radius: 12px;
					box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
				}
				
				/* 로그인 폼 영역 스타일 */
				.signin-form-container {
					flex: 1;
					background-color: white;
					display: flex;
					justify-content: center;
					align-items: center;
				}
				
				.signin-form-content {
					width: 100%;
					max-width: 450px;
					padding: 2rem;
				}
				
				.signin-logo {
					margin-bottom: 2rem;
					cursor: pointer;
					text-align: center;
				}
				
				.signin-logo img {
					height: 2.5rem;
					object-fit: contain;
				}
				
				.signin-welcome {
					margin-bottom: 2rem;
					text-align: center;
				}
				
				.signin-welcome h2 {
					font-size: 1.8rem;
					font-weight: 600;
					color: #2D3142;
					margin-bottom: 0.5rem;
				}
				
				.signin-welcome p {
					font-size: 1rem;
					color: #6B7280;
				}
				
				.signin-form-wrapper {
					display: flex;
					justify-content: center;
				}
				
				/* 반응형 스타일 */
				@media (max-width: 768px) {
					.signin-layout {
						flex-direction: column;
					}
					
					.signin-illustration {
						display: none;
					}
					
					.signin-form-container {
						padding: 2rem 1rem;
					}
				}
			`}</style>
		</div>
	);
}