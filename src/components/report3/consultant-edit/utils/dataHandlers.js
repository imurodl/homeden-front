/**
 * dataHandlers.js
 *-------------------------------------------------------------------------------------------
 * 데이터 처리 관련 함수들
 * ConsultantEditPanel에서 분리된 함수들
 *-------------------------------------------------------------------------------------------
 */

// 치료 계획 변경 처리
export const handleTreatmentPlanChange = (selItem, changeData, checkup3Data, setCheckup3Data, setHasChanges) => {
  if (!selItem || !changeData) return;

  // 기존 treatment_plan_final 데이터를 가져옴
  let treatmentPlanFinal = checkup3Data?.treatment_plan_final || [];

  // changeData가 배열이 아닌 경우 배열로 변환
  const newItems = Array.isArray(changeData) ? changeData : [changeData];

  // 선택된 항목의 코드와 일치하는 첫 번째 항목의 인덱스 찾기
  const firstIndex = treatmentPlanFinal.findIndex(
    (item) => item?.code === selItem?.code
  );

  // 해당 코드의 모든 항목 제거
  const filteredItems = treatmentPlanFinal.filter(
    (item) => item?.code !== selItem?.code
  );

  // 원래 위치에 새로운 항목들 삽입
  if (firstIndex !== -1) {
    // 원래 위치가 있었던 경우, 그 위치에 삽입
    treatmentPlanFinal = [
      ...filteredItems.slice(0, firstIndex),
      ...newItems,
      ...filteredItems.slice(firstIndex)
    ];
  } else {
    // 원래 위치가 없었던 경우 (새로 추가), 끝에 추가
    treatmentPlanFinal = [...filteredItems, ...newItems];
  }

  // 상태 업데이트
  setCheckup3Data({
    ...checkup3Data,
    treatment_plan_final: treatmentPlanFinal,
  });

  setHasChanges(true);
};

// 치료 계획 추가
export const handleAddTreatmentPlan = (selItem, checkup3Data, setCheckup3Data, setHasChanges) => {
  // 중복 체크
  const isDuplicate = checkup3Data?.treatment_plan_final?.some(
    (item) => item.code === selItem.code
  );

  if (isDuplicate) {
    return { success: false, message: "이미 추가된 치료항목입니다." };
  }

  // 기존 treatment_plan_final 데이터를 가져옴
  let treatmentPlanFinal = checkup3Data?.treatment_plan_final || [];

  // 새 항목 추가 (기본값 설정)
  const newItem = {
    ...selItem,
    part: null,
    select: 0,
    price: 0,
    option_code: null,
    option_name: null,
  };

  treatmentPlanFinal = [...treatmentPlanFinal, newItem];

  // 상태 업데이트
  setCheckup3Data({
    ...checkup3Data,
    treatment_plan_final: treatmentPlanFinal,
  });

  setHasChanges(true);
  return { success: true };
};

// 치료 계획 삭제
export const handleDeleteTreatmentPlan = (selItem, checkup3Data, setCheckup3Data, setHasChanges) => {
  if (!selItem) return;

  // 기존 treatment_plan_final 데이터를 가져옴
  let treatmentPlanFinal = checkup3Data?.treatment_plan_final || [];

  // 선택된 항목의 코드와 일치하는 항목들을 제외
  treatmentPlanFinal = treatmentPlanFinal.filter(
    (item) => item?.code !== selItem?.code
  );

  // 상태 업데이트
  setCheckup3Data({
    ...checkup3Data,
    treatment_plan_final: treatmentPlanFinal,
  });

  setHasChanges(true);
};

// 가격 변경 처리
export const handlePriceChange = (event, checkup3Data, setCheckup3Data, setHasChanges, setIsManualPriceEdit) => {
  const newPrice = event.target.value;
  setCheckup3Data({
    ...checkup3Data,
    treatment_plan_final_price: newPrice,
  });
  setHasChanges(true);
  setIsManualPriceEdit(true);
};

// 메모 변경 처리
export const handleMemoChange = (event, checkup3Data, setCheckup3Data, setHasChanges) => {
  const newMemo = event.target.value;
  setCheckup3Data({
    ...checkup3Data,
    consultant_memo: newMemo,
  });
  setHasChanges(true);
};

// 선택합계 기반 자동 최종가격 업데이트
export const updateFinalPriceFromSelectedTotal = (
  checkup3Data,
  setCheckup3Data,
  isManualPriceEdit,
  getTypeSelectPrice
) => {
  // 상담 완료 상태이거나 사용자가 수동으로 가격을 수정한 경우 자동 업데이트하지 않음
  if (checkup3Data?.consultant_status === 2 || isManualPriceEdit) {
    return;
  }

  const selectedTotalPrice = getTypeSelectPrice(checkup3Data?.treatment_plan_final);

  // 최종가격이 현재 선택합계와 다른 경우에만 업데이트
  if (checkup3Data?.treatment_plan_final_price !== selectedTotalPrice) {
    setCheckup3Data({
      ...checkup3Data,
      treatment_plan_final_price: selectedTotalPrice,
    });
  }
};

// 저장 처리
export const handleSave = async (
  putMethod,
  checkup3Data,
  treatmentItemType,
  determineAgreeContract,
  onRefresh,
  setMsg,
  setHasChanges
) => {
  try {
    // 저장 전 treatment_plan_final을 문자열로 변환
    const saveData = {
      ...checkup3Data,
      treatment_plan_final: JSON.stringify(checkup3Data?.treatment_plan_final || []),
      // ⚠️ 중요: agree_contract 필드는 절대 추가하지 마세요! ⚠️
      // agree_contract는 환자 앱에서만 업데이트되는 읽기 전용 필드입니다.
      // 병원 웹에서 이 필드를 전송하면 백엔드에서 "Unrecognized field" 에러가 발생합니다.
      // ❌ 절대 추가하면 안 됨: agree_contract: determineAgreeContract() 또는 agree_contract: 0
    };

    // 치료항목이 없는 경우
    if (!treatmentItemType || treatmentItemType.length === 0) {
      // 치료항목이 없어도 메모나 다른 정보는 저장 가능
      saveData.treatment_plan_final = JSON.stringify([]);
      saveData.treatment_plan_final_price = 0;
    }

    const result = await putMethod(saveData);

    if (result.success) {
      setHasChanges(false);
      onRefresh?.();
      return { success: true };
    } else {
      setMsg({
        visible: true,
        title: "저장 실패",
        msg: result.message || "저장 중 오류가 발생했습니다.",
      });
      return { success: false };
    }
  } catch (error) {
    console.error("저장 오류:", error);
    setMsg({
      visible: true,
      title: "저장 실패",
      msg: "저장 중 오류가 발생했습니다.",
    });
    return { success: false };
  }
};