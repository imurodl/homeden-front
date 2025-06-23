/**
 * treatmentUtils.js
 *-------------------------------------------------------------------------------------------
 * 치료 계획 관련 유틸리티 함수들
 * ConsultantEditPanel에서 분리된 함수들
 *-------------------------------------------------------------------------------------------
 */
import Enumerable from "linq";
import { DRAW_INFO_ITEMS } from "data/defineDatas";

// 치료 항목 타입별 그룹핑
export const getTypeItems = (selItem, treatmentPlanFinal) => {
  if (selItem && treatmentPlanFinal) {
    // 코드가 일치하는 항목만 필터링
    const items = treatmentPlanFinal.filter(
      (item) => item?.code === selItem?.code
    );
    // 항목이 있으면 그대로 반환, 없으면 기본 구조로 된 빈 항목을 반환
    return items.length > 0 ? items : [];
  }
  return [];
};

// 선택된 치료 항목 개수 계산
export const getTypeItemSelectCount = (selItem, treatmentPlanFinal) => {
  if (selItem && treatmentPlanFinal) {
    // 코드가 일치하고 select가 1인 항목의 개수 반환
    return treatmentPlanFinal.filter(
      (item) => item?.code === selItem?.code && Number(item?.select) === 1
    ).length;
  }
  return 0;
};

// 이미지에서 검출된 항목 개수 가져오기
export const getDetectionCount = (selItem, checkupResult) => {
  if (!selItem?.ai_key || !checkupResult) return 0;
  
  let totalCount = 0;
  // 모든 이미지에서 해당 항목의 검출 개수 합산
  Object.values(checkupResult).forEach(imageData => {
    if (imageData && imageData[selItem.ai_key]) {
      totalCount += Array.isArray(imageData[selItem.ai_key]) ? imageData[selItem.ai_key].length : 0;
    }
  });
  
  return totalCount;
};

// 치료 항목 전체 가격 계산
export const getTypePrice = (items) => {
  if (items) {
    return items.reduce((acc, item) => acc + item?.price, 0) ?? 0;
  } else {
    return 0;
  }
};

// 선택된 치료 항목 가격 계산
export const getTypeSelectPrice = (items) => {
  //select가 1인 아이템만 조회
  if (items) {
    return (
      items.reduce(
        (acc, item) => acc + item?.price * Number(item?.select),
        0
      ) ?? 0
    );
  } else {
    return 0;
  }
};

// 동의여부 자동 결정
export const determineAgreeContract = (treatmentPlanFinal) => {
  // 전체합계와 선택합계 계산
  const totalPrice = getTypePrice(treatmentPlanFinal);
  const selectedPrice = getTypeSelectPrice(treatmentPlanFinal);

  // 동의여부 결정
  let agreeContractValue = 0; // 기본값: 미동의

  if (selectedPrice > 0) {
    if (totalPrice === selectedPrice) {
      agreeContractValue = 2; // 전체동의
    } else {
      agreeContractValue = 1; // 부분동의
    }
  } else {
    agreeContractValue = 0; // 선택합계가 0이면 미동의
  }

  return agreeContractValue;
};

// 치료 계획 데이터 파싱 (순서 유지)
export const parseTreatmentPlanData = (treatmentPlanFinalString, treatmentItemList) => {
  if (!treatmentPlanFinalString) return [];
  
  try {
    const treatmentPlanFinal = JSON.parse(treatmentPlanFinalString);
    
    // 중복 제거: 동일한 code와 ai_key를 가진 항목 중 part가 가장 작은 것만 선택
    // 원본 배열의 순서를 유지하기 위해 인덱스 정보 추가
    const uniqueMap = new Map();
    const indexMap = new Map(); // 첫 등장 인덱스 저장
    
    treatmentPlanFinal.forEach((item, index) => {
      if (item.code && item.ai_key) {
        const key = `${item.code}_${item.ai_key}`;
        
        // 첫 등장시 인덱스 저장
        if (!indexMap.has(key)) {
          indexMap.set(key, index);
        }
        
        // 기존 항목이 없거나, 있어도 part가 더 작은 경우 업데이트
        if (!uniqueMap.has(key) || (item.part || 0) < (uniqueMap.get(key).part || 0)) {
          uniqueMap.set(key, item);
        }
      }
    });

    // Map을 배열로 변환하고 원본 순서대로 정렬
    const sortedItems = Array.from(uniqueMap.entries())
      .sort((a, b) => indexMap.get(a[0]) - indexMap.get(b[0]))
      .map(([key, item]) => item);

    // 치료 항목 리스트에서 code로 매칭하여 type 정보 추가
    const enrichedData = sortedItems.map((item) => {
      const matchedItem = treatmentItemList.find(
        (treatmentItem) => treatmentItem.code === item.code
      );
      return {
        ...item,
        type: matchedItem?.type ?? 99,
        is_checkup: matchedItem?.is_checkup ?? 0,
      };
    });

    // 추가한 순서 그대로 반환 (정렬하지 않음)
    return enrichedData;
  } catch (error) {
    console.error("치료 계획 데이터 파싱 오류:", error);
    return [];
  }
};

// 현재 표시할 치료항목 리스트 필터링
export const getCurrentTreatmentItems = (treatmentItemList, treatmentItemType) => {
  if (!treatmentItemList || !treatmentItemType) return [];
  
  // 이미 추가된 치료항목의 코드 목록
  const addedCodes = treatmentItemType.map(item => item.code);
  
  // 아직 추가되지 않은 치료항목만 필터링
  const availableItems = treatmentItemList.filter(
    item => !addedCodes.includes(item.code)
  );
  
  // 비활성화된 항목 표시를 위해 이미 추가된 항목도 포함하되 disabled 플래그 추가
  const allItems = treatmentItemList.map(item => ({
    ...item,
    disabled: addedCodes.includes(item.code)
  }));
  
  return allItems;
};