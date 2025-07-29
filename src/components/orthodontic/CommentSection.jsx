/**
 * CommentSection
 *-------------------------------------------------------------------------------------------
 * 교정일기 비교 코멘트 입력 컴포넌트
 * 코멘트 템플릿 선택 및 자유 입력 기능 제공
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { Button } from '@progress/kendo-react-buttons';

// 코멘트 템플릿
const COMMENT_TEMPLATES = [
  { id: 1, category: '치료중', text: '치료 경과가 매우 양호합니다. 현재 계획대로 진행되고 있습니다.' },
  { id: 2, category: '치료중', text: '구강 위생 관리에 더 신경 써주시기 바랍니다. 치태가 일부 관찰됩니다.' },
  { id: 3, category: '치료중', text: '와이어를 조정하였습니다. 2-3일간 약간의 불편감이 있을 수 있습니다.' },
  { id: 4, category: '치료중', text: '치아 이동이 순조롭게 진행되고 있습니다. 다음 내원시 추가 조정 예정입니다.' },
  { id: 5, category: '치료중', text: '브라켓 주변 청결 상태가 개선되었습니다. 계속 유지해주세요.' },
  { id: 6, category: '개선사항', text: '교정 장치 주변 음식물이 끼지 않도록 주의해주세요.' },
  { id: 7, category: '개선사항', text: '다음 내원 시까지 고무줄을 꾸준히 착용해주세요.' },
  { id: 8, category: '주의사항', text: '딱딱하거나 끈적이는 음식은 피해주세요.' }
];

export const CommentSection = ({ 
  comment,
  onCommentChange,
  disabled = false,
  placeholder = "비교 결과에 대한 코멘트를 입력하세요...",
  style = {}
}) => {
  const [showTemplates, setShowTemplates] = React.useState(false);

  const handleTemplateSelect = (template) => {
    const newComment = comment ? `${comment}\n${template.text}` : template.text;
    onCommentChange(newComment);
    setShowTemplates(false);
  };

  return (
    <div style={{ marginTop: '16px', ...style }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '8px'
      }}>
        <label style={{
          fontSize: '14px',
          fontWeight: '500',
          color: '#374151'
        }}>
          코멘트
        </label>
        <Button
          onClick={() => setShowTemplates(!showTemplates)}
          disabled={disabled}
          style={{
            fontSize: '13px',
            padding: '4px 12px',
            backgroundColor: showTemplates ? '#3b82f6' : '#ffffff',
            color: showTemplates ? '#ffffff' : '#3b82f6',
            border: '1px solid #3b82f6'
          }}
        >
          {showTemplates ? '템플릿 닫기' : '템플릿 사용'}
        </Button>
      </div>

      {showTemplates && (
        <div style={{
          marginBottom: '12px',
          padding: '12px',
          backgroundColor: '#f9fafb',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <p style={{
            fontSize: '13px',
            color: '#6b7280',
            marginBottom: '8px'
          }}>
            템플릿을 클릭하여 추가하세요
          </p>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            {COMMENT_TEMPLATES.map(template => (
              <button
                key={template.id}
                onClick={() => handleTemplateSelect(template)}
                disabled={disabled}
                style={{
                  padding: '8px 12px',
                  textAlign: 'left',
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '6px',
                  fontSize: '13px',
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                  color: '#374151'
                }}
                onMouseEnter={(e) => {
                  if (!disabled) {
                    e.target.style.backgroundColor = '#f3f4f6';
                    e.target.style.borderColor = '#3b82f6';
                  }
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#ffffff';
                  e.target.style.borderColor = '#e5e7eb';
                }}
              >
                <span style={{
                  fontWeight: '600',
                  color: template.category === '치료중' ? '#10b981' : 
                         template.category === '개선사항' ? '#f59e0b' : '#ef4444'
                }}>
                  [{template.category}]
                </span>{' '}
                {template.text}
              </button>
            ))}
          </div>
        </div>
      )}

      <textarea
        value={comment}
        onChange={(e) => onCommentChange(e.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        style={{
          width: '100%',
          minHeight: '100px',
          padding: '12px',
          border: '1px solid #d1d5db',
          borderRadius: '6px',
          fontSize: '14px',
          lineHeight: '1.5',
          resize: 'vertical',
          backgroundColor: disabled ? '#f3f4f6' : '#ffffff',
          color: '#374151',
          outline: 'none',
          transition: 'border-color 0.2s ease'
        }}
        onFocus={(e) => {
          if (!disabled) {
            e.target.style.borderColor = '#3b82f6';
            e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
          }
        }}
        onBlur={(e) => {
          e.target.style.borderColor = '#d1d5db';
          e.target.style.boxShadow = 'none';
        }}
      />
      <p style={{
        marginTop: '4px',
        fontSize: '12px',
        color: '#6b7280',
        textAlign: 'right'
      }}>
        {comment.length} / 1000자
      </p>
    </div>
  );
};