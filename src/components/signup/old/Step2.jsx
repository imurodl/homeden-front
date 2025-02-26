/**
 * Step2
 *-------------------------------------------------------------------------------------------
 * 개인정보 입력 페이지
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';
import { Form, Field, FormElement } from '@progress/kendo-react-form';
import { Button } from '@progress/kendo-react-buttons';
import { eyeIcon } from '@progress/kendo-svg-icons';
import { SvgIcon } from '@progress/kendo-react-common'; 
import { isEmptyObject, emailValidator, passwordValidator, numberValidator, phoneValidator } from 'libs';

import { FormMaskedTextBox, FormInput } from 'components/common/SharedFormComponents';


const backImageUrl =  `${process.env.PUBLIC_URL}/front_resource/test2.png`; 





export const SignUpStep2 = (props) => {
	const {accountInfo, send} = props;
	const localizationService = useLocalization();
	const [paswordType, setPasswordType] = React.useState('password');
	const [isValidated, setIsValidated] = React.useState(false);

	React.useEffect(() => {
		console.log(accountInfo);
	},[accountInfo]);

	const showPWIconClick = () => {
		setPasswordType((paswordType === 'password')?'text':'password')
	}

	/* 전체 입력값 검증 */
	const totalValidator = (values) => {
		//console.log(values);
		if(values?.email && values?.password && values?.name && values?.phone_number) return; 
		return {
			VALIDATION_SUMMARY: "모든 항목을 채워주세요",
			//["email"]: (!values?.email)? `${localizationService.toLanguageString("validationMessage.V002")}` :"",
			//["password"]: (!values?.password)?"비었습니다":"",
			//["name"]:  (!values?.name)?"비었습니다":"",
			//["phone_number"]:  (!values?.phone_number)?"비었습니다":"",
		}
	};

	/* 개별 입력값 검증 */
	const eachValidator = (value,validator) => {
		const code = validator(value);
		if(code !== '') {
			return localizationService.toLanguageString(`validationMessage.${code}`);
		}
		return code;
	}

	const onClickSubmit = (data) => {
		console.log(data);
		//isModified, isValid, values
		if(data.isValid) {
			send({ type: "SET_ACCOUNT_INFO", value: data});  
		}
	}

	console.log("dddd",accountInfo);

	return (
		<div className="mx-5 my-2 d-flex justify-content-center">
				<Form  
					initialValues={accountInfo}
					ignoreModified={true}
					onSubmitClick={onClickSubmit}
					//onSubmit={onClickSubmit}
					validator={totalValidator}
					render={ formRenderProps => 
					<FormElement 
						horizontal={true}
						style={{width: 800}}
					>
						<fieldset className={'k-form-fieldset my-2'}>         

							<legend className={"k-form-legend m-0"}>기본 정보</legend>
							{
								formRenderProps.visited &&
								formRenderProps.errors &&
								formRenderProps.errors.VALIDATION_SUMMARY && (
									<div className={"k-messagebox k-messagebox-error"}>
									{formRenderProps.errors.VALIDATION_SUMMARY}
									</div>
								)
							}					

							<div className={'my-2'} style={{width: '400px'}}>
								<Field name={"email"} type={"email"} component={FormInput} label={"이메일"} validator={(value) => eachValidator(value,emailValidator)} />
							</div>
								
							<div className={"d-flex flex-column my-2"} style={{width: '400px'}}>
								<Field name={"password"} type={paswordType} component={FormInput} label={"비밀번호"} validator={(value) => eachValidator(value,passwordValidator)} />
								<SvgIcon icon={eyeIcon} className='password-show-icon' onClick={showPWIconClick}/>
							</div>

							
							<div className={'mt-5 d-flex flex-row-reverse'} style={{width: '400px'}}>
								<Button themeColor={'error'} style={{width: '290px'}}>개인인증</Button>
							</div>
							<div className={'my-2'} style={{width: '400px'}}>
								<Field name={"name"} component={FormMaskedTextBox} readonly={false} hint={'개인인증을 통해서 입력됩니다.'} label={"이름"} />
							</div>
				
							<div className={'my-2'} style={{width: '400px'}}>
								<Field name={"phone_number"} component={FormMaskedTextBox} readonly={false} hint={'개인인증을 통해서 입력됩니다.'} label={"휴대폰 번호"} />
							</div>							

						</fieldset>

						<span className={'k-form-separator'} />
						<div className="k-form-buttons d-flex flex-row-reverse">
							<Button type={'submit'} themeColor={'primary'} >저장</Button>
						</div>
			
					</FormElement>
					} 
				
				/>			

			


			<style>
				{`
					.password-show-icon {
						position: absolute;
						margin-left: 380px;
						margin-top: 25px;
						color: gray;
					}
				`}
			</style>



		</div>
	);

}