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
    <Card className="m-2" style={{width: width}}>
      <CardHeader className="panel-header p-3" 
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#f8f9fa',
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
            borderRadius: '8px 8px 0 0',
            height: '64px'
          }}
      >  
        <div className="header-title-container">
          <h4 className="header-title">치료보증 안내 및 발급서류</h4>
          <div className="header-divider"></div>
          <div className="header-subtitle">필요한 문서(PDF)를 관리합니다. 미리보기는 저장 후 가능합니다.</div>
          <SvgIcon icon={checkCircleIcon} className="header-icon" style={{marginLeft: '8px'}} />
        </div>
      </CardHeader>
			<CardBody className='pt-2 pb-2 d-flex flex-column w-80'>     
        <div className="document-list-container">
          <FileListBoxItem 
            dropDownLabel={"발급 서류 선택"} 
            defaultDatas={DENTAL_DOCUMENT_NAMES} 
            datas={data}
            textField={"title"}
            onUpdate={(newData)=>{onUpdate(newData)}}
          /> 
        </div>
       
	    </CardBody>

      <style>
        {`
          .header-title-container {
            display: flex;
            align-items: center;
            height: 100%;
          }
          .header-title {
            font-weight: 600;
            color: #333;
            margin: 0;
            font-size: 18px;
            letter-spacing: -0.01em;
          }
          .header-divider {
            width: 1px;
            height: 24px;
            background-color: #ddd;
            margin: 0 12px;
          }
          .header-subtitle {
            color: #666;
            font-size: 14px;
            font-weight: 400;
          }
          .header-icon {
            color: var(--kendo-color-success);
          }
          
          /* 문서 리스트 스타일 개선 */
          .document-list-container {
            padding: 0;
            margin: 0;
            min-width: 0;
            overflow: hidden;
          }
          
          .document-list-container .k-listbox {
            border-radius: 8px;
            border: 1px solid var(--kendo-color-border);
            box-shadow: 0 1px 3px rgba(0,0,0,0.03);
            overflow: hidden;
            margin-top: 5px;
            min-width: 0;
          }
          
          .document-list-container .k-dropdown {
            margin-bottom: 5px;
            border-radius: 6px;
          }
          
          .document-list-container .k-button {
            border-radius: 4px;
            transition: all 0.2s;
          }
          
          .document-list-container .k-button:hover {
            transform: translateY(-1px);
            box-shadow: 0 2px 3px rgba(0,0,0,0.1);
          }
          
          .document-list-container .k-textbox {
            border-radius: 6px;
          }
          
          .document-list-container .k-listbox-toolbar {
            background-color: #f5f7f9;
            border-bottom: 1px solid var(--kendo-color-border);
          }
          
          .document-list-container .k-listbox-item {
            padding: 10px 12px;
            transition: background-color 0.2s ease;
          }
          
          .document-list-container .k-listbox-item:hover {
            background-color: #f8f9fa;
          }
          
          .document-list-container .direct-input-toggle {
            min-width: 80px;
            height: 35px;
          }
        `}
      </style>
    </Card>
  );
});