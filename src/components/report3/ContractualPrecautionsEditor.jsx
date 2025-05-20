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
export const ContractualPrecautionsEditor = React.memo((props) => {
  const {data, width, height, onUpdate} = props;
  const editorRef = React.useRef(null);
  const [editorContent, setEditorContent] = React.useState(data || '');
  const [isSaving, setIsSaving] = React.useState(false);

  // 데이터가 변경되면 에디터 내용 업데이트
  React.useEffect(() => {
    setEditorContent(data || '');
  }, [data]);

  /* 편집기 내용 가져오기 - 개선된 방식 */
  const getHtml = () => {
    try {
      if (editorRef.current) {
        const view = editorRef.current.view;
        if (view) {
          return EditorUtils.getHtml(view.state);
        }
      }
      // 에디터에서 내용을 가져올 수 없는 경우 현재 상태의 내용 반환
      return editorContent;
    } catch (error) {
      console.error("계약상 주의사항 내용 가져오기 오류:", error);
      return editorContent;
    }
  };

  /* 에디터 내용 변경 감지 */
  const handleEditorChange = (html) => {
    setEditorContent(html);
  };

  /* 설명 저장 */
  const saveInfo = () => {
    try {
      setIsSaving(true); // 저장 상태 시작
      const htmlContent = getHtml();
      console.log("저장된 계약상 주의사항:", htmlContent);
      if (onUpdate && typeof onUpdate === 'function') {
        onUpdate(htmlContent);
        // 저장 상태를 1초 후에 해제 (API 응답 기다림 시뮬레이션)
        setTimeout(() => {
          setIsSaving(false);
        }, 1000);
      } else {
        setIsSaving(false);
      }
    } catch (error) {
      console.error("계약상 주의사항 저장 오류:", error);
      alert("저장 중 오류가 발생했습니다. 다시 시도해주세요.");
      setIsSaving(false);
    }
  }

  return (
    <Card className="m-0" style={{width: "100%", border: "none", boxShadow: "none"}}>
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
          <h4 className="header-title">계약상 주의사항 안내</h4>
          <div className="header-divider"></div>
          <div className="header-subtitle">주요 계약 관련 정보</div>
          <SvgIcon icon={checkCircleIcon} className="header-icon" style={{marginLeft: '8px'}} />
        </div>
        <div className='ml-auto'>
          <Button
            className='edit-button'
            size={'small'}
            type="button"
            fillMode={'solid'}
            themeColor={'primary'}
            onClick={saveInfo}
            disabled={isSaving}
          >
            {isSaving ? '저장 중...' : '수정'}
          </Button>  
        </div>
      </CardHeader>
			<CardBody className='p-1 d-flex flex-column w-100' style={{flex: 'none', overflowY: 'auto'}}>
        <div className="editor-container">
          <EditorCustom2
            ref={editorRef}
            data={editorContent}
            className='editor-content'
            hideToolBar={true}
            resizable={true}
            height={height}
            resize={'vertical'}
            editable={true}
            placeholder={"계약상 주의사항을 입력하세요..."}
            autoFocus={false}
            showSaveButton={false}
            contentStyle={{
              fontSize: '15px', 
              lineHeight: '1.5',
              padding: '12px 16px',
              fontFamily: 'inherit'
            }}
            constraints={{width: "100%", height: "100%"}}
            onSave={handleEditorChange}
            onContentChange={handleEditorChange}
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
            color: var(--kendo-color-error);
          }
          .edit-button {
            transition: all 0.2s ease;
          }
          .edit-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
          }
          .editor-container {
            padding: 8px 12px;
            width: 100%;
            height: 100%;
          }
          .editor-content {
            width: 100%;
            height: 100%;
            border-radius: 8px !important;
            overflow: hidden;
            border: 1px solid #e0e0e0 !important;
            background-color: white !important;
            box-shadow: 0 1px 3px rgba(0,0,0,0.03);
          }
          /* 에디터 내용 영역에 패딩 적용 */
          .editor-content .k-editor-content {
            padding: 12px 16px !important;
            font-size: 15px !important;
          }
          /* 에디터 테두리 수정 */
          .editor-content .k-editor {
            border-radius: 8px !important;
            overflow: hidden;
          }
          /* 에디터 내부 텍스트 영역 스타일 */
          .editor-content .k-content {
            font-size: 15px !important;
            line-height: 1.5 !important;
            color: #333333 !important;
          }
          /* 에디터 포커스 시 스타일 */
          .editor-content:focus-within {
            border-color: var(--kendo-color-primary) !important;
            box-shadow: 0 0 0 2px rgba(0, 115, 255, 0.1) !important;
          }
          /* 에디터 안의 요소들 마진 조정 */
          .editor-content .k-editor-content p {
            margin-bottom: 8px !important;
          }
        `}
      </style>
    </Card>
  );
});