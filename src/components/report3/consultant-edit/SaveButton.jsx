/**
 * SaveButton
 *-------------------------------------------------------------------------------------------
 * 공통 저장 버튼 컴포넌트
 * 변경사항 감지, 저장 상태 표시 기능 제공
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { Button } from "@progress/kendo-react-buttons";
import { SvgIcon } from "@progress/kendo-react-common";
import { saveIcon, checkIcon, clockIcon } from "@progress/kendo-svg-icons";

export const SaveButton = React.memo((props) => {
  const {
    hasChanges = false,
    isLoading = false,
    isSaved = false,
    onSave,
    style = {},
    className = "",
    size = "medium",
    position = "right" // left, center, right
  } = props;

  const [showSavedIcon, setShowSavedIcon] = React.useState(false);

  // 저장 완료 시 체크 아이콘 표시 (2초)
  React.useEffect(() => {
    if (isSaved) {
      setShowSavedIcon(true);
      const timer = setTimeout(() => {
        setShowSavedIcon(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isSaved]);

  const handleClick = () => {
    if (hasChanges && !isLoading && onSave) {
      onSave();
    }
  };

  const getIcon = () => {
    if (isLoading) {
      return <SvgIcon icon={clockIcon} className="spinning-icon" />;
    }
    if (showSavedIcon) {
      return <SvgIcon icon={checkIcon} />;
    }
    return <SvgIcon icon={saveIcon} />;
  };

  const getButtonText = () => {
    if (isLoading) return "저장 중...";
    if (showSavedIcon) return "저장됨";
    return "저장";
  };

  const getButtonStyle = () => {
    const baseStyle = {
      minWidth: '100px',
      height: size === 'small' ? '32px' : '40px',
      fontSize: size === 'small' ? '13px' : '14px',
      fontWeight: '600',
      borderRadius: '8px',
      transition: 'all 0.2s ease',
      border: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '6px',
      ...style
    };

    if (!hasChanges || isLoading) {
      return {
        ...baseStyle,
        backgroundColor: '#e5e7eb',
        color: '#6b7280',
        cursor: 'not-allowed',
        opacity: 0.7
      };
    }

    if (showSavedIcon) {
      return {
        ...baseStyle,
        backgroundColor: '#10b981',
        color: 'white',
        boxShadow: '0 2px 8px rgba(16, 185, 129, 0.25)'
      };
    }

    return {
      ...baseStyle,
      backgroundColor: '#3b82f6',
      color: 'white',
      boxShadow: '0 2px 8px rgba(59, 130, 246, 0.25)',
      cursor: 'pointer'
    };
  };

  const getContainerStyle = () => {
    const alignments = {
      left: 'flex-start',
      center: 'center',
      right: 'flex-end'
    };

    return {
      display: 'flex',
      justifyContent: alignments[position],
      marginTop: '16px',
      marginBottom: '8px'
    };
  };

  return (
    <div style={getContainerStyle()}>
      <button
        onClick={handleClick}
        disabled={!hasChanges || isLoading}
        className={`save-button ${className}`}
        style={getButtonStyle()}
      >
        {getIcon()}
        <span>{getButtonText()}</span>
      </button>

      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          .spinning-icon {
            animation: spin 1s linear infinite;
          }

          .save-button:hover:not(:disabled) {
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.35) !important;
          }

          .save-button:active:not(:disabled) {
            transform: translateY(0);
          }

          .save-button svg {
            width: 16px;
            height: 16px;
          }
        `}
      </style>
    </div>
  );
});