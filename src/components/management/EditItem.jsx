/**
 * EditItem
 *-------------------------------------------------------------------------------------------
 * EditItem 
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardActions,
  CardFooter,
} from "@progress/kendo-react-layout";
import { MessageDialog } from 'components/common/MessageDialog';
import { EditorCustom2 } from 'components/common/EditorCustom2';


/* 치료 항목 리스트 정보 */
export const EditItem = (props) => {
  const {title, data, onUpdate} = props;
  const [msg, setMsg] = React.useState({visible:false});

  /* 설명 저장 */
  const saveData = (content) => {
      onUpdate({...data,content: content});
  }


  return (
    <Card className='my-2'>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      <CardHeader style={{backgroundColor: "var(--light) !important"}}>
        <CardTitle> {title} </CardTitle>
      </CardHeader>
      <CardBody className='d-flex flex-column'>
        <EditorCustom2 
          className='mt-5 mb-2'
          data={data?.content??" "}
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
          onSave={saveData}  
          editable={true}
          showSaveButton={true}
        /> 
      </CardBody>
    </Card>
  );
}