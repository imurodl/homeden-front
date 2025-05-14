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
import { checkCircleIcon, borderColorIcon, minusOutlineIcon } from '@progress/kendo-svg-icons';
import { ListView, ListViewHeader, ListViewFooter } from '@progress/kendo-react-listview';
import { xCircleIcon,trashIcon } from '@progress/kendo-svg-icons';

import { updateDocument } from 'libs';
import { ListBoxItem } from 'components/common/ListBoxItem';
import { DENTAL_DOCUMENT_NAMES } from 'data/defineDatas';


/* 발급 서류 리스트 아이템 렌더링 */
const ItemRender = (props, deleteFile) => {
  let item = props.dataItem;


  const handleFileClick = () => {
    if (!item.file_url) return;
    
    // 파일 확장자 확인
    const fileExtension = item.filename.split('.').pop().toLowerCase();
    
    if (fileExtension === 'pdf') {
      // PDF인 경우 새 탭에서 열기
      window.open(item.file_url, '_blank');
    } else {
      // 그 외 파일은 다운로드
      const link = document.createElement('a');
      link.href = item.file_url;
      link.download = item.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className='d-flex flex-row justify-content-between align-items-center border-bottom p-2'>
      <span 
        style={{
          height: '25px', 
          lineHeight: '25px', 
          cursor: 'pointer',
          color: 'var(--kendo-color-primary)',
          textDecoration: 'underline'
        }}
        onClick={handleFileClick}
      >
        {item.filename}
      </span>
      
      <Button 
					className="px-0"
					size={'x-large'}
					svgIcon={minusOutlineIcon}
					type="button"
					fillMode={'clear'}
					themeColor={'error'}
        onClick={() => deleteFile(item)}
      />
    </div>
  );
};


/* 발급 서류 리스트 판넬 */
export const DocumentListEditor = React.memo((props) => {
  const {data, width, height, onUpdate} = props;
  const inputRef = React.useRef(null);

  /* 에러 메시지 출력 */
	const setError = (message) => {
		alert(message);
		return;	
	}

  /* 파일 추가 -> s3에 업로드하고 추가된 파일ID와 함꼐 리스트 전달 */
  const changeFile = async (e) => {
    e.preventDefault();
    const file = e.target.files?.[0];
    if (!file) {
      alert("파일이 없습니다.");
      return;
    }

    //S3에 업로드
    const fileId = await updateDocument(file, file.name, "public/checkup3/documents", setError);
    if(onUpdate && fileId){
      let newFileist = [...data, {file_id: fileId}];
      onUpdate(newFileist); 
    }
  
  };

  /* 파일 삭제 -> 삭제된 파일ID와 함꼐 리스트 전달 */
  const deleteFile = (item) => {
    let newFileist = data.filter((file) => file.file_id !== item.file_id);
    onUpdate(newFileist);
  }

	const handleClick = () => {
		if (inputRef?.current) {
			inputRef.current.click();
		}
	};


  return (
    <Card className="m-2" style={{width: width}} type="warning">
      <CardHeader className="trans-card-header">  
        <CardTitle className="d-flex flex-row justify-content-between align-items-center">
          <h5>
          <SvgIcon icon={checkCircleIcon} themeColor={'success'} />
          <span className='ml-2'>치료보증 안내 및 발급서류</span>
          </h5>
          <input 
            ref={inputRef} 
            type="file" 
            accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.ppt,.pptx" 
            onChange={changeFile} 
            style={{ display: "none" }}
          />
          <Button type="button" themeColor='primary' fillMode={'solid'} size={'small'} onClick={handleClick}> 문서추가 </Button>
          </CardTitle>
      </CardHeader>
			<CardBody className='pt-0 -flex flex-column w-100'>
        <ListView data={data} item={(props) => ItemRender(props, deleteFile)} 
          style={{
            height: `${height}`,
            overflowY: 'auto',
            boxShadow: '0 0 0 0 rgba(0, 0, 0, 0) !important'
          }} 
        />

        <ListBoxItem 
          dropDownLabel={"발급 서류 선택"} 
          defaultDatas={DENTAL_DOCUMENT_NAMES} 
          datas={[]} 
          textField={"filename"}
          onUpdate={()=>{}}
				/> 


	    </CardBody>
    </Card>
  );
});