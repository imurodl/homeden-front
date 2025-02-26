/**
 * StepFinal
 *-------------------------------------------------------------------------------------------
 * 완료 페이지
 * API 전송 후 결과 표시
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';


import { useLocalization } from '@progress/kendo-react-intl';
import { Checkbox } from '@progress/kendo-react-inputs';
import { Editor, EditorTools, EditorMountEvent, EditorChangeEvent } from '@progress/kendo-react-editor';
import { defaultMarkdownParser } from 'prosemirror-markdown';
import { tosMD } from 'data/termsOfService';
import { psMD } from 'data/privacyStatement';



export const SignUpStepFinal = (props) => {
  const {accountInfo} = props;

  const localizationService = useLocalization();


  React.useEffect(() => {
	console.log("Final",accountInfo)
  },[]);



  return (
	<div className="mx-5 my-2 d-flex justify-content-center">
		aaaa
	</div>
  );

}