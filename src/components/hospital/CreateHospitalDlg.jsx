/**
 * 의료기관 등록 폼 다이얼로그
 *-------------------------------------------------------------------------------------------

 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';

 import { useQueryClient } from '@tanstack/react-query';
 import { useNavigate } from 'react-router-dom';
 import { useLocalization } from '@progress/kendo-react-intl';
 import { Dialog } from '@progress/kendo-react-dialogs';
 import { Button } from '@progress/kendo-react-buttons';
 import { Form, Field, FormElement } from '@progress/kendo-react-form';
 import { Badge, BadgeContainer } from '@progress/kendo-react-indicators';

 import { PostSearchDialog } from 'components/common/PostSearchDialog';
 import { MessageDialog } from 'components/common/MessageDialog';
 import { 
  useLoginInfoStore, updateImage,
  apiPost,
  emailValidator,emptyValidator,maskTextValidator
 } from 'libs';

 import { FormMaskedTextBox, FormInput,FormCheckbox,FormSignature,FormPWInput,FormImageInput } from 'components/common/SharedFormComponents';
 import { hospitalInfoDef } from 'data/testData';
 import { MarkdownSerializerState } from 'prosemirror-markdown';



export const CreateHospitalDlg = (props) => {
  const {title, toggleDialog} = props;
  const {loginInfo} = useLoginInfoStore();            //로그인정보
  const queryClient = useQueryClient();
  const localizationService = useLocalization();
  const [msg, setMsg] = React.useState({visible:false}); 
  const [showLoading, setShowLoading] = React.useState(false);    
  const [formKey, setFormKey] = React.useState(1);
  const [hospitalInfo, setHospitalInfo] = React.useState(hospitalInfoDef);
  const [visiblePostDlg, setvisiblePostDlg] = React.useState(false);



  React.useEffect(() => {
    console.log("loginInfo",loginInfo);
    //setMsg({visible: true,success:true, title:"의료기관 등록 성공",msg:"등록 신청 완료!"}	);
  }, [loginInfo]);

  React.useEffect(() => {
    console.log("hospitalInfo",hospitalInfo);
  }, [hospitalInfo]);

  /* 폼요소값 변경에 따른 폼 갱신 */
  React.useEffect(() => {
    setFormKey(formKey + 1);
  },[
    hospitalInfo?.zip_code,
    hospitalInfo?.address1,
    hospitalInfo?.address2,
    hospitalInfo?.email,
    hospitalInfo?.facility_number,
    hospitalInfo?.name,
    hospitalInfo?.phone_number,
    hospitalInfo?.registration_file_url,
    hospitalInfo?.registration_number,
    hospitalInfo?.type,
  ]);

	/* 개별 입력값 검증 */
	const eachValidator = (value,validator) => {
		const code = validator(value);
		if(code !== '') {
			return localizationService.toLanguageString(`validationMessage.${code}`);
		}
		return code;
	}

  const togglePostDlg = () => {
    setvisiblePostDlg(!visiblePostDlg);
  }
  const setError = (message) => {
		setMsg({visible: true,title:"의료기관 등록 실패",msg:message}	);
		return;	
	}
  const completePost = ( data ) => {
    console.log(data);
    togglePostDlg();
    setHospitalInfo({...hospitalInfo, zip_code:data?.zonecode,address1: data?.address});
  }
	const onClickSubmit = async (data) => {
    console.log(data);

    if(data.isValid) {
      setShowLoading(true);

      const newData = Object.assign({}, data?.vaules);
      newData.registration_file_id = await updateImage(newData?.registration_file_url, "signature", "signature_file", setError); //변경
      if(!newData.registration_file_id) {
        setError("사업자등록증 파일 업로드 실패"); return;
      }

      /* 최종 회원 등록 등록 */
      let finalData = {
        ...newData, 
        dentist_id: loginInfo?.member_id,
        config: JSON.stringify({})
      }

      /* 신규 가입 */
      let result = await apiPost({url:`/v1/dentist/hospital/create`,body:finalData});

      if(result?.success) {
        console.log("등록 성공");
        queryClient.invalidateQueries({ queryKey: [`my-linked-hospital-list`,`${loginInfo?.member_id}`] }); //무효화하고 다시 조회
        queryClient.invalidateQueries({ queryKey: [`my-request-hospital-list`,`${loginInfo?.member_id}`] }); //무효화하고 다시 조회
        queryClient.invalidateQueries({ queryKey: [`dentist-all-hospital-list`,`${loginInfo?.member_id}`] }); //무효화하고 다시 조회

        
        setShowLoading(false);
        setMsg({visible: true,success:true, title:"의료기관 등록 성공",msg:"등록 신청 완료!"}	);
        
      } else {
        setError(result?.message);
        return;
      }

      setShowLoading(false);
    }
	};

  /* 성공 후 다이얼로그 닫기 */
  const successSubmit = () => {
    toggleDialog();
  }

   return loginInfo?.member_type ? (
    <Dialog title={title} onClose={toggleDialog} height={800} >
      <MessageDialog msg={msg} setMsg={setMsg} onOk={successSubmit}/>
      {visiblePostDlg && <PostSearchDialog onCompletePost={completePost} onToggleDlg={togglePostDlg} />}
      <div className="mx-5 my-2 d-flex justify-content-center">

        <Form  
          initialValues={hospitalInfo}
          key={formKey}
          ignoreModified={true}
          //onSubmit={onClickSubmit}
          onSubmitClick={onClickSubmit}
          render={ formRenderProps => 
          <FormElement 
            horizontal={true}
            style={{width: 500}}
          >
            <fieldset className={'k-form-fieldset my-2'}>         
              {
                formRenderProps.visited &&
                formRenderProps.errors &&
                formRenderProps.errors.VALIDATION_SUMMARY && (
                  <div className={"k-messagebox k-messagebox-error"}>
                  {formRenderProps.errors.VALIDATION_SUMMARY}
                  </div>
                )
              }	
              {/* 기본 정보 */}
              <div className={'my-2'} style={{width: '100%'}}>
              <BadgeContainer><Badge themeColor={'secondary'} size={'large'}>기본 정보</Badge></BadgeContainer>
              </div>
              <span className={'k-form-separator'} />
             

              <div className={'my-2'} style={{width: '500px'}}>
                <Field id={"name"} name={"name"} component={FormInput}  label={"의료기관명"} validator={(value) => eachValidator(value,emptyValidator)}/>   
              </div>  
              <div className={'my-2'} style={{width: '500px'}}>
                <div className='d-flex justify-space-between flex-row-reverse' style={{width: '470px'}}>
                  <span className="span-button align-middle" onClick={togglePostDlg} style={{width:'100px', height:'50px', backgroundColor: 'var(--kendo-color-primary)'}}>주소 찾기</span>
                  <Field id={"zip_code"} name={"zip_code"} component={FormMaskedTextBox} readOnly={true} label={"우편번호"} validator={(value) => eachValidator(value,emptyValidator)}/>  
                  
                </div>
                <Field id={"address1"} name={"address1"} component={FormMaskedTextBox} readOnly={true} label={"주소"} validator={(value) => eachValidator(value,emptyValidator)}/>    
                <Field id={"address2"} name={"address2"} component={FormInput} label={"주소상세"} />
              </div>  
              <div className={'my-2'} style={{width: '500px'}}>
                <Field id={"facility_number"} name={"facility_number"} component={FormInput}  label={"요양기관 번호"} validator={(value) => eachValidator(value,emptyValidator)}/>              
                <Field id={"email"} name={"email"} type={"email"} component={FormInput} label={"이메일"} validator={(value) => eachValidator(value,emailValidator)} />
                <Field id={"phone_number"} name={"phone_number"} component={FormInput} readOnly={false} label={"전화 번호"} validator={(value) => eachValidator(value,emptyValidator)}/>
                <Field id={"registration_number"} name={"registration_number"} component={FormMaskedTextBox}  readOnly={false} mask="000-00-0000" label={"사업자 등록번호"} 
                  validator={(value) => eachValidator(value,maskTextValidator)}
                />
                <Field id={'registration_file_url'} name={'registration_file_url'} imageUrl={hospitalInfo?.registration_file_url} component={FormImageInput} label={'사업자등록증 파일'} hint={''} 
                    validator={(value) => eachValidator(value,emptyValidator)}
                />
              </div>

              {/* 추가 정보 
              <div className={'my-2'} style={{width: '100%'}}>
              <BadgeContainer><Badge themeColor={'secondary'} size={'large'}>추가 정보</Badge></BadgeContainer>
              </div>
              <span className={'k-form-separator'} />*/}		


            </fieldset>

            <span className={'k-form-separator'} />
            <div className="mb-5 k-form-buttons d-flex justify-content-center">
              <Button type={'submit'} className="sign-button" style={{width: '300px'}}>등록</Button>
            </div>
      
          </FormElement>
          } 
        
        />	
        
      </div>
    </Dialog>
   ) : null
}