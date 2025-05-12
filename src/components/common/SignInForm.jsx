/**
 * SignInForm
 *-------------------------------------------------------------------------------------------
 * 로그인 폼
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { Form, Field, FormElement } from '@progress/kendo-react-form';
import { Checkbox } from '@progress/kendo-react-inputs';
import { useNavigate } from 'react-router-dom';
import { Button } from '@progress/kendo-react-buttons';
import { 
  usePost, 
  getLocalStorageItem,
  useLoginInfoStore,
} from 'libs';

import { FormInput, FormPWInput } from './SharedFormComponents';
import { MessageDialog } from './MessageDialog';



export const SignInForm = (props) => {
  const {setLoginInfo} = useLoginInfoStore();            //로그인정보
  const [msg, setMsg] = React.useState({visible:false});
  const [rememberMe, setRememberMe] = React.useState(getLocalStorageItem("HOMEDEN_REMEMBER_ME")??false);

  const navigate = useNavigate();


  /* 로그인 API */
  const { mutate: login} = usePost([`login`], [], 0, (data) => loginSuccess(data), (error) => setMsg({visible: true,title:"로그인",msg:"로그인에 실패했습니다."}));
  const loginSuccess = (data) => {
    if(data?.success) {    
      /* 로그인 정상 처리 */
      localStorage.setItem("HOMEDEN_REMEMBER_ME", rememberMe);
      localStorage.setItem('HOMEDEN_ACCESS_TOKEN', data?.data?.token);
      (rememberMe) 
      ? localStorage.setItem("HOMEDEN_ACCOUNT", data?.data?.email)
      : localStorage.removeItem("HOMEDEN_ACCOUNT");
      
      setLoginInfo(data?.data); //상태변경
      /* 로그인 성공 후 이동 페이지 */
      //navigate("/main");

    } else {
      setMsg({visible: true,title:"로그인",msg:data?.message});
    }
  }


  /* 로그인 클릭 */
  const onClickLogin = async (formDatas) => {  
    if(formDatas.isValid) {
      login({url:`/v1/member/auth/login`,body:formDatas.values});
    }
  };


  return (
    <div className='d-flex flex-column'>		
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <Form  
          initialValues={{
            account: getLocalStorageItem("HOMEDEN_ACCOUNT")??"",
            password: 'Admin1234!', //TEST
          }}
          onSubmitClick={onClickLogin}
          render={ formRenderProps => 
            <FormElement style={{maxWidth: 650}}>
              
              <fieldset className={'k-form-fieldset my-2'}>         
                <div className={"d-flex flex-column my-2"} style={{width: '300px'}}>
                  <Field id={"account"} name={"account"} type={"email"} component={FormInput} label={"이메일"} />
                </div>          
                <div className={"d-flex flex-column my-2"} style={{width: '300px'}}>
                  <Field id={"password"} name={"password"}  component={FormPWInput} label={"비밀번호"} hint={'최소 8자리 이상 영문 대소문자, 숫자, 특수문자가 각각 1개 이상'} />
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