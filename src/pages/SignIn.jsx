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
import { backImageUrl, logoUrl } from 'data/defineDatas';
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
	},[loginInfo]);	



	return (
		<div className="App">
			<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
			<div className="sign-in-page">
				{/*Left: 로그인폼*/}
				<div className="sign-in-wrapper">
					<div style={{width: '100%'}}>
						<div className='pb-2 d-flex justify-content-center'>
							<img src={`${logoUrl}`} alt={'logo'} width={300} onClick={()=>navigate("/")}/>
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