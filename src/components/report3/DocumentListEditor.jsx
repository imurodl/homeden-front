/**
 * DocumentListEditor
 *-------------------------------------------------------------------------------------------
 * DocumentListEditor 
 * 치료보증 안내 및 발급서류 관리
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
import { SvgIcon } from '@progress/kendo-react-common';
import { checkCircleIcon} from '@progress/kendo-svg-icons';
import { FileListBoxItem } from 'components/common/FileListBoxItem';
import { DENTAL_DOCUMENT_NAMES } from 'data/defineDatas';


/* 발급 서류 리스트 판넬 */
export const DocumentListEditor = React.memo((props) => {
  const {data, width, height, onUpdate} = props;

  return (
    <Card className="m-2" style={{width: width}} type="warning">
      <CardHeader className="pb-0 trans-card-header">  
        <CardTitle className="d-flex flex-row justify-content-between align-items-center">
          <h5>
          <SvgIcon icon={checkCircleIcon} themeColor={'success'} />
          <span className='ml-2'>치료보증 안내 및 발급서류</span>
          </h5>
         </CardTitle>
      </CardHeader>
			<CardBody className='pt-0 -flex flex-column w-100'>     
        <FileListBoxItem 
          dropDownLabel={"발급 서류 선택"} 
          defaultDatas={DENTAL_DOCUMENT_NAMES} 
          datas={data}
          textField={"title"}
          onUpdate={(newData)=>{onUpdate(newData)}}
				/> 
       
	    </CardBody>
    </Card>
  );
});