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
  const {title, data, onUpdate, showSaveButton} = props;
  const [msg, setMsg] = React.useState({visible:false});
  const [currentContent, setCurrentContent] = React.useState(
    typeof data === 'string' ? data : (data?.content || "")
  );

  /* data prop이 변경될 때 currentContent 업데이트 */
  React.useEffect(() => {
    const newContent = typeof data === 'string' ? data : (data?.content || "");
    console.log('[EditItem] data prop 변경됨:', data);
    console.log('[EditItem] 새로운 content:', newContent);
    setCurrentContent(newContent);
  }, [data]);

  /* 설명 저장 */
  const saveData = (content) => {
      console.log('[EditItem] 저장 시 onUpdate로 전달:', content);
      onUpdate(content);
  }

  /* 내용 변경 */
  const handleContentChange = (content) => {
      console.log('[EditItem] handleContentChange:', content);
      setCurrentContent(content);
      onUpdate(content);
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
          data={typeof currentContent === 'string' ? currentContent : ""}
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
          onContentChange={handleContentChange}
          editable={true}
          showSaveButton={showSaveButton}
        /> 
      </CardBody>
    </Card>
  );
}