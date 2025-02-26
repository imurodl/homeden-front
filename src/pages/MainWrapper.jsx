/**
 * MainWrapper
 *-------------------------------------------------------------------------------------------
 * 상태 감시
 * 1. 로그인 상태
 * 2. 토큰 만료 체크 및 갱신
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode, JwtPayload } from 'jwt-decode';
import { useLocalization } from '@progress/kendo-react-intl';
import { Outlet } from 'react-router-dom';
import { useLoginInfoStore, usePost, useGet } from 'libs';


export const MainWrapper = (props) => {
  //const localizationService = useLocalization();
	const navigate = useNavigate();
  const {loginInfo, setLoginInfo} = useLoginInfoStore();	//로그인 상태

	React.useEffect(() => {
		//console.log("MAIN_WRAPPER",loginInfo);
	},[loginInfo]);



	/* 로그인 체크 (loginStore 상태가 false이면 항상 체크) -> loginStore 갱신 */
	//const { data } = useGet(`/v1/member/info`,[`myProfile`],10000,loginInfo,false);
	//React.useEffect(() => {
	//	if(data?.success) {
	//		//console.log("프로필",data);
	//	}
	//},[data?.success]);	


  return (
	<div>
		{props.children}<Outlet/>
	</div>
  )
}