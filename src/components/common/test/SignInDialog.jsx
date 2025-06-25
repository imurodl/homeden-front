import React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';

import { Dialog } from '@progress/kendo-react-dialogs';
import { Form, Field, FormElement } from '@progress/kendo-react-form';
import { Input } from '@progress/kendo-react-inputs';
import { Checkbox } from '@progress/kendo-react-inputs';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@progress/kendo-react-buttons';
import { SvgIcon } from '@progress/kendo-react-common'; 
import { eyeIcon } from '@progress/kendo-svg-icons';
import { useQueryClient } from '@tanstack/react-query';
import { usePost, useGet, useDrStore, passwordValidator } from 'libs';
import { VaildatorInput } from 'components/common/test/VaildatorInput';


function getrememberMe() {
  return localStorage.getItem("rememberMe") === "true"? true : false;
}


export const SignInDialog = (props) => {
  const {title, toggleDialog} = props;
  const localizationService = useLocalization();
  const [rememberMe, setRememberMe] = React.useState(getrememberMe);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [paswordType, setPasswordType] = React.useState('password');

  /* 로그인 */
  const { mutate: login } = usePost(
      [`post key`], 0, (data) => loginSuccess(data), (error) => {console.log("실패",error)}
    );

  //로그인 클릭
  const onClickLogin = async (formDatas) => {  
    console.log(formDatas.values);
    login({url:`/member/v1/dentists/signin`,body:formDatas.values});
  };

  const loginSuccess = (data) => {
    console.log("성공",data);
    localStorage.setItem('HOMEDEN_ACCESS_TOKEN', data.access_token);
    //queryClient.invalidateQueries(`ccccc`);
    //navigate("/home/dashboard");
  }


  const showPWIconClick = () => {
    setPasswordType((paswordType === 'password')?'text':'password')
  }

  React.useEffect(() => {
    console.log(rememberMe);
  }, [rememberMe]);





   return (
    <Dialog title={title}  onClose={toggleDialog}>
    
      <Form  
          initialValues={{
            email: process.env.REACT_APP_TEST_ID || '',
            password: process.env.REACT_APP_TEST_PW || '',
            rememberMe: rememberMe,
          }}
          onSubmitClick={onClickLogin}
          //onSubmit={onClickLogin}
          render={ formRenderProps => 
            <FormElement style={{maxWidth: 650}}>
              <fieldset className={'k-form-fieldset my-2'}>         
                <div className="mb-3">
                  <Field name={"email"} type={"email"} component={Input} label={"Email"} />
                </div>
              </fieldset>
    
              <fieldset className={'k-form-fieldset my-2'}>     
                <div className="mb-3 d-flex flex-column">
                  <Field name={"password"} type={paswordType} component={VaildatorInput} label={"Password"} validator={passwordValidator} />
                  <SvgIcon icon={eyeIcon} className='password-icon' onClick={showPWIconClick}/>
                </div>
              </fieldset>
    
              <fieldset className={'k-form-fieldset my-2'}>     
                <div className="mb-3 d-flex flex-column">
                <Field name={"rememberMe"} component={Checkbox} label={"Remember Me"} onChange={(e) => { setRememberMe(e.value)}}/>
                </div>
              </fieldset>   
    
              <div className="k-form-buttons">
                <Button type={'submit'} className="sign-button">Sign In</Button>
              </div>
    
            </FormElement>
          } 
       
      />

    
    </Dialog>
   )
}