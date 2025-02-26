/**
 * SignIn
 *-------------------------------------------------------------------------------------------
 * SignIn 페이지
 * 로그인 페이지
 * 이미 로그인 되어있으면 Main 페이지로 이동
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';
import { useNavigate } from 'react-router-dom';
import { SignInForm } from 'components/signIn/SignInForm';
import { useLoginInfoStore, useisLoginedStore, useLoginGet } from 'libs';
import { backImageUrl, logoUrl } from 'data/defineDatas';



export const SignIn = () => {
	const localizationService = useLocalization();
	const navigate = useNavigate();
	const {loginInfo, setLoginInfo} = useLoginInfoStore();            //로그인정보

	React.useEffect(() => {
			console.log("LOGIN",loginInfo);
	},[loginInfo]);

  /* 로그인 체크 (loginStore 상태가 false이면 항상 체크) -> loginStore 갱신 */
  const { data, isSuccess, isError} = useLoginGet(`/v1/member/auth/islogin`,[`islogin`],0,!loginInfo,false);
	React.useEffect(() => {
	  if(data?.success) {
			setLoginInfo(data?.data);
	    navigate("/main");
	  }
	},[data?.success]);	


	return (
		<div className="App">
			<div className="sign-in-page">
				{/*Left: 로그인폼*/}
				<div className="sign-in-wrapper">
					<div style={{width: '100%'}}>
						<div className='pb-2 d-flex justify-content-center'>
							<img src={`${logoUrl}`} alt={'kendoka'} width={300}/>
						</div>
						<div className='pb-5 d-flex flex-wrap justify-content-center flex-wrap'>					
							<SignInForm />			
						</div>
					</div>
				</div>

				{/*Right: 배경*/}
				<div className="sign-in-bg-wrapper" style={{backgroundSize: "cover",backgroundImage: `url(${backImageUrl})` }}>
					<div className="text-wrapper">
					<h2>타이틀 문구</h2>
					<h4>배경 이미지 변경</h4>
					</div>
				</div>
			</div>
		</div>
	);
	

	


}