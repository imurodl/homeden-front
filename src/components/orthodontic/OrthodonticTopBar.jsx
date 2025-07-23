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
import { Switch } from "@progress/kendo-react-inputs";

import {
  usePut,
  usePost,
  getFormatDate,
  BadgeSpan,
  useLoginInfoStore,
} from "libs";
import { clearOrthodonticDiaryMemory, getPatientIdFromSession } from "libs/utils/orthodonticDiaryUtils";
import 'styles/OrthodonticDiary.scss';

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
    sendToPatient,
    onSendToPatientChange,
    hasPhotos = false,  // 사진 업로드 여부
    isEditMode = false,  // 수정 모드 여부
  } = props;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { loginInfo } = useLoginInfoStore();
  const [msg, setMsg] = React.useState({ visible: false });
  const [showConfirmDialog, setShowConfirmDialog] = React.useState(false);
  const [pendingAction, setPendingAction] = React.useState(null);
  const [showProcessOverview, setShowProcessOverview] = React.useState(false);
  
  // sessionStorage에서 환자 정보 가져오기
  const [patientInfo, setPatientInfo] = React.useState({
    patient_name: "홍길동",
    patient_birthdate: "1999-04-01",
    orthodontic_start_date: "2025-06-10"
  });
  
  React.useEffect(() => {
    const storedPatient = sessionStorage.getItem('orthodontic_diary_patient');
    if (storedPatient) {
      const parsedPatient = JSON.parse(storedPatient);
      setPatientInfo({
        patient_name: parsedPatient.child_name || parsedPatient.patient_name || parsedPatient.parent_name || "홍길동",
        patient_birthdate: parsedPatient.patient_birthday || parsedPatient.child_birthday || "1999-04-01",
        orthodontic_start_date: parsedPatient.start_date || "2025-06-10"
      });
    }
  }, []);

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
  const handleSendToPatient = async () => {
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

  /* 상태별 CSS 클래스 생성 */
  const getStatusBadgeClass = () => {
    const status = diaryData?.checkup_status || 0;
    switch(status) {
      case 0: // 신청
        return 'status-badge status-application';
      case 1: // 작성중
        return 'status-badge status-in-progress';
      case 2: // 전송완료
        return 'status-badge status-completed';
      default:
        return 'status-badge';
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
          <p className="dialog-confirm-text">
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
          <div className="process-overview-content">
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

      <AppBar className="orthodontic-topbar">
        <div className="topbar-container">
          {/* 왼쪽: 환자 정보 및 진행 상태 */}
          <div className="topbar-left">
            {/* 회차 표시 */}
            <div className="round-badge">
              {diaryData?.times || 1}회차
            </div>

            {/* 환자 정보 */}
            <div className="patient-info">
              <span className="patient-name">
                {patientInfo.patient_name}
              </span>
              <span className="patient-birthdate">
                {patientInfo.patient_birthdate ? patientInfo.patient_birthdate.slice(2).replace(/-/g, '.') : ''}
              </span>
            </div>

            {/* 구분선 */}
            <div className="divider"></div>

            {/* 치료시작일 */}
            <div className="treatment-date">
              치료시작일: {patientInfo.orthodontic_start_date ? patientInfo.orthodontic_start_date.slice(2).replace(/-/g, '.') : ''}
            </div>
          </div>

          {/* 중앙: 단계 표시 */}
          <div className="topbar-center">
              <div className={`step-pill ${step === 'upload' ? 'active' : diaryData?.checkup_status > 0 ? 'completed' : 'pending'}`}>
                사진 업로드
              </div>
              <SvgIcon icon={chevronRightIcon} size="medium" className="step-arrow" />
              <div className={`step-pill ${step === 'checkup' ? 'active' : (step === 'compare' || step === 'complete') ? 'completed' : 'pending'}`}>
                AI 검진
              </div>
              <SvgIcon icon={chevronRightIcon} size="medium" className="step-arrow" />
              <div className={`step-pill ${step === 'compare' ? 'active' : (step === 'summary' || step === 'complete') ? 'completed' : 'pending'}`}>
                비교/코멘트
              </div>
              <SvgIcon icon={chevronRightIcon} size="medium" className="step-arrow" />
              <div className={`step-pill ${step === 'summary' ? 'active' : step === 'complete' ? 'completed' : 'pending'}`}>
                최종 확인
              </div>
          </div>

          {/* 오른쪽: 액션 버튼 */}
          <div className="topbar-right">
            {/* 단계별 버튼 */}
            {step === 'upload' && (
              <>
                <Button
                  onClick={() => {
                    // 먼저 환자 ID 저장
                    const patientId = getPatientIdFromSession(diaryData);
                    
                    // 메모리 클리어
                    clearOrthodonticDiaryMemory(diaryData?.id);
                    
                    if (patientId) {
                      navigate(`/main/orthodontic-diary-dashboard/${patientId}`);
                    } else {
                      // 환자 ID가 없으면 교정일기 목록으로
                      navigate('/main/orthodontic-diary');
                    }
                  }}
                  fillMode="outline"
                  className="action-button"
                >
                  작성 취소
                </Button>
                <Button
                  onClick={() => {
                    // 사진이 없으면 동작하지 않음
                    if (!hasPhotos) {
                      return;
                    }
                    
                    // onAIDetection prop 호출 (OrthodonticDiaryUpload에서 전달)
                    if (props.onAIDetection) {
                      props.onAIDetection();
                    }
                  }}
                  themeColor="primary"
                  className="action-button primary"
                  disabled={!hasPhotos}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: '8px' }}>
                    <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" 
                      stroke="currentColor" 
                      strokeWidth="2" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                    />
                  </svg>
                  AI 검진
                </Button>
              </>
            )}

            {step === 'checkup' && (
              <>
                <Button
                  onClick={() => {
                    // 먼저 환자 ID 저장
                    const patientId = getPatientIdFromSession(diaryData);
                    
                    // 메모리 클리어
                    clearOrthodonticDiaryMemory(diaryData?.id);
                    
                    if (patientId) {
                      navigate(`/main/orthodontic-diary-dashboard/${patientId}`);
                    } else {
                      // 환자 ID가 없으면 교정일기 목록으로
                      navigate('/main/orthodontic-diary');
                    }
                  }}
                  fillMode="outline"
                  className="action-button"
                >
                  작성 취소
                </Button>
                <Button
                  onClick={() => handleNavigationWithConfirm(goToUpload)}
                  fillMode="outline"
                  className="action-button"
                >
                  <SvgIcon icon={arrowLeftIcon} size="small" />
                  <span className="icon-text-left">이전 단계</span>
                </Button>
                <Button
                  onClick={() => handleNavigationWithConfirm(goToCompare)}
                  themeColor="primary"
                  className="action-button primary"
                >
                  <span className="icon-text-right">비교 페이지</span>
                  <SvgIcon icon={chevronRightIcon} size="small" />
                </Button>
              </>
            )}

            {step === 'compare' && (
              <>
                <Button
                  onClick={() => {
                    // 먼저 환자 ID 저장
                    const patientId = getPatientIdFromSession(diaryData);
                    
                    // 메모리 클리어
                    clearOrthodonticDiaryMemory(diaryData?.id);
                    
                    if (patientId) {
                      navigate(`/main/orthodontic-diary-dashboard/${patientId}`);
                    } else {
                      // 환자 ID가 없으면 교정일기 목록으로
                      navigate('/main/orthodontic-diary');
                    }
                  }}
                  fillMode="outline"
                  className="action-button"
                >
                  작성 취소
                </Button>
                {!isEditMode && (
                  <Button
                    onClick={() => navigate(`/main/orthodontic-diary-checkup/${diaryData?.id}`)}
                    fillMode="outline"
                    className="action-button"
                  >
                    <SvgIcon icon={arrowLeftIcon} size="small" />
                    <span className="icon-text-left">이전 단계</span>
                  </Button>
                )}
                <Button
                  onClick={() => {
                    // 저장 후 다음 페이지로 이동
                    if (onSave) {
                      onSave(); // 데이터 저장
                    }
                    navigate(`/main/orthodontic-diary-summary/${diaryData?.id}`);
                  }}
                  themeColor="primary"
                  className="action-button primary"
                >
                  <span className="icon-text-right">다음</span>
                  <SvgIcon icon={chevronRightIcon} size="small" />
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
                <span className="icon-text-left">목록으로</span>
              </Button>
            )}

            {step === 'summary' && (
              <>
                {/* 환자 전송 여부 토글 */}
                <div className="send-toggle-container">
                  <span className="toggle-label">
                    환자 전송
                  </span>
                  <Switch
                    checked={sendToPatient}
                    onChange={(e) => onSendToPatientChange?.(e.value)}
                    onLabel="전송"
                    offLabel="미전송"
                    size="medium"
                  />
                </div>
                
                <div className="divider"></div>
                
                <Button
                  onClick={() => {
                    // 먼저 환자 ID 저장
                    const patientId = getPatientIdFromSession(diaryData);
                    
                    // 메모리 클리어
                    clearOrthodonticDiaryMemory(diaryData?.id);
                    
                    if (patientId) {
                      navigate(`/main/orthodontic-diary-dashboard/${patientId}`);
                    } else {
                      // 환자 ID가 없으면 교정일기 목록으로
                      navigate('/main/orthodontic-diary');
                    }
                  }}
                  fillMode="outline"
                  className="action-button"
                >
                  작성 취소
                </Button>
                <Button
                  onClick={(e) => {
                    e.preventDefault();
                    // 약간의 지연을 주어 상태가 정리될 시간을 줌
                    setTimeout(() => {
                      navigate(`/main/orthodontic-diary-compare/${diaryData?.id}`);
                    }, 100);
                  }}
                  fillMode="outline"
                  className="action-button"
                >
                  <SvgIcon icon={arrowLeftIcon} size="small" />
                  <span className="icon-text-left">이전</span>
                </Button>
                <Button
                  onClick={onSave}
                  themeColor="primary"
                  className="action-button primary"
                >
                  <SvgIcon icon={saveIcon} size="small" />
                  <span className="icon-text-left">저장</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </AppBar>
    </>
  );
};