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
import { Button } from '@progress/kendo-react-buttons';
import { MessageDialog } from 'components/common/MessageDialog';
import { EditorCustom2 } from 'components/common/EditorCustom2';


/* 치료 항목 리스트 정보 */
export const EditItem = (props) => {
  const {title, data, onUpdate, showSaveButton = true} = props;
  const [msg, setMsg] = React.useState({visible:false});
  const [currentContent, setCurrentContent] = React.useState(
    typeof data === 'string' ? data : (data?.content || "")
  );
  const [hasChanges, setHasChanges] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);

  /* data prop이 변경될 때 currentContent 업데이트 */
  React.useEffect(() => {
    const newContent = typeof data === 'string' ? data : (data?.content || "");
    console.log('[EditItem] data prop 변경됨:', data);
    console.log('[EditItem] 새로운 content:', newContent);
    setCurrentContent(newContent);
    setHasChanges(false); // 외부에서 데이터가 변경되면 변경사항 플래그 리셋
  }, [data]);

  /* 저장 버튼 클릭 */
  const handleSave = () => {
    try {
      setIsSaving(true);
      console.log('[EditItem] 저장 시 onUpdate로 전달:', currentContent);
      
      // 데이터 형태에 맞춰 저장
      if (typeof data === 'string') {
        onUpdate(currentContent);
      } else {
        onUpdate({ content: currentContent });
      }
      
      setHasChanges(false);
      // 성공 메시지 제거 - 상위 컴포넌트에서 처리
    } catch (error) {
      console.error('[EditItem] 저장 오류:', error);
      setMsg({
        visible: true,
        title: "저장 실패",
        msg: "저장 중 오류가 발생했습니다."
      });
    } finally {
      setTimeout(() => {
        setIsSaving(false);
      }, 1000);
    }
  };

  /* 내용 변경 */
  const handleContentChange = (content) => {
    console.log('[EditItem] handleContentChange:', content);
    setCurrentContent(content);
    setHasChanges(true); // 변경사항 있음으로 표시
    
    // showSaveButton이 false인 경우 실시간으로 변경사항 전달
    if (!showSaveButton && onUpdate) {
      console.log('[EditItem] 실시간 업데이트 (showSaveButton=false)');
      onUpdate(content);
    }
  };

  return (
    <Card className='my-2'>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      <CardHeader style={{backgroundColor: "var(--light) !important"}}>
        <CardTitle> {title} </CardTitle>
        {showSaveButton && (
          <div className='ml-auto'>
            <Button
              className='save-button'
              size={'small'}
              type="button"
              fillMode={'solid'}
              themeColor={'primary'}
              onClick={handleSave}
              disabled={!hasChanges || isSaving}
            >
              {isSaving ? '저장 중...' : '저장'}
            </Button>
          </div>
        )}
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
          onContentChange={handleContentChange}
          editable={true}
          showSaveButton={false} // 에디터 자체 저장 버튼 숨김
        /> 
        {hasChanges && (
          <div className="unsaved-changes-notice" style={{
            color: '#f57c00',
            fontSize: '14px',
            marginTop: '8px',
            padding: '8px 12px',
            backgroundColor: '#fff3e0',
            borderRadius: '4px',
            border: '1px solid #ffcc02'
          }}>
            저장되지 않은 변경사항이 있습니다.
          </div>
        )}
      </CardBody>
    </Card>
  );
}