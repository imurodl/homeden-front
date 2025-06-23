/**
 * InfoPanelsSection
 *-------------------------------------------------------------------------------------------
 * 정보 패널 섹션 (계약서, 문서, 치료일정, 수납일정)
 * ConsultantEditPanel에서 분리된 컴포넌트
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import { 
  ContractualPrecautionsEditor,
  DocumentListEditor,
  TreatmentSchedulePanel,
  PaymentSchedulePanel
} from "./index";

export const InfoPanelsSection = React.memo((props) => {
  const {
    isMobile,
    isTablet,
    contractualPrecautionsConfig,
    checkup3Data,
    treatmentSchedule,
    setTreatmentSchedule,
    paymentSchedule,
    setPaymentSchedule,
    hasMissingTreatmentInfo,
    setHasMissingTreatmentInfo,
    hasMissingPaymentInfo,
    setHasMissingPaymentInfo
  } = props;

  // 모바일에서는 탭 형태로 표시
  if (isMobile) {
    return (
      <div className="info-panels-mobile">
        <div className="info-panel-tabs">
          {/* 탭 구현 필요 */}
          <ContractualPrecautionsEditor
            config={contractualPrecautionsConfig}
            data={checkup3Data}
          />
          <DocumentListEditor data={checkup3Data} />
          <TreatmentSchedulePanel
            treatmentSchedule={treatmentSchedule}
            setTreatmentSchedule={setTreatmentSchedule}
            setHasMissingTreatmentInfo={setHasMissingTreatmentInfo}
          />
          <PaymentSchedulePanel
            treatmentSchedule={treatmentSchedule}
            paymentSchedule={paymentSchedule}
            setPaymentSchedule={setPaymentSchedule}
            setHasMissingPaymentInfo={setHasMissingPaymentInfo}
          />
        </div>
      </div>
    );
  }

  // 태블릿에서는 2열로 표시
  if (isTablet) {
    return (
      <div className="info-panels-tablet" style={{ 
        display: 'grid', 
        gridTemplateColumns: '1fr', 
        gap: '12px',
        height: '100%'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <ContractualPrecautionsEditor
            config={contractualPrecautionsConfig}
            data={checkup3Data}
          />
          <DocumentListEditor data={checkup3Data} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <TreatmentSchedulePanel
            treatmentSchedule={treatmentSchedule}
            setTreatmentSchedule={setTreatmentSchedule}
            setHasMissingTreatmentInfo={setHasMissingTreatmentInfo}
          />
          <PaymentSchedulePanel
            treatmentSchedule={treatmentSchedule}
            paymentSchedule={paymentSchedule}
            setPaymentSchedule={setPaymentSchedule}
            setHasMissingPaymentInfo={setHasMissingPaymentInfo}
          />
        </div>
      </div>
    );
  }

  // 데스크톱에서는 2x2 그리드로 표시
  return (
    <div className="info-panels-desktop" style={{ 
      display: 'grid', 
      gridTemplateColumns: '1fr 1fr', 
      gridTemplateRows: '1fr 1fr',
      gap: '12px',
      height: '100%'
    }}>
      <ContractualPrecautionsEditor
        config={contractualPrecautionsConfig}
        data={checkup3Data}
      />
      <DocumentListEditor data={checkup3Data} />
      <TreatmentSchedulePanel
        treatmentSchedule={treatmentSchedule}
        setTreatmentSchedule={setTreatmentSchedule}
        setHasMissingTreatmentInfo={setHasMissingTreatmentInfo}
      />
      <PaymentSchedulePanel
        treatmentSchedule={treatmentSchedule}
        paymentSchedule={paymentSchedule}
        setPaymentSchedule={setPaymentSchedule}
        setHasMissingPaymentInfo={setHasMissingPaymentInfo}
      />
    </div>
  );
});