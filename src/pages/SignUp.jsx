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
import { AppBar, AppBarSection, AppBarSpacer } from '@progress/kendo-react-layout';
import { Button  } from '@progress/kendo-react-buttons';
import { SignUpForm } from 'components/common/SignUpForm';



export const SignUp = () => {
  const navigate = useNavigate();


  return (
		<div>
      {/* top bar */}
      <AppBar  
        className="text-end sign-up-header"
        //themeColor={`inherit`} 
        positionMode={`sticky`}
        style={{backgroundColor: `#ffffff`}}
      >
        <AppBarSpacer />
        <AppBarSection>
        <label>이미 계정이 있으신가요? </label>
          <Button className="mx-2" type="button" fillMode={'outline'}themeColor={'primary'} onClick={()=>navigate("/signin")}>로그인</Button>
         </AppBarSection>
      </AppBar> 
      
      <div className="sign-up-page">
				{/* Left: 배경*/}
				<div className='sign-up-bg-wrapper' style={{backgroundSize: "cover",backgroundImage: `url(${process.env.PUBLIC_URL}/front_resource/background/base3.jpeg)` }}>
					<div className="text-wrapper">
					<h2>회원가입 타이틀</h2>
					<h4>좀더 자세한 문구, 배경 이미지 변경</h4>
					</div>
				</div>	

				{/* Right: 가입폼*/}
				<div className='sign-up-wrapper'>
					<div style={{width: '100%'}}>
            {/*<h4 className='px-3'>Sign up to GitHub</h4>*/}
						<div className='d-flex flex-wrap justify-content-center'>			
							<SignUpForm isCreate={true}/>
						</div>
					</div>
				</div>
        
			</div>  
		<style>
		{` 
      .sign-up-page {
      		position: relative;
					height: 100vh;
					display: flex;
          flex-wrap: wrap;
          justify-content: center;
      }
      .sign-up-header {
        position: absolute;
        right: 0;
        z-index: 1000;
      }


      .sign-up-wrapper {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        height: 100vh;
        width: 60%;
        min-width: 600px;
        z-index: 1;
        background: #FFFFFF;
      }

      .sign-up-bg-wrapper {
        display: flex;
        flex-direction: column;
        align-items: center;
        height: 100vh;
        width: 40%;
        margin: 0 auto;
      }
      .sign-up-bg-wrapper h2 {
        font-size: 32px;
        color: #FFFFFF;
        font-weight: bold;
        text-align: center;
        line-height: 1.4;
      }
      .sign-up-bg-wrapper h4 {
        font-size: 19px;
        text-align: center;
        color: #FFFFFF;
        font-weight: normal;
        line-height: 1.3;
      }
      .sign-up-wrapper h4 {
        font-size: 19px;
        text-align: center;
        font-weight: normal;
        line-height: 1.3;
      }


      @media (max-width: 1100px) {
        .sign-up-wrapper {
         width: 80%;
        }
        .sign-up-bg-wrapper {
         width: 20%;
        }
      }

      
      @media (max-width: 1000px) {
        .sign-up-wrapper {
          width: 100%;
          height: 80vh;
        }
        .sign-up-bg-wrapper {
          width: 100%;
          height: 20vh;
        }
        .sign-up-header {
         color: white;
        }
        .text-wrapper {
          margin-top: 5vh;
        }
      }


		
    `}
		</style>
		</div>
  );

}