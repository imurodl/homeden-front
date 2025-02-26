/**
 * Step3
 *-------------------------------------------------------------------------------------------
 * 의사 전용 추가 정보 입력 페이지
 * 주민번호/면허번호/면허증이미지/사인이미지/얼굴이미지
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';

import { Form, Field, FormElement } from '@progress/kendo-react-form';
import { FormMaskedTextBox, FormHiddenInput,FormImageInput } from 'components/common/SharedFormComponents';
import { ImageSelector} from '@/components/common/test/ImageSelector';
import { accountInfoDef,dentistOnlyInfoDef } from 'data/defineDatas';
import { Button } from '@progress/kendo-react-buttons';

import { usePost, useS3Put, useGet, useDrStore } from 'libs';

const backImageUrl =  `${process.env.PUBLIC_URL}/front_resource/test2.png`; 


/* 전체 입력값 검증 */
const totalValidator = (values) => {
	//console.log(values);
	//if(values?.rrn && values?.license_number && values?.photo_file_id && values?.license_file_id && values?.signature_file_id) return; 
	if(values?.rrn && values?.photo_file_id ) return; 
	return {
		VALIDATION_SUMMARY: "모든 항목을 채워주세요",
		//["email"]: (!values?.email)? `${localizationService.toLanguageString("validationMessage.V002")}` :"",
		//["password"]: (!values?.password)?"비었습니다":"",
		//["name"]:  (!values?.name)?"비었습니다":"",
		//["phone_number"]:  (!values?.phone_number)?"비었습니다":"",
	}
};



export const SignUpStep3 = (props) => {
  const {accountInfo, send} = props;
  const localizationService = useLocalization();

  /* S3 이미지 업로드 URL 얻기 */
	const { mutate: getS3imageUploadUrl } = usePost(
		  [`getS3imageUploadUrl`],0,
		  //성공
		  (data) => {
			if(data.code === "0000") {
				console.log("getS3imageUploadUrl 성공",data);
				
				//setImageFileId(data.data.id);
				//putS3image({url:data.data.signedUrl,body:image.file});				
			}
		  },(error) => {console.log("실패",error)}
	);


  React.useEffect(() => {
  },[]);




	const onClickSubmit = (data) => {
		console.log(data);	
		if(data.isValid) {


			//getS3imageUploadUrl({url:`/v1/common/file/signed-upload-url`,body:{file_name:imageFile.file_name, prefix:`${group}`}});
			//send({ type: "SET_ACCOUNT_EXT_INFO", value: data});  
		}	
	}
	const changeFileId = (id,fileGroup) => {
		console.log("*******",id,fileGroup,accountInfo,accountInfo.ext_info);
		
		if(fileGroup === "profileImage" ) {
			const newExtInfo = {...accountInfo?.ext_info, photo_file_id: id};
			console.log("newExtInfo",newExtInfo);
			send({ type: "SET_ACCOUNT_EXT_INFO_ITEM", value: newExtInfo});  
		}	

	}
	const test = async (imageFile, group) => {
		
		getS3imageUploadUrl({url:`/v1/common/file/signed-upload-url`,body:{file_name:imageFile.file_name, prefix:`${group}`}});
		
	}
		
	

	const changeSelectImage = (imageFile, group) => {
		console.log("*******",imageFile);

		if(imageFile.file_obj) {
			const newExtInfo = {...accountInfo?.ext_info, photo_file: imageFile};
			console.log("newExtInfo",newExtInfo);
			//send({ type: "SET_ACCOUNT_EXT_INFO_ITEM", value: newExtInfo});  
			test(imageFile, group);
			
		}

	}


  return (
			<div className="mx-5 my-2 d-flex justify-content-center">
				<Form  
					initialValues={accountInfo?.ext_info??dentistOnlyInfoDef}
					ignoreModified={true}
					onSubmitClick={onClickSubmit}
					validator={totalValidator}
					render={ formRenderProps => 
					<FormElement 
						horizontal={true}
						style={{width: `800px`}}
					>
						
							<fieldset className={'k-form-fieldset my-2'}>         
							
								<legend className={"k-form-legend m-0"}>추가 정보</legend>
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
									<Field name={"rrn"} component={FormMaskedTextBox} readonly={false} mask="000000-0000000" label={"주민번호"} hint={'국가검진청구시 필요'} />
								</div>	
								<div className={'my-2'} style={{width: '400px'}}>
									<Field name={"license_number"} component={FormMaskedTextBox} readonly={false} mask="000000" label={"면허번호"} />
								</div>

								<span className={'k-form-separator'} />

								<div className={'my-2 d-flex justify-content-center'}>
									<ImageSelector imageGroup={"profileImage"} width={"250px"} value={accountInfo?.ext_info?.photo_file} onChangeSelectImage={changeSelectImage}>
										
									</ImageSelector>
									{/*<Field width={"250px"} fileGroup="profileImage" name={"photo_file_id"} component={FormImageInput} label={"면허번호"}/>
									<Field width={"250px"} name={"license_file_id"} component={FormImageInput} label={"면허번호"} />
									<Field width={"250px"} name={"signature_file_id"} component={FormImageInput}  label={"면허번호"}/>*/}
								</div>		
								
							</fieldset>

						
						<div className="k-form-buttons d-flex flex-row-reverse">
							<Button type={'submit'} themeColor={'primary'} >저장</Button>
						</div>
			
					</FormElement>
					} 
				
				/>			
				

			</div>
			

  );

}