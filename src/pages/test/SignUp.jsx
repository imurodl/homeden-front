/**
 * SignUp
 *-------------------------------------------------------------------------------------------
 * SignUp 페이지
 * 멤버타입별 회원가입 페이지
 * 멤버타입에 따라 가입 단계 변경
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';
import { useNavigate } from 'react-router-dom';
import { Chip, ChipList } from '@progress/kendo-react-buttons';
import { SignUpForm } from '@/components/signup/old/SignUp-Form';
import { memberTypeSelect, memberSignupCommonData } from 'data/defineDatas';




export const SignUp = () => {
  const localizationService = useLocalization();
  const [visibleLoginDlg, setVisibleLoginDlg] = React.useState(false);
 

  React.useEffect(() => {
  },[]);


  return (
	<div className="signup-page">
		<div className="signup-frame-wrapper">
			<div className="signup-title-wrapper">
				
				<div className='pt-5 d-flex justify-content-center'>
					<img src={require('../../assets/kendoka.png')} alt={'kendoka'}  style={{width:'60px'}}/>
				</div>
				<h2 className='py-3 d-flex justify-content-center'>How Does Kendo UI Cut Development Time?</h2>
				
				<div className='d-flex flex-wrap justify-content-center flex-wrap'>
					<div className='signup-member-type-bg d-flex justify-content-center' >						
						<SignUpForm/>
					</div>								
				</div>
			</div>
		</div>
		
		<style>
			{`
				.signup-page {
					position: relative;
					height: 100vh;
					display: flex;
				}
				.signup-frame-wrapper {
					display: flex;
					flex-direction: column;
					align-items: center;
					height: 100vh;
					width: auto;
					max-width: 1200px;
					margin: 0 auto;
				}
				.signup-title-wrapper {
					margin-top: 1vh;
					width: 100%;
				}
				.signup-member-type-bg {
					margin: 20px;
					width: 100%;
					height: 100%;
					background: #ffffff;
					box-shadow: 4px 3px 10px 3px #00000016;
					border-radius: 20px;
					font-family: 'Roboto', sans-serif;
					font-size: 14px;
            	}
			`}
		</style>
	</div>
  );

}