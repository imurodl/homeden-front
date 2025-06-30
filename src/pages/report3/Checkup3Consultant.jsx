/**
 * Checkup3Consultant
 *-------------------------------------------------------------------------------------------
 * Checkup3Consultant 페이지 (원내검진 상담)
 *  주 변경 데이터 : checkup3_consultant 테이블
 *  원내검진 서비스는 의료기관에 소속이면 사용 가능 (관리자 권한 없음)
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import { useParams, useNavigate } from "react-router-dom";

import { Card, CardHeader, CardBody } from "@progress/kendo-react-layout";
import { Splitter } from "@progress/kendo-react-layout";
import { useQueryClient } from "@tanstack/react-query";
import { MessageDialog } from "components/common/MessageDialog";
import {
  useGet,
  usePut,
  useLoginInfoStore,
  useSelectHospitalStore,
  useSelectHospitalIsLinkedStore,
  useSelectHospitalIdStore,
  FullLoading,
  getFormatDate,
  isEmptyObject,
} from "libs";

import { Checkup3DrawBoard } from "components/report3/Checkup3DrawBoard";
import { ConsultantEditPanel } from "components/report3/ConsultantEditPanel";
import { Checkup3TopBar } from "components/report3/Checkup3TopBar";
import {
  useCheckup3DataStore,
  usePanelSizeChageStore,
  useTreatmentItemListStore,
  useTreatmentOptionListStore,
} from "components/report3/useCheckup3Stores";

/* 프레임 판넬  (좌:우) - 3:7 비율 */
const FRAME_PANE = [
  { size: "35%", collapsible: true, resizable: true, min: "300px" },
  { min: "400px" },
];

/* 이미지 판넬  (상:하) - 하:리스트 고정사이즈 높이 */
const IMAGE_PANE = [
  {},
  { size: "150px", collapsible: false, resizable: false },
];

const IMAGE_PANEL_HEIGHT = "600px";

/**
 * 원내 검진 데이터 확인
 * 1. additional_image 추가 (체크업 이미지 추가)
 * 2. checkup_image, ai_report 확인
 * 3. checkup_status - 1: 검진중
 */

