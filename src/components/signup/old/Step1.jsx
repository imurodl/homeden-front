/**
 * Step1
 *-------------------------------------------------------------------------------------------
 * welcome 페이지
 * 동의 체크 (서비스 약관 / 개인정보 보호정책)
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';
import { Checkbox } from '@progress/kendo-react-inputs';
import { Editor, EditorTools, EditorMountEvent, EditorChangeEvent } from '@progress/kendo-react-editor';
import { Chip, ChipList } from '@progress/kendo-react-buttons';
import {
	Card,
	CardHeader,
	CardTitle,
	CardBody,
	CardSubtitle,
	CardFooter,
  } from "@progress/kendo-react-layout";
  
import { defaultMarkdownParser } from 'prosemirror-markdown';
import { tosMD } from 'data/termsOfService';
import { psMD } from 'data/privacyStatement';
import { memberTypeSelect, memberSignupCommonData } from 'data/defineDatas';


export const SignUpStep1 = React.memo(
	(props) => {
  const {send, memberType, agreeTos, agreePs} = props;
  const localizationService = useLocalization();

  console.log("SignUpStep1 랜더링");

  //const [memberType, setMemberType] = React.useState('D0001');

  const [tos] = React.useState(() => {
	const parsed = defaultMarkdownParser.parse(tosMD);
	return parsed || undefined;
  });
  const [ps] = React.useState(() => {
	const parsed = defaultMarkdownParser.parse(psMD);
	return parsed || undefined;
  });

  React.useEffect(() => {
  },[]);

  const changeMemberType = (e) => {
	//setMemberType(e.target.props.value);
	console.log(e.target.props.value);
    send({ type: "SET_INIT", value: e.target.props.value});  
  }

  const changeTosAgree = (e) => {
	send({ type: "SET_AGREE_TOS", value: e.value});  
  }
  const changePsAgree = (e) => {
	send({ type: "SET_AGREE_PS", value: e.value});  
  }



  return (
	
		<Card style={{height: `550px`}}>
		  <CardHeader style={{background:`var(--kendo-color-success-subtle) !important`, borderColor: `var(--kendo-color-border)`}}>
		 	 <CardTitle className='d-flex justify-content-center' >www</CardTitle>
			 {/* 멤버 타입 선택 */}
			 <CardSubtitle className='d-flex justify-content-center'>
				<ChipList 
					data={memberTypeSelect} 
					value={memberType}
					selection={'single'}
					chip={props => 
						<Chip 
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
			</CardSubtitle>
		  </CardHeader>
		
		  <CardBody className="p-3" style={{width: `100%`, height: `auto`, overflowY: `auto`}}>
			{/* 서비스 약관 */}
			<Editor contentStyle={{ height: 325 }} value={tos}/>
			<div className="pt-2 pb-5 d-flex flex-row-reverse">
				<Checkbox size={'medium'} label={'동의함'} checked={agreeTos} onChange={changeTosAgree}/>
			</div>
			{/* 개인정보 보호정책 */}
			<Editor contentStyle={{ height: 325 }} value={ps}/>
			<div className="pt-2 pb-5 d-flex flex-row-reverse">
				<Checkbox size={'medium'} label={'동의함'} checked={agreePs} onChange={changePsAgree}/>
			</div>
		  </CardBody>
		
		</Card>
	
  );

});