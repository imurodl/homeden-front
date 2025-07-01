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
  CardBody,
} from "@progress/kendo-react-layout";
import { FileListBoxItem } from 'components/common/FileListBoxItem';
import { DENTAL_DOCUMENT_NAMES } from 'data/defineDatas';
import { SvgIcon } from '@progress/kendo-react-common';
import { clockIcon, checkIcon } from '@progress/kendo-svg-icons';
import { EmojiText } from 'components/common/EmojiText';
import { usePut } from 'libs';
import { debounce } from 'lodash';


/* 발급 서류 리스트 판넬 */
export const DocumentListEditor = React.memo((props) => {
  const {data, width, onUpdate, consultantId, onDocumentsChange} = props;
  const [isLoading, setIsLoading] = React.useState(false);
  const [showSavedIcon, setShowSavedIcon] = React.useState(false);
  const [localDocuments, setLocalDocuments] = React.useState(data || []);
  
  // 개별 API mutation
  const { mutate: updateDocuments } = usePut(
    [`updateDocuments`],
    [],
    0,
    (data) => {
      if (data?.success && data?.code === "0000") {
        console.log("발급서류 저장 성공");
        setShowSavedIcon(true);
        setTimeout(() => setShowSavedIcon(false), 2000);
        // 전역 상태 업데이트
        if (onDocumentsChange) {
          onDocumentsChange(localDocuments);
        }
      } else {
        console.error("발급서류 저장 실패:", data?.message);
      }
    },
    (error) => {
      console.error("발급서류 저장 오류:", error);
    }
  );
  
  // 디바운싱된 저장 함수  
  const debouncedSave = React.useMemo(
    () => debounce((documents) => {
      if (consultantId) {
        setIsLoading(true);
        const apiUrl = `/v1/dentist/checkup3-report/report/consultant/${consultantId}/documents`;
        updateDocuments({
          url: apiUrl,
          body: {
            documents: JSON.stringify(documents)  // 배열을 문자열로 변환
          }
        }, {
          onSuccess: () => {
            // 성공 시 전역 상태 업데이트
            if (onDocumentsChange) {
              onDocumentsChange(documents);
            }
          },
          onSettled: () => {
            setIsLoading(false);
          }
        });
      }
    }, 1000),
    [consultantId, updateDocuments, onDocumentsChange]
  );
  
  // data prop이 변경될 때 로컬 상태 업데이트
  React.useEffect(() => {
    setLocalDocuments(data || []);
  }, [data]);
  
  // 자동 저장 처리
  const handleAutoSave = async (newData) => {
    // 로컬 상태 업데이트
    setLocalDocuments(newData);
    
    // consultantId가 있으면 개별 API 사용
    if (consultantId) {
      debouncedSave(newData);
    } else if (onUpdate) {
      // 기존 콜백 사용 (하위 호환성)
      setIsLoading(true);
      try {
        await onUpdate(newData);
        setShowSavedIcon(true);
        setTimeout(() => setShowSavedIcon(false), 2000);
      } catch (error) {
        console.error('발급서류 저장 실패:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <Card className="document-list-card" style={{
      width: width,
      background: '#ffffff',
      border: 'none',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      borderRadius: '8px',
      transition: 'all 0.3s ease',
      height: 'auto',
      minHeight: '400px',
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
            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '20px',
            boxShadow: '0 8px 16px rgba(79, 172, 254, 0.25)',
            flexShrink: 0
          }}>
            <EmojiText style={{ fontSize: '28px' }}>📋</EmojiText>
          </div>
          <div style={{ flex: 1 }}>
            <h4 className="header-title" style={{
              fontWeight: '700',
              color: '#1a202c',
              margin: 0,
              fontSize: '18px',
              letterSpacing: '-0.02em',
              lineHeight: '1'
            }}>치료보증 안내 및 발급서류</h4>
            
          </div>
          {/* 저장 상태 표시 */}
          {(isLoading || showSavedIcon) && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginLeft: '12px',
              padding: '6px 12px',
              backgroundColor: showSavedIcon ? '#10b981' : '#3b82f6',
              borderRadius: '20px',
              color: 'white',
              fontSize: '13px',
              fontWeight: '500',
              boxShadow: showSavedIcon 
                ? '0 2px 8px rgba(16, 185, 129, 0.25)' 
                : '0 2px 8px rgba(59, 130, 246, 0.25)'
            }}>
              <SvgIcon 
                icon={showSavedIcon ? checkIcon : clockIcon} 
                style={{ 
                  width: '14px', 
                  height: '14px',
                  animation: isLoading ? 'spin 1s linear infinite' : 'none'
                }} 
              />
              <span>{showSavedIcon ? '저장됨' : '저장 중...'}</span>
            </div>
          )}
        </div>
        {/* 배경 장식 요소 */}
        <div style={{
          position: 'absolute',
          top: '-40px',
          right: '-40px',
          width: '160px',
          height: '160px',
          background: 'radial-gradient(circle, rgba(79, 172, 254, 0.08) 0%, rgba(79, 172, 254, 0) 70%)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }}></div>
      </CardHeader>
			<CardBody className='p-3' style={{ background: 'transparent' }}>
         {/*  안내 메시지 */}
          <div style={{
            background: 'linear-gradient(135deg, #e0f2fe 0%, #dbeafe 100%)',
            borderRadius: '12px',
            padding: '16px 20px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: '0 2px 8px rgba(59, 130, 246, 0.08)'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: '#3b82f6',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <EmojiText style={{ fontSize: '20px' }}>💡</EmojiText>
            </div>
            <div style={{ flex: 1 }}>
              <p style={{
                margin: 0,
                fontSize: '14px',
                color: '#1e40af',
                fontWeight: '500',
                lineHeight: '1.5'
              }}>
                치료 관련 서류를 PDF 형식으로 업로드하여 관리할 수 있습니다.(10MB 이하)
                업로드된 서류는 환자에게 제공되며, 저장 후 미리보기가 가능합니다.
              </p>
            </div>
          </div> 

          {/* 문서 리스트 영역 */}
          <div className="document-list-container" style={{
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
              background: 'radial-gradient(circle, rgba(79, 172, 254, 0.05) 0%, transparent 70%)',
              borderRadius: '50%',
              pointerEvents: 'none'
            }}></div>
            
            <FileListBoxItem 
              dropDownLabel={"발급 서류 선택"} 
              defaultDatas={DENTAL_DOCUMENT_NAMES} 
              datas={localDocuments}
              textField={"title"}
              onUpdate={handleAutoSave}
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
          
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          
          .header-title-container {
            display: flex;
            align-items: center;
            height: 100%;
          }
          
          /* 문서 리스트 스타일 개선 - 모던 디자인 */
          .document-list-container {
            padding: 0;
            margin: 0;
            min-width: 0;
            overflow: visible;
          }
          
          /* 컨테이너 높이 자동 조정 */
          .flex-grow-1 {
            height: auto !important;
            min-height: 400px;
          }
          
          .document-list-container .k-listbox {
            border-radius: 10px;
            border: 1px solid rgba(203, 213, 225, 0.5);
            background: '#ffffff';
            box-shadow: 0 1px 3px rgba(0,0,0,0.05);
            overflow: hidden;
            margin-top: 12px;
            min-width: 0;
          }
          
          .document-list-container .k-dropdown {
            margin-bottom: 12px;
            border-radius: 8px;
            border: 2px solid #e2e8f0;
            background: '#ffffff';
            transition: all 0.2s ease;
            font-weight: 500;
          }
          
          .document-list-container .k-dropdown:hover {
            border-color: #94a3b8;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
          }
          
          .document-list-container .k-dropdown:focus-within {
            border-color: #4facfe;
            box-shadow: 0 0 0 3px rgba(79, 172, 254, 0.1);
          }
          
          .document-list-container .k-button {
            border-radius: 6px;
            transition: all 0.2s ease;
            font-weight: 500;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border: none;
            color: white;
            padding: 8px 16px;
          }
          
          .document-list-container .k-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
          }
          
          .document-list-container .k-button:active {
            transform: translateY(0);
          }
          
          .document-list-container .k-textbox {
            border-radius: 8px;
            border: 2px solid #e2e8f0;
            transition: all 0.2s ease;
            padding: 10px 12px;
            font-size: 14px;
          }
          
          .document-list-container .k-textbox:focus {
            border-color: #4facfe;
            box-shadow: 0 0 0 3px rgba(79, 172, 254, 0.1);
            outline: none;
          }
          
          .document-list-container .k-listbox-toolbar {
            background: linear-gradient(to bottom, #f8fafc, #f1f5f9);
            border-bottom: 1px solid rgba(0,0,0,0.06);
            padding: 12px;
          }
          
          .document-list-container .k-listbox-item {
            padding: 14px 16px;
            transition: all 0.2s ease;
            border-bottom: 1px solid rgba(0,0,0,0.03);
            font-size: 14px;
            color: #334155;
          }
          
          .document-list-container .k-listbox-item:hover {
            background: linear-gradient(to right, rgba(79, 172, 254, 0.05), rgba(79, 172, 254, 0.02));
            padding-left: 20px;
          }
          
          .document-list-container .k-listbox-item.k-selected {
            background: linear-gradient(to right, rgba(79, 172, 254, 0.1), rgba(79, 172, 254, 0.05));
            border-left: 3px solid #4facfe;
            font-weight: 500;
          }
          
          .document-list-container .direct-input-toggle {
            min-width: 100px;
            height: 40px;
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            border: none;
            color: white;
            font-weight: 600;
            border-radius: 8px;
            transition: all 0.2s ease;
          }
          
          .document-list-container .direct-input-toggle:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(240, 147, 251, 0.4);
          }
          
          /* 카드 호버 효과 */
          .m-2 {
            overflow: visible !important;
          }
          
          .m-2:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0,0,0,0.12);
          }
          
          /* 패널 헤더 오버플로우 방지 */
          .panel-header {
            overflow: visible !important;
          }
          
          /* 문서 리스트 카드 특별 스타일 */
          .document-list-card {
            overflow: visible !important;
            display: flex;
            flex-direction: column;
          }
          
          .document-list-card .k-card-body {
            flex: 1;
            overflow: visible !important;
          }
          
          /* 스크롤바 스타일링 */
          .document-list-container .k-listbox-content::-webkit-scrollbar {
            width: 6px;
          }
          
          .document-list-container .k-listbox-content::-webkit-scrollbar-track {
            background: #f1f5f9;
            border-radius: 3px;
          }
          
          .document-list-container .k-listbox-content::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 3px;
          }
          
          .document-list-container .k-listbox-content::-webkit-scrollbar-thumb:hover {
            background: #94a3b8;
          }
        `}
      </style>
    </Card>
  );
});