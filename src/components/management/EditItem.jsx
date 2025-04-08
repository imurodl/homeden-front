/**
 * EditItem
 *-------------------------------------------------------------------------------------------
 * EditItem 
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import Enumerable from "linq";
import { useQueryClient } from '@tanstack/react-query';
import { useLocalization } from '@progress/kendo-react-intl';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardActions,
  CardFooter,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { EditorUtils } from '@progress/kendo-react-editor';
import { EditorCustom } from 'components/common/EditorCustom';
import { MessageDialog } from 'components/common/MessageDialog';
import { isEmptyObject,useSelectHospitalIdStore } from 'libs';
import { ImageListPanel } from 'components/common/ImageListPanel';

const constraints = {
  maxHeight: 1000,
  maxWidth: 1000,
  minWidth: 555,
  minHeight: 600
};

/* 치료 항목 리스트 정보 */
export const EditItem = (props) => {
  const {title, data, onUpdate} = props;
  const [msg, setMsg] = React.useState({visible:false});
  const editorRef = React.createRef();

  /* 선택 치료아이템의  설명 내용 설정 */
  React.useEffect(() => {
    console.log("data",data);
    setHtml(data?.content??" ");
  }, [data]);

  /* 편집기 내용 가져오기 */
  const getHtml = () => {
    if (editorRef.current) {
      const view = editorRef.current.view;
      if (view) {
        return EditorUtils.getHtml(view.state);
      }
    }
  };

  /* 편집기 내용 설정 */
  const setHtml = (content) => {
    if (editorRef.current) {
      const view = editorRef.current.view;
      if (view && content) {
        EditorUtils.setHtml(view, content);
      }
    }
  };

  /* 설명 저장 */
  const saveInfo = () => {
    const htmlContent = getHtml();
    console.log("saveInfo selectedItem",data);
    if (htmlContent !== "") {
      onUpdate(
        {
          ...data,
          content: htmlContent
        }
      );
    }

  }


  return (
    <Card className='my-2'>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      <CardHeader style={{backgroundColor: "var(--light) !important"}}>
        <CardTitle> {title} </CardTitle>
      </CardHeader>
      <CardBody className='d-flex flex-column'>
        <EditorCustom 
          className='mt-5 mb-2'
          ref={editorRef}
          resizable={true}
          height={"550px"}
          resize={'vertical'}
          constraints={
            {
              maxHeight: 1000,
              maxWidth: 1000,
              minWidth: 555,
              minHeight: 250
            }
          }
        /> 
      </CardBody>
      <CardActions layout="end" style={{ padding: '10px' }}>
        <Button type="button" fillMode="solid" themeColor="primary" onClick={saveInfo}>저장</Button>
      </CardActions>
    </Card>
  );
}