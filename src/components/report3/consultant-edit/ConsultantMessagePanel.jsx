/**
 * ConsultantMessagePanel
 *-------------------------------------------------------------------------------------------
 * 상담 전달사항 패널
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import {
  Card,
  CardBody,
  CardHeader,
} from "@progress/kendo-react-layout";
import { TextArea } from "@progress/kendo-react-inputs";
import { SvgIcon } from "@progress/kendo-react-common";
import { commentIcon, clipboardCheckIcon, pencilIcon } from "@progress/kendo-svg-icons";
import { SaveButton } from "./SaveButton";
import { usePut } from "libs";
import { useQueryClient } from "@tanstack/react-query";

export const ConsultantMessagePanel = React.memo((props) => {
  const { messages = [], memo, onMemoChange, onMemoSave, width, height, consultantId } = props;
  const [initialMemo, setInitialMemo] = React.useState(memo);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSaved, setIsSaved] = React.useState(false);
  const [hasChanges, setHasChanges] = React.useState(false);
  // useQueryClient 제거 - 쿼리 무효화하지 않음
  
  // 개별 API mutation
  const { mutate: updateConsultantMemo } = usePut(
    [`updateConsultantMemo`],
    [],
    0,
    (data) => {
      if (data?.success && data?.code === "0000") {
        console.log("전달사항 저장 성공");
        // 쿼리 무효화 제거 - 페이지 새로고침 방지
      } else {
        console.error("전달사항 저장 실패:", data?.message);
      }
    },
    (error) => {
      console.error("전달사항 저장 오류:", error);
    }
  );
  
  // 초기 메모 설정
  React.useEffect(() => {
    setInitialMemo(memo);
  }, []);
  
  // 변경사항 감지
  React.useEffect(() => {
    setHasChanges(memo !== initialMemo);
  }, [memo, initialMemo]);
  
  // 저장 처리
  const handleSave = async () => {
    if (!hasChanges) return;
    
    setIsLoading(true);
    try {
      // consultantId가 있으면 개별 API 사용
      if (consultantId) {
        const apiUrl = `/v1/dentist/checkup3-report/report/consultant/${consultantId}/consultant-memo`;
        await new Promise((resolve, reject) => {
          updateConsultantMemo({
            url: apiUrl,
            body: {
              consultant_memo: memo
            }
          }, {
            onSuccess: () => {
              setInitialMemo(memo);
              setIsSaved(true);
              setHasChanges(false);
              setTimeout(() => setIsSaved(false), 2500);
              resolve();
            },
            onError: reject
          });
        });
      } else if (onMemoSave) {
        // 기존 콜백 사용 (하위 호환성)
        await onMemoSave(memo);
        setInitialMemo(memo);
        setIsSaved(true);
        setHasChanges(false);
        setTimeout(() => setIsSaved(false), 2500);
      }
    } catch (error) {
      console.error('메모 저장 실패:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="consultant-message-card" style={{
      width: width,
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
            background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '20px',
            boxShadow: '0 8px 16px rgba(59, 130, 246, 0.25)',
            flexShrink: 0
          }}>
            <SvgIcon icon={commentIcon} style={{ color: 'white', fontSize: '20px' }} />
          </div>
          <div style={{ flex: 1 }}>
            <h4 className="header-title" style={{
              fontWeight: '700',
              color: '#1a202c',
              margin: 0,
              fontSize: '18px',
              letterSpacing: '-0.02em',
              lineHeight: '1.2'
            }}>상담 전달사항</h4>
          </div>
        </div>
        {/* 배경 장식 요소 */}
        <div style={{
          position: 'absolute',
          top: '-40px',
          right: '-40px',
          width: '160px',
          height: '160px',
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.08) 0%, rgba(59, 130, 246, 0) 70%)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }}></div>
      </CardHeader>
      <CardBody className='p-3' style={{ background: 'transparent' }}>
        {/* 상단 안내 메시지 */}
        <div style={{
          background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
          borderRadius: '12px',
          padding: '16px 20px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          boxShadow: '0 2px 8px rgba(59, 130, 246, 0.15)'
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
            <SvgIcon icon={commentIcon} style={{ color: 'white', fontSize: '18px' }} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{
              margin: 0,
              fontSize: '14px',
              color: '#1e40af',
              fontWeight: '500',
              lineHeight: '1.5'
            }}>
              환자와의 상담 시 참고할 중요한 정보를 입력해주세요.
            </p>
          </div>
        </div>

        {/* 전달사항 표시 영역 */}
        <div style={{
          background: messages.length > 0 ? '#f8fafc' : '#ffffff',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '20px',
          minHeight: '60px',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: messages.length > 0 ? '12px' : '0'
          }}>
            <h5 style={{
              fontWeight: '600',
              margin: 0,
              color: '#334155',
              fontSize: '14px'
            }}>전달사항</h5>
          </div>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            alignItems: 'center'
          }}>
            {messages.length > 0 ? (
              messages.map((item, index) => (
                <div
                  key={index}
                  style={{
                    padding: '6px 14px',
                    background: '#ffffff',
                    borderRadius: '20px',
                    fontSize: '13px',
                    fontWeight: '500',
                    color: '#1e40af',
                    border: '1px solid #bfdbfe',
                    whiteSpace: 'nowrap',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                  }}
                >
                  {item}
                </div>
              ))
            ) : (
              <div style={{
                width: '100%',
                textAlign: 'center',
                color: '#94a3b8',
                fontSize: '13px',
                fontStyle: 'italic'
              }}>
                전달사항이 없습니다
              </div>
            )}
          </div>
        </div>

        {/* 상담 메모 영역 */}
        <div style={{
          background: '#f8fafc',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '12px'
          }}>
            <SvgIcon icon={pencilIcon} style={{ color: '#64748b', fontSize: '16px' }} />
            <h5 style={{
              fontWeight: '600',
              margin: 0,
              color: '#334155',
              fontSize: '14px'
            }}>상담 메모</h5>
          </div>
          <TextArea
            autoFocus={false}
            maxLength={500}
            value={memo}
            onChange={onMemoChange}
            placeholder="환자 상담 시 참고할 내용을 입력하세요..."
            style={{
              width: '100%',
              minHeight: '120px',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '12px',
              fontSize: '14px',
              lineHeight: '1.6',
              resize: 'vertical',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              color: '#1f2937'
            }}
          />
          <div style={{
            marginTop: '8px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{
              fontSize: '12px',
              color: '#64748b'
            }}>
              {memo.length}/500
            </div>
            <SaveButton
              hasChanges={hasChanges}
              isLoading={isLoading}
              isSaved={isSaved}
              onSave={handleSave}
              size="small"
              position="right"
              style={{ marginTop: 0, marginBottom: 0 }}
            />
          </div>
        </div>
      </CardBody>

      <style>
        {`
          /* 카드 스타일 */
          .consultant-message-card {
            overflow: visible !important;
          }
          
          .consultant-message-card:hover {
            box-shadow: 0 4px 12px rgba(0,0,0,0.08) !important;
          }
          
          /* 헤더 스타일 */
          .consultant-message-card .panel-header {
            position: relative;
            overflow: visible !important;
          }
          
          /* TextArea 포커스 스타일 */
          .consultant-message-card .k-textarea:focus {
            border-color: #3b82f6 !important;
            box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1) !important;
            outline: none !important;
          }
          
          .consultant-message-card .k-textarea:hover {
            border-color: #cbd5e1 !important;
          }
        `}
      </style>
    </Card>
  );
});