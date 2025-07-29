/**
 * RoundSelector
 *-------------------------------------------------------------------------------------------
 * 교정일기 회차 선택 드롭다운 컴포넌트
 * 이전 회차 중 비교할 회차를 선택하는 기능 제공
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { getFormatDate } from 'libs';

export const RoundSelector = ({ 
  previousDiaryOptions,
  selectedDiaryId,
  onDiarySelect,
  style = {},
  disabled = false
}) => {
  return (
    <div style={{
      marginBottom: '12px',
      ...style
    }}>
      <label style={{
        display: 'block',
        fontSize: '14px',
        fontWeight: '500',
        color: '#374151',
        marginBottom: '8px'
      }}>
        비교할 회차 선택
      </label>
      <select
        value={selectedDiaryId || ''}
        onChange={(e) => {
          if (e.target.value === '') {
            onDiarySelect(null);
          } else {
            const diary = previousDiaryOptions?.find(d => d.id === parseInt(e.target.value));
            if (diary) {
              onDiarySelect(diary);
            }
          }
        }}
        disabled={disabled}
        style={{
          width: '100%',
          padding: '10px 12px',
          border: '1px solid #d1d5db',
          borderRadius: '6px',
          fontSize: '14px',
          color: '#374151',
          backgroundColor: disabled ? '#f3f4f6' : '#ffffff',
          cursor: disabled ? 'not-allowed' : 'pointer',
          transition: 'border-color 0.2s ease',
          outline: 'none'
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
      >
        <option value="">회차 선택</option>
        {previousDiaryOptions?.map(diary => (
          <option key={diary.id} value={diary.id}>
            {diary.times}회차 ({getFormatDate(diary.checkup_date, 'yyyy-MM-dd')})
          </option>
        ))}
      </select>
      {!previousDiaryOptions?.length && (
        <p style={{
          marginTop: '8px',
          fontSize: '13px',
          color: '#6b7280'
        }}>
          비교 가능한 이전 회차가 없습니다.
        </p>
      )}
    </div>
  );
};