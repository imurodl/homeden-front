/**
 * DtCheckupWork
 *-------------------------------------------------------------------------------------------
 * dentist 검진 작업 페이지 ( 검진데이터 배정 및 진행 관련 )
 * 로그인 성공후 진입가능
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocalization } from '@progress/kendo-react-intl';
import { useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardSubtitle,
  CardFooter,
} from "@progress/kendo-react-layout";
import { Chip, ChipList } from '@progress/kendo-react-buttons';
import { Button } from '@progress/kendo-react-buttons';
import { Form, Field, FormElement } from '@progress/kendo-react-form';
import { Badge, BadgeContainer } from '@progress/kendo-react-indicators';
import { getter } from '@progress/kendo-react-common';
import { FormMaskedTextBox, FormInput,FormCheckbox,FormSignature,FormPWInput,FormImageInput } from 'components/common/SharedFormComponents';
import { 
	emailValidator, 
	passwordValidator, 
	termsValidator, 
	emptyValidator,
	maskTextValidator,
	apiPost,apiPut,
	LoadingPanel,
	getImageType,
	updateImage,
	getCertificationInfo
} from 'libs';
import { CertificationIamport } from 'components/common/CertificationIamport';
import { EditorDialog } from 'components/common/EditorDialog';
import { MessageDialog } from 'components/common/MessageDialog';
import { memberTypeDefs, memberTypeDef,accountInfoDef,dentistOnlyInfoDef} from 'data/defineDatas';
import { tosMD } from 'data/termsOfService';
import { psMD } from 'data/privacyStatement';

const totalValidator = values => {

  return {
    VALIDATION_SUMMARY: 'test',
  };
};

export const SignUpForm = (props) => {
	const { isCreate, profileData } = props;
	const localizationService = useLocalization();
	const queryClient = useQueryClient();

	const navigate = useNavigate();
	const [msg, setMsg] = React.useState({visible:false}); 
	const [showLoading, setShowLoading] = React.useState(false);    
	const [visibleTosDlg, setVisibleTosDlg] = React.useState(false);
	const [visiblePsDlg, setVisiblePsDlg] = React.useState(false);
	const cardRef = React.useRef(null);
	const [formKey, setFormKey] = React.useState(1);

	/* 입력 데이터 */
	const [selectMemberType, setSelectMemberType] = React.useState('D');
	const [accountInfo, setAccountInfo] = React.useState(Object.assign(accountInfoDef,dentistOnlyInfoDef));

	React.useEffect( () => {
		if(profileData) {
			const {ext_info,...rest } = profileData;
			setAccountInfo(Object.assign(rest,profileData?.ext_info));
			setSelectMemberType(profileData?.member_type);
		} 
	}, [profileData]);

	/* 폼요소값 변경에 따른 폼 갱신 */
	React.useEffect(() => {
		setFormKey(formKey + 1);
	},[
		accountInfo?.email,
		accountInfo?.name,
		accountInfo?.member_type,
		accountInfo?.is_agree, 
		accountInfo?.phone_number,
		accountInfo?.rrn,
		accountInfo?.license_number,
		accountInfo?.license_file_url,
		accountInfo?.signature_file_url,
		accountInfo?.photo_file_url
	]);


	/* 개별 입력값 검증 */
	const eachValidator = (value,validator) => {
		const code = validator(value);
		if(code !== '') {
			return localizationService.toLanguageString(`validationMessage.${code}`);
		}
		return code;
	}

	/* 회원 유형 선택 */
	const changeMemberType = (e) => {
		const memberType = e?.target?.props?.value;
		setSelectMemberType(memberType);
		setAccountInfo({...accountInfo, member_type: memberType});
	}

	/* 에러 메시지 출력 */
	const setError = (message) => {
		setShowLoading(false);
		setMsg({visible: true,title:"회원가입 실패",msg:message});
		return;	
	}

	/* 본인 인증 */
	const onClickCertification = (formRenderProps) => {

		/* 3. 콜백 함수 정의하기 */
		async function completeCertification(response) {

			if (response?.success) {

				/* 서버로 부터 이름/폰번호 받기 */
				const result = await getCertificationInfo(response?.imp_uid);
				if(result?.success && result?.code === "0000") {				
					formRenderProps.onChange('name', {
						value: result?.data?.name
					});
					formRenderProps.onChange('phone_number', {
						value: result?.data?.phone
					});
					formRenderProps.onChange('identity_verification_id', {
						value: result?.data?.id
					});
					
					//setMsg({visible: true,success:true, title:"본인인증",msg:"본인인증 성공"}	);
				
				} else {
					setMsg({visible: true,success:true, title:"인증결과 수신 실패",msg:`${result?.message}`}	);
				}

			} else {
				setMsg({visible: true,title:"본인인증 실패",msg:`${response?.error_msg}`}	);
			}
		}

		/* 본인 인증창 띄우기 */
		CertificationIamport(formRenderProps.valueGetter("name"),formRenderProps.valueGetter("phone"), completeCertification);
	}

	/* 등록 처리 */
	const onClickSubmit = async (data) => {
		console.log(data);
		/**
		 * 로딩 시작
		 * 3개의 이미지를 s3에 업도드 해야되므로 api 호출 과정이 비동기 처리
		 * 1. image 파일 가공 및 변환 (base64 to blob)
		 * 2. S3 uploadURL 얻기 ( url / id )
		 * 3. S3 image upload
		 * 4. 최종 가입정보 등록
		 * 로딩 ENd
		 * */
		if(data.isValid) {
				setShowLoading(true);

				const newData = Object.assign({}, data?.values);

				/* 추가 정보의 이미지 처리 */
				if(newData?.member_type === "D") {
						//사인 파일
						if(getImageType(newData?.signature_file_url) === "base64url") {
							newData.signature_file_id = await updateImage(newData?.signature_file_url, "signature", "signature_file", setError); //변경
						} else {
							newData.signature_file_id = accountInfo?.signature_file_id; //기존
						}
						if(!newData.signature_file_id) {
							setError("사인이미지 업로드 실패"); return;
						}
						//프로필 파일
						if(getImageType(newData?.photo_file_url) === "base64url") {
							newData.photo_file_id = await updateImage(newData?.photo_file_url, "photo", "photo_file", setError);//변경
						} else {
							newData.photo_file_id = accountInfo?.photo_file_id;//기존
						}
						if(!newData.photo_file_id) {
							setError("프로필이미지 업로드 실패"); return;
						}
						//면허증 파일
						if(getImageType(newData?.license_file_url) === "base64url") {
							newData.license_file_id = await updateImage(newData?.license_file_url, "license", "license_file", setError);//변경
						} else {
							newData.license_file_id = accountInfo?.license_file_id;//기존
						}
						if(!newData.license_file_id) {
							setError("면허이미지 업로드 실패"); return;
						}
				}

				/* 최종 회원 등록 등록 */
				let finalData = {
					email: newData?.email,
					password:newData?.password,
					name:newData?.name,
					phone_number:newData?.phone_number,	
					member_type: newData?.member_type,
					status: newData?.status,
					identity_verification_id:newData?.identity_verification_id
				}
				if(finalData?.member_type === "D") {
					finalData = {
						...finalData, 
						ext_info: JSON.stringify(
						{
							rrn:newData?.rrn,
							license_number:newData?.license_number,
							license_file_id: newData?.license_file_id,	
							signature_file_id: newData?.signature_file_id,
							photo_file_id: newData?.photo_file_id,
					})}
				} else {
					finalData = {
						...finalData, 
						ext_info: JSON.stringify({})
					}
				}

				if(isCreate) {
					/* 신규 가입 */
					let result = await apiPost({url:`/v1/member/join`,body:finalData});
					console.log(result);
					if(result?.success) {
						setShowLoading(false);
						/* 가입 성공 후 로그인 페이지 */
						setMsg({visible: true, title:"회원가입",msg:"성공", isSuccess:true}	);
						navigate("/signin");
					} else {
						setError(result?.message);
						return;
					}

				} else {
					/* 수정 */
					let result = await apiPut({url:`/v1/member/info`,body:finalData});
					if(result?.success) {
						setShowLoading(false);
						/* 수정 성공 후 재쿼리 */
						queryClient.invalidateQueries({ queryKey: [`myProfile`] }); 						
					} else {
						setError(result?.message);
						return;
					}				
				}
				setShowLoading(false);
		}
		
	};


	const getMemberTypeChip = () => {
		const data = memberTypeDefs.find((item)=>item?.value === accountInfo?.member_type);
		if(data) {
			return data;
		}

		return {
			text: `관리자/운영자`,
			avatar: {
				image: `${process.env.PUBLIC_URL}/front_resource/svg-icons/admin_icon.svg`,
				imageAlt: `${memberTypeDef?.P}`,
				rounded: 'full',
				fillMode:'outline',
				border: true
			}
		}

	}

  return (   
		<div ref={cardRef} style={{ height: `100%`}} >
				<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
				{visibleTosDlg && <EditorDialog title={'서비스 약관'} width={700} height={600} value={tosMD} readonly={true} onToggleDlg={()=>setVisibleTosDlg(!visibleTosDlg)}/>}
				{visiblePsDlg && <EditorDialog title={'개인정보 보호정책'} width={700} height={600} value={psMD} readonly={true} onToggleDlg={()=>setVisiblePsDlg(!visiblePsDlg)}/>}
        
				<Card className="m-3" style={{width: `700px`, maxHeight: (isCreate)?`900px`:`none`}}>
				{showLoading ? <LoadingPanel targetRef={cardRef} tagerClassName={".k-card"} /> : null}	
					{/* 회원 타입 선택 */}
          <CardHeader className='d-flex flex-column justify-content-center' style={{background:`var(--kendo-color-surface) !important`, borderColor: `var(--kendo-color-border)`}}>
            {
							isCreate ? (
								<>
									<ChipList 
										className='d-flex justify-content-center'
										data={memberTypeDefs} 
										value={selectMemberType}
										selection={'single'}
										chip={props => 
											<Chip className='m-1 pr-3'
												{...props} 
												onClick={changeMemberType} 
												size={'medium'} 
												themeColor={'info'} 
												fillMode={'outline'} 
												rounded={'medium'} 
												removable={false}
												avatar={props.dataItem.avatar} 
											/>
										} 
									/>
									<CardSubtitle className='mt-3 d-flex justify-content-center'>회원 유형 선택</CardSubtitle>
								</>

							) : (
								<CardTitle className='d-flex justify-content-start'>
									<Chip {...getMemberTypeChip()} 
										size={'medium'}  fillMode={'outline'} themeColor={'info'} rounded={'medium'} selected={true}
									/>
								</CardTitle>
							)

						}
			
          </CardHeader>

          <CardBody className="p-0" style={{width: `100%`, height: `100%`, overflowY: `auto`}}>
						{
							(!isCreate && !accountInfo?.created) ? null
							: (
								<div className="mx-5 my-2 d-flex justify-content-center signup-form-wrapper">
									<Form  
											initialValues={accountInfo}
											key={formKey}
											ignoreModified={true}
											onSubmitClick={onClickSubmit}
											//validator={totalValidator}
											render={ formRenderProps => 
											<FormElement 
												horizontal={true}
												style={{width: 500}}
												className="signup-form-element"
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
				
													{/* 본인 인증 & 이름, 폰번호 */}
													{ isCreate ? (
															<div className={'mt-4 d-flex flex-row-reverse signup-cert-button'} style={{width: '400px'}}>
																<span className="span-button align-middle" onClick={() => { onClickCertification(formRenderProps)} } 
																	style={{width:'280px', height:'50px', backgroundColor: 'var(--kendo-color-error)'}}>본인 인증</span>
															</div>
														) : null
													}
													<div className={'my-2 signup-field'} style={{width: '400px'}}>
													{ isCreate ? 
														(<Field id={"name"} name={"name"} component={FormMaskedTextBox} readonly={true} hint={'본인 인증을 통해서 입력됩니다.'} label={"이름"} validator={(value) => eachValidator(value,emptyValidator)}/>) : 
														(<Field id={"name"} name={"name"} component={FormMaskedTextBox}  label={"이름"}  readonly={true} />)
													}
													</div>
													<div className={'my-2 mb-5 signup-field'} style={{width: '400px'}}>
													{ isCreate ? 
														(<Field id={"phone_number"} name={"phone_number"} component={FormMaskedTextBox} readonly={true} hint={'본인 인증을 통해서 입력됩니다.'} label={"휴대폰 번호"} validator={(value) => eachValidator(value,emptyValidator)}/>) : 
														(<Field id={"phone_number"} name={"phone_number"} component={FormMaskedTextBox}  label={"휴대폰 번호"}  readonly={false} />)
													}											
													</div>	

													{/* 이메일, 비밀번호 */}
													<div className={'my-2 signup-field'} style={{width: '400px'}}>
														{ isCreate ? 
															(<Field id={"email"} name={"email"} type={"email"} component={FormInput} label={"이메일"} validator={(value) => eachValidator(value,emailValidator)} />) : 
															(<Field id={"email"} name={"email"} component={FormMaskedTextBox}  label={"이메일"}  readonly={true} />)
														}
													</div>													
													<div className={'my-2 signup-field'} style={{width: '400px'}}>
													{ isCreate ? 
														(<Field id={"password"} name={"password"} component={FormPWInput} label={"비밀번호"} hint={'최소 8자리 이상 영문 대소문자, 숫자, 특수문자가 각각 1개 이상'} validator={(value) => eachValidator(value,passwordValidator)} />) : 
														null
													}
													</div>	

													{
														( selectMemberType === "D") ? (
															<>
																{/* 추가 정보 */}
																<div className={'my-2'} style={{width: '100%'}}>
																<BadgeContainer><Badge themeColor={'secondary'} size={'large'}>추가 정보</Badge></BadgeContainer>
																</div>
																<span className={'k-form-separator'} />		

																<div className={'my-2 signup-field'} style={{width: '400px'}}>
																	<Field id={"rrn"} name={"rrn"} component={FormMaskedTextBox}  readonly={false} label={"주민번호"} mask="000000-0000000" hint={'국가검진청구시 필요'} 
																		validator={(value) => eachValidator(value,maskTextValidator)}
																	/>
																</div>	
																<div className={'my-2 signup-field'} style={{width: '400px'}}>
																	<Field id={"license_number"} name={"license_number"} component={FormMaskedTextBox}  readonly={false} mask="00000" label={"면허번호"} 
																		validator={(value) => eachValidator(value,maskTextValidator)}
																	/>
																</div>
																{/* 이미지 첨부 */}
																<div className={'my-2 signup-field'} style={{width: '400px'}}>
																	<Field id={'signature_file_url'} name={'signature_file_url'} component={FormSignature} label={'서명'} hint={''} 
																		validator={(value) => eachValidator(value,emptyValidator)}
																		/>
																</div>
																<div className={'my-2 signup-field'} style={{width: '400px'}}>
																	<Field id={'photo_file_url'} name={"photo_file_url"} imageUrl={accountInfo?.photo_file_url} component={FormImageInput} label={"프로필사진"} 
																	isResize={true} resizeWidth={1000} resizeHeight={1000} resizeImageType={'PNG'} resizeImageQuality={100} resizeRotation={0} resizeOutputType={'base64'}
																	validator={(value) => eachValidator(value,emptyValidator)}
																	/>
																</div>
																<div className={'my-2 signup-field'} style={{width: '400px'}}>
																	<Field id={'license_file_url'} name={"license_file_url"} imageUrl={accountInfo?.license_file_url} component={FormImageInput} label={"면허증"} 
																	isResize={true} resizeWidth={1000} resizeHeight={1000} resizeImageType={'PNG'} resizeImageQuality={100} resizeRotation={0} resizeOutputType={'base64'}
																	validator={(value) => eachValidator(value,emptyValidator)}
																	/>
																</div>												
															</>
														) : null

													}
													
													{/* 서비스 약관 , 개인정보 보호정책 동의 */}
													{
														isCreate ? (
															<div className={'my-2 d-flex justify-content-end'} style={{width: '100%'}}>
																<Field id={"is_agree"} name={"is_agree"} component={FormCheckbox} label={"확인하고 동의합니다."} validator={(value) => eachValidator(value,termsValidator)} />
															</div>
														) : null
													}
												</fieldset>
						
												<span className={'k-form-separator'} />
												<div className="mb-5 k-form-buttons d-flex justify-content-center">
													<Button type={'submit'} className="sign-button signup-submit-button" style={{width: '300px'}}>{(isCreate)? '가입':'수정'}</Button>
												</div>
									
											</FormElement>
											} 
										
										/>	
								</div>								
							)

						}

          
          </CardBody>
					{ isCreate ? (
						<CardFooter className={' d-flex justify-content-center'} >
							<span className={'small-span click-text mx-3'} onClick={()=>setVisibleTosDlg(!visibleTosDlg)}>서비스 약관 확인 </span>
							<span className={'small-span click-text'} onClick={()=>setVisiblePsDlg(!visiblePsDlg)}>개인정보 보호정책 확인 </span>	
						</CardFooter>
						) : null 
					}
        </Card>  
				<style>
					{`
							.k-chip-avatar {
								border-color: var(--kendo-color-info);
								border-width: 1px;
							}
							
							/* 태블릿 반응형 스타일 */
							@media (max-width: 1024px) and (min-width: 769px) {
								.k-card {
									width: 100% !important;
									max-width: 600px !important;
									margin: 1rem !important;
								}
								
								.signup-form-wrapper {
									margin: 1rem 2rem !important;
								}
								
								.signup-form-element {
									width: 100% !important;
									max-width: 450px !important;
								}
								
								.signup-field {
									width: 100% !important;
									max-width: 350px !important;
								}
								
								.signup-cert-button {
									width: 100% !important;
									max-width: 350px !important;
								}
								
								.signup-cert-button .span-button {
									width: 100% !important;
									max-width: 250px !important;
								}
								
								.signup-submit-button {
									width: 100% !important;
									max-width: 250px !important;
								}
							}
							
							/* 모바일 반응형 스타일 */
							@media (max-width: 768px) {
								.k-card {
									width: 100% !important;
									margin: 0.5rem !important;
								}
								
								.signup-form-wrapper {
									margin: 1rem !important;
								}
								
								.signup-form-element {
									width: 100% !important;
								}
								
								.signup-field {
									width: 100% !important;
								}
								
								.signup-cert-button {
									width: 100% !important;
								}
								
								.signup-cert-button .span-button {
									width: 100% !important;
								}
								
								.signup-submit-button {
									width: 100% !important;
								}
							}
					`}
				</style>
		</div>     
  );
}