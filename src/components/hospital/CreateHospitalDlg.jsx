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
    <Dialog 
      title={title} 
      onClose={toggleDialog} 
      width={700}
      height="90vh"
      className="modern-hospital-dialog"
    >
      <MessageDialog msg={msg} setMsg={setMsg} onOk={successSubmit}/>

      <div className="hospital-registration-container">
        <div className="registration-intro">
          <div className="intro-icon">
            <span className="hospital-emoji">🏥</span>
          </div>
          <div className="intro-text">
            <h4>새로운 의료기관을 등록해주세요</h4>
            <p>정확한 정보를 입력하시면 빠른 심사 후 승인해드립니다.</p>
          </div>
        </div>

        <div className="scrollable-content">
          <Form  
            initialValues={hospitalInfo}
            key={formKey}
            ignoreModified={true}
            onSubmitClick={onClickSubmit}
            render={ formRenderProps => 
            <FormElement 
              horizontal={true}
              className="modern-form-element"
            >
              {visiblePostDlg && <PostSearchDialog onCompletePost={(data)=>{completePost(data,formRenderProps)}} onToggleDlg={togglePostDlg} />}   
              
              {/* 에러 메시지 */}
              {
                formRenderProps.visited &&
                formRenderProps.errors &&
                formRenderProps.errors.VALIDATION_SUMMARY && (
                  <div className="error-message-box">
                    <span className="error-icon">⚠️</span>
                    {formRenderProps.errors.VALIDATION_SUMMARY}
                  </div>
                )
              }

              {/* 기본 정보 섹션 */}
              <div className="form-section">
                <div className="section-header">
                  <div className="section-icon">📋</div>
                  <div className="section-title">
                    <h3>기본 정보</h3>
                    <p>의료기관의 기본 정보를 입력해주세요</p>
                  </div>
                </div>
                
                <div className="section-content">
                  {/* 의료기관 검색 */}
                  <div className="search-section">
                    <h5 className="subsection-title">의료기관 검색</h5>
                    <div className="search-fields">
                      <Field 
                        defaultValue={keyword} 
                        component={FormInput} 
                        label={"의료기관 조회"} 
                        placeholder={"병원명 입력 후 Enter 키를 눌러주세요"} 
                        onChange={(e) => changeKeyword(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (keyword && keyword.trim() !== '') {
                              handleSearch();
                            }
                          }
                        }}
                      />
                      
                      {isLoading ? (
                        <div className="search-loading">
                          <div className="loading-spinner"></div>
                          <span>검색 중...</span>
                        </div>
                      ) : (
                        <Field 
                          id={"selhospital"} 
                          name={"selhospital"} 
                          component={FormMultiColumnComboBox2} 
                          label={"의료기관 선택"} 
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
                        />
                      )}
                    </div>
                  </div>

                  {/* 자동완성 또는 직접입력 */}
                  <div className="input-section">
                    {hospitalInfo?.selhospital ? (
                      <div className="auto-filled-section">
                        <div className="auto-fill-notice">
                          <span className="notice-icon">✅</span>
                          <span>선택한 의료기관 정보가 자동으로 입력되었습니다</span>
                        </div>
                        <div className="form-fields">
                          <Field id={"name"} name={"name"} component={FormInput} readOnly={true} label={"의료기관명"} validator={(value) => eachValidator(value,emptyValidator)}/> 
                          <Field id={"zip_code"} name={"zip_code"} component={FormMaskedTextBox} readonly={true} label={"우편번호"} validator={(value) => eachValidator(value,emptyValidator)}  />  
                          <Field id={"address1"} name={"address1"} component={FormMaskedTextBox} readonly={true} label={"주소"} validator={(value) => eachValidator(value,emptyValidator)}/>    
                          <Field id={"phone_number"} name={"phone_number"} component={FormInput} readOnly={true} label={"전화 번호"} validator={(value) => eachValidator(value,emptyValidator)}/>
                        </div>
                      </div>
                    ) : (
                      <div className="manual-input-section">
                        <div className="manual-notice">
                          <span className="notice-icon">📝</span>
                          <span>검색 결과가 없나요? 직접 입력해주세요</span>
                        </div>
                        <div className="form-fields">
                          <Field id={"name"} name={"name"} component={FormInput} readOnly={false} label={"의료기관명"} validator={(value) => eachValidator(value,emptyValidator)}/> 
                          <Field id={"zip_code"} name={"zip_code"} component={FormInputPostZipCode} readOnly={true} label={"우편번호"} onclickbutton={togglePostDlg} validator={(value) => eachValidator(value,emptyValidator)} />  
                          <Field id={"address1"} name={"address1"} component={FormMaskedTextBox} readonly={true} label={"주소"} validator={(value) => eachValidator(value,emptyValidator)}/>    
                          <Field id={"address2"} name={"address2"} component={FormInput} label={"주소상세"} />
                          <Field id={"phone_number"} name={"phone_number"} component={FormInput} readOnly={false} label={"전화 번호"} validator={(value) => eachValidator(value,emptyValidator)}/>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 추가 정보 섹션 */}
              <div className="form-section">
                <div className="section-header">
                  <div className="section-icon">📄</div>
                  <div className="section-title">
                    <h3>추가 정보</h3>
                    <p>사업자 정보와 연락처를 입력해주세요</p>
                  </div>
                </div>
                
                <div className="section-content">
                  <div className="form-fields">
                    <Field id={"facility_number"} name={"facility_number"} component={FormMaskedTextBox} readOnly={false} mask="00000000" label={"요양기관 번호"} validator={(value) => eachValidator(value,maskTextValidator)}/>              
                    <Field id={"email"} name={"email"} type={"email"} component={FormInput} label={"이메일"} validator={(value) => eachValidator(value,emailValidator)} />
                    <Field id={"registration_number"} name={"registration_number"} component={FormMaskedTextBox} readonly={false} mask="000-00-00000" label={"사업자 등록번호"} validator={(value) => eachValidator(value,maskTextValidator)}/>
                    <div className="file-upload-section">
                      <Field 
                        id={'registration_file_url'} 
                        name={'registration_file_url'} 
                        imageUrl={hospitalInfo?.registration_file_url} 
                        component={FormImageInput} 
                        label={'사업자등록증 파일'} 
                        hint={'JPG, PNG 파일만 업로드 가능합니다'} 
                        isResize={true} 
                        resizeWidth={100} 
                        resizeHeight={100} 
                        resizeImageType={'PNG'} 
                        resizeImageQuality={100} 
                        resizeRotation={0} 
                        resizeOutputType={'base64'}
                        validator={(value) => eachValidator(value,emptyValidator)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </FormElement>
            } 
          />	
        </div>

        {/* 제출 버튼 - 스크롤과 분리하여 하단 고정 */}
        <div className="submit-section-fixed">
          <Button 
            type={showLoading ? 'button' : 'submit'} 
            className="submit-button"
            disabled={showLoading}
            onClick={() => {
              const form = document.querySelector('.modern-form-element form');
              if (form) {
                const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
                form.dispatchEvent(submitEvent);
              }
            }}
          >
            {showLoading ? (
              <span className="loading-content">
                <Loader type={'converging-spinner'} />
                <span>등록 중...</span>
              </span>
            ) : (
              <span className="button-content">
                <span className="button-icon">✨</span>
                의료기관 등록하기
              </span>
            )}
          </Button>
        </div>
      </div>

      <style>
        {`
          /* 다이얼로그 전체 스타일 */
          .modern-hospital-dialog {
            border-radius: 16px !important;
            overflow: hidden !important;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15) !important;
            border: none !important;
          }
          
          .modern-hospital-dialog .k-dialog-titlebar {
            background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%) !important;
            color: white !important;
            padding: 20px 24px !important;
            font-weight: 600 !important;
            font-size: 18px !important;
            border-bottom: none !important;
            position: sticky !important;
            top: 0 !important;
            z-index: 100 !important;
          }
          
          .modern-hospital-dialog .k-dialog-content {
            padding: 0 !important;
            background-color: #f8faff !important;
            height: calc(90vh - 80px) !important;
            overflow: hidden !important;
            display: flex !important;
            flex-direction: column !important;
          }

          /* 메인 컨테이너 */
          .hospital-registration-container {
            height: 100% !important;
            display: flex !important;
            flex-direction: column !important;
            font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
          }

          /* 인트로 섹션 - 고정 */
          .registration-intro {
            background: linear-gradient(135deg, #ffffff 0%, #f0f7ff 100%);
            border-radius: 12px;
            padding: 20px;
            margin: 20px 24px 0 24px;
            display: flex;
            align-items: center;
            gap: 16px;
            box-shadow: 0 4px 12px rgba(25, 118, 210, 0.05);
            border: 1px solid rgba(25, 118, 210, 0.1);
            flex-shrink: 0;
          }
          
          .intro-icon {
            width: 60px;
            height: 60px;
            background: linear-gradient(135deg, #1976d2, #42a5f5);
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
          }
          
          .hospital-emoji {
            font-size: 28px;
            filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));
          }
          
          .intro-text h4 {
            margin: 0 0 8px 0;
            font-size: 18px;
            font-weight: 600;
            color: #1a202c;
          }
          
          .intro-text p {
            margin: 0;
            font-size: 14px;
            color: #4a5568;
            line-height: 1.5;
          }

          /* 스크롤 가능한 컨텐츠 영역 */
          .scrollable-content {
            flex: 1 !important;
            overflow-y: auto !important;
            padding: 20px 24px 0 24px !important;
            margin-bottom: 0 !important;
          }

          /* 스크롤바 스타일 */
          .scrollable-content::-webkit-scrollbar {
            width: 8px;
          }
          
          .scrollable-content::-webkit-scrollbar-track {
            background: #f1f3f5;
            border-radius: 4px;
          }
          
          .scrollable-content::-webkit-scrollbar-thumb {
            background: #cbd5e0;
            border-radius: 4px;
          }
          
          .scrollable-content::-webkit-scrollbar-thumb:hover {
            background: #a0aec0;
          }

          /* 폼 전체 스타일 */
          .modern-form-element {
            width: 100% !important;
          }

          /* 에러 메시지 */
          .error-message-box {
            background: linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%);
            border: 1px solid #fc8181;
            border-radius: 8px;
            padding: 12px 16px;
            margin-bottom: 20px;
            display: flex;
            align-items: center;
            gap: 8px;
            color: #c53030;
            font-weight: 500;
          }
          
          .error-icon {
            font-size: 18px;
          }

          /* 폼 섹션 */
          .form-section {
            background: white;
            border-radius: 12px;
            margin-bottom: 20px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            border: 1px solid #e2e8f0;
            overflow: hidden;
          }

          /* 섹션 헤더 */
          .section-header {
            background: linear-gradient(135deg, #f8faff 0%, #e3f2fd 100%);
            padding: 16px 20px;
            display: flex;
            align-items: center;
            gap: 12px;
            border-bottom: 1px solid #e3f2fd;
          }
          
          .section-icon {
            width: 40px;
            height: 40px;
            background: linear-gradient(135deg, #1976d2, #42a5f5);
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            flex-shrink: 0;
          }
          
          .section-title h3 {
            margin: 0 0 4px 0;
            font-size: 16px;
            font-weight: 600;
            color: #1a202c;
          }
          
          .section-title p {
            margin: 0;
            font-size: 13px;
            color: #4a5568;
          }

          /* 섹션 콘텐츠 */
          .section-content {
            padding: 20px;
          }

          /* 검색 섹션 */
          .search-section {
            margin-bottom: 24px;
          }
          
          .subsection-title {
            font-size: 14px;
            font-weight: 600;
            color: #2d3748;
            margin: 0 0 12px 0;
          }
          
          .search-fields {
            display: flex;
            flex-direction: column;
            gap: 16px;
          }
          
          .search-loading {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 20px;
            background: #f7fafc;
            border-radius: 8px;
            border: 1px solid #e2e8f0;
          }
          
          .loading-spinner {
            width: 20px;
            height: 20px;
            border: 2px solid #e2e8f0;
            border-top: 2px solid #1976d2;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          /* 입력 섹션 */
          .auto-filled-section,
          .manual-input-section {
            background: #f7fafc;
            border-radius: 8px;
            padding: 16px;
            border: 1px solid #e2e8f0;
          }
          
          .auto-fill-notice,
          .manual-notice {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 16px;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 500;
          }
          
          .auto-fill-notice {
            background: #f0fff4;
            color: #276749;
            border: 1px solid #c6f6d5;
          }
          
          .manual-notice {
            background: #fffaf0;
            color: #744210;
            border: 1px solid #fbd38d;
          }
          
          .notice-icon {
            font-size: 16px;
          }

          /* 폼 필드들 */
          .form-fields {
            display: flex;
            flex-direction: column;
            gap: 16px;
          }
          
          .form-fields .k-form-field-wrap {
            margin-bottom: 0 !important;
          }

          /* 파일 업로드 섹션 */
          .file-upload-section {
            background: #f8faff;
            border-radius: 8px;
            padding: 16px;
            border: 1px solid #e3f2fd;
          }

          /* 고정된 제출 섹션 */
          .submit-section-fixed {
            background: white;
            border-top: 1px solid #e2e8f0;
            padding: 20px 24px;
            text-align: center;
            flex-shrink: 0;
            box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.05);
          }
          
          .submit-button {
            background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%) !important;
            border: none !important;
            border-radius: 12px !important;
            padding: 16px 32px !important;
            font-weight: 600 !important;
            font-size: 16px !important;
            color: white !important;
            box-shadow: 0 6px 20px rgba(25, 118, 210, 0.3) !important;
            transition: all 0.3s ease !important;
            min-width: 200px !important;
          }
          
          .submit-button:hover:not(:disabled) {
            transform: translateY(-2px) !important;
            box-shadow: 0 8px 25px rgba(25, 118, 210, 0.4) !important;
          }
          
          .submit-button:disabled {
            opacity: 0.7 !important;
            cursor: not-allowed !important;
          }
          
          .loading-content,
          .button-content {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
          }
          
          .button-icon {
            font-size: 18px;
          }

          /* 반응형 디자인 */
          @media (max-width: 768px) {
            .registration-intro {
              flex-direction: column;
              text-align: center;
              padding: 16px;
              margin: 16px;
            }
            
            .scrollable-content {
              padding: 16px !important;
            }
            
            .section-header {
              padding: 12px 16px;
            }
            
            .section-content {
              padding: 16px;
            }
            
            .submit-section-fixed {
              padding: 16px;
            }
          }
        `}
      </style>
    </Dialog>
   ) : null
}