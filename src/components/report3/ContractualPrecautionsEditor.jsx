/**
 * ContractualPrecautionsEditor
 *-------------------------------------------------------------------------------------------
 * ContractualPrecautionsEditor 
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { EditorUtils } from '@progress/kendo-react-editor';
import { EditorCustom2 } from 'components/common/EditorCustom2';

import { SvgIcon } from '@progress/kendo-react-common';
import { checkCircleIcon, borderColorIcon, envelopIcon } from '@progress/kendo-svg-icons';



/* 치료 항목 리스트 정보 */
export const ContractualPrecautionsEditor = (props) => {
  const {data, width, height, onUpdate} = props;
  const editorRef = React.createRef();


  /* 편집기 내용 가져오기 */
  const getHtml = () => {
    console.log("getHtml editorRef.current",editorRef.current);
    if (editorRef.current) {
      const view = editorRef.current.view;
      if (view) {
        return EditorUtils.getHtml(view.state);
      }
    }
  };

  /* 설명 저장 */
  const saveInfo = () => {
    const htmlContent = getHtml();
    onUpdate(htmlContent);
  }

  return (
    <Card className="m-2" style={{width: width}} type="warning">
      <CardHeader className="d-flex justify-content-between align-items-center trans-card-header" >  
        <CardTitle>
          <h5>
          <SvgIcon icon={checkCircleIcon} themeColor={'error'} />
          <span className='ml-2'>계약상 주의사항 안내</span>
          </h5>
          </CardTitle>
          <div className='d-flex justify-content-end'>
          <Button
              className='mr-2'
              size={'small'}
              //svgIcon={borderColorIcon}
              type="button"
              fillMode={'solid'}
              themeColor={'primary'}
              onClick={saveInfo}
            >수정</Button>
            <Button
              startIcon={<SvgIcon icon={envelopIcon} />}
              size={'small'}
              //svgIcon={borderColorIcon}
              type="button"
              fillMode={'solid'}
              themeColor={'error'}
              onClick={()=>{}}
            >계약서 전송</Button>
           
        </div>
      </CardHeader>
			<CardBody className='pt-0 -flex flex-column w-100'>
					
          <EditorCustom2
            ref={editorRef}
            data={data}
            className='mt-5 mb-2'
            hideToolBar={true}
            resizable={true}
            height={height}
            resize={'vertical'}
            editable={true}
            showSaveButton={false}
            constraints={{width: "100%", height: "100%"}}
 
          /> 
	    </CardBody>
    </Card>
  );
}