export const Checkup3Consultant = () => {
  const { reportId } = useParams();
  const queryClient = useQueryClient();
  const { loginInfo } = useLoginInfoStore(); //로그인정보
  const { selectHospital } = useSelectHospitalStore(); //선택 작업 의료기관
  const { selectHospitalIsLinked } = useSelectHospitalIsLinkedStore(); //선택 작업 의료기관의 소속 여부
  const { checkup3Data, setCheckup3Data } = useCheckup3DataStore(); //작업 원내검진 데이터
  const { bChangeSizeToggle, setChangeSizeToggle } = usePanelSizeChageStore(); //이미지에 사이즈에 영향을 주는 모든 크기 변경 토글
  const { setTreatmentItemList } = useTreatmentItemListStore(); //치료 항목 리스트
  const { setTreatmentOptionList } = useTreatmentOptionListStore(); //치료 옵션 리스트
  const navigate = useNavigate();

  const [msg, setMsg] = React.useState({ visible: false });
  const [splitterPanes, setSplitterPanes] = React.useState(FRAME_PANE); //프레임 판넬
  const [imageList, setImageList] = React.useState([]);
  const [isMobile, setIsMobile] = React.useState(false);
  const [isTablet, setIsTablet] = React.useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = React.useState(false); // 변경사항 감지 상태 추가
  const [hasMissingTreatmentSelection, setHasMissingTreatmentSelection] =
    React.useState(false); // 치료항목 선택 여부 확인
  const { selectHospitalId } = useSelectHospitalIdStore(); //선택 작업 의료기관 ID

  const onSplitterChange = (event) => {
    setSplitterPanes(event.newState);
    setChangeSizeToggle(!bChangeSizeToggle);
  };

  /* 윈도우 크기 변경 이벤트 처리 */
  React.useLayoutEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 576);
      setIsTablet(width > 576 && width <= 992);
      // 무한 루프 방지를 위해 제거
    };

    let timeoutId;
    const debouncedHandleResize = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(handleResize, 300);
    };

    // 초기 실행
    handleResize();

    window.addEventListener("resize", debouncedHandleResize);
    return () => {
      window.removeEventListener("resize", debouncedHandleResize);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, []);

  // 화면 크기 변경을 위한 별도의 이벤트 처리기
  React.useEffect(() => {
    const handleResizeToggle = () => {
      setChangeSizeToggle((prev) => !prev);
    };

    let timeoutId;
    const debouncedResizeToggle = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(handleResizeToggle, 500);
    };

    window.addEventListener("resize", debouncedResizeToggle);
    return () => {
      window.removeEventListener("resize", debouncedResizeToggle);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [setChangeSizeToggle]);

  /* 검진데이터 조회 */
  const { data, isLoading } = useGet(
    `/v1/dentist/checkup3-report/report/${reportId}`,
    [`getcheckup3Report`, reportId],
    0,
    true,
    false
  );
  const reportData = React.useMemo(() => {
    if (!data) {
      return {};
    }

    if (data?.success) {
      if (data?.code === "0000" && data?.data) {
        const {
          additional_image,
          ai_report,
          checkup_image,
          checkup_result,
          consultant_messages,
          treatment_plan,
          treatment_plan_final,
          contractual_precautions,
          documents,
          ...rest
        } = data?.data;
        const newData = {
          ...rest,
          additional_image:
            additional_image === "" || !additional_image
              ? []
              : JSON.parse(additional_image),
          ai_report:
            ai_report === "" || !ai_report ? {} : JSON.parse(ai_report),
          checkup_image:
            checkup_image === "" || !checkup_image
              ? {}
              : JSON.parse(checkup_image),
          checkup_result:
            checkup_result === "" || !checkup_result
              ? {}
              : JSON.parse(checkup_result),
          consultant_messages:
            consultant_messages === "" || !consultant_messages
              ? { consultant_check_items: [], consultant_boilerplate_texts: [] }
              : JSON.parse(consultant_messages),
          contractual_precautions:
            contractual_precautions === "" || !contractual_precautions
              ? ""
              : (() => {
                  try {
                    // 이미 문자열인 경우 그대로 반환
                    if (typeof contractual_precautions === 'string' && !contractual_precautions.startsWith('{') && !contractual_precautions.startsWith('[')) {
                      return contractual_precautions;
                    }
                    // JSON 문자열인 경우 파싱 시도
                    return JSON.parse(contractual_precautions);
                  } catch (e) {
                    // 파싱 실패 시 문자열로 반환
                    return contractual_precautions;
                  }
                })(),
          documents:
            documents === "" || !documents ? [] : JSON.parse(documents),
          treatment_plan:
            treatment_plan === "" || !treatment_plan
              ? []
              : JSON.parse(treatment_plan),
          treatment_plan_final:
            treatment_plan_final === "" || !treatment_plan_final
              ? []
              : JSON.parse(treatment_plan_final),
          updated: getFormatDate(rest?.updated, "yyyy/MM/dd"),
          created: getFormatDate(rest?.created, "yyyy/MM/dd"),
        };
        return { ...newData };
      } else {
        setMsg({
          visible: true,
          title: "검진 데이터 조회",
          msg: data?.message,
        });
      }
    }
    return {};
  }, [data]);

  /* 아이템 항목 수정  */
  const { mutate: updateCheckup3Consultant } = usePut(
    [`updateCheckup3Consultant`],
    [],
    0,
    (data) => {
      console.log("[디버깅] updateCheckup3Consultant 응답", {
        success: data?.success,
        code: data?.code,
        message: data?.message,
        timestamp: new Date().toISOString(),
      });

      if (data?.success && data?.code === "0000") {
        // 모든 관련 쿼리를 무효화하여 데이터 갱신 강제
        queryClient.invalidateQueries({ queryKey: [`getcheckup3Report`] });
        queryClient.invalidateQueries({
          queryKey: [`getcheckup3ReportSummary`],
        });
        queryClient.invalidateQueries({
          queryKey: [`getcheckup3ReportSummary1`],
        });
        queryClient.invalidateQueries({
          queryKey: [`getcheckup3ReportSummary`, selectHospital?.id],
        });

        // 특정 레포트 데이터도 명시적으로 무효화
        if (checkup3Data?.id) {
          queryClient.invalidateQueries({
            queryKey: [`getcheckup3Report`, checkup3Data?.id],
          });
        }
      } else {
        console.log("[디버깅] 저장 실패", data);
        setMsg({
          visible: true,
          title: "상담 내용 저장 실패",
          msg: data?.message || "저장에 실패했습니다.",
        });
      }
    },
    (error) => {
      console.error("[디버깅] 저장 오류", error);
      setMsg({
        visible: true,
        title: `항목 수정 실패`,
        msg: `상담 내용 저장에 실패했습니다: ${
          error?.message || "알 수 없는 오류"
        }`,
      });
    }
  );

  /* 동의여부 상태 수정 API */
  const { mutate: updateAgreeStatus } = usePut(
    [`updateAgreeStatus`],
    [],
    0,
    (data) => {
      console.log("[디버깅] updateAgreeStatus 응답", {
        success: data?.success,
        code: data?.code,
        message: data?.message,
        timestamp: new Date().toISOString(),
      });

      if (data?.success && data?.code === "0000") {
        // 동의여부 업데이트에 성공한 경우 다른 로직 없이 조용히 성공 처리
        // 상담 내용 저장 시 메시지가 표시됨
      } else {
        console.error("[디버깅] 동의여부 상태 업데이트 실패:", data?.message);
      }
    },
    (error) => {
      console.error("[디버깅] 동의여부 상태 업데이트 오류:", error?.message);
    }
  );

  /* 검진 데이터 수정 API */
  const { mutate: updateCheckupData } = usePut(
    [`updateCheckupData`],
    [],
    0,
    (data) => {
      console.log("[디버깅] updateCheckupData 응답", {
        success: data?.success,
        code: data?.code,
        message: data?.message,
        timestamp: new Date().toISOString(),
      });

      if (data?.success && data?.code === "0000") {
        // 검진 데이터 업데이트 성공
        queryClient.invalidateQueries({ queryKey: [`getcheckup3Report`] });
      } else {
        console.error("[디버깅] 검진 데이터 업데이트 실패:", data?.message);
      }
    },
    (error) => {
      console.error("[디버깅] 검진 데이터 업데이트 오류:", error?.message);
    }
  );

  /* 치료 항목 조회 */
  const { data: data1, isLoading: isLoading1 } = useGet(
    `/v1/dentist/checkup-report3/hospital-treatment-item/list/${selectHospitalId}`,
    [`treatmentitemlist`, selectHospitalId],
    0,
    true,
    false
  );
  const totalItemList = React.useMemo(() => {
    if (!data1) {
      return [];
    }
    if (data1?.success) {
      if (data1?.code === "0000" && data1?.data) {
        return data1?.data.map((data, index) => {
          return {
            ...data,
            id: index,
            image_info:
              data?.image_info === "" || !data?.image_info
                ? []
                : JSON.parse(data?.image_info),
            info:
              data?.info === "" || !data?.info ? {} : JSON.parse(data?.info),
            updated: getFormatDate(data?.updated, "yyyy/MM/dd"),
            created: getFormatDate(data?.created, "yyyy/MM/dd"),
          };
        });
      } else {
        setMsg({ visible: true, title: "치료 항목 조회", msg: data1?.message });
      }
    }
    return [];
  }, [data1]);

  /* 치료 옵션 조회 */
  const { data: data2, isLoading: isLoading2 } = useGet(
    `/v1/dentist/checkup-report3/hospital-treatment-option/list/${selectHospital?.id}`,
    [`treatmentoptionlist`, selectHospital?.id],
    0,
    true,
    false
  );
  const totalOptionList = React.useMemo(() => {
    if (!data2) {
      return [];
    }
    if (data2?.success) {
      if (data2?.code === "0000" && data2?.data) {
        return data2?.data.map((data, index) => {
          return {
            ...data,
            id: index,
            image_info:
              data?.image_info === "" || !data?.image_info
                ? []
                : JSON.parse(data?.image_info),
            info:
              data?.info === "" || !data?.info ? {} : JSON.parse(data?.info),
            updated: getFormatDate(data?.updated, "yyyy/MM/dd"),
            created: getFormatDate(data?.created, "yyyy/MM/dd"),
          };
        });
      } else {
        setMsg({ visible: true, title: "치료 옵션 조회", msg: data2?.message });
      }
    }
    return [];
  }, [data2]);

  React.useEffect(() => {
    setTreatmentItemList(totalItemList);
  }, [totalItemList]);

  React.useEffect(() => {
    setTreatmentOptionList(totalOptionList);
  }, [totalOptionList]);

  /**
   * 초기 데이터 가공 및 권한 체크
   * treatment_plan_final이 빈경우  treatment_plan 적용
   * select 항목 체크 없으면 기본값 1 적용
   * 권한 체크 (검진중인 의사만 수정 가능)
   */
  /* 작업 원내검진 데이터 */
  React.useEffect(() => {
    // totalItemList와 totalOptionList가 로드되기 전에는 처리하지 않음
    if (
      !isEmptyObject(reportData) &&
      totalItemList.length > 0 &&
      totalOptionList.length > 0
    ) {
      // 원본 데이터 복사 (불변성 유지)
      let newReportData = JSON.parse(JSON.stringify(reportData));

      // 한 번에 모든 데이터 처리를 완료합니다

      // 1. treatment_plan_final가 빈경우 treatment_plan으로 설정
      if (
        !newReportData?.treatment_plan_final ||
        isEmptyObject(newReportData?.treatment_plan_final) ||
        newReportData?.treatment_plan_final?.length === 0
      ) {
        newReportData.treatment_plan_final = newReportData?.treatment_plan.map(
          (item) => ({
            ...item,
            option_code: item?.option_code || "",
            option_name: item?.option_name || "",
            price: item?.price || 0,
            select: 1,
          })
        );

        // 초기 treatment_plan_final 설정 시 agree_status도 자동으로 설정
        // 기본적으로 전체동의(2)로 설정 (모든 항목이 select: 1로 설정되었으므로)
        newReportData.agree_status = 2;
      }

      // 2. 옵션 빈경우 기본옵션 적용
      if (
        newReportData?.treatment_plan_final &&
        newReportData?.treatment_plan_final.length > 0
      ) {
        newReportData.treatment_plan_final =
          newReportData.treatment_plan_final.map((item) => {
            // option_code와 option_name이 모두 존재하면 기존값 유지
            if (
              item?.option_code &&
              item?.option_code !== "" &&
              item?.option_name &&
              item?.option_name !== ""
            ) {
              return item;
            }
            // option_code나 option_name이 없는 경우에만 기본값 설정
            const treatmentItem = totalItemList.find(
              (titem) => titem?.code === item?.code
            );
            if (treatmentItem?.default_option_code) {
              const treatmentOption = totalOptionList.find(
                (oitem) => oitem?.code === treatmentItem?.default_option_code
              );

              if (treatmentOption) {
                return {
                  ...item,
                  option_code: treatmentOption?.code,
                  option_name: treatmentOption?.name,
                  price: treatmentOption?.price,
                };
              }
            }
            return item;
          });
      }

      // 3. select항목 체크해서 없으면 기본값 1 저장
      if (
        newReportData?.treatment_plan_final &&
        newReportData?.treatment_plan_final.length > 0
      ) {
        newReportData.treatment_plan_final =
          newReportData.treatment_plan_final.map((item) => ({
            ...item,
            select:
              item?.select === undefined || item?.select === null
                ? 1
                : item?.select,
          }));
      }

      // 4. 최종가격 초기화 로직 추가
      if (newReportData?.consultant_status !== 2) {
        // 상담이 완료되지 않은 상태에서는 선택합계를 기준으로 초기화
        const calculateSelectedPrice = (items) => {
          if (items) {
            return (
              items.reduce(
                (acc, item) =>
                  acc + (item?.price || 0) * (Number(item?.select) || 0),
                0
              ) || 0
            );
          }
          return 0;
        };

        const selectedTotalPrice = calculateSelectedPrice(newReportData?.treatment_plan_final);
        
        // 최종가격이 설정되지 않았거나 0인 경우 선택합계로 초기화
        if (!newReportData?.treatment_plan_final_price || newReportData?.treatment_plan_final_price === 0) {
          newReportData.treatment_plan_final_price = selectedTotalPrice;
        }
      }

      // 모든 처리가 완료된 후 한 번에 상태 업데이트
      setCheckup3Data(newReportData);
    }
  }, [reportData, totalItemList, totalOptionList]);

  /* 체크업 이미지 리스트 만들기 */
  const convertCheckupImageList = (data) => {
    const checupImageList = Object.entries(data?.checkup_image ?? {})
      .filter(([_, value]) => value && Object.keys(value).length > 0)
      .map(([key, value]) => ({
        file_id: value?.file_id ?? 0,
        filename: key,
        size: value?.size ?? "",
        file_url: value?.file_url ?? "",
        image_type: "notEmpty",
      }));
    //체크업 이미지 리스트에 추가 이미지 리스트 추가
    if (data?.additional_image && data?.additional_image?.length > 0) {
      return checupImageList.concat(data?.additional_image);
    } else {
      return checupImageList;
    }
  };

  /* 체크업 이미지 리스트 만들기 */
  React.useEffect(() => {
    setImageList(convertCheckupImageList(checkup3Data));
  }, [checkup3Data?.checkup_image, checkup3Data?.additional_image]);

  // 치료항목 선택 여부 확인
  React.useEffect(() => {
    // 치료항목이 있고, 선택된 항목이 하나도 없는 경우 true, 그 외에는 false
    const hasNoSelectedTreatment =
      checkup3Data?.treatment_plan_final?.length > 0 &&
      !checkup3Data?.treatment_plan_final?.some(
        (item) => Number(item?.select) === 1
      );

    setHasMissingTreatmentSelection(hasNoSelectedTreatment);
  }, [checkup3Data?.treatment_plan_final]);

  /**
   * 검진 저장 로직
   * treatment_plan_final, consultant_memo수정
   * contractual_precautions, documents 수정
   * consultant_status, payment_status, treatment_status 수정
   * treatment_plan_final_price 수정
   *
   */
  // 실제로 데이터를 저장하는 함수 분리
  const saveData = React.useCallback(
    (finalPrice, agreeStatusValue, skipDialog = false) => {
      console.log("[디버깅] saveData 함수 호출", {
        finalPrice,
        agreeStatusValue,
        skipDialog,
        timestamp: new Date().toISOString(),
      });

      // 먼저 agree_status를 업데이트하고 완료 후 나머지 데이터 저장
      updateAgreeStatus({
        url: `/v1/dentist/checkup3-report/report/agree-status/${checkup3Data?.id}`,
        body: { agree_status: agreeStatusValue },
      });

      // 검진 결과 데이터가 수정된 경우 저장
      if (checkup3Data?.checkup_result && !isEmptyObject(checkup3Data?.checkup_result)) {
        const checkupBody = {
          checkup_result: JSON.stringify(checkup3Data?.checkup_result),
          additional_image: isEmptyObject(checkup3Data?.additional_image) ? null : JSON.stringify(checkup3Data?.additional_image),
          consultant_messages: isEmptyObject(checkup3Data?.consultant_messages) ? null : JSON.stringify(checkup3Data?.consultant_messages),
          treatment_plan: isEmptyObject(checkup3Data?.treatment_plan) ? null : JSON.stringify(checkup3Data?.treatment_plan),
          checkup_status: checkup3Data?.checkup_status === 0 ? 1 : checkup3Data?.checkup_status,
        };
        
        updateCheckupData({
          url: `/v1/dentist/checkup3-report/report/checkup/${checkup3Data?.id}`,
          body: checkupBody,
        });
      }

      const body = {
        // ⚠️ 중요: agree_contract 필드는 절대 추가하지 마세요! ⚠️
        // agree_contract는 환자 앱에서만 업데이트되는 읽기 전용 필드입니다.
        // 병원 웹에서 이 필드를 전송하면 백엔드에서 "Unrecognized field" 에러가 발생합니다.
        // ❌ 절대 추가하면 안 됨: agree_contract: 0 또는 agree_contract: checkup3Data?.agree_contract
        
        consultant_memo: checkup3Data?.consultant_memo ?? "",
        contractual_precautions: isEmptyObject(
          checkup3Data?.contractual_precautions
        )
          ? null
          : JSON.stringify(checkup3Data?.contractual_precautions),
        documents: isEmptyObject(checkup3Data?.documents)
          ? null
          : JSON.stringify(checkup3Data?.documents),
        consultant_status:
          checkup3Data?.consultant_status === 0
            ? 1
            : checkup3Data?.consultant_status,
        payment_status: checkup3Data?.payment_status ?? 0,
        treatment_status: checkup3Data?.treatment_status ?? 0,
        treatment_plan_final_price: finalPrice ?? 0, // 항상 숫자값 (최소 0)
        treatment_plan_final: isEmptyObject(checkup3Data?.treatment_plan_final)
          ? null
          : JSON.stringify(checkup3Data?.treatment_plan_final),
      };

      console.log("[디버깅] saveData - API 요청 body", body);
      console.log("[디버깅] saveData - 치료항목 데이터", {
        treatment_plan_final: checkup3Data?.treatment_plan_final,
        is_empty: isEmptyObject(checkup3Data?.treatment_plan_final),
        json_data: isEmptyObject(checkup3Data?.treatment_plan_final)
          ? null
          : JSON.stringify(checkup3Data?.treatment_plan_final),
      });

      // UI에 동의여부 상태 반영 (로컬 상태 업데이트)
      setCheckup3Data({ ...checkup3Data, agree_status: agreeStatusValue });

      // 약간의 지연 후 상담 데이터 업데이트 (agree_status가 먼저 적용되도록)
      setTimeout(() => {
        updateCheckup3Consultant(
          {
            url: `/v1/dentist/checkup3-report/report/consultant/${checkup3Data?.id}`,
            body: body,
          },
          {
            onSuccess: (data) => {
              if (data?.success && data?.code === "0000") {
                // skipDialog가 true가 아닐 때만 다이얼로그 표시
                if (!skipDialog) {
                  // 동의여부 상태에 따른 메시지 구성
                  const agreeStatusText =
                    checkup3Data?.agree_status === 0
                      ? "미동의"
                      : checkup3Data?.agree_status === 1
                      ? "부분동의"
                      : "전체동의";

                  setMsg({
                    visible: true,
                    title: "상담 내용 저장 완료",
                    msg: `상담 내용이 저장되었습니다. 동의여부는 ${agreeStatusText}입니다.`,
                    isSuccess: true,
                    onOk: () => {
                      console.log("[디버깅] 저장 완료 메시지 - 확인 버튼 클릭");
                      // 변경사항 감지 상태 초기화
                      setHasUnsavedChanges(false);

                      // 상담 목록 페이지 데이터도 갱신되도록 추가 무효화
                      queryClient.invalidateQueries({
                        queryKey: [`getcheckup3ReportSummary`],
                      });
                    },
                  });
                } else {
                  // skipDialog가 true인 경우 변경사항 감지 상태만 초기화
                  setHasUnsavedChanges(false);
                }
              }
            },
          }
        );
      }, 100);
    },
    [checkup3Data, loginInfo, updateCheckup3Consultant, updateAgreeStatus]
  );

  const onSave = React.useCallback(
    (options = {}) => {
      if (checkup3Data) {
        console.log("[디버깅] 저장 버튼 클릭 - 시작", {
          checkup3Data_id: checkup3Data?.id,
          timestamp: new Date().toISOString(),
        });
        console.log("[디버깅] 저장 버튼 클릭 - 치료항목 데이터", {
          treatment_plan_final: checkup3Data?.treatment_plan_final,
          treatment_plan_final_price: checkup3Data?.treatment_plan_final_price,
        });

        // 선택합계 계산 함수
        const calculateSelectedPrice = (items) => {
          if (items) {
            return (
              items.reduce(
                (acc, item) =>
                  acc + (item?.price || 0) * (Number(item?.select) || 0),
                0
              ) || 0
            );
          }
          return 0;
        };

        // 전체합계 계산 함수
        const calculateTotalPrice = (items) => {
          if (items) {
            return (
              items.reduce((acc, item) => acc + (item?.price || 0), 0) || 0
            );
          }
          return 0;
        };

        // 선택합계 및 전체합계 계산
        const selectedTotalPrice = calculateSelectedPrice(
          checkup3Data?.treatment_plan_final
        );
        const totalPrice = calculateTotalPrice(
          checkup3Data?.treatment_plan_final
        );

        console.log("[디버깅] 저장 버튼 클릭 - 계산된 가격", {
          selectedTotalPrice,
          totalPrice,
        });

        // 동의여부 자동 계산
        let agreeStatusValue = 0; // 기본값: 미동의
        if (selectedTotalPrice > 0) {
          if (totalPrice === selectedTotalPrice) {
            agreeStatusValue = 2; // 전체동의
          } else {
            agreeStatusValue = 1; // 부분동의
          }
        }

        console.log("[디버깅] 저장 버튼 클릭 - 동의여부 계산", {
          agreeStatusValue,
          agree_status_before: checkup3Data?.agree_status,
        });

        // 그 외의 경우 바로 저장 진행
        console.log("[디버깅] 저장 버튼 클릭 - 바로 저장 진행");
        saveData(
          checkup3Data?.treatment_plan_final_price,
          agreeStatusValue,
          options?.skipDialog
        );
      }
    },
    [checkup3Data, saveData]
  );

  // 변경사항 감지 함수
  const handleChangeDetected = (hasChanges) => {
    setHasUnsavedChanges(hasChanges);
  };

  // 저장 후 변경사항 상태 초기화
  const onSaveComplete = React.useCallback(
    (options = {}) => {
      onSave(options);
      setHasUnsavedChanges(false);
    },
    [onSave]
  );

  /* 문진 조회 */
  const { data: questionnaireData, isLoading: isQuestionnaireLoading } = useGet(
    `/v1/member/questionnaire/hospital/${selectHospital?.id}/patient/${reportData?.patient_id}/answer`,
    [`getQuestionnaire`, selectHospital?.id, reportData?.patient_id],
    0,
    false,
    false
  );

  const handleQuestionnaireClick = () => {
    if (questionnaireData) {
      console.log("문진 데이터:", questionnaireData);
    }
  };

  if (isLoading || isLoading1 || isLoading2) {
    return <FullLoading />;
  }
  return (
    <>
      <MessageDialog
        msg={msg}
        setMsg={setMsg}
        onOk={() => setMsg({ visible: false })}
      />
      <Card
        className="treatment-card"
        style={{ margin: "15px", padding: "10px", display: "flex", flex: 1, overflow: isTablet ? "hidden" : "visible" }}
      >
        <CardHeader className="p-0">
          {selectHospitalIsLinked && (
            <Checkup3TopBar
              reportData={checkup3Data}
              step={"consultant"}
              onSave={onSaveComplete}
              hasUnsavedChanges={hasUnsavedChanges}
              hasMissingTreatmentSelection={hasMissingTreatmentSelection}
            />
          )}
        </CardHeader>

        <CardBody className="p-0">
          {selectHospitalIsLinked ? (
            <div className="layout-container">
              {isMobile || isTablet ? (
                // 모바일 & 태블릿 레이아웃 - 하나의 페이지로 통합
                <div className="mobile-unified-layout">
                  <div className="mobile-image-panel">
                    <div className="panel-container">
                      <div className="image-container">
                        <Checkup3DrawBoard
                          panes={IMAGE_PANE}
                          panelOrientation={"vertical"}
                          drawEditMode={true}
                          imageListEditMode={false}
                          showZoomEnable={false}
                          images={imageList}
                          data={checkup3Data?.checkup_result ?? {}}
                          boardWidth={"100%"}
                          boardHeight={isTablet ? "600px" : "400px"}
                          imageSizeHeightBase={true}
                          drawDataMode={true}
                          pageType="consultant"
                          updateData={updateCheckup3Consultant}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mobile-treatment-panel">
                    <ConsultantEditPanel
                      width={"100%"}
                      height={"auto"}
                      onChangeDetected={handleChangeDetected}
                    />
                  </div>
                </div>
              ) : (
                // 데스크탑 레이아웃 - 스플리터 사용
                <Splitter
                  style={{ width: "100%", height: "auto" }}
                  panes={splitterPanes}
                  onChange={onSplitterChange}
                >
                  {/* 왼쪽 ai데이터 포함 이미지 판넬 */}
                  <div className="panel-container">
                    <div className="image-container">
                      <Checkup3DrawBoard
                        panes={IMAGE_PANE}
                        panelOrientation={"vertical"}
                        drawEditMode={true}
                        imageListEditMode={false}
                        showZoomEnable={false}
                        images={imageList}
                        data={checkup3Data?.checkup_result ?? {}}
                        boardWidth={"100%"}
                        boardHeight={IMAGE_PANEL_HEIGHT}
                        imageSizeHeightBase={true} //높이기준
                        drawDataMode={true}
                        pageType="consultant"
                        updateData={updateCheckup3Consultant}
                      />
                    </div>
                  </div>
                  {/* 오른쪽 치료계획 판넬 */}
                  <ConsultantEditPanel
                    width={"100%"}
                    height={"100%"}
                    onChangeDetected={handleChangeDetected}
                  />
                </Splitter>
              )}
            </div>
          ) : (
            <div>
              <h4>권한이 없습니다.</h4>
            </div>
          )}
        </CardBody>
      </Card>
      <style>{`
        .layout-container {
          width: 100%;
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        
        .mobile-layout {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        
        .mobile-unified-layout {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 20px;
          padding: 16px;
          overflow-y: auto;
          height: 100%;
          /* 스크롤바 숨기기 */
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
        
        /* Chrome, Safari and Opera */
        .mobile-unified-layout::-webkit-scrollbar {
          display: none;
        }
        
        .mobile-image-panel {
          width: 100%;
        }
        
        .mobile-treatment-panel {
          width: 100%;
        }
        
        @media (max-width: 576px) {
          .treatment-card {
            margin: 5px !important;
            padding: 5px !important;
          }
        }

        @media (max-width: 992px) {
          .mobile-layout {
            gap: 12px;
          }
          
          .mobile-image-panel {
            min-height: 500px;
          }
          
          .mobile-treatment-panel {
            min-height: 600px;
          }
          
          .mobile-unified-layout {
            overflow-y: auto;
            padding: 12px;
          }
          
          .mobile-unified-layout .mobile-treatment-panel {
            min-height: auto;
          }
        }

        @media (max-width: 576px) {
          .treatment-card {
            margin: 5px !important;
            padding: 5px !important;
          }
          
          .mobile-layout {
            gap: 10px;
          }
          
          .mobile-image-panel {
            min-height: 400px;
          }
          
          .mobile-treatment-panel {
            min-height: 500px;
          }
        }

        .panel-container {
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 100%;
          align-items: flex-start;
          justify-content: flex-start;
          overflow: auto;
        }

        .panel-header {
          background-color: #f9fafc;
          padding: 6px 12px;
          border-bottom: 1px solid #edf2f7;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 40px;
        }

        .image-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          width: 100%;
          align-items: flex-start;
          justify-content: flex-start;
        }

        .panel-title {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
          color: #4a5568;
        }

        .questionnaire-button {
          margin: 10px;
          padding: 8px 16px;
          background-color: #4a90e2;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }
        
        .questionnaire-button:hover {
          background-color: #357abd;
        }
        
        .questionnaire-button:disabled {
          background-color: #ccc;
          cursor: not-allowed;
        }
      `}</style>
    </>
  );
};
