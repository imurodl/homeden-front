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
  CardBody,
} from "@progress/kendo-react-layout";
import { EditorCustom2 } from 'components/common/EditorCustom2';
import { SaveButton } from './SaveButton';
import { EmojiText } from 'components/common/EmojiText';
import { usePut } from 'libs';



/* 치료 항목 리스트 정보 */
export const ContractualPrecautionsEditor = React.memo((props) => {
  const {data, onUpdate, onChange, consultantId} = props;
  const editorRef = React.useRef(null);
  const [editorContent, setEditorContent] = React.useState(data || '');
  const [initialContent, setInitialContent] = React.useState(data || '');
  const [editorHeight, setEditorHeight] = React.useState('300px');
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSaved, setIsSaved] = React.useState(false);
  const [hasChanges, setHasChanges] = React.useState(false);
  // useQueryClient 제거 - 쿼리 무효화하지 않음
  
  // 개별 API mutation
  const { mutate: updateContractualPrecautions } = usePut(
    [`updateContractualPrecautions`],
    [],
    0,
    (data) => {
      if (data?.success && data?.code === "0000") {
        console.log("계약안내 저장 성공");
        // 쿼리 무효화 제거 - 페이지 새로고침 방지
      } else {
        console.error("계약안내 저장 실패:", data?.message);
      }
    },
    (error) => {
      console.error("계약안내 저장 오류:", error);
    }
  );

  // 초기 데이터 설정 (한 번만)
  React.useEffect(() => {
    if (data) {
      setEditorContent(data);
      setInitialContent(data);
      
      // 기본값이 있는 경우 상위 컴포넌트에 자동으로 전달
      // 이렇게 하면 병원 설정의 기본값이 환자 데이터에 포함됨
      if (onChange && typeof onChange === 'function') {
        onChange(data);
      }
    } else {
      setEditorContent('');
      setInitialContent('');
    }
  }, []); // 빈 배열로 마운트 시 한 번만 실행
  
  // 변경사항 감지
  React.useEffect(() => {
    setHasChanges(editorContent !== initialContent);
  }, [editorContent, initialContent]);

  // 에디터 높이 자동 조정
  React.useEffect(() => {
    const adjustHeight = () => {
      const editorElement = document.querySelector('.contractual-precautions-editor');
      if (editorElement) {
        const iframe = editorElement.querySelector('iframe');
        if (iframe && iframe.contentDocument) {
          const body = iframe.contentDocument.body;
          if (body) {
            const contentHeight = body.scrollHeight;
            const newHeight = Math.max(300, contentHeight + 50);
            setEditorHeight(`${newHeight}px`);
          }
        }
      }
    };
    
    // 지연 실행으로 에디터가 완전히 로드된 후 실행
    const timer = setTimeout(adjustHeight, 500);
    return () => clearTimeout(timer);
  }, [editorContent]);

  /* 에디터 내용 변경 감지 */
  const handleEditorChange = (html) => {
    setEditorContent(html);
    // onChange가 있으면 상위 컴포넌트에 변경사항 전달 (전체 저장용)
    if (onChange && typeof onChange === 'function') {
      onChange(html);
    }
  };
  
  /* 저장 처리 */
  const handleSave = async () => {
    if (!hasChanges) return;
    
    setIsLoading(true);
    try {
      // consultantId가 있으면 개별 API 사용
      if (consultantId) {
        const apiUrl = `/v1/dentist/checkup3-report/report/consultant/${consultantId}/contractual-precautions`;
        await new Promise((resolve, reject) => {
          updateContractualPrecautions({
            url: apiUrl,
            body: {
              contractual_precautions: editorContent
            }
          }, {
            onSuccess: () => {
              setInitialContent(editorContent);
              setIsSaved(true);
              setHasChanges(false);
              setTimeout(() => setIsSaved(false), 2500);
              resolve();
            },
            onError: reject
          });
        });
      } else if (onUpdate) {
        // 기존 콜백 사용 (하위 호환성)
        await onUpdate(editorContent);
        setInitialContent(editorContent);
        setIsSaved(true);
        setHasChanges(false);
        setTimeout(() => setIsSaved(false), 2500);
      }
    } catch (error) {
      console.error('계약안내 저장 실패:', error);
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <Card className="contractual-precautions-card" style={{
      width: "100%",
      background: '#ffffff',
      border: 'none',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      borderRadius: '8px',
      transition: 'all 0.3s ease',
      height: 'auto',
      minHeight: 'auto',
      overflow: 'visible',
      margin: '4px'
    }}>
      <CardHeader className="panel-header" 
          style={{
            display: 'flex',
            alignItems: 'center',
            background: 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)',
            borderBottom: '1px solid rgba(0,0,0,0.06)',
            borderRadius: '12px 12px 0 0',
            minHeight: '80px',
            padding: '20px 24px',
            position: 'relative',
            overflow: 'visible'
          }}
      >
        <div className="header-title-container" style={{ 
          position: 'relative', 
          zIndex: 1,
          display: 'flex',
          alignItems: 'center',
          width: '100%'
        }}>
          <div style={{
            width: '38px',
            height: '38px',
            background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '20px',
            boxShadow: '0 8px 16px rgba(250, 112, 154, 0.25)',
            flexShrink: 0
          }}>
            <EmojiText style={{ fontSize: '28px' }}>⚠️</EmojiText>
          </div>
          <div style={{ flex: 1 }}>
            <h4 className="header-title" style={{
              fontWeight: '700',
              color: '#1a202c',
              margin: 0,
              fontSize: '18px',
              letterSpacing: '-0.02em',
              lineHeight: '1.2'
            }}>계약상 주의사항 안내</h4>
           
          </div>
        </div>
        {/* 배경 장식 요소 */}
        <div style={{
          position: 'absolute',
          top: '-40px',
          right: '-40px',
          width: '160px',
          height: '160px',
          background: 'radial-gradient(circle, rgba(250, 112, 154, 0.08) 0%, rgba(250, 112, 154, 0) 70%)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }}></div>
      </CardHeader>
			<CardBody className='p-3' style={{ background: 'transparent' }}>
          {/* 상단 안내 메시지 */}
          <div style={{
            background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
            borderRadius: '12px',
            padding: '16px 20px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: '0 2px 8px rgba(251, 191, 36, 0.15)'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: '#f59e0b',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <EmojiText style={{ fontSize: '20px' }}>📢</EmojiText>
            </div>
            <div style={{ flex: 1 }}>
              <p style={{
                margin: 0,
                fontSize: '14px',
                color: '#92400e',
                fontWeight: '500',
                lineHeight: '1.5'
              }}>
                환자가 치료 계약 전 반드시 숙지해야 할 주의사항을 명확하게 작성해주세요.
                설정에서 저장된 내용이 기본으로 적용되며 필요시 수정 후 저장하면 계약서에 적용됩니다.
              </p>
            </div>
          </div>

          {/* 에디터 영역 */}
          <div className="editor-container" style={{
            background: '#ffffff',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
            border: '1px solid rgba(0,0,0,0.04)',
            position: 'relative'
          }}>
            {/* 장식 요소 */}
            <div style={{
              position: 'absolute',
              top: '-20px',
              left: '-20px',
              width: '80px',
              height: '80px',
              background: 'radial-gradient(circle, rgba(250, 112, 154, 0.05) 0%, transparent 70%)',
              borderRadius: '50%',
              pointerEvents: 'none'
            }}></div>
            
            <div className="contractual-precautions-editor">
              <EditorCustom2
                ref={editorRef}
                data={editorContent}
                className='editor-content'
                hideToolBar={true}
                resizable={false}
                height={editorHeight}
                resize={'none'}
                editable={true}
                placeholder="계약상 주의사항을 입력하세요..."
                autoFocus={false}
                showSaveButton={false}
                contentStyle={{
                  fontSize: '15px', 
                  lineHeight: '1.6',
                  padding: '16px 20px',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                  color: '#2d3748'
                }}
                constraints={{width: "100%"}}
                onSave={handleEditorChange}
                onContentChange={handleEditorChange}
              />
            </div>
            
            {/* 저장 버튼 */}
            <SaveButton
              hasChanges={hasChanges}
              isLoading={isLoading}
              isSaved={isSaved}
              onSave={handleSave}
              position="right"
            />
          </div>

	    </CardBody>

      <style>
        {`
          /* Twemoji 크기와 정렬 */
          .twemoji {
            width: 1em;
            height: 1em;
            vertical-align: -0.125em;
          }
          
          .header-title-container {
            display: flex;
            align-items: center;
            height: 100%;
          }
          
          /* 카드 스타일 */
          .contractual-precautions-card {
            overflow: visible !important;
            display: flex;
            flex-direction: column;
          }
          
          .contractual-precautions-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0,0,0,0.12);
          }
          
          .contractual-precautions-card .k-card-body {
            flex: 1;
            overflow: visible !important;
          }
          
          /* 패널 헤더 오버플로우 방지 */
          .panel-header {
            overflow: visible !important;
          }
          
          /* 에디터 컨테이너 */
          .editor-container {
            padding: 0;
            width: 100%;
            height: auto;
            min-height: auto;
          }
          
          /* 에디터 스타일 */
          .contractual-precautions-editor {
            width: 100%;
            position: relative;
          }
          
          .contractual-precautions-editor .k-editor {
            border-radius: 10px !important;
            border: 2px solid #e2e8f0 !important;
            background-color: white !important;
            box-shadow: 0 1px 3px rgba(0,0,0,0.05);
            transition: all 0.2s ease;
            overflow: hidden;
          }
          
          .contractual-precautions-editor .k-editor:hover {
            border-color: #cbd5e1 !important;
          }
          
          .contractual-precautions-editor .k-editor:focus-within {
            border-color: #4facfe !important;
            box-shadow: 0 0 0 3px rgba(79, 172, 254, 0.1) !important;
          }
          
          /* 에디터 내용 영역 */
          .contractual-precautions-editor .k-editor-content {
            padding: 16px 20px !important;
            font-size: 15px !important;
            line-height: 1.6 !important;
            color: #2d3748 !important;
          }
          
          /* 에디터 iframe */
          .contractual-precautions-editor iframe {
            min-height: 200px !important;
          }
          
          /* 컨테이너 높이 자동 조정 */
          .m-2 {
            overflow: visible !important;
            height: auto !important;
          }
        `}
      </style>
    </Card>
  );
});