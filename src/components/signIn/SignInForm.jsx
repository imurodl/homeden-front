/**
 * SignInForm
 *-------------------------------------------------------------------------------------------
 * 로그인 폼
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';


import { Form, Field, FormElement } from '@progress/kendo-react-form';
import { Checkbox } from '@progress/kendo-react-inputs';
import { useNavigate } from 'react-router-dom';
import { Button } from '@progress/kendo-react-buttons';
import { useQueryClient } from '@tanstack/react-query';
import { 
  usePost, 
  useGet, 
   getLocalStorageItem,
  useLoginInfoStore,
  useisLoginedStore
} from 'libs';

import { FormInput, FormPWInput } from 'components/common/SharedFormComponents';
import { MessageDialog } from 'components/common/MessageDialog';



export const SignInForm = (props) => {
  const localizationService = useLocalization();
  const {loginInfo, setLoginInfo} = useLoginInfoStore();            //로그인정보
  const [msg, setMsg] = React.useState({visible:false});
  const [rememberMe, setRememberMe] = React.useState(getLocalStorageItem("HOMEDEN_REMEMBER_ME")??false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const {isLogined,setIsLogined} = useisLoginedStore();      

	/* 코딩 확인 */
	//console.log("로그인폼 랜더링");
  React.useEffect(() => {
  }, []);

  /* 로그인 API */
  const { mutate: login, isPending, isError, isSuccess } = usePost(
      [`login`], [], 0, (data) => loginSuccess(data), (error) => loginFailed(error)
    );

  const loginSuccess = (data) => {
    if(data?.success) {
      console.log("성공",data);
      
      /* 로그인 정상 처리 */
      localStorage.setItem("HOMEDEN_REMEMBER_ME", rememberMe);
      localStorage.setItem('HOMEDEN_ACCESS_TOKEN', data?.data?.token);
      (rememberMe) 
      ? localStorage.setItem("HOMEDEN_ACCOUNT", data?.data?.email)
      : localStorage.removeItem("HOMEDEN_ACCOUNT");
      
      //const {token,...rest} = data?.data;
      setLoginInfo(data?.data); //상태변경

      /* 로그인 성공 후 이동 페이지 */
      //if(data?.data?.member_type === "D") {
        navigate("/main");
      //}

    } else {
      setMsg({visible: true,title:"로그인",msg:data?.message});
    }

  }

  const loginFailed = (error) => {
    setMsg({visible: true,title:"로그인",msg:"로그인에 실패했습니다."}
    );
  }


  /* 로그인 클릭 */
  const onClickLogin = async (formDatas) => {  
    setIsLogined(true); //test

    if(formDatas.isValid) {
      login({url:`/v1/member/auth/login`,body:formDatas.values});
    }
  };


  return (
    <div className='d-flex flex-column'>		
      <MessageDialog msg={msg} setMsg={setMsg} />
      <Form  
          initialValues={{
            account: getLocalStorageItem("HOMEDEN_ACCOUNT")??"",
            password: '',
          }}
          onSubmitClick={onClickLogin}
          render={ formRenderProps => 
            <FormElement style={{maxWidth: 650}}>
              
              <fieldset className={'k-form-fieldset my-2'}>         
                <div className={"d-flex flex-column my-2"} style={{width: '300px'}}>
                  <Field id={"account"} name={"account"} type={"email"} component={FormInput} label={"이메일"} />
                </div>          
                <div className={"d-flex flex-column my-2"} style={{width: '300px'}}>
                  <Field id={"password"} name={"password"}  component={FormPWInput} label={"비밀번호"} />
                </div>
                <div className={"d-flex flex-column my-2"} style={{width: '300px'}}>
                  <Checkbox value={rememberMe} label={'기억하기'} onChange={(e) => { setRememberMe(e.value)}} />
                </div>
              </fieldset>   
    
              <div className="k-form-buttons" >
                <Button type={'submit'} className="sign-button" style={{width: '300px'}}>로그인</Button>
              </div>
    
            </FormElement>
          } 
        
      />
      <div className="continue-with-wrapper">
          <hr /> <span>Or other tasks</span><hr/>
      </div>
      <div className="d-flex justify-space-between">
          <span className='small-span mr-2 mb-2 text-secondary'>비밀번호를 잊으셨나요?</span> 
          <span className='small-span text-primary text-decoration-underline' onClick={()=>{}}>비밀번호찾기</span>
      </div>
      <div className="d-flex justify-space-between" >
          <span className='small-span mr-2  text-secondary'>처음 오셨나요?</span> 
          <span className='small-span text-primary click-text' onClick={()=>{navigate("/signup")}}>회원가입</span>
      </div>
    </div>
  )
}