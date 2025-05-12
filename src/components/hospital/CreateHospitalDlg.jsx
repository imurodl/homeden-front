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
 import { filterBy } from '@progress/kendo-data-query';
 import { Loader, LoaderType } from '@progress/kendo-react-indicators';

 import { 
  useLoginInfoStore, updateImage,
  apiPost,
  useGet,
  emailValidator,emptyValidator,maskTextValidator,
 } from 'libs';

 import { FormMaskedTextBox, FormInput,FormTextBox,FormMultiColumnComboBox2,FormInputPostZipCode,FormImageInput } from 'components/common/SharedFormComponents';
 import { hospitalInfoDef } from 'data/testData';



const hospitalColumns = [
  { field: "yadmNm", header: "의료기관명", width: '200px'},
  { field: "addr", header: "주소", width: '400px' },
]


export const CreateHospitalDlg = (props) => {
  const {title, toggleDialog} = props;
  const {loginInfo} = useLoginInfoStore();            //로그인정보
  const queryClient = useQueryClient();
  const localizationService = useLocalization();
  const [msg, setMsg] = React.useState({visible:false}); 
  
  const [formKey, setFormKey] = React.useState(1);
  const [hospitalInfo, setHospitalInfo] = React.useState(hospitalInfoDef);
  const [visiblePostDlg, setvisiblePostDlg] = React.useState(false);
  const [showLoading, setShowLoading] = React.useState(false);  

  const [filter, setFilter] = React.useState();
  const [keyword, setKeyword] = React.useState('');

  


  /* 병원 검색  */
  const { data, isLoading, refetch: getData } = useGet(`/v1/hospbasis/list/${keyword}/1/100`,[`hospitalSearch`, `${keyword}`],0,false,false);
  const gridData = React.useMemo( 
    () => {
			if(data?.success && data?.code === "0000") {
        return data?.data?.items
      }
      return [];
  }, [data]);

  /* 의료 기관 검색 */
  const changeKeyword = (value) => {	
    setKeyword(value);
  }
  const handleSearch = () => {
    getData();
  }

  /* 병원명 검색 필터 변경 */
  const handleFilterChange = event => {
    if (event) {
      setFilter(event.filter);
    }
  };
  const handleChange = (e) => {
  
    setHospitalInfo(
      {...hospitalInfo, 
        zip_code: e.value?.postNo,
        address1: e.value?.addr,
        name: e.value?.yadmNm,
        phone_number: e.value?.telno,
        selhospital: e.value
      });
  }
  const handleOpen = (e) => {
  }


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
    hospitalInfo?.selhospital
  ]);

	/* 개별 입력값 검증 */
	const eachValidator = (value,validator) => {
		const code = validator(value);
		if(code !== '') {
			return localizationService.toLanguageString(`validationMessage.${code}`);
		}
		return code;
	}
  const setError = (message) => {
		setMsg({visible: true,title:"의료기관 등록 실패",msg:message}	);
		return;	
	}

  /* 주소 검색 */
  const togglePostDlg = () => {
    setvisiblePostDlg(!visiblePostDlg);
  }
  const completePost = ( data,  formRenderProps ) => {
    togglePostDlg();
    //setHospitalInfo({...hospitalInfo, zip_code:data?.zonecode,address1: data?.address});
    formRenderProps.onChange('zip_code', {value: data?.zonecode});
    formRenderProps.onChange('address1', {value:  data?.address});

  }

  /* 등록 처리 */
	const onClickSubmit = async (data) => {
    //console.log(data);
    if(data.isValid) {
      setShowLoading(true);

      const newData = Object.assign({}, data?.values);
      


      newData.registration_file_id = await updateImage(newData?.registration_file_url, "registration", "registration_file", setError); //변경
      if(!newData.registration_file_id) {
        setError("사업자등록증 파일 업로드 실패"); 
        setShowLoading(false);
        return;
      }

      /* 최종 회원 등록 등록 */
      let finalData = {
        address1: newData?.address1, 
        address2: newData?.address2,
        facility_number: newData?.facility_number,
        name: newData?.name,
        phone_number: newData?.phone_number,
        email: newData?.email,
        type: newData?.type,
        zip_code: newData?.zip_code,
        registration_file_id: newData?.registration_file_id,
        registration_number: newData?.registration_number,
        member_id: loginInfo?.member_id,
        config: JSON.stringify({})
      }

      /* 신규 가입 */
      let result = await apiPost({url:`/v1/dentist/hospital/create`,body:finalData});

      if(result?.success) {

        queryClient.invalidateQueries({ queryKey: [`my-linked-hospital-list`,`${loginInfo?.member_id}`] }); //무효화하고 다시 조회
        queryClient.invalidateQueries({ queryKey: [`my-request-hospital-list`,`${loginInfo?.member_id}`] }); //무효화하고 다시 조회
        queryClient.invalidateQueries({ queryKey: [`dentist-all-hospital-list`,`${loginInfo?.member_id}`] }); //무효화하고 다시 조회
        setMsg({visible: true,success:true, title:"의료기관 등록 성공",msg:"등록 신청 완료!"}	);
        
      } else {
        setShowLoading(false);
        setError(result?.message);
        return;
      }

      setShowLoading(false);
    } else {
      setMsg({visible: true,title:"의료기관 등록",msg:`빈항목이 존재합니다.`}	);
      setShowLoading(false);
    }
	};

  /* 성공 후 다이얼로그 닫기 */
  const successSubmit = () => {
    toggleDialog();
  }



   return loginInfo?.member_type ? (
    <Dialog title={title} onClose={toggleDialog} height={1100} >
      <MessageDialog msg={msg} setMsg={setMsg} onOk={successSubmit}/>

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
            {visiblePostDlg && <PostSearchDialog onCompletePost={(data)=>{completePost(data,formRenderProps)}} onToggleDlg={togglePostDlg} />}   
            <fieldset className={'k-form-fieldset'}>         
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

   
              {/* 검색 영역 정보 */}
              <div className={'my-2'} style={{width: '500px'}}>
                <Field defaultValue={keyword} component={FormTextBox} label={"의료기관 조회"} placeholder={"병원명 입력"} onChange={changeKeyword} onclickbutton={handleSearch}/>    
              </div> 

              <div className={'my-2'} style={{width: '500px'}}>
                {isLoading ? (
                    <div className="k-loading-image" />
                  ) : (
                   <Field 
                    id={"selhospital"} name={"selhospital"} wrapperStyle={{width: '500px'}} component={FormMultiColumnComboBox2} label={"의료기관 선택"} 
                    placeholder={`검색결과: ${gridData?.length}건`}
                    data={filter && gridData ? filterBy(gridData, filter) : gridData}
                    columns={hospitalColumns}
                    textField={'yadmNm'}
                    onFilterChange={handleFilterChange}
                    onChange={handleChange}
                    onOpen={handleOpen}
                    popupSettings={{
                      width: '550px',
                      anchorAlign: {horizontal: 'right',vertical: 'bottom'},
                      popupAlign: {horizontal: 'right',vertical: 'top'}
                    }}
                    //required={true}
                    />
                  )
                }
              </div> 

              {/* 검색 선택에 따른 자동 완성 */}
              <div className={'my-2'} style={{width: '500px'}}>
              {hospitalInfo?.selhospital ? (
                  <>
                  <Field id={"name"} name={"name"} component={FormInput} readOnly={true} label={"의료기관명"} validator={(value) => eachValidator(value,emptyValidator)}/> 
                  <Field id={"zip_code"} name={"zip_code"} component={FormMaskedTextBox} readonly={true} label={"우편번호"} validator={(value) => eachValidator(value,emptyValidator)}  />  
                  <Field id={"address1"} name={"address1"} component={FormMaskedTextBox} readonly={true} label={"주소"} validator={(value) => eachValidator(value,emptyValidator)}/>    
                  <Field id={"phone_number"} name={"phone_number"} component={FormInput} readOnly={true} label={"전화 번호"} validator={(value) => eachValidator(value,emptyValidator)}/>
                  </>
                ) : (
                  <div className={'my-2 d-flex justify-content-center'} style={{width: '500px'}}>
                    <span className={'medium-span mr-3'} style={{color:'var(--kendo-color-primary)'}}>조회가 되지 않나요? 아래 직접 입력바랍니다.</span>
                  </div>
                )
              }
              </div>

              {/* 직접 입력 영역 */}
              <div className={'my-2'} style={{width: '500px'}}>
                {!hospitalInfo?.selhospital ? (
                    <>
                      <Field id={"name"} name={"name"} component={FormInput} readOnly={false} label={"의료기관명"} validator={(value) => eachValidator(value,emptyValidator)}/> 
                      <Field id={"zip_code"} name={"zip_code"} component={FormInputPostZipCode} readOnly={true} label={"우편번호"} onclickbutton={togglePostDlg} validator={(value) => eachValidator(value,emptyValidator)} />  
                      <Field id={"address1"} name={"address1"} component={FormMaskedTextBox} readonly={true} label={"주소"} validator={(value) => eachValidator(value,emptyValidator)}/>    
                      <Field id={"address2"} name={"address2"} component={FormInput} label={"주소상세"} />
                      <Field id={"phone_number"} name={"phone_number"} component={FormInput} readOnly={false} label={"전화 번호"} validator={(value) => eachValidator(value,emptyValidator)}/>
                   
                    </>
                  ) : null
                }
              </div>

              {/* 추가 정보 */}
              <div className={'my-2'} style={{width: '100%'}}>
                <BadgeContainer><Badge themeColor={'secondary'} size={'large'}>추가 정보</Badge></BadgeContainer>
              </div>
              <span className={'k-form-separator'} />		
              <div className={'my-2'} style={{width: '500px'}}>
                <Field id={"facility_number"} name={"facility_number"} component={FormMaskedTextBox}  readOnly={false} mask="00000000" label={"요양기관 번호"} validator={(value) => eachValidator(value,maskTextValidator)}/>              
                <Field id={"email"} name={"email"} type={"email"} component={FormInput} label={"이메일"} validator={(value) => eachValidator(value,emailValidator)} />
                <Field id={"registration_number"} name={"registration_number"} component={FormMaskedTextBox}  readonly={false} mask="000-00-00000" label={"사업자 등록번호"} validator={(value) => eachValidator(value,maskTextValidator)}/>
                <Field id={'registration_file_url'} name={'registration_file_url'} imageUrl={hospitalInfo?.registration_file_url} component={FormImageInput} label={'사업자등록증 파일'} hint={''} 
                isResize={true} resizeWidth={100} resizeHeight={100} resizeImageType={'PNG'} resizeImageQuality={100} resizeRotation={0} resizeOutputType={'base64'}
                validator={(value) => eachValidator(value,emptyValidator)}
                />
              </div>

            </fieldset>

            <span className={'k-form-separator'} />
            <div className="create-hospital-form k-form-buttons d-flex justify-content-center">
              <Button type={showLoading ? 'button' : 'submit'} className="sign-button" style={{width: '300px'}}>
              {showLoading ? <Loader type={'converging-spinner'} /> : "등록"}
              </Button> 
            </div>
      
          </FormElement>
          } 
        
        />	
      <style>
        {`
          .k-loading-image {
            position: relative !important;
            height: 100px !important;
            background-color: var(--kendo-color-primary) !important;
          }
        `}
      </style>
      </div>
    </Dialog>
   ) : null
}