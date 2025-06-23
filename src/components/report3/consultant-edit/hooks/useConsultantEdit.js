/**
 * useConsultantEdit.js
 *-------------------------------------------------------------------------------------------
 * ConsultantEditPanel에서 사용하는 커스텀 훅
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { 
  parseTreatmentPlanData, 
  getCurrentTreatmentItems,
  getTypeItems as getTypeItemsUtil,
  getTypeItemSelectCount as getTypeItemSelectCountUtil,
  getDetectionCount as getDetectionCountUtil,
  getTypeSelectPrice,
  determineAgreeContract as determineAgreeContractUtil,
  updateFinalPriceFromSelectedTotal as updateFinalPriceUtil
} from '../utils';

export const useConsultantEdit = (checkup3Data, treatmentItemList, setCheckup3Data) => {
  const [treatmentItemType, setTreatmentItemType] = React.useState([]);
  const [popupShow, setPopupShow] = React.useState([]);
  const [isEditPrice, setIsEditPrice] = React.useState(false);
  const [hasChanges, setHasChanges] = React.useState(false);
  const [isManualPriceEdit, setIsManualPriceEdit] = React.useState(false);
  const [currentTreatmentItem, setCurrentTreatmentItem] = React.useState([]);

  // 치료 계획 데이터 초기화
  React.useEffect(() => {
    if (checkup3Data?.treatment_plan_final_str && treatmentItemList) {
      const parsedData = parseTreatmentPlanData(
        checkup3Data.treatment_plan_final_str, 
        treatmentItemList
      );
      setTreatmentItemType(parsedData);

      // treatment_plan_final 배열 설정
      if (checkup3Data?.treatment_plan_final_str) {
        try {
          const treatmentPlanFinal = JSON.parse(checkup3Data.treatment_plan_final_str);
          setCheckup3Data({
            ...checkup3Data,
            treatment_plan_final: treatmentPlanFinal,
          });
        } catch (e) {
          console.error("treatment_plan_final 파싱 오류:", e);
        }
      }
    }
  }, [checkup3Data?.treatment_plan_final_str, treatmentItemList]);

  // treatment_plan_final에서 고유한 치료 항목 목록 생성 (순서 유지)
  const updateTreatmentItemType = React.useCallback(() => {
    if (checkup3Data?.treatment_plan_final && treatmentItemList) {
      // name 기준으로 중복 제거 (code와 ai_key가 같아도 하나의 타입으로 표시)
      const seen = new Set();
      const uniqueItems = [];
      
      checkup3Data.treatment_plan_final.forEach((item) => {
        const key = item.name; // name 기준으로 중복 체크
        if (!seen.has(key) && item.name && item.code && item.ai_key) {
          seen.add(key);
          const matchedItem = treatmentItemList.find(
            (treatmentItem) => treatmentItem.code === item.code
          );
          
          // part가 있는 항목들의 개수 계산
          const count = checkup3Data.treatment_plan_final.filter(
            x => x.name === item.name && x.part && x.part !== 0
          ).length;
          
          uniqueItems.push({
            ...item,
            type: matchedItem?.type ?? 99,
            is_checkup: matchedItem?.is_checkup ?? 0,
            count: count
          });
        }
      });

      setTreatmentItemType(uniqueItems);
    }
  }, [checkup3Data?.treatment_plan_final, treatmentItemList]);

  // treatment_plan_final 변경시 treatmentItemType 업데이트
  React.useEffect(() => {
    // 초기 로드가 아닌 경우에만 실행
    if (!checkup3Data?.treatment_plan_final_str) {
      updateTreatmentItemType();
    }
  }, [checkup3Data?.treatment_plan_final, updateTreatmentItemType]);

  // 현재 치료항목 리스트 업데이트
  React.useEffect(() => {
    if (treatmentItemList && treatmentItemType) {
      const items = getCurrentTreatmentItems(treatmentItemList, treatmentItemType);
      setCurrentTreatmentItem(items);
    }
  }, [treatmentItemList, treatmentItemType]);

  // 팝업 토글
  const togglePopup = (index, type) => {
    setPopupShow((prev) => {
      const newPopupShow = [...prev];
      if (!newPopupShow[index]) {
        newPopupShow[index] = {};
      }
      // 해당 타입의 팝업 토글
      newPopupShow[index][type] = !newPopupShow[index][type];
      // 다른 타입의 팝업은 닫기
      const otherType = type === 'tooth' ? 'option' : 'tooth';
      newPopupShow[index][otherType] = false;
      return newPopupShow;
    });
  };

  // 유틸리티 함수들을 컴포넌트에 맞게 바인딩
  const getTypeItems = React.useCallback(
    (selItem) => getTypeItemsUtil(selItem, checkup3Data?.treatment_plan_final),
    [checkup3Data?.treatment_plan_final]
  );

  const getTypeItemSelectCount = React.useCallback(
    (selItem) => getTypeItemSelectCountUtil(selItem, checkup3Data?.treatment_plan_final),
    [checkup3Data?.treatment_plan_final]
  );

  const getDetectionCount = React.useCallback(
    (selItem) => getDetectionCountUtil(selItem, checkup3Data?.checkup_result),
    [checkup3Data?.checkup_result]
  );

  const determineAgreeContract = React.useCallback(
    () => determineAgreeContractUtil(checkup3Data?.treatment_plan_final),
    [checkup3Data?.treatment_plan_final]
  );

  // 선택합계 계산
  const selectedTotalPrice = React.useMemo(() => {
    return getTypeSelectPrice(checkup3Data?.treatment_plan_final) || 0;
  }, [checkup3Data?.treatment_plan_final]);

  // 자동 가격 업데이트
  const updateFinalPriceFromSelectedTotal = React.useCallback(() => {
    updateFinalPriceUtil(
      checkup3Data,
      setCheckup3Data,
      isManualPriceEdit,
      getTypeSelectPrice
    );
  }, [checkup3Data, setCheckup3Data, isManualPriceEdit]);

  // 가격 편집 토글
  const togglePriceEdit = () => {
    setIsEditPrice(!isEditPrice);
  };

  return {
    treatmentItemType,
    setTreatmentItemType,
    popupShow,
    setPopupShow,
    isEditPrice,
    setIsEditPrice,
    hasChanges,
    setHasChanges,
    isManualPriceEdit,
    setIsManualPriceEdit,
    currentTreatmentItem,
    togglePopup,
    getTypeItems,
    getTypeItemSelectCount,
    getDetectionCount,
    selectedTotalPrice,
    determineAgreeContract,
    updateFinalPriceFromSelectedTotal,
    togglePriceEdit,
    updateTreatmentItemType
  };
};