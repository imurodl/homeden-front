/**
 * ConsultantEditPanel
 *-------------------------------------------------------------------------------------------
 * 상담 내용 편집 패널
 * 변경사항 감지 및 저장 기능 제공
 *-------------------------------------------------------------------------------------------
 */
import React, { useRef } from "react";
import Enumerable from "linq";
import {
  Card,
  CardTitle,
  CardBody,
  CardHeader,
  CardSubtitle,
  CardFooter,
} from "@progress/kendo-react-layout";
import { Button } from "@progress/kendo-react-buttons";
import { playSmIcon, videoExternalIcon } from "@progress/kendo-svg-icons";
import { Popup } from "@progress/kendo-react-popup";
import { TextArea, NumericTextBox } from "@progress/kendo-react-inputs";
import { Grid, GridColumn } from "@progress/kendo-react-grid";
import { useQueryClient } from "@tanstack/react-query";

import {
  ToothTopBottomSelectPanel,
  ToothTotalSelectPanel,
  TopBottomAreaImage,
  TotalAreaImage,
  ToothImage,
} from "components/report3/Checkup3Common";

import {
  useCheckup3DataStore,
  useTreatmentItemListStore,
  useTreatmentOptionListStore,
} from "components/report3/useCheckup3Stores";

import {
  convertKoreanPrice,
  useSelectHospitalStore,
  usePut,
} from "libs";

import { 
  ToothSelectionPopup, 
  ConsultantToothSelectPanel,
  TreatmentPlanItems,
  TreatmentItemDisplay,
  TreatmentInfoPanel,
  ContractualPrecautionsEditor,
  DocumentListEditor,
  TreatmentSchedulePanel,
  PaymentSchedulePanel,
  TreatmentItemInfo,
  ConsultantMessagePanel
} from "./consultant-edit";
import { TabStrip, TabStripTab } from '@progress/kendo-react-layout';
import { DRAW_INFO_ITEMS } from "data/defineDatas";
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { minusOutlineIcon, plusIcon } from '@progress/kendo-svg-icons';

// 치료항목 연관성 매핑 (ai_key 기준)
const TREATMENT_RELATIONS = {
  'crown': ['endo', 'core'],      // 크라운 → 신경치료, 코어
  'implant': ['bone_graft']       // 임플란트 → 뼈이식
};

