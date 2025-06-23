/**
 * useConfig.js
 *-------------------------------------------------------------------------------------------
 * 병원 설정 관련 커스텀 훅
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';

export const useConfig = (selectHospital) => {
  const [config, setConfig] = React.useState({});
  const [consultantMessages, setConsultantMessages] = React.useState([]);

  // 병원 설정 파싱
  React.useEffect(() => {
    if (selectHospital?.config) {
      try {
        const parsedConfig = JSON.parse(selectHospital?.config);
        setConfig(parsedConfig);
      } catch (error) {
        console.error("병원 설정 파싱 오류:", error);
        setConfig({});
      }
    }
  }, [selectHospital?.config]);

  // 상담 메시지 설정
  React.useEffect(() => {
    const messages = [];
    
    if (config?.consultant_message1_enabled && config?.consultant_message1) {
      messages.push(config.consultant_message1);
    }
    if (config?.consultant_message2_enabled && config?.consultant_message2) {
      messages.push(config.consultant_message2);
    }
    if (config?.consultant_message3_enabled && config?.consultant_message3) {
      messages.push(config.consultant_message3);
    }
    
    setConsultantMessages(messages);
  }, [config]);

  // 계약 주의사항 설정
  const contractualPrecautionsConfig = React.useMemo(() => {
    return {
      enabled: config?.contractual_precautions_enabled || false,
      content: config?.contractual_precautions || "",
    };
  }, [config]);

  return {
    config,
    consultantMessages,
    contractualPrecautionsConfig
  };
};