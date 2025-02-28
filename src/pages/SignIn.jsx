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
import { SignInForm } from 'components/signIn/SignInForm';
import { MessageDialog } from 'components/common/MessageDialog';
import { useLoginInfoStore, FullLoading, useLoginGet } from 'libs';
import { backImageUrl, logoUrl } from 'data/defineDatas';



export const SignIn = () => {
	const navigate = useNavigate();
	const {loginInfo, setLoginInfo} = useLoginInfoStore();            //로그인정보
	const [msg, setMsg] = React.useState({visible:false}); 


  /* 로그인 체크 (loginStore 상태가 false이면 항상 체크) -> loginStore 갱신 */
  const { data, isSuccess, isError, isLoading} = useLoginGet(`/v1/member/auth/islogin`,[`islogin`],0,!loginInfo,false);
	React.useEffect(() => {
	  if(isSuccess && data?.success) {
			setLoginInfo(data?.data);
	    navigate("/main");
	  }
	},[isSuccess]);	

	React.useEffect(() => {
	  if(isError) {
			setMsg({visible: true,title:"에러",msg:"통신에러"});
	  }
	},[isError]);	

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
							{isLoading ? (<FullLoading />) : (<SignInForm />	)}		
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