//치료아이템 수정 판넬
export const ConsultantEditPanel = React.memo((props) => {
  const { onChangeDetected } = props;
  const { checkup3Data, setCheckup3Data } = useCheckup3DataStore(); //작업 원내검진 데이터
  const { treatmentItemList } = useTreatmentItemListStore(); //치료 항목 리스트
  const { treatmentOptionList } = useTreatmentOptionListStore(); //치료 옵션 리스트
  const { selectHospital } = useSelectHospitalStore(); //선택 작업 의료기관
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({ visible: false });
  const [treatmentItemType, setTreatmentItemType] = React.useState([]);
  const [config, setConfig] = React.useState({});
  
  // API 호출을 위한 mutation
  const { mutate: updateConsultant } = usePut(
    [`updateCheckup3Consultant`],
    [],
    0,
    (data) => {
      if (data?.success && data?.code === "0000") {
        queryClient.invalidateQueries(["checkup3Data"]);
      } else {
        console.error("상담 데이터 저장 실패:", data?.message);
      }
    },
    (error) => {
      console.error("상담 데이터 저장 오류:", error);
    }
  );
  const [popupShow, setPopupShow] = React.useState([]);
  const [consultantMessages, setConsultantMessages] = React.useState([]);
  const itemRefs = useRef([]);
  const [openTreatmentItemInfo, setOpenTreatmentItemInfo] = React.useState({
    visible: false,
    data: null,
  });
  const [isEditPrice, setIsEditPrice] = React.useState(false); // 가격 수정 모드 상태 추가
  const [hasChanges, setHasChanges] = React.useState(false); // 변경사항 감지 상태 추가
  const [isManualPriceEdit, setIsManualPriceEdit] = React.useState(false); // 사용자 수동 가격 수정 추적 상태 추가
  const [currentTreatmentItem, setCurrentTreatmentItem] = React.useState([]); // 드롭다운에 표시할 치료항목 리스트
  const [showPrices, setShowPrices] = React.useState(false); // 가격 표시/숨김 상태
  const [selectedTab, setSelectedTab] = React.useState(0); // 탭 선택 상태

  // 반응형 디자인을 위한 상태 추가
  const [isMobile, setIsMobile] = React.useState(false);
  const [isTablet, setIsTablet] = React.useState(false);

  // 화면 크기 감지
  React.useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 576);
      setIsTablet(width > 576 && width <= 992);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  /* 계약상 주의사항 설정 가져오기 */
  const contractualPrecautionsConfig = React.useMemo(() => {
    if (selectHospital?.config && selectHospital.config.contractual_precautions) {
      return JSON.parse(selectHospital.config.contractual_precautions);
    }
    return {};
  }, [selectHospital]);

  /* 초기 데이터 설정 - 치료 유형 */
  React.useEffect(() => {
    if (
      checkup3Data?.treatment_plan_final &&
      checkup3Data?.treatment_plan_final?.length > 0
    ) {
      const itemData = Enumerable.from(checkup3Data?.treatment_plan_final)
        .groupBy((s) => s?.code)
        .select((s) => ({
          code: s.key(),
          type: s.first()?.type,
          name: s.first()?.name,
          ai_key: s.first()?.ai_key,
          count: s.count(),
        }))
        .toArray();
      setTreatmentItemType(itemData);
    } else {
      setTreatmentItemType([]);
    }
  }, [checkup3Data?.treatment_plan_final]);

  /* 상담 전달사항 데이터 매핑 */
  React.useEffect(() => {
    let consultantCheck = [];
    if (
      checkup3Data?.consultant_messages?.consultant_check_items &&
      checkup3Data?.consultant_messages?.consultant_check_items?.length > 0
    ) {
      consultantCheck = checkup3Data?.consultant_messages?.consultant_check_items;
    }
    if (
      checkup3Data?.consultant_messages?.consultant_boilerplate_texts &&
      checkup3Data?.consultant_messages?.consultant_boilerplate_texts?.length > 0
    ) {
      consultantCheck = consultantCheck.concat(
        checkup3Data?.consultant_messages?.consultant_boilerplate_texts
      );
    }
    setConsultantMessages(consultantCheck);
  }, [checkup3Data?.consultant_messages]);

  /* 문진 데이터 가져오기 */
  React.useEffect(() => {
    if (selectHospital?.config) {
      try {
        const parsedConfig = JSON.parse(selectHospital?.config);
        setConfig(parsedConfig);
      } catch (error) {
        console.error("Error parsing selectHospital.config:", error);
      }
    }
  }, [selectHospital]);

  /* 치료 항목 리스트 설정 (AI 항목 + 추가 항목) */
  React.useEffect(() => {
    if (!treatmentItemList || treatmentItemList.length === 0) {
      setCurrentTreatmentItem([]);
      return;
    }

    // 현재 등록된 치료항목 코드 목록
    const currentCodes = treatmentItemType.map(item => item.code);
    
    // AI 검진 항목 (DRAW_INFO_ITEMS에 속하는 항목들)
    const aiItems = treatmentItemList.filter(item => 
      DRAW_INFO_ITEMS.includes(item.ai_key)
    );
    
    // 추가 가능한 항목들 (현재 등록되지 않은 항목)
    const additionalItems = treatmentItemList.filter(item => 
      !currentCodes.includes(item.code)
    );
    
    // 이미 등록된 항목들 중 AI 항목들은 표시 (disabled 처리)
    const registeredAiItems = aiItems
      .filter(item => currentCodes.includes(item.code))
      .map(item => ({
        ...item,
        name: `${item.name} (이미 추가됨)`,
        disabled: true
      }));
    
    // 등록되지 않은 AI 항목들
    const unregisteredAiItems = aiItems
      .filter(item => !currentCodes.includes(item.code));
    
    // 최종 리스트 구성: 추가 가능한 항목들을 먼저, 이미 추가된 항목들은 나중에
    const finalList = [
      ...unregisteredAiItems,
      ...additionalItems.filter(item => !DRAW_INFO_ITEMS.includes(item.ai_key)),
      ...registeredAiItems
    ].sort((a, b) => {
      // disabled 항목은 뒤로
      if (a.disabled && !b.disabled) return 1;
      if (!a.disabled && b.disabled) return -1;
      // 같은 그룹 내에서는 이름 순
      return a.name.localeCompare(b.name);
    });
    
    setCurrentTreatmentItem(finalList);
  }, [treatmentItemList, treatmentItemType]);

  /* 치료계획 추가 */
  const addTreatmentPlan = React.useCallback((item) => {
    if (!item || !item.code) return;
    
    // 이미 존재하는지 확인
    const exists = treatmentItemType.some(t => t.code === item.code);
    if (exists) {
      setMsg({
        visible: true,
        title: "치료항목 추가",
        msg: "이미 추가된 치료항목입니다.",
      });
      return;
    }
    
    // 새 치료항목 타입 추가
    const newTreatmentItemType = [...treatmentItemType, {
      code: item.code,
      type: item.type,
      name: item.name,
      ai_key: item.ai_key,
      count: 0,
    }];
    
    setTreatmentItemType(newTreatmentItemType);
    
    // 변경사항 감지
    setHasChanges(true);
    
    // 성공 메시지
    setMsg({
      visible: true,
      title: "치료항목 추가",
      msg: `${item.name} 항목이 추가되었습니다.`,
      isSuccess: true,
    });
  }, [treatmentItemType]);

  /* 코드에 해당하는 치료 항목들의 선택된 가격 */
  const getTypeSelectPrice = React.useCallback((items) => {
    if (!items || items.length === 0) return 0;
    return (
      items.reduce(
        (acc, item) =>
          acc + (item?.price || 0) * (Number(item?.select) || 0),
        0
      ) || 0
    );
  }, []);

  /* 치료계획 삭제 */
  const deleteTreatmentPlan = React.useCallback((item) => {
    // AI 검진 항목도 삭제 가능하도록 변경 (주석 처리)
    /*
    if (DRAW_INFO_ITEMS.includes(item?.ai_key)) {
      setMsg({
        visible: true,
        title: "삭제 불가",
        msg: "AI 검진 항목은 삭제할 수 없습니다.",
      });
      return;
    }
    */
    
    // treatment_plan_final에서 해당 코드의 모든 항목 제거
    const newTreatmentPlanFinal = checkup3Data?.treatment_plan_final.filter(
      plan => plan.code !== item.code
    );
    
    // treatmentItemType에서 해당 항목 제거
    const newTreatmentItemType = treatmentItemType.filter(
      type => type.code !== item.code
    );
    
    // 변경사항 감지
    setHasChanges(true);
    
    // 수동 가격 수정 상태를 리셋하여 자동 업데이트 가능하도록 함
    setIsManualPriceEdit(false);
    
    // 최종가격 자동 업데이트 (상담 완료 상태가 아닌 경우)
    let finalPrice = checkup3Data?.treatment_plan_final_price;
    if (checkup3Data?.consultant_status !== 2) {
      finalPrice = getTypeSelectPrice(newTreatmentPlanFinal);
    }
    
    // 상태 업데이트
    setTreatmentItemType(newTreatmentItemType);
    setCheckup3Data({
      ...checkup3Data,
      treatment_plan_final: newTreatmentPlanFinal,
      treatment_plan_final_price: finalPrice,
    });
    
    // 성공 메시지
    setMsg({
      visible: true,
      title: "치료항목 삭제",
      msg: `${item.name} 항목이 삭제되었습니다.`,
      isSuccess: true,
    });
  }, [checkup3Data, treatmentItemType, setCheckup3Data, getTypeSelectPrice, setIsManualPriceEdit]);

  /* 팝업 토글 */
  const togglePopup = (index, type) => {
    setPopupShow((prev) => {
      const newState = [...prev];
      if (!newState[index]) newState[index] = {};
      newState[index][type] = !newState[index][type];
      // 다른 타입의 팝업은 닫기
      const otherType = type === 'tooth' ? 'option' : 'tooth';
      newState[index][otherType] = false;
      return newState;
    });
  };

  /* 메모 업데이트 */
  const handleTextChange = (e) => {
    // 변경사항 감지 상태 업데이트
    setHasChanges(true);
    
    setCheckup3Data({
      ...checkup3Data,
      consultant_memo: e.target.value,
    });
  };
  
  /* 상담 메모 저장 */
  const handleMemoSave = async (memo) => {
    if (!checkup3Data?.id) return;
    
    const body = {
      consultant_memo: memo,
      // 다른 필수 필드들도 포함
      contractual_precautions: checkup3Data?.contractual_precautions ? JSON.stringify(checkup3Data.contractual_precautions) : null,
      documents: checkup3Data?.documents ? JSON.stringify(checkup3Data.documents) : null,
      consultant_status: checkup3Data?.consultant_status || 0,
      payment_status: checkup3Data?.payment_status || 0,
      treatment_status: checkup3Data?.treatment_status || 0,
      treatment_plan_final_price: checkup3Data?.treatment_plan_final_price || 0,
      treatment_plan_final: checkup3Data?.treatment_plan_final ? JSON.stringify(checkup3Data.treatment_plan_final) : null
    };
    
    updateConsultant({
      url: `/v1/dentist/checkup3-report/report/consultant/${checkup3Data.id}`,
      body
    });
  };

  /* 계약상 주의사항 업데이트 */
  const updateContractualPrecautions = (newData) => {
    // 변경사항 감지 상태 업데이트
    setHasChanges(true);
    
    setCheckup3Data({
      ...checkup3Data,
      contractual_precautions: newData,
    });
  };
  
  /* 계약 주의사항 저장 */
  const handleContractualPrecautionsSave = async (content) => {
    if (!checkup3Data?.id) return;
    
    const body = {
      contractual_precautions: content || null,  // 이미 문자열이므로 JSON.stringify 제거
      // 다른 필수 필드들도 포함
      consultant_memo: checkup3Data?.consultant_memo || "",
      documents: checkup3Data?.documents ? JSON.stringify(checkup3Data.documents) : null,
      consultant_status: checkup3Data?.consultant_status || 0,
      payment_status: checkup3Data?.payment_status || 0,
      treatment_status: checkup3Data?.treatment_status || 0,
      treatment_plan_final_price: checkup3Data?.treatment_plan_final_price || 0,
      treatment_plan_final: checkup3Data?.treatment_plan_final ? JSON.stringify(checkup3Data.treatment_plan_final) : null
    };
    
    updateConsultant({
      url: `/v1/dentist/checkup3-report/report/consultant/${checkup3Data.id}`,
      body
    });
  };

  /* 문서 업데이트 */
  const updateDocument = (newDocuments) => {
    // 변경사항 감지 상태 업데이트
    setHasChanges(true);
    
    setCheckup3Data({
      ...checkup3Data,
      documents: newDocuments,
    });
  };
  
  /* 문서 자동 저장 */
  const handleDocumentSave = async (documents) => {
    if (!checkup3Data?.id) return;
    
    const body = {
      documents: documents ? JSON.stringify(documents) : null,
      // 다른 필수 필드들도 포함
      consultant_memo: checkup3Data?.consultant_memo || "",
      contractual_precautions: checkup3Data?.contractual_precautions ? JSON.stringify(checkup3Data.contractual_precautions) : null,
      consultant_status: checkup3Data?.consultant_status || 0,
      payment_status: checkup3Data?.payment_status || 0,
      treatment_status: checkup3Data?.treatment_status || 0,
      treatment_plan_final_price: checkup3Data?.treatment_plan_final_price || 0,
      treatment_plan_final: checkup3Data?.treatment_plan_final ? JSON.stringify(checkup3Data.treatment_plan_final) : null
    };
    
    updateConsultant({
      url: `/v1/dentist/checkup3-report/report/consultant/${checkup3Data.id}`,
      body
    });
  };

  /* 코드에 해당하는 치료 항목들 가져오기 */
  const getTypeItems = React.useCallback(
    (item) => {
      if (!checkup3Data?.treatment_plan_final) return [];
      return checkup3Data?.treatment_plan_final.filter(
        (s) => s?.code === item?.code
      );
    },
    [checkup3Data?.treatment_plan_final]
  );

  /* 코드에 해당하는 치료 항목 중 선택된 개수 */
  const getTypeItemSelectCount = React.useCallback(
    (item) => {
      const items = getTypeItems(item);
      return items.filter((s) => Number(s?.select) === 1).length;
    },
    [getTypeItems]
  );

  /* 코드에 해당하는 치료 항목들의 전체 가격 */
  const getTypePrice = React.useCallback((items) => {
    if (!items || items.length === 0) return 0;
    return items.reduce((acc, item) => acc + (item?.price || 0), 0) || 0;
  }, []);

  /* 선택합계로 최종가격 자동 업데이트 */
  const updateFinalPriceFromSelectedTotal = React.useCallback(() => {
    if (!isManualPriceEdit && checkup3Data?.consultant_status !== 2 && checkup3Data?.treatment_plan_final) {
      const selectedTotalPrice = getTypeSelectPrice(checkup3Data.treatment_plan_final);
      if (checkup3Data.treatment_plan_final_price !== selectedTotalPrice) {
        setCheckup3Data({
          ...checkup3Data,
          treatment_plan_final_price: selectedTotalPrice,
        });
      }
    }
  }, [checkup3Data, isManualPriceEdit, getTypeSelectPrice, setCheckup3Data]);

  /* 동의 상태 결정 함수 */
  const determineAgreeContract = () => {
    if (!checkup3Data?.treatment_plan_final || checkup3Data.treatment_plan_final.length === 0) {
      return 0; // 미동의 (치료계획 없음)
    }
    
    const totalPrice = getTypePrice(checkup3Data.treatment_plan_final);
    const selectedPrice = getTypeSelectPrice(checkup3Data.treatment_plan_final);
    
    if (selectedPrice === 0) {
      return 0; // 미동의 (선택 없음)
    } else if (selectedPrice === totalPrice) {
      return 2; // 전체동의
    } else {
      return 1; // 부분동의
    }
  };

  /* 이미지 패널에서 최종 개수 가져오기 (의사가 수정한 최종 결과) */
  const getDetectionCount = React.useCallback((item) => {
    if (!DRAW_INFO_ITEMS.includes(item?.ai_key)) return 0;
    if (!checkup3Data?.checkup_result) return 0;
    
    let totalCount = 0;
    
    // 모든 이미지에서 해당 ai_key의 최종 개수 합산
    Object.keys(checkup3Data.checkup_result).forEach(imageKey => {
      const imageData = checkup3Data.checkup_result[imageKey];
      if (imageData && imageData[item.ai_key]) {
        totalCount += imageData[item.ai_key].length || 0;
      }
    });
    
    return totalCount;
  }, [checkup3Data?.checkup_result]);

  /* 치아번호 추출 함수 */
  const extractToothNumbers = React.useCallback((items) => {
    if (!Array.isArray(items)) {
      items = [items];
    }
    return items.map(item => item.part).filter(part => part && part !== 0);
  }, []);

  /* 연관 치료항목 찾기 */
  const findRelatedTreatmentItems = React.useCallback((aiKey, toothNumbers) => {
    const relatedAiKeys = TREATMENT_RELATIONS[aiKey] || [];
    return relatedAiKeys.map(relatedAiKey => {
      const relatedItem = treatmentItemList.find(item => item.ai_key === relatedAiKey);
      return relatedItem;
    }).filter(Boolean);
  }, [treatmentItemList]);

  /* 연관 치료항목 추가 */
  const addRelatedTreatmentItems = React.useCallback((item) => {
    // 해당 항목의 치아번호 추출
    const currentItems = getTypeItems(item);
    const toothNumbers = extractToothNumbers(currentItems);
    
    if (toothNumbers.length === 0) {
      setMsg({
        visible: true,
        title: "연관 항목 추가 실패",
        msg: "먼저 치아를 선택해주세요.",
      });
      return;
    }

    // 연관 치료항목 찾기
    const relatedItems = findRelatedTreatmentItems(item.ai_key, toothNumbers);
    
    if (relatedItems.length === 0) {
      setMsg({
        visible: true,
        title: "연관 항목 없음",
        msg: "추가할 수 있는 연관 치료항목이 없습니다.",
      });
      return;
    }

    // 새로운 treatment_plan_final 배열 생성
    let newTreatmentPlanFinal = [...checkup3Data?.treatment_plan_final || []];
    let newTreatmentItemType = [...treatmentItemType];
    let addedItems = [];
    let alreadyExistItems = [];

    // 각 연관 항목에 대해 처리
    relatedItems.forEach(relatedItem => {
      // 이미 treatmentItemType에 있는지 확인
      const existingType = newTreatmentItemType.find(t => t.code === relatedItem.code);
      
      if (!existingType) {
        // treatmentItemType에 추가
        newTreatmentItemType.push({
          code: relatedItem.code,
          type: relatedItem.type,
          name: relatedItem.name,
          ai_key: relatedItem.ai_key,
          count: toothNumbers.length,
        });
        
        // 각 치아번호에 대해 치료계획 데이터 추가
        toothNumbers.forEach(toothNumber => {
          // 기본 옵션 찾기
          const defaultOption = relatedItem.default_option_code
            ? treatmentOptionList.find(opt => opt.code === relatedItem.default_option_code)
            : null;

          newTreatmentPlanFinal.push({
            ai_key: relatedItem.ai_key,
            code: relatedItem.code,
            name: relatedItem.name,
            type: relatedItem.type,
            part: toothNumber,
            option_code: defaultOption?.code || "",
            option_name: defaultOption?.name || "",
            price: defaultOption?.price || 0,
            select: 1, // 자동 추가된 항목은 기본 선택
          });
        });
        
        addedItems.push(relatedItem.name);
      } else {
        // 기존 항목이 있는 경우
        const existingPlanItems = newTreatmentPlanFinal.filter(p => p.code === relatedItem.code);
        const existingToothNumbers = extractToothNumbers(existingPlanItems);
        const newToothNumbers = toothNumbers.filter(tn => !existingToothNumbers.includes(tn));
        
        if (newToothNumbers.length > 0) {
          newToothNumbers.forEach(toothNumber => {
            // 기본 옵션 찾기
            const treatmentItem = treatmentItemList.find(item => item.code === relatedItem.code);
            const defaultOption = treatmentItem?.default_option_code
              ? treatmentOptionList.find(opt => opt.code === treatmentItem.default_option_code)
              : null;

            newTreatmentPlanFinal.push({
              ai_key: relatedItem.ai_key,
              code: relatedItem.code,
              name: relatedItem.name,
              type: relatedItem.type,
              part: toothNumber,
              option_code: defaultOption?.code || "",
              option_name: defaultOption?.name || "",
              price: defaultOption?.price || 0,
              select: 1, // 자동 추가된 항목은 기본 선택
            });
          });

          // count 업데이트
          const updatedType = newTreatmentItemType.find(item => item.code === relatedItem.code);
          if (updatedType) {
            updatedType.count += newToothNumbers.length;
          }
          
          addedItems.push(`${relatedItem.name} (${newToothNumbers.length}개 추가)`);
        } else {
          // 모든 치아번호가 이미 존재하는 경우
          alreadyExistItems.push(relatedItem.name);
        }
      }
    });

    // 아무것도 추가되지 않은 경우
    if (addedItems.length === 0 && alreadyExistItems.length > 0) {
      setMsg({
        visible: true,
        title: "이미 추가됨",
        msg: `${alreadyExistItems.join(', ')} 항목은 이미 모든 치아에 추가되어 있습니다.`,
      });
      return;
    }

    // 일부만 추가된 경우와 전체 추가된 경우를 구분한 메시지
    if (addedItems.length > 0) {
      // 변경사항 감지 상태 업데이트
      setHasChanges(true);

      // 수동 가격 수정 상태를 리셋하여 자동 업데이트 가능하도록 함
      setIsManualPriceEdit(false);

      // 최종가격 자동 업데이트 (상담 완료 상태가 아닌 경우)
      let finalPrice = checkup3Data?.treatment_plan_final_price;
      if (checkup3Data?.consultant_status !== 2) {
        finalPrice = getTypeSelectPrice(newTreatmentPlanFinal);
      }

      // 데이터 업데이트
      setTreatmentItemType(newTreatmentItemType);
      setCheckup3Data({
        ...checkup3Data,
        treatment_plan_final: newTreatmentPlanFinal,
        treatment_plan_final_price: finalPrice,
      });

      // 성공 메시지
      let message = addedItems.join(', ') + ' 항목이 추가되었습니다.';
      if (alreadyExistItems.length > 0) {
        message += `\n(${alreadyExistItems.join(', ')}는 이미 추가된 상태입니다.)`;
      }
      
      setMsg({
        visible: true,
        title: "연관 항목 추가",
        msg: message,
        isSuccess: true,
      });
    }
  }, [checkup3Data, treatmentItemType, treatmentItemList, treatmentOptionList, extractToothNumbers, findRelatedTreatmentItems, getTypeSelectPrice, setMsg]);

  /* 치료 항목 및 옵션 변경 저장 - 정교한 치식 변경 처리 */
  const treatmentPlanChange = React.useCallback(
    (selItem, changeData) => {
      // 기존 treatment_plan_final에서 같은 코드를 가진 항목들 찾기
      const existingItems = checkup3Data?.treatment_plan_final.filter(
        (item) => item?.code === selItem?.code
      );
      const otherItems = checkup3Data?.treatment_plan_final.filter(
        (item) => item?.code !== selItem?.code
      );

      let newItemsForCode = [];

      if (changeData && changeData.length > 0) {
        // 옵션 변경인지 치식 변경인지 확인
        const isOptionChange = changeData.every(item => 
          item.hasOwnProperty('option_code') && 
          item.hasOwnProperty('option_name') && 
          item.hasOwnProperty('price')
        );

        if (isOptionChange) {
          // 옵션 변경 처리 - 그대로 저장
          newItemsForCode = changeData;
        } else {
          // 치식 변경 처리 - 기존 옵션 정보 유지
          newItemsForCode = changeData.map((newItem) => {
            // 기존 항목에서 같은 part를 가진 항목 찾기
            const existingItem = existingItems.find(
              (item) => item?.part === newItem?.part
            );

            if (existingItem) {
              // 기존 항목이 있으면 옵션 정보 유지
              return {
                ...newItem,
                option_code: existingItem.option_code,
                option_name: existingItem.option_name,
                price: existingItem.price,
                select: existingItem.select,
              };
            } else {
              // 새로운 치아 번호면 기본값 설정
              const treatmentItem = treatmentItemList.find(
                (item) => item.code === selItem.code
              );
              const defaultOption = treatmentItem?.default_option_code
                ? treatmentOptionList.find(
                    (opt) => opt.code === treatmentItem.default_option_code
                  )
                : null;

              return {
                ...newItem,
                option_code: defaultOption?.code || "",
                option_name: defaultOption?.name || "",
                price: defaultOption?.price || 0,
                select: 1, // 새로 추가된 항목은 기본 선택
              };
            }
          });
        }
      }

      // 전체 치료계획 업데이트 - 원래 순서 유지
      // 기존 항목들 중 첫 번째 위치 찾기
      const originalIndex = checkup3Data?.treatment_plan_final.findIndex(
        (item) => item?.code === selItem?.code
      );

      let newTreatmentPlan;
      if (originalIndex !== -1) {
        // 원래 위치에 삽입
        newTreatmentPlan = [
          ...otherItems.slice(0, originalIndex),
          ...newItemsForCode,
          ...otherItems.slice(originalIndex)
        ];
      } else {
        // 새로 추가된 경우 끝에 추가
        newTreatmentPlan = [...otherItems, ...newItemsForCode];
      }

      // 동의여부 자동 결정
      const totalPrice = getTypePrice(newTreatmentPlan);
      const selectedPrice = getTypeSelectPrice(newTreatmentPlan);

      // 변경사항 감지 상태 업데이트
      setHasChanges(true);

      // 치료계획이 변경되면 수동 가격 수정 상태를 리셋하여 자동 업데이트 가능하도록 함
      setIsManualPriceEdit(false);

      // 최종가격 자동 업데이트 (상담 완료 상태가 아닌 경우)
      let finalPrice = checkup3Data?.treatment_plan_final_price;
      if (checkup3Data?.consultant_status !== 2) {
        finalPrice = selectedPrice;
      }

      // 업데이트된 치료계획과 최종가격 상태 업데이트
      setCheckup3Data({
        ...checkup3Data,
        treatment_plan_final: [...newTreatmentPlan], // 새 배열 참조 생성
        treatment_plan_final_price: finalPrice,
      });

      // treatmentItemType의 count 업데이트 - 치식 선택에 따라 자동 반영
      const updatedTypes = treatmentItemType.map(type => {
        if (type.code === selItem.code) {
          // part가 있는 항목만 카운트
          const validCount = changeData ? changeData.filter(item => item.part && item.part !== 0).length : 0;
          return { ...type, count: validCount };
        }
        return type;
      });
      // count가 0인 항목도 유지 (사용자가 명시적으로 삭제하지 않는 한)
      setTreatmentItemType(updatedTypes);
    },
    [checkup3Data, setCheckup3Data, getTypePrice, getTypeSelectPrice, setIsManualPriceEdit, treatmentItemType, treatmentItemList, treatmentOptionList]
  );

  /* 치식 선택 변경 - 상담용 (검증 없음) */
  const changeToothPositionForConsultant = React.useCallback(
    (selItem, changeData) => {
      // 치식 선택에 따라 treatment_plan_final 업데이트
      treatmentPlanChange(selItem, changeData);
    },
    [treatmentPlanChange]
  );

  // 치료계획 변경 감지 및 자동 최종가격 업데이트
  React.useEffect(() => {
    updateFinalPriceFromSelectedTotal();
  }, [updateFinalPriceFromSelectedTotal]);


  /* 최종가격 변경 */
  const changePrice = (e) => {
    // 사용자 수동 가격 수정 상태로 설정
    setIsManualPriceEdit(true);
    
    // 가격이 입력된 경우 필수 입력 표시 스타일을 해제
    const priceValue = e.target.value;
    const priceInputElement = document.querySelector(
      ".k-numerictextbox .k-input-inner"
    );

    // 선택합계가 0보다 큰 경우에만 필수 입력으로 처리
    const selectedTotalPrice = getTypeSelectPrice(
      checkup3Data?.treatment_plan_final
    );

    if ((priceValue > 0 || selectedTotalPrice === 0) && priceInputElement) {
      priceInputElement.classList.remove("price-input-required");
    } else if (
      priceValue === 0 &&
      selectedTotalPrice > 0 &&
      priceInputElement
    ) {
      priceInputElement.classList.add("price-input-required");
    }

    // 변경사항 감지 상태 업데이트
    setHasChanges(true);

    setCheckup3Data({
      ...checkup3Data,
      treatment_plan_final_price: priceValue,
    });
  };

  /* 가격 입력 필드에서 엔터키 누를 때 처리 */
  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.keyCode === 13) {
      e.preventDefault();
      // 선택합계가 0이면 가격이 0이어도 수정 모드 종료 가능
      const selectedTotalPrice = getTypeSelectPrice(
        checkup3Data?.treatment_plan_final
      );
      // 입력값이 0보다 크거나 선택합계가 0이면 수정 모드 종료
      if (
        checkup3Data?.treatment_plan_final_price > 0 ||
        selectedTotalPrice === 0
      ) {
        setIsEditPrice(false);
      }
    }
  };

  /* 가격 수정 모드 토글 */
  const togglePriceEdit = () => {
    // 선택합계 계산
    const selectedTotalPrice = getTypeSelectPrice(
      checkup3Data?.treatment_plan_final
    );

    // 이미 수정 모드인 경우, 종료 시 값이 0이고 선택합계가 0보다 크면 경고 메시지 표시
    if (
      isEditPrice &&
      checkup3Data?.treatment_plan_final_price === 0 &&
      selectedTotalPrice > 0
    ) {
      const priceInputElement = document.querySelector(
        ".k-numerictextbox .k-input-inner"
      );
      if (priceInputElement) {
        priceInputElement.classList.add("price-input-required");
        // 입력 필드에 포커스 유지
        priceInputElement.focus();
        return;
      }
    }

    // 수정 모드로 진입할 때 사용자 수동 수정 상태로 설정
    if (!isEditPrice) {
      setIsManualPriceEdit(true);
    }

    setIsEditPrice(!isEditPrice);

    // 수정 모드로 진입할 때 다음 렌더링 이후 입력 필드에 포커스 설정
    if (!isEditPrice) {
      setTimeout(() => {
        const priceInputElement = document.querySelector(
          ".k-numerictextbox .k-input-inner"
        );
        if (priceInputElement) {
          priceInputElement.focus();
        }
      }, 50);
    }
  };

  // 변경사항 감지 - checkup3Data가 변경될 때마다
  React.useEffect(() => {
    // onChangeDetected prop이 전달된 경우 변경사항 알림
    if (onChangeDetected && hasChanges) {
      onChangeDetected(hasChanges);
    }
  }, [hasChanges, onChangeDetected]);

  return (
    <div
      className={`consultant-panel-container ${
        isMobile ? "mobile" : isTablet ? "tablet" : ""
      }`}
      style={{ display: 'flex', gap: '16px', height: '100%' }}
    >
      {/* 좌측: 최종치료계획 - 45% */}
      <div className="left-column" style={{ flex: '0 0 45%', minWidth: '500px', display: 'flex', flexDirection: 'column', overflow: 'visible' }}>
        <TreatmentItemInfo
          data={openTreatmentItemInfo}
          setData={setOpenTreatmentItemInfo}
        />
        {/* 치료계획 판넬 */}
        <Card
          className="d-flex flex-column treatment-plan-card"
          style={{ 
            height: "auto", 
            minWidth: "500px",
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            border: 'none',
            flex: '1 1 auto',
            margin: '16px'
          }}
        >
          <CardHeader
            className="panel-header"
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#f8f9fa",
              boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
              borderRadius: "12px 12px 0 0",
              height: "72px",
              overflow: "hidden",
              borderBottom: '1px solid #e5e7eb',
              padding: '16px 20px'
            }}
          >
            <div className="header-title-container" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', width: '100%', minHeight: '48px' }}>
              <div style={{ flex: 1 }}>
                <h4 className="header-title" style={{ fontSize: '18px', fontWeight: '600', color: '#111827', margin: '0 0 4px 0' }}>최종치료계획</h4>
                <div className="header-subtitle" style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                  치료동의항목과 재료를 결정합니다
                </div>
              </div>
              <div className="price-toggle-container" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0, marginTop: '8px' }}>
                <span style={{ fontSize: '14px', color: '#6b7280', whiteSpace: 'nowrap' }}>가격 표시</span>
                <label className="price-toggle-switch" style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px' }}>
                  <input
                    type="checkbox"
                    checked={showPrices}
                    onChange={(e) => setShowPrices(e.target.checked)}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span
                    className="slider"
                    style={{
                      position: 'absolute',
                      cursor: 'pointer',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: showPrices ? '#10b981' : '#d1d5db',
                      borderRadius: '24px',
                      transition: 'background-color 0.3s',
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        content: '',
                        height: '18px',
                        width: '18px',
                        left: showPrices ? '23px' : '3px',
                        bottom: '3px',
                        backgroundColor: 'white',
                        borderRadius: '50%',
                        transition: 'left 0.3s',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                      }}
                    />
                  </span>
                </label>
              </div>
            </div>
          </CardHeader>
          <CardBody
            className="d-flex flex-column treatment-plan-body"
            style={{ flex: "1 1 auto", padding: "16px" }}
          >
            {/* 치료항목 추가 */}
            <div className="add-treatment-container">
              <DropDownList
                data={currentTreatmentItem}
                textField="name"
                dataItemKey="code"
                value={null}
                label="+ 치료항목 추가"
                onChange={(e) => {
                  if (e.target.value && e.target.value.code && !e.target.value.disabled) {
                    addTreatmentPlan(e.target.value);
                  }
                }}
                itemRender={(li, itemProps) => {
                  const itemChildren = (
                    <span style={{ 
                      opacity: itemProps.dataItem.disabled ? 0.5 : 1,
                      textDecoration: itemProps.dataItem.disabled ? 'line-through' : 'none'
                    }}>
                      {itemProps.dataItem.name}
                    </span>
                  );
                  return React.cloneElement(li, li.props, itemChildren);
                }}
                style={{ width: "100%" }}
                className="add-treatment-dropdown"
              />
            </div>

            {/* 치료항목 표시 */}
            <div className="treatment-item-list">
              {treatmentItemType.map((item, index) => {
                if (!itemRefs.current[index]) {
                  itemRefs.current[index] = React.createRef();
                }
                return (
                  <div
                    className="d-flex flex-row w-100 justify-content-between treatment-row"
                    key={index}
                  >
                    <div
                      className="d-flex flex-row align-items-center"
                      style={{ height: "55px", flex: 1 }}
                      ref={itemRefs.current[index]}
                    >
                      {/* 치료항목 이미지 표시 - 치식 선택용 */}
                      <div
                        className="tooth-image-container"
                        style={{
                          height: "55px",
                          width: "130px",
                          minWidth: "130px",
                          flexShrink: 0,
                          border:
                            DRAW_INFO_ITEMS.includes(item?.ai_key) && 
                            getDetectionCount(item) > getTypeItems(item).length
                              ? "2px solid #ff0000"  // 검출 > 표시: 빨간색
                              : DRAW_INFO_ITEMS.includes(item?.ai_key) && 
                                getTypeItems(item).length > 0 &&
                                getDetectionCount(item) < getTypeItems(item).length
                              ? "2px solid #f59e0b"  // 검출 < 표시: 주황색 (표시된 개수가 있을 때)
                              : getTypeItemSelectCount(item) ===
                                getTypeItems(item).length
                              ? "1px solid #3b82f6"
                              : getTypeItemSelectCount(item) === 0
                              ? "1px solid #e5e7eb"
                              : "1px solid #93bbfc",
                          boxShadow:
                            getTypeItemSelectCount(item) ===
                            getTypeItems(item).length
                              ? "0 2px 5px rgba(59,130,246,0.15)"
                              : getTypeItemSelectCount(item) === 0
                              ? "0 1px 3px rgba(0,0,0,0.05)"
                              : "0 2px 4px rgba(59,130,246,0.08)",
                          overflow: "hidden",
                          backgroundColor:
                            getTypeItemSelectCount(item) === 0
                              ? "#ffffff"
                              : getTypeItemSelectCount(item) ===
                                getTypeItems(item).length
                              ? "#eff6ff"
                              : "#f0f9ff",
                          cursor: "pointer",
                          borderRadius: "8px",
                          transition: "all 0.2s ease",
                        }}
                        onClick={() => togglePopup(index, 'tooth')}
                      >
                        {item?.type === 0 ? (
                          <ToothImage
                            selItem={item}
                            datas={getTypeItems(item)}
                          />
                        ) : item?.type === 1 ? (
                          <TopBottomAreaImage
                            selItem={item}
                            datas={getTypeItems(item)}
                          />
                        ) : (
                          <TotalAreaImage
                            selItem={item}
                            datas={getTypeItems(item)}
                          />
                        )}
                      </div>

                      {/* 치식 선택 팝업 표시 */}
                      <ToothSelectionPopup
                        anchor={itemRefs.current[index].current}
                        show={popupShow[index]?.tooth}
                        item={item}
                        data={getTypeItems(item)}
                        onSave={(changeData) => treatmentPlanChange(item, changeData)}
                        onClose={() => togglePopup(index, 'tooth')}
                        ToothPanel={ConsultantToothSelectPanel}
                        TopBottomPanel={ToothTopBottomSelectPanel}
                        TotalPanel={ToothTotalSelectPanel}
                      />

                      {/* 옵션 선택 팝업 표시 */}
                      <Popup
                        anchor={itemRefs.current[index].current}
                        show={popupShow[index]?.option}
                        popupClass={"popup-tooth-content"}
                        animate={false}
                      >
                        {popupShow[index]?.option && (
                          <TreatmentPlanItems
                            selItem={item}
                            data={getTypeItems(item)}
                            onSave={(changeData) =>
                              treatmentPlanChange(item, changeData)
                            }
                            onClose={() => togglePopup(index, 'option')}
                          />
                        )}
                      </Popup>

                      {/* 치료항목 표시 - 옵션 선택용 */}
                      <div
                        className="treatment-item"
                        style={{
                          height: "55px",
                          flex: 1,
                          backgroundColor:
                            getTypeItemSelectCount(item) === 0
                              ? "#ffffff"
                              : getTypeItemSelectCount(item) ===
                                getTypeItems(item).length
                              ? "#eff6ff"
                              : "#f0f9ff",
                          cursor: "pointer",
                          border:
                            DRAW_INFO_ITEMS.includes(item?.ai_key) && 
                            getDetectionCount(item) > getTypeItems(item).length
                              ? "2px solid #ff0000"  // 검출 > 표시: 빨간색
                              : DRAW_INFO_ITEMS.includes(item?.ai_key) && 
                                getTypeItems(item).length > 0 &&
                                getDetectionCount(item) < getTypeItems(item).length
                              ? "2px solid #f59e0b"  // 검출 < 표시: 주황색 (표시된 개수가 있을 때)
                              : getTypeItemSelectCount(item) ===
                                getTypeItems(item).length
                              ? "1px solid #3b82f6"
                              : "1px solid #e5e7eb",
                          boxShadow:
                            getTypeItemSelectCount(item) ===
                            getTypeItems(item).length
                              ? "0 2px 5px rgba(59,130,246,0.15)"
                              : "0 1px 3px rgba(0,0,0,0.05)",
                          borderRadius: "8px",
                          overflow: "hidden",
                          padding: "0 12px", // 양쪽 패딩 균일하게
                          position: "relative",
                          gap: "16px", // 내부 요소 간격
                        }}
                        onClick={() => togglePopup(index, 'option')}
                      >
                        {getTypeItemSelectCount(item) === 0 && (
                          <div
                            style={{
                              position: "absolute",
                              top: "50%",
                              left: "50%",
                              transform: "translate(-50%, -50%)",
                              width: "100%",
                              height: "1px",
                              backgroundColor: "rgba(160, 160, 160, 0.3)",
                              zIndex: 1,
                            }}
                          ></div>
                        )}
                        <span
                          className="treatment-item-name"
                          style={{
                            color:
                              getTypeItemSelectCount(item) === 0
                                ? "#9ca3af"
                                : "#111827",
                            position: "relative",
                            zIndex: 2,
                            whiteSpace: "nowrap",
                            overflow: "visible",
                            textOverflow: "unset",
                            maxWidth: "100%",
                          }}
                        >
                          {" "}
                          {item?.name}{" "}
                        </span>
                        <div
                          className="treatment-item-info"
                          style={{
                            position: "relative",
                            zIndex: 2,
                          }}
                        >
                          <span
                            className="treatment-item-count"
                            style={{
                              color:
                                getTypeItemSelectCount(item) === 0
                                  ? "#9ca3af"
                                  : "#3b82f6",
                              fontWeight:
                                getTypeItemSelectCount(item) ===
                                getTypeItems(item).length
                                  ? "700"
                                  : "600",
                            }}
                          >
                            {`${getTypeItemSelectCount(item)}개`}
                            {DRAW_INFO_ITEMS.includes(item?.ai_key) && (
                              <span style={{ 
                                fontSize: "11px", 
                                color: getDetectionCount(item) > getTypeItems(item).length 
                                  ? "#ff0000"  // 검출이 더 많음: 빨간색
                                  : getDetectionCount(item) < getTypeItems(item).length 
                                  ? "#f59e0b"  // 검출이 더 적음: 주황색
                                  : "#666",    // 같음: 회색
                                marginLeft: "4px",
                                fontWeight: getDetectionCount(item) !== getTypeItems(item).length ? "600" : "normal"
                              }}>
                                (검출: {getDetectionCount(item)})
                              </span>
                            )}
                          </span>
                          {showPrices && (
                            <span
                              className="treatment-item-price"
                              style={{
                                color:
                                  getTypeItemSelectCount(item) === 0
                                    ? "#a0a0a0"
                                    : "#333333",
                                fontWeight:
                                  getTypeItemSelectCount(item) ===
                                  getTypeItems(item).length
                                    ? "700"
                                    : "600",
                              }}
                            >
                              {getTypeItemSelectCount(item) > 0 &&
                              getTypeSelectPrice(getTypeItems(item)) === 0
                                ? "보험치료"
                                : convertKoreanPrice(
                                    getTypeSelectPrice(getTypeItems(item))
                                  )}
                            </span>
                          )}
                        </div>
                        {getTypeItemSelectCount(item) ===
                          getTypeItems(item).length && (
                          <div
                            style={{
                              position: "absolute",
                              top: 0,
                              right: 0,
                              width: "10px",
                              height: "10px",
                              borderRadius: "0 8px 0 10px",
                              backgroundColor: "#3b82f6",
                            }}
                          ></div>
                        )}
                      </div>
                    </div>

                    {
                      /* 버튼 컨테이너 */
                      <div
                        className="button-container"
                        style={{ 
                          flexShrink: 0,
                          display: 'flex',
                          flexDirection: TREATMENT_RELATIONS[item?.ai_key] ? 'column' : 'row',
                          gap: '2px',
                          alignItems: 'center'
                        }}
                      >
                        {/* 크라운과 임플란트의 경우 두 줄로 표시 */}
                        {TREATMENT_RELATIONS[item?.ai_key] ? (
                          <>
                            {/* 첫 번째 줄: - 버튼과 정보 버튼 */}
                            <div style={{ display: 'flex', gap: '2px' }}>
                              <Button
                                className="delete-button"
                                size={"small"}
                                svgIcon={minusOutlineIcon}
                                type="button"
                                fillMode={"clear"}
                                onClick={() => deleteTreatmentPlan(item)}
                              />
                              <Button
                                className="info-button"
                                size={"small"}
                                svgIcon={videoExternalIcon}
                                type="button"
                                fillMode={"clear"}
                                onClick={() => {
                                  setOpenTreatmentItemInfo({
                                    visible: true,
                                    data: item,
                                  });
                                }}
                              />
                            </div>
                            {/* 두 번째 줄: + 버튼 */}
                            <Button
                              className="add-related-button"
                              size={"small"}
                              svgIcon={plusIcon}
                              type="button"
                              fillMode={"clear"}
                              onClick={() => addRelatedTreatmentItems(item)}
                              style={{ marginTop: '2px' }}
                            />
                          </>
                        ) : (
                          /* 레진, 인레이 및 기타 항목: 한 줄로 표시 */
                          <>
                            <Button
                              className="delete-button"
                              size={"small"}
                              svgIcon={minusOutlineIcon}
                              type="button"
                              fillMode={"clear"}
                              onClick={() => deleteTreatmentPlan(item)}
                            />
                            <Button
                              className="info-button"
                              size={"small"}
                              svgIcon={videoExternalIcon}
                              type="button"
                              fillMode={"clear"}
                              onClick={() => {
                                setOpenTreatmentItemInfo({
                                  visible: true,
                                  data: item,
                                });
                              }}
                            />
                          </>
                        )}
                      </div>
                    }
                  </div>
                );
              })}
            </div>
          </CardBody>
          <CardFooter
            className="price-summary"
            style={{
              borderTop: "1px solid #e5e7eb",
              flex: "0 0 auto",
              backgroundColor: "#f9fafb",
              borderRadius: "0 0 12px 12px",
              padding: "16px 20px"
            }}
          >
            {/* 가격 항목 */}
            {showPrices && (
              <>
                <div className="price-row">
                  <span className="price-label"> 전체합계 </span>
                  <span className="price-value">
                    {convertKoreanPrice(
                      getTypePrice(checkup3Data?.treatment_plan_final)
                    )}
                  </span>
                </div>
                <div className="price-row selected">
                  <span className="price-label"> 선택합계 </span>
                  <span className="price-value">
                    {convertKoreanPrice(
                      getTypeSelectPrice(checkup3Data?.treatment_plan_final)
                    )}
                  </span>
                </div>
              </>
            )}

            {/* 치료동의여부 표시 행 추가 (자동 계산) */}
            <div className="price-row agree-status">
              <span className="price-label"> 치료동의여부 </span>
              <span
                className={`price-value agree-status agree-status-${(() => {
                  const agreeStatus = determineAgreeContract();
                  return agreeStatus;
                })()}`}
              >
                {(() => {
                  const agreeStatus = determineAgreeContract();
                  return agreeStatus === 2
                    ? "전체동의"
                    : agreeStatus === 1
                    ? "부분동의"
                    : "미동의";
                })()}
              </span>
            </div>

            {/* 계약동의여부 표시 행 추가 (환자가 계약서에 동의한 경우) */}
            <div className="price-row contract-status">
              <span className="price-label"> 계약동의여부 </span>
              <span
                className={`price-value contract-status contract-status-${checkup3Data?.agree_contract || 0}`}
              >
                {checkup3Data?.agree_contract === 1 ? "동의" : "미동의"}
              </span>
            </div>

            {showPrices && (
              <div className="price-row final">
                <div className="price-edit-container">
                  <span className="price-label">
                    {" "}
                    최종가격{" "}
                    {getTypeSelectPrice(checkup3Data?.treatment_plan_final) >
                      0 && <span className="required-mark">*</span>}
                  </span>
                  <Button
                    className="edit-button"
                    size={"small"}
                    themeColor={"primary"}
                    fillMode={"outline"}
                    onClick={togglePriceEdit}
                  >
                    {isEditPrice ? "확인" : "수정"}
                  </Button>
                </div>
                <div className="price-value-container">
                  {isEditPrice ? (
                    <NumericTextBox
                      min={0}
                      step={100000}
                      format="n0"
                      value={checkup3Data?.treatment_plan_final_price ?? 0}
                      width={250}
                      onChange={changePrice}
                      onKeyDown={handleKeyDown}
                      className={`final-price-input ${
                        getTypeSelectPrice(checkup3Data?.treatment_plan_final) >
                          0 && checkup3Data?.treatment_plan_final_price === 0
                          ? "price-input-required"
                          : ""
                      }`}
                    />
                  ) : (
                    <span
                      className={`price-value ${
                        getTypeSelectPrice(checkup3Data?.treatment_plan_final) >
                          0 && checkup3Data?.treatment_plan_final_price === 0
                          ? "price-value-required"
                          : ""
                      }`}
                    >
                      {convertKoreanPrice(
                        checkup3Data?.treatment_plan_final_price ?? 0
                      )}
                    </span>
                  )}
                </div>
              </div>
            )}
          </CardFooter>
        </Card>
      </div>

      {/* 우측: 탭 패널 - 55% */}
      <div className="right-column" style={{ flex: '0 0 55%', minWidth: '600px', display: 'flex', flexDirection: 'column', minHeight: 0, marginRight: '16px' }}>
        <TabStrip
          selected={selectedTab}
          onSelect={(e) => setSelectedTab(e.selected)}
          animation={false}
          style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}
        >
          <TabStripTab title="전달사항">
            <ConsultantMessagePanel
              messages={consultantMessages}
              memo={checkup3Data?.consultant_memo ?? ""}
              onMemoChange={handleTextChange}
              onMemoSave={handleMemoSave}
              consultantId={checkup3Data?.id}
              width={"100%"}
              height={"100%"}
            />
          </TabStripTab>
          
          <TabStripTab title="수납일정">
            <PaymentSchedulePanel
              reportId={checkup3Data?.id}
              width={"100%"}
              height={"100%"}
            />
          </TabStripTab>
          
          <TabStripTab title="발급서류">
            <DocumentListEditor
              data={checkup3Data?.documents ?? []}
              width={"100%"}
              height={"100%"}
              onUpdate={handleDocumentSave}
              consultantId={checkup3Data?.id}
              onDocumentsChange={(newDocuments) => {
                // 전역 상태 업데이트
                setCheckup3Data({
                  ...checkup3Data,
                  documents: newDocuments
                });
              }}
            />
          </TabStripTab>
          
          <TabStripTab title="계약안내">
            <ContractualPrecautionsEditor
              data={(() => {
                // 1. 환자별로 저장된 계약상 주의사항이 있는지 확인
                let patientData = null;
                if (typeof checkup3Data?.contractual_precautions === 'object') {
                  patientData = checkup3Data?.contractual_precautions?.content || null;
                } else if (typeof checkup3Data?.contractual_precautions === 'string' && checkup3Data?.contractual_precautions) {
                  patientData = checkup3Data?.contractual_precautions;
                }
                
                // 2. 환자별 데이터가 있으면 그것을 사용, 없으면 병원 설정의 기본값 사용
                if (patientData) {
                  return patientData;
                } else if (config?.contractual_precautions) {
                  // 병원 설정의 계약상 주의사항 기본값
                  if (typeof config.contractual_precautions === 'object') {
                    return config.contractual_precautions.content || '';
                  } else {
                    return config.contractual_precautions || '';
                  }
                }
                
                return '';
              })()}
              onUpdate={handleContractualPrecautionsSave}
              onChange={updateContractualPrecautions}
              consultantId={checkup3Data?.id}
            />
          </TabStripTab>
          
          <TabStripTab title="종료시기">
            <TreatmentSchedulePanel
              reportId={checkup3Data?.id}
              width={"100%"}
              height={"100%"}
            />
          </TabStripTab>
        </TabStrip>
      </div>

      <style>
        {`
					/* 버튼 아이콘 색상만 추가 */
					.add-related-button.k-button .k-icon {
						color: #10b981 !important;
					}
					.add-related-button.k-button:hover .k-icon {
						color: #059669 !important;
					}
					
					.delete-button.k-button .k-icon {
						color: #ef4444 !important;
					}
					.delete-button.k-button:hover .k-icon {
						color: #dc2626 !important;
					}
					
					.info-button.k-button .k-icon {
						color: #3b82f6 !important;
					}
					.info-button.k-button:hover .k-icon {
						color: #2563eb !important;
					}
					
					.button-container {
						gap: 4px;
					}
					.consultant-panel-container {
						display: flex;
						flex-direction: row;
						width: 100%;
						flex-wrap: nowrap;
						gap: 16px;
						height: 100%;
						overflow-x: auto; /* 컨테이너 전체에서만 가로 스크롤 */
						overflow-y: auto; /* 세로 스크롤 허용 */
						padding-right: 16px; /* 우측 패딩 추가 */
						box-sizing: border-box;
					}
					
					/* 태블릿에서는 ConsultantEditPanel을 단독으로 사용할 때만 내부 스크롤 */
					.consultant-panel-container.tablet.standalone {
						overflow-y: auto;
						height: 100%;
						overflow-x: auto; /* 컨테이너 전체에서만 가로 스크롤 */
						overflow-y: auto; /* 세로 스크롤 허용 */
						padding-right: 16px; /* 우측 패딩 추가 */
						box-sizing: border-box;
					}
					
					.left-column {
						display: flex;
						flex-direction: column;
						min-width: 500px;
						overflow: visible;
					}
					
					.right-column {
						display: flex;
						flex-direction: column;
						overflow: hidden; /* TabStrip이 자체 스크롤 관리 */
						flex-shrink: 0; /* 크기 축소 방지 */
					}
					
					/* TabStrip 스타일 - 현대적이고 세련된 디자인 */
					.k-tabstrip {
						height: 100%;
						display: flex;
						flex-direction: column;
						background: transparent;
						border: none;
					}
					
					.k-tabstrip-items {
						background: #f8fafc;
						border: none;
						padding: 6px 2px 0 2px;
						display: flex;
						gap: 1px;
						border-radius: 12px 12px 0 0;
						flex-shrink: 0;
						position: relative;
					}
					
					.k-tabstrip-items::before {
						content: '';
						position: absolute;
						bottom: 0;
						left: 0;
						right: 0;
						height: 1px;
						background: linear-gradient(to right, transparent, #e2e8f0 10%, #e2e8f0 90%, transparent);
					}
					
					.k-item.k-tabstrip-item {
						margin: 0;
						padding: 8px 12px;
						font-size: 12px;
						font-weight: 500;
						color: #64748b;
						border: none;
						background: transparent;
						transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
						position: relative;
						border-radius: 10px 10px 0 0;
						min-height: 32px;
						display: flex;
						align-items: center;
						cursor: pointer;
						letter-spacing: -0.01em;
					}
					
					.k-item.k-tabstrip-item::before {
						content: '';
						position: absolute;
						bottom: 0;
						left: 50%;
						transform: translateX(-50%) scaleX(0);
						width: 100%;
						height: 3px;
						background: #3b82f6;
						transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
						border-radius: 2px 2px 0 0;
					}
					
					.k-item.k-tabstrip-item:hover {
						color: #475569;
						background: rgba(59, 130, 246, 0.05);
						transform: translateY(-1px);
					}
					
					.k-item.k-tabstrip-item.k-state-selected {
						color: #1e40af;
						background: #ffffff;
						font-weight: 600;
						box-shadow: 
							0 -4px 6px -1px rgba(0, 0, 0, 0.05),
							0 -2px 4px -1px rgba(0, 0, 0, 0.03),
							inset 0 -1px 0 0 rgba(59, 130, 246, 0.1);
						transform: translateY(0);
					}
					
					.k-item.k-tabstrip-item.k-state-selected::before {
						transform: translateX(-50%) scaleX(1);
					}
					
					.k-item.k-tabstrip-item.k-state-selected::after {
						content: '';
						position: absolute;
						bottom: -1px;
						left: 0;
						right: 0;
						height: 2px;
						background: #ffffff;
						z-index: 1;
					}
					
					/* 탭 아이템 호버 효과 */
					.k-item.k-tabstrip-item:not(.k-state-selected)::after {
						content: '';
						position: absolute;
						inset: 0;
						border-radius: 10px 10px 0 0;
						background: linear-gradient(145deg, transparent, rgba(59, 130, 246, 0.03));
						opacity: 0;
						transition: opacity 0.3s ease;
					}
					
					.k-item.k-tabstrip-item:not(.k-state-selected):hover::after {
						opacity: 1;
					}
					
					.k-tabstrip-content {
						flex: 1;
						background: #ffffff;
						padding: 0;
						overflow: hidden;
						border: none;
						box-shadow: 
							0 4px 6px -1px rgba(0, 0, 0, 0.05),
							0 2px 4px -1px rgba(0, 0, 0, 0.03);
						border-radius: 0 0 12px 12px;
					}
					
					.k-tabstrip-content .k-content {
						height: 100%;
						overflow: hidden;
						padding: 0 !important;
					}
					
					/* 탭 내부 패딩 최소화 */
					.k-tabstrip-content > div[role="tabpanel"] {
						height: 100%;
						padding: 0 !important;
					}
					
					.k-tabstrip-content > div[role="tabpanel"] > div {
						height: 100% !important;
						padding: 8px !important;
					}
					
					.treatment-plan-card {
						min-width: 500px; /* 카드 최소 너비 설정 */
					}
					
					/* 태블릿 레이아웃 */
					.consultant-panel-container.tablet {
						flex-direction: column;
						gap: 16px;
						overflow: visible;
						height: auto;
					}
					
					.consultant-panel-container.tablet .left-column,
					.consultant-panel-container.tablet .right-column {
						flex: none;
						width: 100%;
						max-width: 100%;
						min-width: 100%;
					}
					
					.consultant-panel-container.tablet .panel-header {
						height: 52px !important;
						padding: 12px 16px !important;
					}
					
					.consultant-panel-container.tablet .header-title {
						font-size: 16px;
					}
					
					.consultant-panel-container.tablet .header-subtitle {
						font-size: 12px;
					}
					
					.consultant-panel-container.tablet .update-button {
						font-size: 13px;
						padding: 3px 8px;
					}
					
					.consultant-panel-container.tablet .treatment-plan-card {
						min-width: 100%;
					}
					
					/* 모바일 레이아웃 */
					.consultant-panel-container.mobile {
						flex-direction: column;
						gap: 16px;
					}
					
					.consultant-panel-container.mobile .left-column,
					.consultant-panel-container.mobile .right-column {
						flex: none;
						width: 100%;
						max-width: 100%;
						min-width: 100%;
					}
					
					.consultant-panel-container.mobile .panel-header {
						height: 54px !important;
					}
					
					.consultant-panel-container.mobile .header-title {
						font-size: 16px;
					}
					
					.consultant-panel-container.mobile .header-subtitle {
						font-size: 12px;
					}
					
					.consultant-panel-container.mobile .update-button {
						font-size: 12px;
						padding: 2px 6px;
					}
					
					/* 화면이 좁을 때 최종치료계획 패넬 내부 요소 조정 */
					@media (max-width: 1100px) {
						.tooth-image-container {
							width: 110px !important;
							min-width: 110px !important;
						}
						
						.treatment-item-price {
							min-width: 60px;
						}
						
						.treatment-item-info {
							min-width: 100px;
						}
					}

					@media (max-width: 992px) {
						.tooth-image-container {
							width: 130px !important;
							min-width: 130px !important;
						}
						
						.treatment-item-name {
							font-size: 14px;
						}
						
						.treatment-item-count,
						.treatment-item-price {
							font-size: 14px;
						}
						
						.header-title {
							font-size: 17px;
						}
						
						.header-subtitle {
							font-size: 13px;
						}
						
					}

					.popup-tooth-content {
						padding: 16px;
						border: none;
						border-radius: 8px;
						background-color: #ffffff;
						box-shadow: 0 4px 12px rgba(0,0,0,0.15);
					}
					.k-list-item.k-disabled {
						display: none !important;
					}
					
					/* Input 필드 스타일 */
					.k-input, .k-numerictextbox .k-input-inner {
						background-color: #ffffff;
						border: 1px solid #e5e7eb;
						border-radius: 6px;
						transition: all 0.2s ease;
					}
					.k-input:hover, .k-numerictextbox .k-input-inner:hover {
						border-color: #d1d5db;
					}
					.k-input:focus, .k-numerictextbox .k-input-inner:focus {
						border-color: #3b82f6;
						box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
						outline: none;
					}
					
					/* 버튼 스타일 개선 - ConsultantEditPanel 내부에만 적용 */
					.consultant-panel-container .k-button {
						transition: all 0.2s ease;
						border-radius: 6px;
					}
					
					/* Twemoji 전역 스타일 */
					.twemoji {
						width: 1em !important;
						height: 1em !important;
						vertical-align: -0.125em !important;
						margin: 0 0.05em 0 0.1em !important;
					}
					.consultant-panel-container .k-button:hover {
						box-shadow: 0 2px 4px rgba(0,0,0,0.1);
						transform: translateY(-1px);
					}
					.consultant-panel-container .k-button:active {
						transform: translateY(0);
						box-shadow: 0 1px 2px rgba(0,0,0,0.05);
					}
					.header-title-container {
						display: flex;
						align-items: center;
						height: 100%;
						min-width: 0;
						overflow: hidden;
					}
					.treatment-row {
						position: relative;
						padding: 6px 0;
					}
					.treatment-item {
						display: flex;
						align-items: center;
						justify-content: space-between;
						padding: 0 10px;
						min-width: 0;
					}
					.treatment-item-name {
						font-size: 14px;
						font-weight: 500;
						flex: 1;
						margin-right: 12px;
						min-width: 0;
					}
					.treatment-item-info {
						display: flex;
						align-items: center;
						gap: 6px;
						margin-left: auto;
						flex-shrink: 0;
					}
					.treatment-item-count {
						font-size: 13px;
						font-weight: 600;
						color: #64748b;
						min-width: 40px;
						text-align: right;
					}
					.treatment-item-price {
						font-size: 13px;
						font-weight: 600;
						color: #475569;
						min-width: 80px;
						text-align: right;
					}
					.treatment-item-list {
						display: flex;
						flex-direction: column;
						gap: 10px;
						padding: 8px 0;
					}
					.add-treatment-container {
						margin-bottom: 16px;
						padding: 10px;
						background-color: #f8f9fa;
						border-radius: 8px;
					}
					.add-treatment-dropdown {
						width: 100%;
						background-color: #ffffff;
						border: 2px dashed #e5e7eb;
						border-radius: 6px;
						transition: all 0.2s ease;
					}
					.add-treatment-dropdown:hover {
						border-color: #3b82f6;
						border-style: solid;
					}
					.add-treatment-dropdown:focus {
						border-color: #3b82f6;
						box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
					}
					
					/* 드롭다운의 플레이스홀더 색상 조정 */
					.add-treatment-dropdown .k-input-value-text {
						color: #64748b !important;
						font-weight: 500;
					}
					
					.add-treatment-dropdown:hover .k-input-value-text {
						color: #475569 !important;
					}
					
					.add-treatment-dropdown:focus .k-input-value-text,
					.add-treatment-dropdown.k-focus .k-input-value-text {
						color: #94a3b8 !important;
					}
					
					/* 값이 선택되지 않은 경우의 텍스트 스타일 */
					.add-treatment-dropdown[aria-expanded="false"] .k-input-value-text:empty::before {
						content: "+ 치료항목 추가";
						color: #64748b;
					}
					
					/* 모든 플레이스홀더 텍스트에 대한 강제 스타일 */
					.add-treatment-dropdown span.k-input-value-text {
						color: #64748b !important;
						opacity: 1 !important;
					}
					
					.add-treatment-dropdown .k-dropdown-wrap .k-input {
						color: #64748b !important;
					}
					
					/* 플레이스홀더가 표시되는 상태의 스타일 */
					.add-treatment-dropdown[aria-describedby] .k-input-value-text {
						color: #64748b !important;
						opacity: 1 !important;
						visibility: visible !important;
					}
					
					.add-treatment-dropdown:hover .k-input-inner {
						color: #475569 !important;
					}
					
					.add-treatment-dropdown:hover .k-input-inner::placeholder {
						color: #475569 !important;
					}
					
					.add-treatment-dropdown:focus .k-input-inner,
					.add-treatment-dropdown.k-focus .k-input-inner {
						color: #1e293b !important;
					}
					
					.add-treatment-dropdown:focus .k-input-inner::placeholder,
					.add-treatment-dropdown.k-focus .k-input-inner::placeholder {
						color: #94a3b8 !important;
					}
					
					.add-treatment-dropdown .k-select {
						color: #64748b !important;
					}
					
					.add-treatment-dropdown:hover .k-select {
						color: #475569 !important;
					}
					
					.add-treatment-dropdown:focus .k-select,
					.add-treatment-dropdown.k-focus .k-select {
						color: #3b82f6 !important;
					}
					
					/* 드롭다운 리스트 아이템 호버 효과 */
					.k-animation-container .k-list-item:hover {
						background-color: #f0f9ff !important;
						color: #1e40af !important;
					}
					
					.k-animation-container .k-list-item.k-focus {
						background-color: #dbeafe !important;
						color: #1e40af !important;
					}
					.price-summary {
						display: flex;
						flex-direction: column;
						gap: 12px;
						background-color: #f9fafb;
						border-top: 1px solid #e5e7eb;
					}
					.price-row {
						display: flex;
						justify-content: space-between;
						align-items: center;
						padding: 12px 16px;
						border-radius: 6px;
						background-color: #ffffff;
						box-shadow: 0 1px 3px rgba(0,0,0,0.05);
						transition: all 0.2s ease;
						border: 1px solid #e5e7eb;
					}
					.price-row.selected {
						background-color: #eff6ff;
						border: 1px solid #3b82f6;
					}
					.price-row.final {
						background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
						border: 1px solid #3b82f6;
						box-shadow: 0 2px 8px rgba(59, 130, 246, 0.15);
					}
					.price-row.agree-contract {
						background-color: #f0fdf4;
						border: 1px solid #10b981;
					}
					.price-label {
						font-weight: 600;
						font-size: 15px;
						color: #374151;
					}
					.price-value {
						font-weight: 700;
						font-size: 16px;
						color: #111827;
					}
					.price-row.selected .price-value {
						color: #3b82f6;
					}
					.price-row.final .price-value {
						color: #2563eb;
						font-size: 18px;
					}
					
					/* 동의 상태 스타일 */
					.agree-status-2 {
						color: #10b981;
						font-weight: 600;
					}
					.agree-status-1 {
						color: #f59e0b;
						font-weight: 600;
					}
					.agree-status-0 {
						color: #ef4444;
						font-weight: 600;
					}
					
					/* 계약 동의 상태 스타일 */
					.contract-status-1 {
						color: #10b981;
						font-weight: 600;
					}
					.contract-status-0 {
						color: #6b7280;
						font-weight: 500;
					}
					.price-edit-container, .price-value-container {
						display: flex;
						align-items: center;
						gap: 8px;
					}
					.edit-button {
						margin-left: 8px;
						transition: all 0.2s ease;
					}
					.edit-button:hover {
						box-shadow: 0 2px 4px rgba(0,0,0,0.1);
					}
					/* 상담 메모 텍스트영역 스타일 */
					.k-textarea:hover {
						border-color: #cbd5e1 !important;
					}
					
					.k-textarea:focus {
						border-color: #3b82f6 !important;
						box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1) !important;
						outline: none !important;
					}
					
					.k-textarea::placeholder {
						color: #9ca3af;
					}
					
					/* 카드 스타일 수정 - 모든 카드에 흰색 배경 적용 */
					.card {
						background-color: #ffffff !important;
						border-radius: 8px;
						box-shadow: 0 2px 8px rgba(0,0,0,0.1);
						border: none;
						margin-bottom: 16px;
						transition: box-shadow 0.2s ease;
					}
					.card:hover {
						box-shadow: 0 4px 12px rgba(0,0,0,0.12);
					}
					.card.k-card-type-warning {
						background-color: #ffffff !important;
					}
					
					/* 필수 입력 필드 스타일 */
					.price-input-required {
						border-color: #ef4444 !important;
						background-color: #fef2f2 !important;
					}
					.price-input-required:focus {
						box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1) !important;
					}
					.required-mark {
						color: #ef4444;
						font-weight: 600;
						margin-left: 2px;
					}
					
					/* 갱신 버튼 관련 스타일 */
					.update-button-container {
						flex-shrink: 0;
						margin-left: 8px;
					}
					.update-button {
						white-space: nowrap;
						min-width: 0;
						padding: 4px 8px;
					}
					
					@media (max-width: 768px) {
						.header-title {
							font-size: 16px;
						}
						.header-subtitle {
							font-size: 13px;
						}
						.update-button {
							font-size: 12px;
							padding: 2px 6px;
						}
					}
					.required-mark {
						color: #ff0000;
						margin-left: 3px;
						font-weight: bold;
					}
					.price-input-required {
						border-color: #ffcccc !important;
						background-color: #fff8f8 !important;
						box-shadow: 0 0 0 2px rgba(255, 0, 0, 0.1) !important;
					}
					.price-value-required {
						color: #ff0000 !important;
					}
					.final-price-input {
						font-size: 16px !important;
						font-weight: 600 !important;
						text-align: right !important;
						padding: 8px 12px !important;
						height: 42px !important;
					}
					
					.final-price-input .k-input-inner {
						font-size: 16px !important;
						text-align: right !important;
					}
					.agree-status {
						font-weight: bold;
					}
					.agree-status-0 {
						color: #ff0000;
					}
					.agree-status-1 {
						color: #ff8c00;
					}
					.contract-status {
						font-weight: bold;
					}
					.contract-status-0 {
						color: #666666;
					}
					.contract-status-1 {
						color: #008000;
					}
					.agree-status-2 {
						color: #008800;
					}
				`}
      </style>
    </div>
  );
});