/**
 * Home
 *-------------------------------------------------------------------------------------------
 * 1. 로그인 체크
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Outlet } from 'react-router-dom';
import { useLoginInfoStore, useGet } from 'libs';



export const Home = (props) => {
  const {loginInfo, setLoginInfo} = useLoginInfoStore();            //로그인정보
  const navigate = useNavigate();

  //React.useEffect(() => {
  //  console.log("home login 체크 결과",loginInfo);
  //}, [loginInfo]);



  /* 로그인 체크 (loginStore 상태가 false이면 항상 체크) -> loginStore 갱신 */
  //const { data, isSuccess, isError} = useGet(`/v1/member/auth/islogin`,[`loginInfo`],10000,!loginInfo?.member_type,false);
  
 
  
 //React.useEffect(() => {
 //  console.log("home login 조회 결과",data);
 //  if(data?.success) {
 //    setLoginInfo(data.data);
 //  } else {
 //    //setLoginInfo(null);
 //    //navigate("/signin"); //로그인 아닌경우 무조건 로그인 페이지
 //  }
 //},[data?.success]);


  //console.log("HOME login",loginInfo);


  return (
    <div>
        {props.children}<Outlet/>
    </div>
    )
}