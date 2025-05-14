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
        positionMode={`sticky`}
        style={{backgroundColor: `#ffffff`}}
      >
        <AppBarSpacer />
        <AppBarSection>
          <label>이미 계정이 있으신가요? </label>
          <Button className="mx-2" type="button" fillMode={'outline'}themeColor={'primary'} onClick={()=>navigate("/signin")}>로그인</Button>
        </AppBarSection>
      </AppBar> 

      {/* 가입 폼 */}
      <div className='d-flex flex-column align-items-center justify-content-center'>
        <SignUpForm isCreate={true}/>
      </div>
 
    </div>
   );
 
 }