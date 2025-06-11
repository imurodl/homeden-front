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
import { MultiColumnComboBox } from "@progress/kendo-react-dropdowns";
import { useQueryClient } from "@tanstack/react-query";

import { MessageDialog } from "components/common/MessageDialog";
import {
  ToothSelectPanel,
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
  BadgeSpan,
  useSelectHospitalStore,
  usePut,
} from "libs";

import { SimpleInlineEditGrid } from "components/Grid/SimpleInlineEditGrid";
import { DropDownCell } from "components/Grid/GridCellComponent";
import { ContractualPrecautionsEditor } from "./ContractualPrecautionsEditor";
import { DocumentListEditor } from "./DocumentListEditor";
import { TreatmentSchedulePanel } from "./TreatmentSchedulePanel";
import { PaymentSchedulePanel } from "./PaymentSchedulePanel";
import { TreatmentItemInfo } from "./TreatmentItemInfo";
import { DRAW_INFO_ITEMS } from "data/defineDatas";

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [{ field: "part", dir: "asc" }];
const INITIAL_DATA_STATE = {
  sort: INITIAL_SORT,
  take: 10,
  skip: 0,
};

/* 작업수행 Cell */
const CommandCell = (props) => {
  const { dataItem, dataList, optionList, onChangeData } = props;
  const [selectedOption, setSelectedOption] = React.useState(null);

  /* 초기 옵션 자동 선택 */
  React.useEffect(() => {
    if (optionList && dataItem) {
      const Option = optionList.find(
        (option) => option.code === dataItem.option_code
      );
      setSelectedOption(Option);
    }
  }, [optionList, dataItem]);

  /* 선택된 옵션 변경 처리 */
  const handleOptionChange = (event) => {
    const selected = event.target.value; //선택옵션
    setSelectedOption(selected);
    // 선택된 옵션의 정보로 데이터 업데이트
    if (selected) {
      const newData = dataList.map((item) => {
        if (item.id === dataItem.id) {
          return {
            ...item,
            option_name: selected.name,
            price: selected.price,
            option_code: selected.code,
          };
        }
        return item;
      });
      onChangeData(newData);
    }
  };

  return (
    <td className="k-command-cell">
      <MultiColumnComboBox
        data={optionList}
        value={selectedOption}
        onChange={handleOptionChange}
        textField="name"
        dataItemKey="code"
        columns={[
          { field: "name", header: "옵션명", width: "200px" },
          { field: "price", header: "가격", width: "100px", format: "{0:n0}" },
        ]}
        style={{ width: "100%" }}
      />
    </td>
  );
};

const FinalPriceEditor = (props) => {
  const {
    togglePriceEdit,
    isEditPrice,
    data,
    changePrice,
    handleKeyDown,
    selectedTotalPrice,
  } = props;

  // 선택합계가 0인 경우에는 최종가격이 0이어도 필수입력으로 표시하지 않음
  const isRequiredPrice =
    selectedTotalPrice > 0 &&
    (data?.treatment_plan_final_price === 0 ||
      !data?.treatment_plan_final_price);

  return (
    <>
      <div className="d-flex align-items-center">
        <span
          className="text-right text-primary"
          style={{ fontWeight: "bold" }}
        >
          {" "}
          최종가격(필수입력){" "}
        </span>
        <Button
          className="ml-2"
          size={"small"}
          themeColor={"primary"}
          fillMode={"outline"}
          onClick={togglePriceEdit}
        >
          {isEditPrice ? "결정" : "수정"}
        </Button>
      </div>
      <div className="d-flex align-items-center">
        {isEditPrice ? (
          <NumericTextBox
            min={0}
            step={100000}
            format="n0"
            value={data?.treatment_plan_final_price ?? 0}
            width={250}
            onChange={changePrice}
            onKeyDown={handleKeyDown}
            className={`final-price-input ${
              isRequiredPrice ? "price-input-required" : ""
            }`}
          />
        ) : (
          <span
            className={`pr-4 text-right text-primary ${
              isRequiredPrice ? "price-value-required" : ""
            }`}
            style={{ fontWeight: "bold" }}
          >
            {convertKoreanPrice(data?.treatment_plan_final_price ?? 0)}
          </span>
        )}
      </div>
    </>
  );
};

