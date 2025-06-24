/**
 * OrthodonticTopBar
 *-------------------------------------------------------------------------------------------
 * 교정일기 상단 바 컴포넌트
 * Checkup3TopBar를 기반으로 교정일기용으로 수정
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { AppBar } from "@progress/kendo-react-layout";
import { SvgIcon } from "@progress/kendo-react-common";
import {
  chevronRightIcon,
  saveIcon,
  checkOutlineIcon,
  envelopIcon,
  arrowLeftIcon,
  infoCircleIcon,
  cameraIcon,
  eyeIcon,
} from "@progress/kendo-svg-icons";
import { Button } from "@progress/kendo-react-buttons";
import { MessageDialog } from "components/common/MessageDialog";
import { Dialog, DialogActionsBar } from "@progress/kendo-react-dialogs";
import { Chip } from "@progress/kendo-react-buttons";

import {
  usePut,
  usePost,
  getFormatDate,
  BadgeSpan,
  useLoginInfoStore,
} from "libs";

// 교정일기 상태 정의
const orthodonticStatusDef = {
  0: '신청',
  1: '작성중',
  2: '전송완료'
};

export const OrthodonticTopBar = (props) => {
  const {
    diaryData,
    onSave,
    step,
    hasUnsavedChanges,
  } = props;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { loginInfo } = useLoginInfoStore();
  const [msg, setMsg] = React.useState({ visible: false });
  const [showConfirmDialog, setShowConfirmDialog] = React.useState(false);
  const [pendingAction, setPendingAction] = React.useState(null);
  const [showProcessOverview, setShowProcessOverview] = React.useState(false);

  /* 저장 확인 다이얼로그 처리 */
  const handleNavigationWithConfirm = (action) => {
    if (hasUnsavedChanges) {
      setPendingAction(action);
      setShowConfirmDialog(true);
    } else {
      action();
    }
  };

  const handleConfirmSave = () => {
    setShowConfirmDialog(false);
    if (onSave) {
      onSave();
    }
    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  };

  const handleConfirmDiscard = () => {
    setShowConfirmDialog(false);
    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  };

  /* 네비게이션 함수들 */
  const goToList = () => {
    navigate('/main/orthodontic-diary');
  };

  const goToUpload = () => {
    navigate(`/main/orthodontic-diary-upload/${diaryData?.id}`);
  };

  const goToCompare = () => {
    navigate(`/main/orthodontic-diary-compare/${diaryData?.id}`);
  };

  /* 환자에게 전송 */
  const sendToPatient = async () => {
    try {
      // 임시 전송 로직
      setMsg({ 
        visible: true, 
        title: "전송 완료", 
        msg: "교정일기가 환자에게 전송되었습니다." 
      });
      
      setTimeout(() => {
        navigate('/main/orthodontic-diary');
      }, 1500);
    } catch (error) {
      setMsg({ 
        visible: true, 
        title: "전송 실패", 
        msg: "전송 중 오류가 발생했습니다." 
      });
    }
  };

  /* 상태별 색상 설정 */
  const getStatusBadgeStyle = () => {
    const status = diaryData?.checkup_status || 0;
    switch(status) {
      case 0: // 신청
        return { 
          backgroundColor: '#e8f5e9', 
          color: '#388e3c',
          boxShadow: '0 2px 4px rgba(56, 142, 60, 0.15)',
          border: '1px solid #c8e6c9'
        };
      case 1: // 작성중
        return { 
          backgroundColor: '#fff8e5', 
          color: '#975a00',
          boxShadow: '0 2px 4px rgba(151, 90, 0, 0.15)',
          border: '1px solid #ffe5b2'
        };
      case 2: // 전송완료
        return { 
          backgroundColor: '#f5f5f5', 
          color: '#5a5a5a',
          boxShadow: '0 2px 4px rgba(90, 90, 90, 0.1)',
          border: '1px solid #e0e0e0'
        };
      default:
        return {};
    }
  };


  /* 전체 과정 데이터 */
  const processSteps = [
    {
      id: 'upload',
      number: '1',
      title: '사진 업로드',
      description: '환자의 구강 및 X-ray 사진을 업로드합니다',
      icon: cameraIcon,
      status: step === 'upload' ? 'current' : diaryData?.checkup_status > 0 ? 'completed' : 'pending'
    },
    {
      id: 'checkup',
      number: '2',
      title: 'AI 검진',
      description: 'AI가 자동으로 치아 상태를 분석합니다',
      icon: checkOutlineIcon,
      status: step === 'checkup' ? 'current' : step === 'compare' || step === 'complete' ? 'completed' : 'pending'
    },
    {
      id: 'compare',
      number: '3',
      title: '비교/코멘트',
      description: '이전 사진과 비교하고 코멘트를 작성합니다',
      icon: eyeIcon,
      status: step === 'compare' ? 'current' : step === 'complete' ? 'completed' : 'pending'
    },
    {
      id: 'complete',
      number: '4',
      title: '전송완료',
      description: '환자에게 교정일기가 전송됩니다',
      icon: envelopIcon,
      status: step === 'complete' ? 'completed' : 'pending'
    }
  ];

  return (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={() => setMsg({ visible: false })} />
      
      {/* 저장 확인 다이얼로그 */}
      {showConfirmDialog && (
        <Dialog title="저장되지 않은 변경사항" onClose={() => setShowConfirmDialog(false)} width={400}>
          <p style={{ margin: '20px 0' }}>
            저장되지 않은 변경사항이 있습니다. 저장하시겠습니까?
          </p>
          <DialogActionsBar>
            <Button onClick={() => setShowConfirmDialog(false)}>취소</Button>
            <Button onClick={handleConfirmDiscard} themeColor="warning">저장하지 않고 이동</Button>
            <Button onClick={handleConfirmSave} themeColor="primary">저장하고 이동</Button>
          </DialogActionsBar>
        </Dialog>
      )}

      {/* 전체 과정 보기 모달 */}
      {showProcessOverview && (
        <Dialog 
          title="교정일기 전체 과정" 
          onClose={() => setShowProcessOverview(false)}
          width={600}
          height={500}
        >
          <div style={{ padding: '20px' }}>
            <div className="process-steps">
              {processSteps.map((processStep, index) => (
                <div key={processStep.id} className={`process-step ${processStep.status}`}>
                  <div className="step-connector" />
                  <div className="step-content">
                    <div className="step-header">
                      <div className="step-icon">
                        <SvgIcon icon={processStep.icon} size="large" />
                      </div>
                      <div className="step-info">
                        <h4>{processStep.title}</h4>
                        <p>{processStep.description}</p>
                      </div>
                    </div>
                    {processStep.status === 'completed' && (
                      <Chip 
                        text="완료" 
                        type="success"
                        rounded="medium"
                        size="small"
                      />
                    )}
                    {processStep.status === 'current' && (
                      <Chip 
                        text="진행중" 
                        type="info"
                        rounded="medium"
                        size="small"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <DialogActionsBar>
            <Button onClick={() => setShowProcessOverview(false)} themeColor="primary">
              확인
            </Button>
          </DialogActionsBar>
        </Dialog>
      )}

      <AppBar
        className="orthodontic-topbar"
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e5e7eb',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
          padding: '12px 24px'
        }}
      >
        <div className="d-flex align-items-center justify-content-between w-100">
          {/* 왼쪽: 환자 정보 및 진행 상태 */}
          <div className="d-flex align-items-center gap-3">
            {/* 뒤로가기 버튼 */}
            <Button
              onClick={() => handleNavigationWithConfirm(goToList)}
              fillMode="flat"
              size="small"
              style={{ padding: '6px' }}
            >
              <SvgIcon icon={arrowLeftIcon} size="medium" />
            </Button>

            {/* 환자 정보 */}
            <div className="d-flex align-items-center gap-2">
              <span style={{ fontSize: '18px', fontWeight: '600', color: '#111827' }}>
                {diaryData?.patient_name || '-'}
              </span>
              <span style={{ fontSize: '14px', color: '#6b7280' }}>
                ({diaryData?.patient_phone || '-'})
              </span>
            </div>

            {/* 구분선 */}
            <div style={{ width: '1px', height: '24px', backgroundColor: '#e5e7eb' }}></div>

            {/* 진행 상태 */}
            <BadgeSpan
              colorStyle={getStatusBadgeStyle()}
              text={orthodonticStatusDef[diaryData?.checkup_status || 0]}
            />

            {/* 교정 시작일 */}
            <div style={{ fontSize: '14px', color: '#6b7280' }}>
              교정 시작: {diaryData?.created ? getFormatDate(diaryData.created, "yyyy/MM/dd") : '-'}
            </div>
          </div>

          {/* 중앙: 단계 표시 */}
          <div className="d-flex align-items-center gap-2">
              <div className={`step-indicator ${step === 'upload' ? 'active' : diaryData?.checkup_status > 0 ? 'completed' : ''}`}>
                <span className="step-number">1</span>
                <span className="step-text">사진 업로드</span>
              </div>
              <div className="step-arrow">
                <SvgIcon icon={chevronRightIcon} size="small" />
              </div>
              <div className={`step-indicator ${step === 'checkup' ? 'active' : (step === 'compare' || step === 'complete') ? 'completed' : ''}`}>
                <span className="step-number">2</span>
                <span className="step-text">AI 검진</span>
              </div>
              <div className="step-arrow">
                <SvgIcon icon={chevronRightIcon} size="small" />
              </div>
              <div className={`step-indicator ${step === 'compare' ? 'active' : step === 'complete' ? 'completed' : ''}`}>
                <span className="step-number">3</span>
                <span className="step-text">비교/코멘트</span>
              </div>
              <div className="step-arrow">
                <SvgIcon icon={chevronRightIcon} size="small" />
              </div>
              <div className={`step-indicator ${step === 'complete' ? 'active completed' : ''}`}>
                <span className="step-number">4</span>
                <span className="step-text">전송완료</span>
              </div>
          </div>

          {/* 오른쪽: 액션 버튼 */}
          <div className="d-flex align-items-center gap-2">
            {/* 전체 과정 보기 버튼 */}
            <Button
              onClick={() => setShowProcessOverview(true)}
              fillMode="flat"
              size="small"
              className="process-overview-button"
              title="전체 과정 보기"
            >
              <SvgIcon icon={infoCircleIcon} size="medium" />
            </Button>
            
            <div style={{ width: '1px', height: '24px', backgroundColor: '#e5e7eb' }}></div>
            {/* 저장 버튼 */}
            {step !== 'complete' && (
              <Button
                onClick={onSave}
                disabled={!hasUnsavedChanges}
                themeColor="primary"
                fillMode="outline"
                className="action-button"
              >
                <SvgIcon icon={saveIcon} size="small" />
                <span style={{ marginLeft: '6px' }}>저장</span>
              </Button>
            )}

            {/* 단계별 버튼 */}
            {step === 'upload' && (
              <Button
                onClick={() => navigate(`/main/orthodontic-diary-checkup/${diaryData?.id}`)}
                themeColor="primary"
                className="action-button primary"
              >
                <span style={{ marginRight: '6px' }}>AI 검진 시작</span>
                <SvgIcon icon={chevronRightIcon} size="small" />
              </Button>
            )}

            {step === 'checkup' && (
              <>
                <Button
                  onClick={() => handleNavigationWithConfirm(goToUpload)}
                  fillMode="outline"
                  className="action-button"
                >
                  <SvgIcon icon={arrowLeftIcon} size="small" />
                  <span style={{ marginLeft: '6px' }}>이전 단계</span>
                </Button>
                <Button
                  onClick={() => handleNavigationWithConfirm(goToCompare)}
                  themeColor="primary"
                  className="action-button primary"
                  disabled={!diaryData?.checkup_result || Object.keys(diaryData.checkup_result).length === 0}
                >
                  <span style={{ marginRight: '6px' }}>비교 페이지</span>
                  <SvgIcon icon={chevronRightIcon} size="small" />
                </Button>
              </>
            )}

            {step === 'compare' && (
              <>
                <Button
                  onClick={() => navigate(`/main/orthodontic-diary-checkup/${diaryData?.id}`)}
                  fillMode="outline"
                  className="action-button"
                >
                  <SvgIcon icon={arrowLeftIcon} size="small" />
                  <span style={{ marginLeft: '6px' }}>이전 단계</span>
                </Button>
                <Button
                  onClick={sendToPatient}
                  themeColor="primary"
                  className="action-button primary pulse"
                >
                  <SvgIcon icon={envelopIcon} size="small" />
                  <span style={{ marginLeft: '6px' }}>환자에게 전송</span>
                </Button>
              </>
            )}

            {step === 'complete' && (
              <Button
                onClick={goToList}
                themeColor="info"
                className="action-button"
              >
                <SvgIcon icon={checkOutlineIcon} size="small" />
                <span style={{ marginLeft: '6px' }}>목록으로</span>
              </Button>
            )}
          </div>
        </div>
      </AppBar>

      <style jsx="true">{`
        .orthodontic-topbar {
          backdrop-filter: blur(10px);
          background-color: rgba(255, 255, 255, 0.95) !important;
        }

        .step-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 24px;
          background-color: #f3f4f6;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
          position: relative;
          overflow: hidden;
        }

        .step-indicator::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, transparent, rgba(59, 130, 246, 0.1));
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .step-indicator:hover::before {
          opacity: 1;
        }

        .step-indicator.active {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: white;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
          transform: scale(1.05);
        }

        .step-indicator.completed {
          background-color: #e0f2fe;
          color: #0369a1;
        }

        .step-number {
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: rgba(0, 0, 0, 0.1);
          border-radius: 50%;
          font-size: 13px;
          font-weight: 700;
          transition: all 0.3s ease;
          position: relative;
        }

        .step-indicator.active .step-number {
          background-color: rgba(255, 255, 255, 0.3);
          color: white;
          animation: pulse 2s infinite;
        }

        .step-indicator.completed .step-number {
          background-color: #0369a1;
          color: white;
        }

        .step-indicator.completed .step-number::after {
          content: '✓';
          position: absolute;
          font-size: 16px;
          font-weight: bold;
        }

        .step-text {
          font-size: 14px;
          font-weight: 600;
          letter-spacing: -0.01em;
        }

        .step-arrow {
          color: #cbd5e1;
          transition: all 0.3s ease;
        }

        .step-indicator.completed + .step-arrow {
          color: #3b82f6;
        }


        .process-overview-button {
          width: 36px;
          height: 36px;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: all 0.2s ease;
        }

        .process-overview-button:hover {
          background-color: #f3f4f6;
          transform: rotate(15deg);
        }

        .action-button {
          display: flex;
          align-items: center;
          padding: 10px 20px;
          font-size: 14px;
          font-weight: 600;
          border-radius: 8px;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }

        .action-button::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          background: radial-gradient(circle, rgba(255, 255, 255, 0.3) 0%, transparent 70%);
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }

        .action-button:hover::before {
          width: 300px;
          height: 300px;
        }

        .action-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
        }

        .action-button.primary {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: white;
          border: none;
        }

        .action-button.primary:hover {
          background: linear-gradient(135deg, #2563eb, #1d4ed8);
          box-shadow: 0 8px 24px rgba(37, 99, 235, 0.4);
        }

        .action-button.pulse {
          animation: pulse 2s infinite;
        }

        .action-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        @keyframes pulse {
          0% {
            box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7);
          }
          70% {
            box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
          }
        }

        /* 전체 과정 모달 스타일 */
        .process-steps {
          position: relative;
          padding: 20px 0;
        }

        .process-step {
          position: relative;
          margin-bottom: 24px;
          padding-left: 60px;
        }

        .process-step:not(:last-child) .step-connector {
          position: absolute;
          left: 28px;
          top: 50px;
          width: 2px;
          height: calc(100% + 24px);
          background-color: #e5e7eb;
        }

        .process-step.completed:not(:last-child) .step-connector {
          background-color: #3b82f6;
        }

        .step-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px;
          background-color: #f9fafb;
          border-radius: 12px;
          border: 2px solid #e5e7eb;
          transition: all 0.3s ease;
        }

        .process-step.current .step-content {
          border-color: #3b82f6;
          background-color: #eff6ff;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }

        .process-step.completed .step-content {
          border-color: #10b981;
          background-color: #f0fdf4;
        }

        .step-header {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .step-icon {
          position: absolute;
          left: 0;
          width: 56px;
          height: 56px;
          background-color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 3px solid #e5e7eb;
          transition: all 0.3s ease;
        }

        .process-step.current .step-icon {
          border-color: #3b82f6;
          color: #3b82f6;
          background-color: #eff6ff;
        }

        .process-step.completed .step-icon {
          border-color: #10b981;
          color: #10b981;
          background-color: #f0fdf4;
        }

        .step-info h4 {
          margin: 0 0 4px 0;
          font-size: 16px;
          font-weight: 600;
          color: #111827;
        }

        .step-info p {
          margin: 0;
          font-size: 14px;
          color: #6b7280;
        }
      `}</style>
    </>
  );
};