/**
 * Home
 *-------------------------------------------------------------------------------------------
 * Home 페이지
 * 로그인과 상관 없는 사이트 소개 페이지
 * 로그인 여부에 따라 로그인 체크 후 Main 페이지로 이동
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';
import { useNavigate } from 'react-router-dom';
import { useLoginInfoStore,useLoginGet } from 'libs';
import axios from "axios";

export const Home = () => {
  const navigate = useNavigate();
  const {loginInfo, setLoginInfo} = useLoginInfoStore();            //로그인정보


  /* 로그인 체크 (loginStore 상태가 false이면 항상 체크) -> loginStore 갱신 */
  const { data } = useLoginGet(`/v1/member/auth/islogin`,[`islogin`],0,!loginInfo,false);
  React.useEffect(() => {
    if(data?.success) {
      setLoginInfo(data?.data);
      navigate("/main");
    }
  },[data]);	

  React.useEffect(() => {


    const fn = async () => {
      const getToken = await axios.get(
        `https://api.portone.io/payments/0224121358627443`,
        {
          headers: { "Content-Type": "application/json", 'Access-Control-Allow-Origin': '*',
            "Authorization": 'PortOne LRqG6W0IIXUQfHts2sudKKpWuJQr88gKQm59VrMfZBNSzUcgzQQOAGj4KJ8zUkpUxIVmJRiodUND60h'
          }
        }
      );
    }
    fn();


    
  },[]);	

  


  return (
		<div className="App">
      <div className="sign-up-page">
        {/* heder */}
        <div className="text-end sign-up-header">
          <label>Already have an account? </label>
          <label className='ml-2 text-dark click-text' onClick={()=>{navigate("/signin")}} >Sign in →</label>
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
        margin-right: 20px;
        right: 0;
        z-index: 1000;
      }
    `}
		</style>
		</div>
  );
}