export const TreatmentPlanItems = (props) => {
  const { selItem, data, onSave, onClose } = props;
  const [msg, setMsg] = React.useState({ visible: false });
  const { treatmentOptionList } = useTreatmentOptionListStore();
  const [optionList, setOptionList] = React.useState([]);
  const [dataList, setDataList] = React.useState(initDataGrid(data));

  React.useEffect(() => {}, [dataList]);

  //초기 설정 (id 추가)
  function initDataGrid(items) {
    const newData = items.map((item, index) => ({
      ...item,
      id: index + 1,
      inEdit: false,
    }));
    return newData;
  }

  /* 옵션 리스트 조회 */
  React.useEffect(() => {
    if (treatmentOptionList && selItem) {
      let filteredOptions = treatmentOptionList.filter(
        (option) => option.item_code === selItem.code
      );
      
      // 임플란트 항목에서는 0원 옵션 숨기기
      if (selItem.name?.includes('임플란트')) {
        filteredOptions = filteredOptions.filter(option => option.price > 0);
      }
      
      setOptionList(filteredOptions);
    }
  }, [treatmentOptionList, selItem]);

  /* 옵션 변경 처리 */
  const handleChangeData = (changeData) => {
    setDataList(changeData);
  };

  /* 전체 선택 처리 */
  const handleSelectAll = () => {
    const updatedData = dataList.map((item) => ({
      ...item,
      select: 1,
    }));
    setDataList(updatedData);
  };

  /* 전체 취소 처리 */
  const handleUnselectAll = () => {
    const updatedData = dataList.map((item) => ({
      ...item,
      select: 0,
    }));
    setDataList(updatedData);
  };

  /* 저장 버튼 클릭 */
  const handleSave = () => {
    //dataList의 select 항목을 boolean에서 0,1로 변경

    const newDataList = dataList.map((item) => ({
      ...item,
      select: Number(item.select) === 1 ? 1 : 0,
    }));

    onSave?.(newDataList);
    onClose?.();
  };

  return (
    <div style={{ padding: "10px" }}>
      <MessageDialog
        msg={msg}
        setMsg={setMsg}
        onOk={() => setMsg({ visible: false })}
      />
      <div style={{ backgroundColor: "white", padding: "10px" }}>
        {/* 전체 선택/취소 버튼 추가 */}
        <div className="d-flex mb-2">
          <Button
            className="mr-2"
            themeColor={"primary"}
            onClick={handleSelectAll}
          >
            전체 선택
          </Button>
          <Button onClick={handleUnselectAll}>전체 취소</Button>
        </div>
        <SimpleInlineEditGrid
          dataItemKey={DATA_ITEM_KEY}
          initialSort={INITIAL_SORT}
          gridData={dataList}
          isShowToolBar={false}
          height={"300px"}
          columns={[
            {
              type: "text",
              field: "select",
              editor: "boolean",
              title: `선택`,
              width: "50px",
              editable: true,
              filterable: false,
              sortable: false,
              columnMenu: false,
            },
            {
              type: "text",
              field: "part",
              title: `부위`,
              width: "80px",
              editable: false,
              filterable: false,
              sortable: true,
              columnMenu: false,
            },
            {
              type: "text",
              field: "",
              title: `옵션`,
              width: "300px",
              editable: false,
              filterable: false,
              sortable: false,
              cells: {
                data: (props) => (
                  <CommandCell
                    {...props}
                    dataList={dataList}
                    optionList={optionList}
                    onChangeData={handleChangeData}
                  />
                ),
              },
            },
            {
              type: "number",
              editor: "numeric",
              field: "price",
              title: `가격`,
              width: "200px",
              editable: true,
              filterable: false,
              sortable: true,
              columnMenu: false,
            },
          ]}
          onChange={handleChangeData}
        />
      </div>
      {/* 처리 버튼 */}
      <div className="pt-3 d-flex justify-content-end">
        <Button className="mr-2" themeColor={"primary"} onClick={handleSave}>
          {" "}
          저장
        </Button>
        <Button
          themeColor={"base"}
          onClick={() => {
            onClose?.();
          }}
        >
          닫기
        </Button>
      </div>
    </div>
  );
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

    // 초기 실행
    handleResize();

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  /* config 초기화 */
  React.useEffect(() => {
    if (selectHospital?.config) {
      try {
        const parsedConfig = JSON.parse(selectHospital?.config);
        setConfig(parsedConfig);
      } catch (error) {
        console.error('[ConsultantEditPanel] config 파싱 오류:', error);
        setConfig({});
      }
    } else {
      setConfig({});
    }
  }, [selectHospital]);

  // 컴포넌트 마운트 시 초기 동의여부 결정
  React.useEffect(() => {
    if (
      checkup3Data?.treatment_plan_final &&
      checkup3Data?.treatment_plan_final.length > 0
    ) {
      determineAgreeContract();
    }
  }, []);

  // 치료계획 또는 최종가격이 변경될 때마다 동의여부 자동 계산
  React.useEffect(() => {
    if (
      checkup3Data?.treatment_plan_final &&
      checkup3Data?.treatment_plan_final.length > 0
    ) {
      determineAgreeContract();
    }
  }, [checkup3Data?.treatment_plan_final]);

  // popupShow 초기화
  React.useEffect(() => {
    if (treatmentItemType.length > 0) {
      setPopupShow(new Array(treatmentItemType.length).fill(false));
    }
  }, [treatmentItemType]);

  // popup 토글 함수
  const togglePopup = (index) => {
    setPopupShow((prev) => {
      const newPopupShow = [...prev];
      newPopupShow[index] = !newPopupShow[index];
      return newPopupShow;
    });
  };

  /* 검진데이터의 상담 전달 항목 */
  React.useEffect(() => {
    if (
      checkup3Data?.consultant_messages?.consultant_check_items &&
      checkup3Data?.consultant_messages?.consultant_boilerplate_texts
    ) {
      let messages =
        checkup3Data?.consultant_messages?.consultant_check_items.concat(
          checkup3Data?.consultant_messages?.consultant_boilerplate_texts
        );
      setConsultantMessages(messages);
    }
  }, [checkup3Data?.consultant_messages]);

  /* 계약상 주의사항 (검진데이터 우선, 없으면 병원config 데이터)*/
  const contractualPrecautionsConfig = React.useMemo(() => {
    if (
      checkup3Data?.contractual_precautions?.content &&
      checkup3Data?.contractual_precautions?.content !== ""
    ) {
      return checkup3Data?.contractual_precautions?.content;
    } else if (config?.contractual_precautions) {
      // config?.contractual_precautions가 string인 경우와 object인 경우 모두 지원
      if (typeof config?.contractual_precautions === 'string') {
        return config?.contractual_precautions;
      } else if (config?.contractual_precautions?.content) {
        return config?.contractual_precautions?.content;
      }
    } 
    
    return "";
  }, [checkup3Data?.contractual_precautions, config?.contractual_precautions]);

  /* 원본 데이터 변경에 따른 치료계획 타입 변경 */
  React.useEffect(() => {
    if (
      checkup3Data?.treatment_plan_final &&
      checkup3Data?.treatment_plan_final.length > 0
    ) {
      try {
        // 깊은 복사로 데이터 안정성 확보
        const treatmentPlanFinal = JSON.parse(
          JSON.stringify(checkup3Data?.treatment_plan_final)
        );

        // 중복 제거 및 고유 항목 추출 (name 기준)
        let uniqueItems = Enumerable.from(treatmentPlanFinal)
          .distinct((item) => item?.name)
          .select((x) => ({
            name: x?.name,
            code: x?.code,
            ai_key: x?.ai_key,
            type: x?.type,
            count: 0,
          }))
          .toArray();

        // 빈 항목 필터링 (name이 없는 항목 제외)
        uniqueItems = uniqueItems.filter(
          (item) => item?.name && item?.name.trim() !== ""
        );

        // 치료계획 항목별 갯수 계산 및 추가
        uniqueItems = uniqueItems.map((item) => {
          const count = Enumerable.from(treatmentPlanFinal)
            .where((x) => x?.name === item?.name)
            .count();
          return { ...item, count: count };
        });

        /* 치료항목 정렬 로직 */
        // 1. DRAW_INFO_ITEMS.includes(item?.ai_key) 인 아이템은 맨처음에 순서대로 위치
        // 2. 나머지 아이템은 치료항목 타입 리스트에 존재하는 아이템은 치료항목 code 리스트 순서대로 위치

        // DRAW_INFO_ITEMS와 일반 아이템 분리
        const drawInfoItems = uniqueItems.filter((item) =>
          DRAW_INFO_ITEMS.includes(item?.ai_key)
        );
        const normalItems = uniqueItems.filter(
          (item) => !DRAW_INFO_ITEMS.includes(item?.ai_key)
        );

        // 정렬 로직
        drawInfoItems.sort((a, b) => {
          const indexA = DRAW_INFO_ITEMS.indexOf(a.ai_key);
          const indexB = DRAW_INFO_ITEMS.indexOf(b.ai_key);
          return indexA - indexB;
        });

        normalItems.sort((a, b) => {
          return a?.code
            ?.replace("I", "")
            .localeCompare(b?.code?.replace("I", ""));
        });

        // 최종 정렬된 배열 생성
        const sortedItems = [...drawInfoItems, ...normalItems];

        // 이전 상태와 비교하여 실제로 변경되었을 때만 상태 업데이트
        const hasChanged =
          treatmentItemType.length !== sortedItems.length ||
          JSON.stringify(sortedItems.map((i) => i.code).sort()) !==
            JSON.stringify(treatmentItemType.map((i) => i.code).sort());

        if (hasChanged) {
          // 상태 업데이트
          setTreatmentItemType(sortedItems);
        }
      } catch (error) {
        console.error("치료계획 타입 처리 중 오류:", error);
      }
    }
  }, [checkup3Data?.treatment_plan_final]);

  /* 치료항목별 데이터 조회 */
  const getTypeItems = React.useCallback(
    (selItem) => {
      if (selItem && checkup3Data?.treatment_plan_final) {
        // 코드가 일치하는 항목만 필터링
        const items = checkup3Data?.treatment_plan_final.filter(
          (item) => item?.code === selItem?.code
        );

        // 항목이 있으면 그대로 반환, 없으면 기본 구조로 된 빈 항목을 반환
        return items.length > 0 ? items : [];
      }
      return [];
    },
    [checkup3Data?.treatment_plan_final]
  );

  const getTypeItemSelectCount = React.useCallback(
    (selItem) => {
      if (selItem && checkup3Data?.treatment_plan_final) {
        // 코드가 일치하고 select가 1인 항목의 개수 반환
        return checkup3Data?.treatment_plan_final.filter(
          (item) => item?.code === selItem?.code && Number(item?.select) === 1
        ).length;
      }
      return 0;
    },
    [checkup3Data?.treatment_plan_final]
  );

  const getTypePrice = (items) => {
    if (items) {
      return items.reduce((acc, item) => acc + item?.price, 0) ?? 0;
    } else {
      return 0;
    }
  };
  const getTypeSelectPrice = (items) => {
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

  /* 동의여부 자동 결정 함수 추가 */
  const determineAgreeContract = React.useCallback(() => {
    // 전체합계와 선택합계 계산
    const totalPrice = getTypePrice(checkup3Data?.treatment_plan_final);
    const selectedPrice = getTypeSelectPrice(
      checkup3Data?.treatment_plan_final
    );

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

    // 상태 업데이트
    if (checkup3Data?.agree_contract !== agreeContractValue) {
      setCheckup3Data({ ...checkup3Data, agree_contract: agreeContractValue });
    }

    return agreeContractValue;
  }, [checkup3Data?.treatment_plan_final, checkup3Data?.agree_contract]);

  /* 선택합계 기반 자동 최종가격 업데이트 함수 추가 */
  const updateFinalPriceFromSelectedTotal = React.useCallback(() => {
    // 상담 완료 상태이거나 사용자가 수동으로 가격을 수정한 경우 자동 업데이트하지 않음
    if (checkup3Data?.consultant_status === 2 || isManualPriceEdit) {
      return;
    }

    const selectedPrice = getTypeSelectPrice(checkup3Data?.treatment_plan_final);
    
    // 현재 최종가격과 선택합계가 다른 경우에만 업데이트
    if (checkup3Data?.treatment_plan_final_price !== selectedPrice) {
      setCheckup3Data(prev => ({
        ...prev,
        treatment_plan_final_price: selectedPrice
      }));
      setHasChanges(true);
    }
  }, [checkup3Data?.treatment_plan_final, checkup3Data?.consultant_status, checkup3Data?.treatment_plan_final_price, isManualPriceEdit, getTypeSelectPrice, setCheckup3Data, setHasChanges]);

  /* 상담 메모 변경 */
  const handleTextChange = React.useCallback(
    (e) => {
      setHasChanges(true);
      setCheckup3Data({ ...checkup3Data, consultant_memo: e.target.value });
    },
    [checkup3Data]
  );

  /* 검진데이터 업데이트 API */
  const { mutate: updateCheckupData } = usePut(
    [`updateCheckupData`, checkup3Data?.id],
    [],
    0,
    (data) => onUpdateSuccess(data),
    (error) =>
      setMsg({
        visible: true,
        title: `데이터 저장`,
        msg: `저장에 실패했습니다.`,
      })
  );
  const onUpdateSuccess = (data) => {
    if (data?.success) {
      setMsg({
        visible: true,
        title: "데이터 저장",
        msg: "저장에 성공했습니다.",
        isSuccess: true,
      });
      // 필요한 쿼리 무효화 (예: 검진 데이터 다시 로드)
      if (checkup3Data?.id) {
        queryClient.invalidateQueries({
          queryKey: [`checkup3-report`, checkup3Data?.id],
        });
      }
    } else {
      setMsg({
        visible: true,
        title: "데이터 저장",
        msg: data?.message || "저장에 실패했습니다.",
      });
    }
  };

  /* 계약상 주의사항 변경 */
  const updateContractualPrecautions = (data) => {
    try {
      // 변경사항 감지 상태 업데이트
      setHasChanges(true);

      // 상태 업데이트
      setCheckup3Data({
        ...checkup3Data,
        contractual_precautions: { content: data },
      });

      // 서버에 저장
      if (checkup3Data?.id) {
        const body = {
          id: checkup3Data.id,
          contractual_precautions: { content: data },
          checkup_status:
            checkup3Data?.checkup_status === 0
              ? 1
              : checkup3Data?.checkup_status,
        };

        console.log("계약상 주의사항 저장 요청:", body);

        // API 요청 수행
        updateCheckupData({
          url: `/v1/dentist/checkup3-report/update/${checkup3Data.id}`,
          body: body,
        });
      } else {
        console.error("저장할 checkup3Data ID가 없습니다.");
        setMsg({
          visible: true,
          title: "저장 실패",
          msg: "환자 데이터 ID를 찾을 수 없습니다.",
        });
      }
    } catch (error) {
      console.error("계약상 주의사항 업데이트 오류:", error);
      setMsg({
        visible: true,
        title: "저장 실패",
        msg: "저장 중 오류가 발생했습니다.",
      });
    }
  };

  /* 문서 변경 */
  const updateDocument = (fileList) => {
    setHasChanges(true);
    setCheckup3Data({ ...checkup3Data, documents: fileList });
  };

  /* 치료 항목 및 옵션 변경 저장 */
  const treatmentPlanChange = React.useCallback(
    (selItem, changeData) => {
      //1. 기존 treatment_plan_final code가 같은 아이템은 모두 삭제
      let newTreatmentPlan = checkup3Data?.treatment_plan_final.filter(
        (item) => item?.code !== selItem?.code
      );
      //2. 새로운 아이템 추가
      newTreatmentPlan = newTreatmentPlan.concat(changeData);

      // 동의여부 자동 결정
      const totalPrice = getTypePrice(newTreatmentPlan);
      const selectedPrice = getTypeSelectPrice(newTreatmentPlan);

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

      // 변경사항 감지 상태 업데이트
      setHasChanges(true);

      // 치료계획이 변경되면 수동 가격 수정 상태를 리셋하여 자동 업데이트 가능하도록 함
      setIsManualPriceEdit(false);

      // 최종가격 자동 업데이트 (상담 완료 상태가 아닌 경우)
      let finalPrice = checkup3Data?.treatment_plan_final_price;
      if (checkup3Data?.consultant_status !== 2) {
        finalPrice = selectedPrice;
      }

      // 업데이트된 치료계획과 동의여부, 최종가격 상태 함께 업데이트
      setCheckup3Data({
        ...checkup3Data,
        treatment_plan_final: newTreatmentPlan,
        agree_contract: agreeContractValue,
        treatment_plan_final_price: finalPrice,
      });
    },
    [checkup3Data, setCheckup3Data, getTypePrice, getTypeSelectPrice, setIsManualPriceEdit]
  );

  // 치료계획 변경 감지 및 자동 최종가격 업데이트
  React.useEffect(() => {
    updateFinalPriceFromSelectedTotal();
  }, [updateFinalPriceFromSelectedTotal]);

  /* 검진데이터로 갱신 */
  const updateTreatmentPlanFromCheckupData = () => {
    //treatment_plan 기준으로 treatment_plan_final 데이터 갱신
    //조건 1. treatment_plan에 존재하는  treatment_plan_final항목 유지
    //조건 2. treatment_plan에 존재하지 않는  treatment_plan_final항목은 삭제

    if (!checkup3Data?.treatment_plan) {
      return;
    }

    // 치료 항목/옵션 데이터가 로드되지 않은 경우 경고
    if (
      !treatmentItemList ||
      treatmentItemList.length === 0 ||
      !treatmentOptionList ||
      treatmentOptionList.length === 0
    ) {
      setMsg({
        visible: true,
        title: "데이터 로딩 중",
        msg: "치료 항목 데이터를 로딩 중입니다. 잠시 후 다시 시도해주세요.",
      });
      return;
    }

    // 현재 treatment_plan_final 데이터 가져오기
    const currentFinalPlan = checkup3Data?.treatment_plan_final || [];

    // treatment_plan의 code와 part를 기준으로 새로운 treatment_plan_final 생성
    const newFinalPlan = checkup3Data.treatment_plan.map((planItem) => {
      // 기존 treatment_plan_final에서 동일한 code와 part를 가진 항목 찾기
      const existingItem = currentFinalPlan.find(
        (finalItem) =>
          finalItem.code === planItem.code && finalItem.part === planItem.part
      );

      let finalItem = {
        ...planItem,
        option_code: existingItem?.option_code || null,
        option_name: existingItem?.option_name || "",
        price: existingItem?.price || 0,
        select: existingItem?.select || 1,
      };

      // 🟢 추가: 옵션이 빈 경우 디폴트 옵션 적용 로직
      if (
        !finalItem.option_code ||
        finalItem.option_code === "" ||
        !finalItem.option_name ||
        finalItem.option_name === ""
      ) {
        // treatmentItemList에서 해당 코드의 기본 옵션 찾기
        const treatmentItem = treatmentItemList.find(
          (titem) => titem?.code === planItem?.code
        );
        if (treatmentItem?.default_option_code) {
          const treatmentOption = treatmentOptionList.find(
            (oitem) => oitem?.code === treatmentItem?.default_option_code
          );

          if (treatmentOption) {
            finalItem = {
              ...finalItem,
              option_code: treatmentOption?.code,
              option_name: treatmentOption?.name,
              price: treatmentOption?.price,
            };
          }
        }
      }

      return finalItem;
    });

    // 변경사항 감지 상태 업데이트
    setHasChanges(true);

    // 새로운 treatment_plan_final 설정
    setCheckup3Data({ ...checkup3Data, treatment_plan_final: newFinalPlan });
  };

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
    >
      <div className="left-column">
        <TreatmentItemInfo
          data={openTreatmentItemInfo}
          setData={setOpenTreatmentItemInfo}
        />
        {/* 치료계획 판넬 */}
        <Card
          className="m-2 d-flex flex-column treatment-plan-card"
          style={{ height: "auto", minWidth: "400px" }}
        >
          <CardHeader
            className="panel-header p-3"
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#f8f9fa",
              boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
              borderRadius: "8px 8px 0 0",
              height: "64px",
              overflow: "hidden",
            }}
          >
            <div className="header-title-container">
              <h4 className="header-title">최종치료계획</h4>
              <div className="header-divider"></div>
              <div className="header-subtitle">
                치료동의항목과 재료를 결정합니다
              </div>
            </div>
            <div className="ml-auto d-flex flex-row justify-content-end update-button-container">
              <Button
                type="button"
                className="update-button"
                themeColor="primary"
                fillMode={"outline"}
                size={"small"}
                onClick={updateTreatmentPlanFromCheckupData}
              >
                검진데이터로 갱신
              </Button>
            </div>
          </CardHeader>
          <CardBody
            className="d-flex flex-column treatment-plan-body p-1"
            style={{ flex: "none", overflowY: "auto" }}
          >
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
                      {/* 치료항목 이미지 표시 */}
                      <div
                        className="tooth-image-container"
                        style={{
                          height: "55px",
                          width: "130px",
                          minWidth: "130px",
                          flexShrink: 0,
                          border:
                            getTypeItemSelectCount(item) ===
                            getTypeItems(item).length
                              ? "1px solid #0073FF"
                              : getTypeItemSelectCount(item) === 0
                              ? "1px solid #e0e0e0"
                              : "1px solid #90c2ff",
                          boxShadow:
                            getTypeItemSelectCount(item) ===
                            getTypeItems(item).length
                              ? "0 2px 5px rgba(0,115,255,0.15)"
                              : getTypeItemSelectCount(item) === 0
                              ? "0 1px 3px rgba(0,0,0,0.03)"
                              : "0 2px 4px rgba(0,115,255,0.08)",
                          overflow: "hidden",
                          backgroundColor:
                            getTypeItemSelectCount(item) === 0
                              ? "#ffffff"
                              : getTypeItemSelectCount(item) ===
                                getTypeItems(item).length
                              ? "#e6f0ff"
                              : "#f0f7ff",
                          cursor: "pointer",
                          borderRadius: "8px",
                          transition: "all 0.2s ease",
                        }}
                        onClick={() => togglePopup(index)}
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

                      {/* 치료항목 팝업 표시 */}
                      <Popup
                        anchor={itemRefs.current[index].current}
                        show={popupShow[index]}
                        popupClass={"popup-tooth-content"}
                        animate={false}
                      >
                        {popupShow[index] && (
                          <TreatmentPlanItems
                            selItem={item}
                            data={getTypeItems(item)}
                            onSave={(changeData) =>
                              treatmentPlanChange(item, changeData)
                            }
                            onClose={() => togglePopup(index)}
                          />
                        )}
                      </Popup>

                      {/* 치료항목 표시 */}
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
                              ? "#e6f0ff"
                              : "#f0f7ff",
                          cursor: "pointer",
                          border:
                            getTypeItemSelectCount(item) ===
                            getTypeItems(item).length
                              ? "1px solid #0073FF"
                              : "1px solid #e0e0e0",
                          boxShadow:
                            getTypeItemSelectCount(item) ===
                            getTypeItems(item).length
                              ? "0 2px 5px rgba(0,115,255,0.15)"
                              : "0 1px 3px rgba(0,0,0,0.03)",
                          borderRadius: "8px",
                          overflow: "hidden",
                          padding: "0 8px 0 12px", // 오른쪽 패딩 감소
                          position: "relative",
                        }}
                        onClick={() => togglePopup(index)}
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
                                ? "#a0a0a0"
                                : "#333333",
                            position: "relative",
                            zIndex: 2,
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
                            title={`${getTypeItemSelectCount(item)}개`}
                            style={{
                              color:
                                getTypeItemSelectCount(item) === 0
                                  ? "#a0a0a0"
                                  : "#0073FF",
                              fontWeight:
                                getTypeItemSelectCount(item) ===
                                getTypeItems(item).length
                                  ? "700"
                                  : "600",
                            }}
                          >
                            {`${getTypeItemSelectCount(item)}개`}
                          </span>
                          <span
                            className="treatment-item-price"
                            title={`${
                              getTypeItemSelectCount(item) > 0 &&
                              getTypeSelectPrice(getTypeItems(item)) === 0
                                ? "보험치료"
                                : convertKoreanPrice(
                                    getTypeSelectPrice(getTypeItems(item))
                                  )
                            }`}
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
                              backgroundColor: "#0073FF",
                            }}
                          ></div>
                        )}
                      </div>
                    </div>

                    {
                      /* 추가정보 버튼 */
                      <div
                        className="delete-button-container"
                        style={{ width: "40px", flexShrink: 0 }}
                      >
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
                    }
                  </div>
                );
              })}
            </div>
          </CardBody>
          <CardFooter
            className="p-2 price-summary"
            style={{
              borderTop: "solid 1px var(--kendo-color-border)",
              flex: "0 0 auto",
            }}
          >
            {/* 가격 항목 */}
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

            {/* 동의여부 표시 행 추가 */}
            <div className="price-row agree-contract">
              <span className="price-label"> 동의여부 </span>
              <span
                className={`price-value agree-status agree-status-${checkup3Data?.agree_contract}`}
              >
                {checkup3Data?.agree_contract === 2
                  ? "전체동의"
                  : checkup3Data?.agree_contract === 1
                  ? "부분동의"
                  : "미동의"}
              </span>
            </div>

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
          </CardFooter>
        </Card>

        {/* 계약상 주의사항 안내 */}
        <Card
          className="m-2 d-flex flex-column treatment-plan-card"
          style={{ height: "auto", minWidth: "400px" }}
        >
          <ContractualPrecautionsEditor
            data={contractualPrecautionsConfig}
            width={"100%"}
            height={"150px"}
            onUpdate={updateContractualPrecautions}
          />
        </Card>
      </div>

      <div className="right-column">
        {/* 상담 전달사항 */}
        <Card className="m-2" style={{ height: "300px" }}>
          <CardHeader
            className="panel-header p-3"
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#f8f9fa",
              boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
              borderRadius: "8px 8px 0 0",
              height: "64px",
              overflow: "hidden",
            }}
          >
            <div className="header-title-container">
              <h4 className="header-title">상담 전달사항</h4>
              <div className="header-divider"></div>
              <div className="header-subtitle">환자와 상담시 필요한 사항</div>
            </div>
          </CardHeader>

          <CardBody
            className="d-flex flex-column w-100 p-2"
            style={{ height: "calc(100% - 64px)", overflowY: "auto" }}
          >
            <div className="consultation-message-container">
              {consultantMessages.map((item, index) => {
                return (
                  <BadgeSpan
                    className="message-badge"
                    key={index}
                    colorStyle={{
                      backgroundColor: "var(--kendo-color-info-subtle-active)",
                      color: "black",
                    }}
                  >
                    {item}
                  </BadgeSpan>
                );
              })}
            </div>
            <div className="consultation-memo-container">
              <h5 className="memo-title">상담 메모</h5>
              <TextArea
                autoFocus={false}
                maxLength={500}
                value={checkup3Data?.consultant_memo ?? ""}
                onChange={(e) => handleTextChange(e)}
                className="consultation-memo-textarea"
                rows={3}
              />
            </div>
          </CardBody>
        </Card>
        {/* 수납일정 */}
        <PaymentSchedulePanel
          reportId={checkup3Data?.id}
          width={"100%"}
          height={"200px"}
        />
        {/* 예상 치료 종료 시기 */}
        <TreatmentSchedulePanel
          reportId={checkup3Data?.id}
          width={"100%"}
          height={"200px"}
        />
        {/* 치료보증 안내 및 발급 서류 */}
        <div className="flex-grow-1">
          <DocumentListEditor
            data={checkup3Data?.documents ?? []}
            width={"100%"}
            height={"200px"}
            onUpdate={updateDocument}
          />
        </div>
      </div>

      <style>
        {`
					.consultant-panel-container {
						display: flex;
						flex-direction: row;
						width: 100%;
						flex-wrap: nowrap;
						gap: 0;
						height: 100%;
					}
					
					.left-column {
						display: flex;
						flex-direction: column;
						width: 40%;
						min-width: 500px; /* 최소 너비 설정 */
						max-width: 40%;
						flex: 4;
						overflow: auto;
					}
					
					.right-column {
						display: flex;
						flex-direction: column;
						width: 60%;
						min-width: auto; /* 최소 너비 제한 없음 */
						max-width: 60%;
						flex: 6;
						overflow: auto;
					}
					
					.treatment-plan-card {
						min-width: 400px; /* 카드 최소 너비 설정 */
					}
					
					/* 태블릿 레이아웃 */
					.consultant-panel-container.tablet {
						flex-direction: column;
					}
					
					.consultant-panel-container.tablet .left-column,
					.consultant-panel-container.tablet .right-column {
						width: 100%;
						min-width: 100%;
						max-width: 100%;
						flex: none;
					}
					
					.consultant-panel-container.tablet .panel-header {
						height: 58px !important;
					}
					
					.consultant-panel-container.tablet .header-title {
						font-size: 17px;
					}
					
					.consultant-panel-container.tablet .header-subtitle {
						font-size: 13px;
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
					}
					
					.consultant-panel-container.mobile .left-column,
					.consultant-panel-container.mobile .right-column {
						width: 100%;
						min-width: 100%;
						max-width: 100%;
						flex: none;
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
						
						.update-button {
							font-size: 13px;
							padding: 3px 8px;
						}
					}

					.popup-tooth-content {
						padding: 10px;
						border: 1px solid #ccc;
						border-radius: 8px;
						background-color: #ffffff;
						box-shadow: 0 4px 8px rgba(0,0,0,0.1);
					}
					.k-list-item.k-disabled {
						display: none !important;
					}
					.header-title-container {
						display: flex;
						align-items: center;
						height: 100%;
						min-width: 0;
						overflow: hidden;
						flex-wrap: nowrap;
					}
					.header-title {
						font-weight: 600;
						color: #333;
						margin: 0;
						font-size: 18px;
						letter-spacing: -0.01em;
						white-space: nowrap;
						flex-shrink: 0;
					}
					.header-divider {
						width: 1px;
						height: 24px;
						background-color: #ddd;
						margin: 0 12px;
						flex-shrink: 0;
					}
					.header-subtitle {
						color: #666;
						font-size: 14px;
						font-weight: 400;
						white-space: nowrap;
						overflow: hidden;
						text-overflow: ellipsis;
						min-width: 0;
					}
					.treatment-plan-body {
						padding: 5px;
					}
					.treatment-item-list {
						display: flex;
						flex-direction: column;
						gap: 5px;
						padding: 0;
						margin: 0;
					}
					.treatment-row {
						transition: all 0.2s ease;
						padding: 2px 0;
						position: relative;
					}
					.treatment-row:hover {
						background-color: #f8f9fa;
						border-radius: 8px;
					}
					.treatment-row::after {
						content: '';
						position: absolute;
						top: 0;
						left: 0;
						right: 0;
						bottom: 0;
						border-radius: 8px;
						pointer-events: none;
						transition: all 0.3s ease;
						border: 2px solid transparent;
					}
					.treatment-row:has(.treatment-item[style*="background-color: #e6f0ff"])::after {
						border-color: rgba(0, 115, 255, 0.2);
					}
					.tooth-image-container {
						transition: all 0.2s ease;
						border-radius: 8px;
					}
					.tooth-image-container:hover {
						box-shadow: 0 4px 8px rgba(0,0,0,0.1);
					}
					.treatment-item {
						margin-left: 8px;
						display: flex;
						justify-content: space-between;
						align-items: center;
						padding: 0 8px 0 12px; /* 오른쪽 패딩 감소 */
						transition: all 0.2s ease;
						min-width: 0; /* 축소 허용 */
						overflow: hidden;
					}
					.treatment-item:hover {
						box-shadow: 0 2px 5px rgba(0,0,0,0.1);
					}
					.treatment-item-name {
						font-size: 15px;
						white-space: nowrap;
						overflow: hidden;
						text-overflow: ellipsis;
						flex: 1;
						min-width: 0; /* 축소 허용 */
						padding-right: 8px;
						max-width: calc(100% - 140px); /* 가격 정보 영역을 위한 공간 확보 */
						transition: all 0.2s ease;
					}
					.treatment-item-info {
						display: flex;
						align-items: center;
						gap: 8px; /* 간격 줄임 */
						white-space: nowrap;
						flex-shrink: 0;
						min-width: 120px; /* 최소 너비 조정 */
						justify-content: flex-end; /* 오른쪽 정렬 추가 */
						padding-right: 2px; /* 오른쪽 여백 더 감소 */
					}
					.treatment-item-count {
						font-weight: bold;
						color: #0073FF;
						white-space: nowrap;
						flex-shrink: 0;
					}
					.treatment-item-price {
						font-weight: bold;
						white-space: nowrap;
						flex-shrink: 0;
						min-width: 70px; /* 최소 너비 조정 */
						text-align: right; /* 오른쪽 정렬 */
					}
					.delete-button-container {
						display: flex;
						align-items: center;
						justify-content: center;
					}
					.info-button {
						opacity: 0.7;
						transition: all 0.2s ease;
					}
					.info-button:hover {
						opacity: 1;
						transform: scale(1.1);
					}
					.price-summary {
						display: flex;
						flex-direction: column;
						gap: 12px;
						background-color: #f9f9fb;
						padding: 15px;
						border-radius: 0 0 8px 8px;
					}
					.price-row {
						display: flex;
						justify-content: space-between;
						align-items: center;
						padding: 10px 15px;
						border-radius: 8px;
						background-color: white;
						box-shadow: 0 1px 3px rgba(0,0,0,0.03);
						transition: all 0.2s ease;
						border: 1px solid transparent;
					}
					.price-row.selected {
						background-color: #f0f7ff;
						border: 1px solid rgba(0, 115, 255, 0.2);
					}
					.price-row.final {
						background-color: #e6f0ff;
						border: 1px solid rgba(0, 115, 255, 0.3);
						box-shadow: 0 2px 5px rgba(0,115,255,0.08);
					}
					.price-row.agree-contract {
						background-color: #f9f9ff;
						border: 1px solid rgba(0, 0, 255, 0.2);
					}
					.price-label {
						font-weight: 600;
						font-size: 15px;
						color: #444;
					}
					.price-value {
						font-weight: bold;
						font-size: 16px;
						color: #333;
					}
					.price-row.selected .price-value {
						color: #0057cc;
					}
					.price-row.final .price-value {
						color: #0073FF;
						font-size: 18px;
					}
					.price-edit-container, .price-value-container {
						display: flex;
						align-items: center;
						gap: 8px;
					}
					.edit-button {
						margin-left: 8px;
					}
					.consultation-message-container {
						display: flex;
						flex-wrap: wrap;
						gap: 8px;
						padding: 10px;
						background-color: #f9f9fb;
						border-radius: 8px;
						margin-bottom: 10px;
					}
					.message-badge {
						margin: 0;
						font-size: 14px;
						padding: 8px 12px;
						border-radius: 20px;
						background-color: white !important;
						border: 1px solid #e0e0e0;
						box-shadow: 0 1px 3px rgba(0,0,0,0.03);
					}
					.consultation-memo-container {
						padding: 0 10px;
					}
					.memo-title {
						font-weight: 600;
						margin-bottom: 8px;
						color: #555;
						font-size: 16px;
					}
					.consultation-memo-textarea {
						width: 100% !important;
						background-color: white !important;
						border: 1px solid #e0e0e0 !important;
						border-radius: 8px !important;
						padding: 12px !important;
						font-size: 15px !important;
						min-height: 80px !important;
						resize: none !important;
					}
					
					/* 카드 스타일 수정 - 모든 카드에 흰색 배경 적용 */
					.card {
						background-color: #ffffff !important;
						border-radius: 8px;
						box-shadow: 0 2px 6px rgba(0,0,0,0.05);
						border: 1px solid rgba(0,0,0,0.08);
						margin-bottom: 15px;
					}
					.card.k-card-type-warning {
						background-color: #ffffff !important;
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
					.agree-status-2 {
						color: #008800;
					}
				`}
      </style>
    </div>
  );
});
