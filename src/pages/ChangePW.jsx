/**
 * ChangePW
 *-------------------------------------------------------------------------------------------
 * 비번 번경 페이지
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { usePut, emptyValidator, passwordValidator} from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';
import { Form, Field, FormElement } from '@progress/kendo-react-form';
import { FormInput, FormPWInput } from 'components/common/SharedFormComponents';



export const ChangePW = () => {
  const localizationService = useLocalization();
	const [msg, setMsg] = React.useState({visible:false});


	/* 비번 변경 API */
	const { mutate: changePassword, isPending} = usePut([`changePassword`], [], 0, (data) => onSuccess(data), 
	(error) => setMsg({visible: true,title:"비번 변경",msg:"비번 변경에 실패했습니다."}));
	const onSuccess = async(data) => {
		if(data?.success) {   
			setMsg({visible: true,title:"비번 변경",msg:"비번 변경에 성공했습니다.", isSuccess: true});
		} else {
			setMsg({visible: true,title:`비번 변경`, msg:data?.message??"비번 변경에 실패했습니다."});
		}
	}

	/* 개별 입력값 검증 */
	const eachValidator = (value,validator) => {
		const code = validator(value);
		if(code !== '') {
			return localizationService.toLanguageString(`validationMessage.${code}`);
		}
		return code;
	}
	
	/* 비번 변경 제출 */
	const onSubmetChangePW = async (dataItem) => {  	
		if(dataItem?.isValid) {
			if(dataItem?.values?.newPassword  !== dataItem?.values?.newPasswordConfirm) {
				setMsg({visible: true,title:`비번 변경`, msg:`새 비밀번호와 확인 번호가 일치하지 않습니다.`});
				return;               
			}

			let sendData = { 
				password_old: dataItem?.values?.currentPassword,
				password_new: dataItem?.values?.newPassword
			};
			changePassword({url:`/v1/member/password`,body:sendData});
		}
	}

  return  (
	  <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
		<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>

		<CardHeader>
		  <CardTitle><h4>비밀번호 변경</h4></CardTitle>
		</CardHeader>
		<CardBody className='pt-0 d-flex flex-wrap justify-content-center'>  
		
		<div className="m-3" style={{width: `400px`, maxHeight:`none`}}>
			<Card>
				<CardBody>
				<Form  
					initialValues={{
						currentPassword: "",
						newPassword: "",
						newPasswordConfirm: ""
					}}
					onSubmitClick={onSubmetChangePW}
					//style={{width: 400}}
					render={ formRenderProps => 
							<FormElement>  
									<fieldset className={'k-form-fieldset my-2'}>         
										<div className={"d-flex flex-column my-2"} style={{width: '100%'}}>
											<Field id={"currentPassword"} name={"currentPassword"}  component={FormPWInput} label={"현재 비밀번호"} 
											validator={(value) => eachValidator(value,passwordValidator,false)}
											/>
										</div> 
										<div className={"d-flex flex-column my-2"} style={{width: '100%'}}>
											<Field id={"newPassword"} name={"newPassword"}  component={FormPWInput} label={"새 비밀번호"} 
											validator={(value) => eachValidator(value,passwordValidator)} 
											/>
										</div>
										<div className={"d-flex flex-column my-2"} style={{width: '100%'}}>
											<Field id={"newPasswordConfirm"} name={"newPasswordConfirm"}  component={FormPWInput} label={"새 비밀번호 확인"} 
											validator={(value) => eachValidator(value,passwordValidator)}
											/>
										</div>
								</fieldset> 

									<span className={'k-form-separator'} />
									<div className="k-form-buttons justify-content-md-center">
											<Button
												themeColor={"primary"}
												type={'submit'}
												size={"large"}
												disabled={!formRenderProps.allowSubmit}
											>
												변경
											</Button>
									</div>                      
							</FormElement>
					} 
				/>

				</CardBody>
			</Card>

			</div>
		</CardBody>

	  </Card>
  );
}