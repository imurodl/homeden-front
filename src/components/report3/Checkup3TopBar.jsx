/**
 * Checkup3TopBar
 *-------------------------------------------------------------------------------------------
 * Checkup3TopBar
 * 각 페이지 상단 표시 컴포넌트 (공통)
 * 상태에 따라 버튼 표시 및 이벤트 처리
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
  cameraIcon,
} from "@progress/kendo-svg-icons";
import { Button } from "@progress/kendo-react-buttons";
import { DropDownList } from "@progress/kendo-react-dropdowns";
import { MessageDialog } from "components/common/MessageDialog";
import { Dialog } from "@progress/kendo-react-dialogs";
import { StaffIntroModal } from "./StaffIntroModal";
import { CaptureOptionsModal } from "./capture/CaptureOptionsModal";

import {
  usePut,
  usePost,
  getFormatDate,
  BadgeSpan,
  useLoginInfoStore,
  useGet,
} from "libs";
import {
  checkupStatusDef,
  consultantStatusDef,
  treatmentStatusDef,
  treatmentStatusArray,
  paymentStatusDef,
  paymentStatusArray,
} from "data/defineDatas";

export const Checkup3TopBar = (props) => {
  const {
    reportData,
    onSave,
    step,
    hasUnsavedChanges,
    hasMissingToothSelection,
    hasMissingTreatmentSelection,
    showPrices = false, // ConsultantEditPanel에서 전달받는 가격 표시 상태
  } = props;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { loginInfo } = useLoginInfoStore();
  const [msg, setMsg] = React.useState({ visible: false });
  const [showConfirmDialog, setShowConfirmDialog] = React.useState(false);
  const [pendingAction, setPendingAction] = React.useState(null);
  const [showStaffIntroModal, setShowStaffIntroModal] = React.useState(false);
  const [showCaptureModal, setShowCaptureModal] = React.useState(false);
  const [currentTabTitle, setCurrentTabTitle] = React.useState("");

  /* 문진 조회 */
  const {
    data: questionnaireData,
    isLoading: isQuestionnaireLoading,
    refetch: refetchQuestionnaire,
  } = useGet(
    `/v1/member/questionnaire/hospital/${reportData?.hospital_id}/patient/${reportData?.patient_id}/answer`,
    [`getQuestionnaire`, reportData?.hospital_id, reportData?.patient_id],
    0,
    false,
    false
  );

  const handleQuestionnaireClick = async () => {
    if (!reportData?.hospital_id || !reportData?.patient_id) {
      setMsg({
        visible: true,
        title: "문진 조회",
        msg: "환자 또는 병원 정보가 없습니다.",
      });
      return;
    }
    
    try {
      const result = await refetchQuestionnaire();

      if (!result.data) {
        setMsg({
          visible: true,
          title: "문진 조회",
          msg: "문진 데이터가 없습니다.",
        });
        return;
      }

      if (result.data?.success && result.data?.code === "0000") {
        const data = result.data.data;

        // 카테고리별로 답변 분류
        const categories = {
          basic: {
            title: "기본 정보",
            items: [
              { question: "이름", answer: data.name },
              { question: "성별", answer: data.gender === 1 ? "남성" : "여성" },
              { question: "생년월일", answer: data.birthday },
              { question: "연락처", answer: data.phoneNumber },
              {
                question: "주소",
                answer: data.answers.find((a) => a.id === "q5")?.answer,
              },
            ],
          },
          emergency: {
            title: "긴급 연락처",
            items: [
              {
                question: "긴급 연락처 성명",
                answer: data.answers.find((a) => a.id === "q9")?.answer,
              },
              {
                question: "긴급 연락처 관계",
                answer: data.answers.find((a) => a.id === "q10")?.answer,
              },
              {
                question: "긴급 연락처 번호",
                answer: data.answers.find((a) => a.id === "q29")?.answer,
              },
            ],
          },
          insurance: {
            title: "보험 정보",
            items: [
              {
                question: "사보험 가입 여부",
                answer: data.answers.find((a) => a.id === "q6")?.answer,
              },
              {
                question: "사보험 가입 기간",
                answer: data.answers.find((a) => a.id === "q7")?.answer,
              },
              {
                question: "보험사",
                answer: data.answers.find((a) => a.id === "q8")?.answer,
              },
            ],
          },
          dental: {
            title: "치과 관련 정보",
            items: [
              {
                question: "내원 사유",
                answer: data.answers.find((a) => a.id === "q11")?.answer,
              },
              {
                question: "치료 필요 부위",
                answer: data.answers.find((a) => a.id === "q12")?.answer,
              },
              {
                question: "치과 알게된 경로",
                answer: data.answers.find((a) => a.id === "q13")?.answer,
              },
              {
                question: "마지막 치과 방문",
                answer: data.answers.find((a) => a.id === "q17")?.answer,
              },
              {
                question: "치과 치료 시 불안감",
                answer: data.answers.find((a) => a.id === "q25")?.answer,
              },
              {
                question: "수면치료 희망",
                answer: data.answers.find((a) => a.id === "q26")?.answer,
              },
            ],
          },
          health: {
            title: "건강 정보",
            items: [
              {
                question: "복용 중인 약물",
                answer: data.answers.find((a) => a.id === "q18")?.answer,
              },
              {
                question: "현재 질환",
                answer: data.answers.find((a) => a.id === "q19")?.answer,
              },
              {
                question: "알러지",
                answer: data.answers.find((a) => a.id === "q20")?.answer,
              },
              {
                question: "임신/수유 여부",
                answer: data.answers.find((a) => a.id === "q21")?.answer,
              },
              {
                question: "임신 주수",
                answer: data.answers.find((a) => a.id === "q22")?.answer,
              },
              {
                question: "흡연 여부",
                answer: data.answers.find((a) => a.id === "q23")?.answer,
              },
              {
                question: "흡연량",
                answer: data.answers.find((a) => a.id === "q24")?.answer,
              },
            ],
          },
          additional: {
            title: "추가 정보",
            items: [
              {
                question: "의료진 전달사항",
                answer: data.answers.find((a) => a.id === "q27")?.answer,
              },
            ],
          },
        };

        // HTML 생성
        const tableHtml = `
          <div style="max-height: 600px; overflow-y: auto; padding: 0 10px;">
            ${Object.entries(categories)
              .map(
                ([key, category]) => `
              <div style="margin-bottom: 20px;">
                <h3 style="color: #2b6cb0; margin: 0 0 10px 0; padding: 10px; background-color: #ebf8ff; border-radius: 4px;">
                  ${category.title}
                </h3>
                <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                  ${category.items
                    .map(
                      (item) => `
                    <tr>
                      <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 500; width: 30%; color: #4a5568;">
                        ${item.question}
                      </td>
                      <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #2d3748;">
                        ${
                          Array.isArray(item.answer)
                            ? item.answer.join(", ")
                            : item.answer
                        }
                      </td>
                    </tr>
                  `
                    )
                    .join("")}
                </table>
              </div>
            `
              )
              .join("")}
          </div>
        `;

        setMsg({
          visible: true,
          title: "문진 조회",
          msg: tableHtml,
          isSuccess: true,
          isHtml: true,
        });
      } else {
        setMsg({
          visible: true,
          title: "문진 조회",
          msg: result.data?.message || "문진 데이터 조회에 실패했습니다.",
        });
      }
    } catch (error) {
      console.error("문진 조회 중 오류 발생:", error);
      setMsg({
        visible: true,
        title: "문진 조회",
        msg: "문진 데이터 조회 중 오류가 발생했습니다.",
      });
    }
  };

  /* 검진 상태 수정  */
  const { mutate: updateCheckup3ReportStatus } = usePut(
    [`updateCheckup3ReportStatus`],
    [],
    0,
    (data) => {
      if (data?.success) {
        queryClient.invalidateQueries({ queryKey: [`getcheckup3Report`] }); //요청 리스트 무효화하고 다시 조회
        setMsg({
          visible: true,
          title: "검진 상태 변경",
          msg: "검진 상태 변경 완료",
          isSuccess: true,
        });
      } else {
        setMsg({ visible: true, title: "검진 상태 변경", msg: data?.message });
      }
    },
    (error) =>
      setMsg({
        visible: true,
        title: `검진 변경`,
        msg: `검진 상태 변경에 실패했습니다`,
      })
  );

  /* 상담 데이터 수정  */
  const { mutate: updateCheckup3Consultant } = usePut(
    [`updateCheckup3Consultant`],
    [],
    0,
    (data) => {
      if (data?.success && data?.code === "0000") {
        navigate(`/main/Checkup3Consultant/${reportData?.id}`);
      } else {
        setMsg({ visible: true, title: "항목 수정", msg: data?.message });
      }
    },
    (error) =>
      setMsg({
        visible: true,
        title: `항목 수정`,
        msg: `항목 수정에 실패했습니다`,
      })
  );

  /* 상담 상태 수정  */
  const { mutate: updateCheckup3ConsultantStatus } = usePut(
    [`updateCheckup3ConsultantStatus`],
    [],
    0,
    (data) => {
      if (data?.success) {
        queryClient.invalidateQueries({ queryKey: [`getcheckup3Report`] }); //요청 리스트 무효화하고 다시 조회

        // 동의여부 상태에 따른 메시지 구성 (agree_contract -> agree_status)
        const agreeStatusText =
          reportData?.agree_status === 0
            ? "미동의"
            : reportData?.agree_status === 1
            ? "부분동의"
            : "전체동의";

        setMsg({
          visible: true,
          title: "상담 상태 변경",
          msg: `상담 상태 변경 완료. 동의여부는 ${agreeStatusText}입니다.`,
          isSuccess: true,
        });
        navigate(`/main/checkup3consultant/${reportData?.id}`);
      } else {
        setMsg({ visible: true, title: "상담 상태 변경", msg: data?.message });
      }
    },
    (error) =>
      setMsg({
        visible: true,
        title: `상담 상태 변경`,
        msg: `상담 상태 변경에 실패했습니다`,
      })
  );

  /* 치료 상태 수정  */
  const { mutate: updateCheckup3TreatmentStatus } = usePut(
    [`updateCheckup3TreatmentStatus`],
    [],
    0,
    (data) => {
      if (data?.success) {
        queryClient.invalidateQueries({ queryKey: [`getcheckup3Report`] }); //요청 리스트 무효화하고 다시 조회
        setMsg({
          visible: true,
          title: "치료 상태 변경",
          msg: "치료 상태 변경 완료",
          isSuccess: true,
        });
        navigate(`/main/checkup3consultant/${reportData?.id}`);
      } else {
        setMsg({ visible: true, title: "치료 상태 변경", msg: data?.message });
      }
    },
    (error) =>
      setMsg({
        visible: true,
        title: `치료 상태 변경`,
        msg: `치료 상태 변경에 실패했습니다`,
      })
  );

  /* 수납 상태 수정  */
  const { mutate: updateCheckup3PaymentStatus } = usePut(
    [`updateCheckup3PaymentStatus`],
    [],
    0,
    (data) => {
      if (data?.success) {
        queryClient.invalidateQueries({ queryKey: [`getcheckup3Report`] }); //요청 리스트 무효화하고 다시 조회
        setMsg({
          visible: true,
          title: "수납 상태 변경",
          msg: "수납 상태 변경 완료",
          isSuccess: true,
        });
        navigate(`/main/checkup3consultant/${reportData?.id}`);
      } else {
        setMsg({ visible: true, title: "수납 상태 변경", msg: data?.message });
      }
    },
    (error) =>
      setMsg({
        visible: true,
        title: `수납 상태 변경`,
        msg: `수납 상태 변경에 실패했습니다`,
      })
  );

  /* 계약서 전송 */
  const { mutate: pushContract } = usePost(
    [`pushContract`],
    [],
    0,
    (data) => {
      if (data?.success) {
        setMsg({
          visible: true,
          title: "계약서 전송",
          msg: "계약서 전송이 완료되었습니다.",
          isSuccess: true,
        });
      } else {
        setMsg({ visible: true, title: "계약서 전송", msg: data?.message });
      }
    },
    (error) =>
      setMsg({
        visible: true,
        title: "계약서 전송",
        msg: "계약서 전송에 실패했습니다.",
      })
  );

  /* 검진 치료계획 페이지 이동 */
  const goTreatmentPlan = () => {
    // treatment_plan이 없거나 비어있으면 저장 알림
    if (
      !reportData?.treatment_plan ||
      reportData?.treatment_plan.length === 0
    ) {
      setMsg({
        visible: true,
        title: "치료계획",
        msg: "검진 데이터를 먼저 저장해야 치료계획 페이지로 이동할 수 있습니다.",
      });
      return;
    }

    // 저장되지 않은 변경사항이 있는 경우 처리
    if (hasUnsavedChanges) {
      setPendingAction("treatmentPlan");
      setShowConfirmDialog(true);
      return;
    }

    navigate(`/main/checkup3treatmentplan/${reportData?.id}`);
  };

  /**
   * 상담 페이지 이동 (상담상태 변경)
   * 검진 완료 상태에서 상담 데이터가 없으면 상담 데이터 추가
   */
  const goCheckup3Consultant = () => {
    // 치식 선택이 완료되지 않은 경우 이동 방지
    if (hasMissingToothSelection) {
      setMsg({
        visible: true,
        title: "치료부위 미설정",
        msg: "치료부위 설정을 완료해주세요. 붉은색 테두리가 있는 항목은 검진된 갯수만큼 치아번호를 선택해야 합니다.",
      });
      return;
    }

    // 저장되지 않은 변경사항이 있는 경우 처리
    if (hasUnsavedChanges) {
      setPendingAction("consultant");
      setShowConfirmDialog(true);
      return;
    }

    //검진 완료 상태에서 상담 데이터가 없으면 상담 데이터 추가
    if (
      reportData?.checkup_status === 2 &&
      (!reportData?.consultant_status || reportData?.consultant_status === 0)
    ) {
      /* 상담 데이터 추가(빈항목) */
      const body = {
        // ⚠️ 중요: agree_contract 필드는 절대 추가하지 마세요! ⚠️
        // agree_contract는 환자 앱에서만 업데이트되는 읽기 전용 필드입니다.
        // 병원 웹에서 이 필드를 전송하면 백엔드에서 "Unrecognized field" 에러가 발생합니다.
        // ❌ 절대 추가하면 안 됨: agree_contract: 0 또는 agree_contract: checkup3Data?.agree_contract
        
        consultant_memo: "",
        contractual_precautions: "",
        documents: null,
        consultant_status: 1, //상담대기 -> 상담중
        payment_status: 0,
        treatment_status: 0,
        treatment_plan_final_price: 0, // 명확하게 숫자 0으로 설정
        treatment_plan_final: null,
        // 상담사 정보 추가 (현재 로그인한 사용자)
        consultant_id: loginInfo?.id,
        consultant_name: loginInfo?.name,
      };

      updateCheckup3Consultant({
        url: `/v1/dentist/checkup3-report/report/consultant/${reportData?.id}`,
        body: body,
      });
    } else {
      navigate(`/main/checkup3consultant/${reportData?.id}`);
    }
  };

  /* 검진 완료 (검진상태 변경) 검진중 -> 검진완료 */
  const checkupComplete = () => {
    // 치식 선택이 완료되지 않은 경우 이동 방지
    if (hasMissingToothSelection) {
      setMsg({
        visible: true,
        title: "치료부위 미설정",
        msg: "치료부위 설정을 완료해주세요. 붉은색 테두리가 있는 항목은 검진된 갯수만큼 치아번호를 선택해야 합니다.",
      });
      return;
    }

    // 저장되지 않은 변경사항이 있는 경우 처리
    if (hasUnsavedChanges) {
      setPendingAction("complete");
      setShowConfirmDialog(true);
      return;
    }

    if (reportData?.checkup_status === 1) {
      updateCheckup3ReportStatus({
        url: `/v1/dentist/checkup3-report/report/checkup-status/${reportData?.id}`,
        body: { checkup_status: 2 },
      }); //검진중 -> 검진완료
    }
  };

  /* 치료상태 변경 */
  const changeTreatmentStatus = (e) => {
    if (reportData?.consultant_status === 2) {
      updateCheckup3TreatmentStatus({
        url: `/v1/dentist/checkup3-report/report/treatment-status/${reportData?.id}`,
        body: { treatment_status: e.value.key },
      });
    } else {
      setMsg({
        visible: true,
        title: "치료 상태 변경",
        msg: "상담 상태가 완료되지 않았습니다.",
      });
    }
  };

  /* 수납상태 변경 */
  const changePaymentStatus = (e) => {
    if (reportData?.consultant_status === 2) {
      updateCheckup3PaymentStatus({
        url: `/v1/dentist/checkup3-report/report/payment-status/${reportData?.id}`,
        body: { payment_status: e.value.key },
      });
    } else {
      setMsg({
        visible: true,
        title: "수납 상태 변경",
        msg: "상담 상태가 완료되지 않았습니다.",
      });
    }
  };

  // 생년월일 추출 함수
  const getBirthDate = (residentNumber) => {
    if (!residentNumber || residentNumber.length < 6) return "생년월일 없음";

    const yearPrefix = residentNumber.charAt(6) <= "2" ? "19" : "20";
    const year = yearPrefix + residentNumber.substring(0, 2);
    const month = residentNumber.substring(2, 4);
    const day = residentNumber.substring(4, 6);

    return `${year}.${month}.${day}`;
  };

  // 상태별 배지 스타일 정의
  const getBadgeStyle = (status, type) => {
    // 검진 상태에 따른 스타일
    if (type === "checkup") {
      switch (status) {
        case 0: // 검진신청
          return {
            backgroundColor: "#e8f5e9",
            color: "#388e3c",
            boxShadow: "0 2px 4px rgba(56, 142, 60, 0.15)",
            border: "1px solid #c8e6c9",
          };
        case 1: // 검진중
          return {
            backgroundColor: "#ffeae5",
            color: "#c72600",
            boxShadow: "0 2px 4px rgba(199, 38, 0, 0.15)",
            border: "1px solid #ffccbc",
          };
        case 2: // 검진완료
          return {
            backgroundColor: "#f5f5f5",
            color: "#5a5a5a",
            boxShadow: "0 2px 4px rgba(90, 90, 90, 0.1)",
            border: "1px solid #e0e0e0",
          };
        default:
          return {
            backgroundColor: "#e0e0e0",
            color: "#4f4e4f",
            boxShadow: "0 2px 4px rgba(79, 78, 79, 0.1)",
            border: "1px solid #c5c5c5",
          };
      }
    }

    // 상담 상태에 따른 스타일
    if (type === "consultant") {
      switch (status) {
        case 0: // 상담대기
          return {
            backgroundColor: "#e8f5e9",
            color: "#388e3c",
            boxShadow: "0 2px 4px rgba(56, 142, 60, 0.15)",
            border: "1px solid #c8e6c9",
          };
        case 1: // 상담중
          return {
            backgroundColor: "#f8e8f9",
            color: "#600071",
            boxShadow: "0 2px 4px rgba(96, 0, 113, 0.15)",
            border: "1px solid #e1bee7",
          };
        case 2: // 상담완료
          return {
            backgroundColor: "#f5f5f5",
            color: "#5a5a5a",
            boxShadow: "0 2px 4px rgba(90, 90, 90, 0.1)",
            border: "1px solid #e0e0e0",
          };
        default:
          return {
            backgroundColor: "#e0e0e0",
            color: "#4f4e4f",
            boxShadow: "0 2px 4px rgba(79, 78, 79, 0.1)",
            border: "1px solid #c5c5c5",
          };
      }
    }

    // 기본값 반환
    return {
      backgroundColor: "#e0e0e0",
      color: "#4f4e4f",
      boxShadow: "0 2px 4px rgba(79, 78, 79, 0.1)",
      border: "1px solid #c5c5c5",
    };
  };

  // 상태 배지 렌더링
  const renderStatusBadge = () => {
    let status = null;
    let statusText = "";
    let statusType = "";

    if (step === "checkup" || step === "treatmentplan") {
      status = reportData?.checkup_status;
      statusText = checkupStatusDef[status];
      statusType = "checkup";
    } else if (step === "consultant") {
      status = reportData?.consultant_status;
      statusText = consultantStatusDef[status];
      statusType = "consultant";
    }

    return (
      <BadgeSpan
        colorStyle={getBadgeStyle(status, statusType)}
        text={statusText}
      />
    );
  };

  // 저장 함수 확장
  const handleSave = (shouldSendContract = false) => {
    console.log(
      "handleSave called with shouldSendContract:",
      shouldSendContract
    );
    console.log("Current final price:", reportData?.treatment_plan_final_price);
    console.log("ahwl ?", shouldSendContract);
    console.log(shouldSendContract == true);
    // 치식 선택이 완료되지 않은 경우 저장 방지
    if (hasMissingToothSelection) {
      setMsg({
        visible: true,
        title: "치료부위 미설정",
        msg: "치료부위 설정을 완료해주세요. 붉은색 테두리가 있는 항목은 검진된 갯수만큼 치아번호를 선택해야 합니다.",
      });
      return;
    }

    // 상담 페이지에서만 최종가격 체크
    if (step === "consultant") {
      // 선택합계가 0보다 큰 경우에만 최종가격 필수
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

      // 선택합계 계산
      const selectedTotalPrice = calculateSelectedPrice(
        reportData?.treatment_plan_final
      );
      // 선택합계가 0보다 크고 최종가격이 0인 경우에만 확인 대화상자 표시
      // 미동의 케이스(선택합계가 0)인 경우에는 최종가격이 0이어도 저장 가능
      if (
        selectedTotalPrice > 0 &&
        (reportData?.treatment_plan_final_price === 0 ||
          reportData?.treatment_plan_final_price === null ||
          reportData?.treatment_plan_final_price === undefined)
      ) {
        setMsg({
          visible: true,
          title: "최종가격 확인",
          msg: "최종가격이 0원으로 설정되어 있습니다. 이대로 진행하시겠습니까?",
          isConfirm: true,
          onOk: () => {
            // 확인 누르면 저장 진행
            onSave({
              skipDialog: shouldSendContract,
            });
            if (shouldSendContract) {
              sendContract();
            }
          },
        });
        return;
      }
    }

    // 상담 페이지에서 치료항목 선택 여부 확인 - 미동의 케이스는 제외
    if (step === "consultant" && hasMissingTreatmentSelection) {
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

      // 선택합계 계산
      const selectedTotalPrice = calculateSelectedPrice(
        reportData?.treatment_plan_final
      );

      // 선택합계가 0인 경우(미동의 케이스)에는 치료항목이 선택되지 않아도 저장 가능
      if (selectedTotalPrice > 0) {
        setMsg({
          visible: true,
          title: "치료항목 미선택",
          msg: "선택된 치료항목이 없습니다. 최소 하나 이상의 치료항목을 선택해주세요.",
        });
        return;
      }
    }

    onSave({
      skipDialog: shouldSendContract,
    });
    if (shouldSendContract) {
      sendContract();
    }
  };

  const sendContract = () =>
    pushContract({
      url: `/v1/dentist/checkup3-report/report/${reportData?.id}/push`,
    });

  // 저장 확인 대화상자 취소 처리
  const handleConfirmDialogCancel = () => {
    setShowConfirmDialog(false);
    setPendingAction(null);
  };

  /* 저장 확인 대화상자 계속 진행 처리 */
  const handleConfirmDialogContinue = () => {
    setShowConfirmDialog(false);

    // 저장하지 않고 계속 진행
    if (pendingAction === "treatmentPlan") {
      // 검진 데이터가 이미 저장되어 있는 경우에만 이동
      if (reportData?.treatment_plan && reportData.treatment_plan.length > 0) {
        navigate(`/main/checkup3treatmentplan/${reportData?.id}`);
      } else {
        setMsg({
          visible: true,
          title: "치료계획",
          msg: "검진 데이터가 저장되어 있지 않습니다. 먼저 저장해주세요.",
        });
      }
    } else if (pendingAction === "consultant") {
      navigate(`/main/checkup3consultant/${reportData?.id}`);
    } else if (
      pendingAction === "consultantComplete" &&
      reportData?.consultant_status === 1
    ) {
      // 상담완료 처리
      updateCheckup3ConsultantStatus({
        url: `/v1/dentist/checkup3-report/report/consultant-status/${reportData?.id}`,
        body: { consultant_status: 2 },
      });
    }

    setPendingAction(null);
  };

  // 저장 확인 대화상자에서 저장 후 진행 처리
  const handleConfirmDialogSaveAndContinue = () => {
    // 상담 페이지에서 최종가격 체크
    if (step === "consultant") {
      // 선택합계가 0보다 큰 경우에만 최종가격 필수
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

      // 선택합계 계산
      const selectedTotalPrice = calculateSelectedPrice(
        reportData?.treatment_plan_final
      );

      // 선택합계가 0보다 크고 최종가격이 0인 경우에만 확인 대화상자 표시
      // 미동의 케이스(선택합계가 0)인 경우에는 최종가격이 0이어도 저장 가능
      if (
        selectedTotalPrice > 0 &&
        (reportData?.treatment_plan_final_price === 0 ||
          reportData?.treatment_plan_final_price === null ||
          reportData?.treatment_plan_final_price === undefined)
      ) {
        setShowConfirmDialog(false);
        setPendingAction(null);

        setMsg({
          visible: true,
          title: "최종가격 확인",
          msg: "최종가격이 0원으로 설정되어 있습니다. 이대로 진행하시겠습니까?",
          isConfirm: true,
          onOk: () => {
            // 확인 누르면 원래 동작 진행
            setShowConfirmDialog(false);
            onSave();

            setTimeout(() => {
              if (pendingAction === "treatmentPlan") {
                navigate(`/main/checkup3treatmentplan/${reportData?.id}`);
              } else if (pendingAction === "consultant") {
                navigate(`/main/checkup3consultant/${reportData?.id}`);
              }
              setPendingAction(null);
            }, 300);
          },
        });
        return;
      }
    }

    setShowConfirmDialog(false);

    // 저장 후 진행
    onSave();

    // 저장 완료 후 다음 로직 실행
    setTimeout(() => {
      if (pendingAction === "treatmentPlan") {
        navigate(`/main/checkup3treatmentplan/${reportData?.id}`);
      } else if (pendingAction === "consultant") {
        navigate(`/main/checkup3consultant/${reportData?.id}`);
      }

      setPendingAction(null);
    }, 300);
  };

  // 저장 후 검진완료 처리
  const handleConfirmDialogSaveAndComplete = () => {
    // 치식 선택이 완료되지 않은 경우 처리 중단
    if (hasMissingToothSelection) {
      setShowConfirmDialog(false);
      setPendingAction(null);
      setMsg({
        visible: true,
        title: "치료부위 미설정",
        msg: "치료부위 설정을 완료해주세요. 붉은색 테두리가 있는 항목은 검진된 갯수만큼 치아번호를 선택해야 합니다.",
      });
      return;
    }

    // 상담 페이지에서 최종가격 체크
    if (step === "consultant") {
      // 선택합계가 0보다 큰 경우에만 최종가격 필수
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

      // 선택합계 계산
      const selectedTotalPrice = calculateSelectedPrice(
        reportData?.treatment_plan_final
      );

      // 선택합계가 0보다 크고 최종가격이 0인 경우에만 확인 대화상자 표시
      // 미동의 케이스(선택합계가 0)인 경우에는 최종가격이 0이어도 저장 가능
      if (
        selectedTotalPrice > 0 &&
        (reportData?.treatment_plan_final_price === 0 ||
          reportData?.treatment_plan_final_price === null ||
          reportData?.treatment_plan_final_price === undefined)
      ) {
        setShowConfirmDialog(false);
        setPendingAction(null);

        setMsg({
          visible: true,
          title: "최종가격 확인",
          msg: "최종가격이 0원으로 설정되어 있습니다. 이대로 진행하시겠습니까?",
          isConfirm: true,
          onOk: () => {
            // 확인 누르면 원래 동작 진행
            setShowConfirmDialog(false);
            onSave();

            setTimeout(() => {
              if (
                pendingAction === "complete" &&
                reportData?.checkup_status === 1
              ) {
                updateCheckup3ReportStatus({
                  url: `/v1/dentist/checkup3-report/report/checkup-status/${reportData?.id}`,
                  body: { checkup_status: 2 },
                });
              }
              setPendingAction(null);
            }, 300);
          },
        });
        return;
      }
    }

    setShowConfirmDialog(false);

    // 저장 후 진행
    onSave();

    // 저장 완료 후 검진완료 처리
    setTimeout(() => {
      if (pendingAction === "complete" && reportData?.checkup_status === 1) {
        updateCheckup3ReportStatus({
          url: `/v1/dentist/checkup3-report/report/checkup-status/${reportData?.id}`,
          body: { checkup_status: 2 },
        });
      }

      setPendingAction(null);
    }, 300);
  };

  /* 상담 완료 (상담상태 변경) 상담중 -> 상담완료 */
  const consultantComplete = () => {
    // 치료항목이 선택되지 않았는지 확인
    if (hasMissingTreatmentSelection) {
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

      // 선택합계 계산
      const selectedTotalPrice = calculateSelectedPrice(
        reportData?.treatment_plan_final
      );

      // 선택합계가 0인 경우(미동의 케이스)에는 치료항목이 선택되지 않아도 완료 가능
      if (selectedTotalPrice > 0) {
        setMsg({
          visible: true,
          title: "상담 완료 불가",
          msg: "선택된 치료항목이 없습니다. 최소 하나 이상의 치료항목을 선택해주세요.",
        });
        return;
      }
    }

    // 최종가격 체크 로직 추가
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

    const selectedTotalPrice = calculateSelectedPrice(
      reportData?.treatment_plan_final
    );

    // 선택한 항목의 금액이 0보다 크지만 최종가격이 0인 경우 경고
    if (
      selectedTotalPrice > 0 &&
      (reportData?.treatment_plan_final_price === 0 ||
        reportData?.treatment_plan_final_price === null ||
        reportData?.treatment_plan_final_price === undefined)
    ) {
      setMsg({
        visible: true,
        title: "최종가격 확인",
        msg: "최종가격이 0원으로 설정되어 있습니다. 이대로 진행하시겠습니까?",
        isConfirm: true,
        onOk: () => {
          onSave();
          setTimeout(() => {
            if (reportData?.consultant_status === 1) {
              updateCheckup3ConsultantStatus({
                url: `/v1/dentist/checkup3-report/report/consultant-status/${reportData?.id}`,
                body: { consultant_status: 2 },
              });
            }
          }, 300);
        },
      });
      return;
    }

    // 최초 상담 결과가 한 번도 저장된 적이 없는 경우 체크
    const hasInitialSave =
      reportData?.treatment_plan_final_last_updated ||
      reportData?.last_saved_at ||
      reportData?.updated_at ||
      (reportData?.id &&
        ((reportData?.treatment_plan_final &&
          reportData?.treatment_plan_final.length > 0) ||
          reportData?.consultant_memo ||
          (reportData?.contractual_precautions &&
            Object.keys(reportData?.contractual_precautions).length > 0)));

    if (!hasInitialSave) {
      setMsg({
        visible: true,
        title: "상담 내용 저장 필요",
        msg: "상담 내용이 저장되지 않았습니다. 저장 후 완료하시겠습니까?",
        isConfirm: true,
        onOk: () => {
          onSave();
          setTimeout(() => {
            if (reportData?.consultant_status === 1) {
              updateCheckup3ConsultantStatus({
                url: `/v1/dentist/checkup3-report/report/consultant-status/${reportData?.id}`,
                body: { consultant_status: 2 },
              });
            }
          }, 300);
        },
      });
      return;
    }

    // 저장되지 않은 변경사항이 있는 경우 처리
    if (hasUnsavedChanges) {
      setPendingAction("consultantComplete");
      setShowConfirmDialog(true);
      return;
    }

    // 모든 검증을 통과하면 상담 완료 처리
    if (reportData?.consultant_status === 1) {
      updateCheckup3ConsultantStatus({
        url: `/v1/dentist/checkup3-report/report/consultant-status/${reportData?.id}`,
        body: { consultant_status: 2 },
      }); // 상담중 -> 상담완료
    }
  };

  // 저장 확인 대화상자에서 저장 후 상담완료 처리
  const handleConfirmDialogSaveAndConsultantComplete = () => {
    // 상담 페이지에서 최종가격 체크
    if (step === "consultant") {
      // 선택합계가 0보다 큰 경우에만 최종가격 필수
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

      // 선택합계 계산
      const selectedTotalPrice = calculateSelectedPrice(
        reportData?.treatment_plan_final
      );

      // 선택합계가 0보다 크고 최종가격이 0인 경우에만 확인 대화상자 표시
      if (
        selectedTotalPrice > 0 &&
        (reportData?.treatment_plan_final_price === 0 ||
          reportData?.treatment_plan_final_price === null ||
          reportData?.treatment_plan_final_price === undefined)
      ) {
        setShowConfirmDialog(false);
        setPendingAction(null);

        setMsg({
          visible: true,
          title: "최종가격 확인",
          msg: "최종가격이 0원으로 설정되어 있습니다. 이대로 진행하시겠습니까?",
          isConfirm: true,
          onOk: () => {
            // 확인 누르면 저장 후 상담완료 처리 진행
            setShowConfirmDialog(false);
            onSave();

            setTimeout(() => {
              if (reportData?.consultant_status === 1) {
                updateCheckup3ConsultantStatus({
                  url: `/v1/dentist/checkup3-report/report/consultant-status/${reportData?.id}`,
                  body: { consultant_status: 2 },
                });
              }
              setPendingAction(null);
            }, 300);
          },
        });
        return;
      }
    }

    setShowConfirmDialog(false);

    // 저장 후 진행
    onSave();

    // 저장 완료 후 상담완료 처리
    setTimeout(() => {
      if (
        pendingAction === "consultantComplete" &&
        reportData?.consultant_status === 1
      ) {
        updateCheckup3ConsultantStatus({
          url: `/v1/dentist/checkup3-report/report/consultant-status/${reportData?.id}`,
          body: { consultant_status: 2 },
        });
      }

      setPendingAction(null);
    }, 300);
  };

  // 현재 활성 탭 감지
  React.useEffect(() => {
    const activeTab = document.querySelector('.k-tabstrip-tab.k-active');
    if (activeTab) {
      setCurrentTabTitle(activeTab.textContent || '');
    }
  }, []);

  // 캡처 버튼 클릭 핸들러
  const handleCaptureClick = () => {
    // 현재 활성 탭 다시 확인
    const activeTab = document.querySelector('.k-tabstrip-tab.k-active');
    if (activeTab) {
      setCurrentTabTitle(activeTab.textContent || '');
    }
    setShowCaptureModal(true);
  };

  return (
    <>
      <MessageDialog
        msg={msg}
        setMsg={setMsg}
        onOk={() => setMsg({ visible: false })}
      />

      {/* 의료진 안내 모달 */}
      <StaffIntroModal
        isOpen={showStaffIntroModal}
        onClose={() => setShowStaffIntroModal(false)}
        hospitalId={reportData?.hospital_id}
        patientName={reportData?.patient_name}
      />

      {/* 캡처 옵션 모달 */}
      {showCaptureModal && (
        <CaptureOptionsModal
          visible={showCaptureModal}
          onClose={() => {
            setShowCaptureModal(false);
          }}
          reportData={reportData}
          loginInfo={loginInfo}
          currentTabTitle={currentTabTitle}
          pageShowPrices={showPrices}
        />
      )}

      {/* 저장 확인 대화상자 */}
      {showConfirmDialog && (
        <Dialog
          title="저장되지 않은 변경사항"
          onClose={handleConfirmDialogCancel}
          width={450}
        >
          <div className="confirm-dialog-content">
            <p>저장되지 않은 변경사항이 있습니다. 어떻게 진행하시겠습니까?</p>
            <div className="confirm-dialog-actions">
              <Button
                className="dialog-button cancel-button"
                onClick={handleConfirmDialogCancel}
              >
                취소
              </Button>

              {pendingAction === "complete" ? (
                <>
                  <Button
                    className={`dialog-button continue-button ${
                      hasMissingToothSelection ? "disabled-button" : ""
                    }`}
                    onClick={() => {
                      if (hasMissingToothSelection) {
                        setShowConfirmDialog(false);
                        setPendingAction(null);
                        setMsg({
                          visible: true,
                          title: "치료부위 미설정",
                          msg: "치료부위 설정을 완료해주세요. 붉은색 테두리가 있는 항목은 검진된 갯수만큼 치아번호를 선택해야 합니다.",
                        });
                        return;
                      }

                      setShowConfirmDialog(false);
                      if (reportData?.checkup_status === 1) {
                        updateCheckup3ReportStatus({
                          url: `/v1/dentist/checkup3-report/report/checkup-status/${reportData?.id}`,
                          body: { checkup_status: 2 },
                        });
                      }
                      setPendingAction(null);
                    }}
                    title={
                      hasMissingToothSelection
                        ? "치료부위 설정이 완료되지 않았습니다"
                        : ""
                    }
                  >
                    저장하지 않고 완료처리
                  </Button>
                  <Button
                    className={`dialog-button save-continue-button ${
                      hasMissingToothSelection ? "disabled-button" : ""
                    }`}
                    onClick={handleConfirmDialogSaveAndComplete}
                    title={
                      hasMissingToothSelection
                        ? "치료부위 설정이 완료되지 않았습니다"
                        : ""
                    }
                  >
                    저장 후 완료처리
                  </Button>
                </>
              ) : pendingAction === "consultantComplete" ? (
                <>
                  <Button
                    className="dialog-button continue-button"
                    onClick={() => {
                      setShowConfirmDialog(false);
                      if (reportData?.consultant_status === 1) {
                        updateCheckup3ConsultantStatus({
                          url: `/v1/dentist/checkup3-report/report/consultant-status/${reportData?.id}`,
                          body: { consultant_status: 2 },
                        });
                      }
                      setPendingAction(null);
                    }}
                  >
                    저장하지 않고 완료처리
                  </Button>
                  <Button
                    className="dialog-button save-continue-button"
                    onClick={handleConfirmDialogSaveAndConsultantComplete}
                  >
                    저장 후 완료처리
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    className="dialog-button continue-button"
                    onClick={handleConfirmDialogContinue}
                  >
                    저장하지 않고 계속
                  </Button>
                  <Button
                    className="dialog-button save-continue-button"
                    onClick={handleConfirmDialogSaveAndContinue}
                  >
                    저장 후 계속
                  </Button>
                </>
              )}
            </div>
          </div>
        </Dialog>
      )}

      <AppBar className="topbar" positionMode="static">
        <div className="topbar-inner">
          {/* 왼쪽 섹션: 환자 정보 */}
          <div className="topbar-left" style={{ flex: 2.3 }}>
            <div className="patient-info">
              <span className="patient-name">
                {reportData?.patient_name ?? ""}
              </span>
              <span className="patient-birth">
                ({reportData?.patient_birth_date ? getFormatDate(reportData.patient_birth_date, "yyyy.MM.dd") : 
                  reportData?.patient_birthdate ? getFormatDate(reportData.patient_birthdate, "yyyy.MM.dd") :
                  reportData?.birthdate ? getFormatDate(reportData.birthdate, "yyyy.MM.dd") :
                  reportData?.birthday ? getFormatDate(reportData.birthday, "yyyy.MM.dd") : 
                  reportData?.birth_date ? getFormatDate(reportData.birth_date, "yyyy.MM.dd") :
                  "생년월일 없음"})
              </span>
              <Button
                className="questionnaire-button"
                onClick={handleQuestionnaireClick}
                title="문진 조회"
              >
                문진 조회
              </Button>
              {reportData?.chart_number && (
                <span className="patient-chart-number">
                  #{reportData.chart_number}
                </span>
              )}
              {renderStatusBadge()}
              <div className="meta-info">
                <div className="meta-item checkup-date">
                  <span className="meta-label">검진일</span>
                  <span className="meta-value">
                    {getFormatDate(reportData?.checkup_date, "yyyy.MM.dd")}
                  </span>
                </div>
                <div className="meta-item staff-person">
                  <div className="custom-avatar dentist">
                    <img
                      src={`${process.env.PUBLIC_URL}/front_resource/svg-icons/dentist_avatar.svg`}
                      alt="담당의사"
                    />
                  </div>
                  <div className="staff-info">
                    <span className="staff-label">담당의사</span>
                    <span className="staff-name">{reportData?.dentist_name ?? ""}</span>
                  </div>
                </div>
                <div className="meta-item staff-person">
                  <div className="custom-avatar consultant">
                    <img
                      src={`${process.env.PUBLIC_URL}/front_resource/svg-icons/staff_avatar.svg`}
                      alt="상담자"
                    />
                  </div>
                  <div className="staff-info">
                    <span className="staff-label">상담자</span>
                    <span className="staff-name">{reportData?.consultant_name ?? ""}</span>
                  </div>
                </div>
                <Button
                  className="staff-intro-button"
                  onClick={() => setShowStaffIntroModal(true)}
                  title="의료진 안내"
                >
                  의료진안내
                </Button>
              </div>
            </div>
          </div>

          {/* 오른쪽 섹션: 액션 버튼 */}
          <div className="topbar-right" style={{ flex: 0.7 }}>
            <div className="action-buttons">
              {step === "checkup" && (
                <>
                  <Button
                    className={`action-button save-button ${
                      hasMissingToothSelection ? "disabled-button" : ""
                    }`}
                    icon={saveIcon}
                    onClick={() => handleSave(false)}
                    title={
                      hasMissingToothSelection
                        ? "치료부위 설정을 완료해주세요"
                        : ""
                    }
                  >
                    저장
                  </Button>

                  <Button
                    className={`action-button next-button ${
                      !reportData?.treatment_plan ||
                      reportData?.treatment_plan.length === 0
                        ? "disabled-button"
                        : ""
                    }`}
                    icon={chevronRightIcon}
                    onClick={goTreatmentPlan}
                    title={
                      !reportData?.treatment_plan ||
                      reportData?.treatment_plan.length === 0
                        ? "검진 데이터를 먼저 저장해주세요"
                        : "치료계획 설정 페이지로 이동"
                    }
                  >
                    치료계획설정
                  </Button>
                </>
              )}

              {step === "treatmentplan" && (
                <>
                  <Button
                    className={`action-button save-button ${
                      hasMissingToothSelection ? "disabled-button" : ""
                    }`}
                    icon={saveIcon}
                    onClick={() => handleSave(false)}
                    title={
                      hasMissingToothSelection
                        ? "치료부위 설정을 완료해주세요"
                        : ""
                    }
                  >
                    저장
                  </Button>

                  {reportData?.checkup_status === 1 && (
                    <Button
                      className={`action-button complete-button ${
                        hasMissingToothSelection ? "disabled-button" : ""
                      }`}
                      icon={checkOutlineIcon}
                      onClick={checkupComplete}
                      title={
                        hasMissingToothSelection
                          ? "치료부위 설정을 완료해주세요. 붉은색 테두리가 있는 항목은 검진된 갯수만큼 치아번호를 선택해야 합니다."
                          : "검진 완료 처리"
                      }
                    >
                      검진완료
                    </Button>
                  )}

                  {reportData?.checkup_status === 2 && (
                    <Button
                      className={`action-button next-button ${
                        hasMissingToothSelection ? "disabled-button" : ""
                      }`}
                      icon={chevronRightIcon}
                      onClick={goCheckup3Consultant}
                      title={
                        hasMissingToothSelection
                          ? "치료부위 설정을 완료해주세요"
                          : "상담 페이지로 이동"
                      }
                    >
                      상담하기
                    </Button>
                  )}
                </>
              )}

              {step === "consultant" && reportData?.consultant_status === 1 && (
                <Button
                  className={`action-button save-button ${
                    hasMissingToothSelection ? "disabled-button" : ""
                  }`}
                  icon={saveIcon}
                  onClick={() => handleSave(false)}
                  title={
                    hasMissingToothSelection
                      ? "치료부위 설정을 완료해주세요"
                      : ""
                  }
                >
                  저장
                </Button>
              )}

              {step === "consultant" && reportData?.consultant_status === 1 && (
                <Button
                  className={`action-button complete-button ${
                    hasMissingTreatmentSelection ||
                    // 저장된 적이 있는지 확인 (treatment_plan_final의 last_updated 필드나 다른 지표로 판단)
                    !(
                      reportData?.treatment_plan_final_last_updated ||
                      reportData?.last_saved_at ||
                      reportData?.updated_at ||
                      (reportData?.id &&
                        ((reportData?.treatment_plan_final &&
                          reportData?.treatment_plan_final.length > 0) ||
                          reportData?.consultant_memo ||
                          (reportData?.contractual_precautions &&
                            Object.keys(reportData?.contractual_precautions)
                              .length > 0)))
                    )
                      ? "disabled-button"
                      : ""
                  }`}
                  icon={checkOutlineIcon}
                  onClick={consultantComplete}
                  title={
                    hasMissingTreatmentSelection
                      ? "선택된 치료항목이 없습니다"
                      : !(
                          reportData?.treatment_plan_final_last_updated ||
                          reportData?.last_saved_at ||
                          reportData?.updated_at ||
                          (reportData?.id &&
                            ((reportData?.treatment_plan_final &&
                              reportData?.treatment_plan_final.length > 0) ||
                              reportData?.consultant_memo ||
                              (reportData?.contractual_precautions &&
                                Object.keys(reportData?.contractual_precautions)
                                  .length > 0)))
                        )
                      ? "상담 내용이 한 번도 저장되지 않았습니다. 먼저 저장해주세요."
                      : "상담 완료 처리"
                  }
                >
                  상담완료
                </Button>
              )}

              {step === "consultant" && reportData?.consultant_status === 2 && (
                <div className="status-selectors">
                  <div className="status-selector" data-label="치료상태">
                    <span className="selector-label" title="치료상태">
                      치료상태
                    </span>
                    <DropDownList
                      className="selector-dropdown"
                      textField="value"
                      dataItemKey="key"
                      data={treatmentStatusArray || []}
                      value={{
                        key: reportData?.treatment_status,
                        value: treatmentStatusDef[reportData?.treatment_status],
                      }}
                      onChange={changeTreatmentStatus}
                    />
                  </div>

                  <div className="status-selector" data-label="수납상태">
                    <span className="selector-label" title="수납상태">
                      수납상태
                    </span>
                    <DropDownList
                      className="selector-dropdown"
                      textField="value"
                      dataItemKey="key"
                      data={paymentStatusArray || []}
                      value={{
                        key: reportData?.payment_status,
                        value: paymentStatusDef[reportData?.payment_status],
                      }}
                      onChange={changePaymentStatus}
                    />
                  </div>

                  <Button
                    className="action-button contract-button"
                    icon={envelopIcon}
                    onClick={() => handleSave(true)}
                  >
                    계약서 전송
                  </Button>

                  <Button
                    className={`action-button save-button ${
                      hasMissingToothSelection ? "disabled-button" : ""
                    }`}
                    icon={saveIcon}
                    onClick={() => handleSave(false)}
                    title={
                      hasMissingToothSelection
                        ? "치료부위 설정을 완료해주세요"
                        : ""
                    }
                  >
                    저장
                  </Button>
                </div>
              )}
              
              {/* 캡처 버튼 - 상담하기 페이지에서만 표시 */}
              {step === "consultant" && (
                <Button
                  className="action-button capture-button"
                  icon={cameraIcon}
                  onClick={handleCaptureClick}
                  title="페이지 캡처"
                  style={{ marginLeft: '8px' }}
                >
                  캡처
                </Button>
              )}
            </div>
          </div>
        </div>
      </AppBar>

      <style>{`
        /* Modern TopBar Styles */
        .topbar {
          background: linear-gradient(to bottom, #ffffff, #fafbfc);
          border-bottom: 1px solid rgba(0, 0, 0, 0.08);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          padding: 0;
          height: auto;
          backdrop-filter: blur(10px);
          position: relative;
          z-index: 100;
        }
        
        .topbar-inner {
          display: flex;
          width: 100%;
          padding: 12px 24px;
          justify-content: space-between;
          align-items: center;
          max-width: 1920px;
          margin: 0 auto;
        }
        
        /* 왼쪽 섹션 - Modern Layout */
        .topbar-left {
          display: flex;
          align-items: center;
          flex: 2;
        }
        
        .patient-info {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }
        
        .patient-name {
          font-size: 24px;
          font-weight: 800;
          background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          letter-spacing: -0.5px;
          line-height: 1.2;
        }
        
        .patient-birth {
          font-size: 16px;
          color: #64748b;
          font-weight: 500;
          padding: 4px 12px;
          background: rgba(100, 116, 139, 0.08);
          border-radius: 20px;
          letter-spacing: -0.2px;
        }
        
        .patient-chart-number {
          font-size: 13px;
          color: #94a3b8;
          font-weight: 600;
          letter-spacing: 0.5px;
        }
        
        .questionnaire-button {
          position: relative;
          padding: 6px 16px;
          font-size: 14px;
          font-weight: 700;
          color: #1e40af;
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          border: 1px solid rgba(37, 99, 235, 0.3);
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          overflow: hidden;
          color: white;
          box-shadow: 0 2px 6px rgba(59, 130, 246, 0.2);
        }
        
        .questionnaire-button::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }
        
        .questionnaire-button:hover {
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
          border-color: rgba(29, 78, 216, 0.4);
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(59, 130, 246, 0.3);
        }
        
        .questionnaire-button:hover::before {
          width: 300px;
          height: 300px;
        }
        
        .questionnaire-button:active {
          transform: translateY(0);
          box-shadow: 0 2px 6px rgba(59, 130, 246, 0.2);
        }
        
        .staff-intro-button {
          position: relative;
          padding: 6px 16px;
          font-size: 14px;
          font-weight: 700;
          color: white;
          background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
          border: 1px solid rgba(124, 58, 237, 0.3);
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          overflow: hidden;
          box-shadow: 0 2px 6px rgba(139, 92, 246, 0.2);
          margin-left: 12px;
        }
        
        .staff-intro-button::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }
        
        .staff-intro-button:hover {
          background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
          border-color: rgba(109, 40, 217, 0.4);
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(139, 92, 246, 0.3);
        }
        
        .staff-intro-button:hover::before {
          width: 300px;
          height: 300px;
        }
        
        .staff-intro-button:active {
          transform: translateY(0);
          box-shadow: 0 2px 6px rgba(139, 92, 246, 0.2);
        }
        
        .report-id {
          font-size: 12px;
          font-weight: 700;
          color: #94a3b8;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          padding: 4px 10px;
          border-radius: 8px;
          border: 1px solid rgba(148, 163, 184, 0.2);
          letter-spacing: 0.5px;
        }
        
        .meta-info {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-left: 24px;
          padding-left: 24px;
          position: relative;
          flex-wrap: nowrap;
          white-space: nowrap;
        }
        
        .meta-info::before {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 1px;
          height: 32px;
          background: linear-gradient(to bottom, transparent, #e2e8f0, transparent);
        }
        
        .meta-item {
          display: flex;
          align-items: center;
          flex-shrink: 0;
        }
        
        .checkup-date {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        
        .meta-label {
          font-size: 11px;
          color: #94a3b8;
          font-weight: 600;
          letter-spacing: 0.3px;
          text-transform: uppercase;
        }
        
        .meta-value {
          font-size: 14px;
          font-weight: 700;
          color: #1e293b;
          letter-spacing: -0.2px;
        }
        
        .staff-person {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 8px;
          border-radius: 10px;
          transition: all 0.2s ease;
        }
        
        .staff-person:hover {
          background: rgba(0, 0, 0, 0.02);
        }
        
        .staff-info {
          display: flex;
          flex-direction: column;
          gap: 1px;
        }
        
        .staff-label {
          font-size: 11px;
          color: #94a3b8;
          font-weight: 600;
          letter-spacing: 0.3px;
          text-transform: uppercase;
        }
        
        .staff-name {
          font-size: 14px;
          font-weight: 700;
          color: #1e293b;
          letter-spacing: -0.2px;
          white-space: nowrap;
        }
        
        .custom-avatar {
          width: 36px;
          height: 36px;
          border-radius: 12px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
          position: relative;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
          transition: all 0.3s ease;
        }
        
        .custom-avatar::after {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 12px;
          background: linear-gradient(135deg, transparent 30%, rgba(255, 255, 255, 0.3));
          pointer-events: none;
        }
        
        .custom-avatar img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          position: relative;
          z-index: 1;
        }
        
        .custom-avatar.dentist {
          background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
          border: 2px solid rgba(59, 130, 246, 0.2);
        }
        
        .custom-avatar.consultant {
          background: linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%);
          border: 2px solid rgba(147, 51, 234, 0.2);
        }
        
        .staff-person:hover .custom-avatar {
          transform: scale(1.05);
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
        }
        
        /* 오른쪽 섹션 - Modern Actions */
        .topbar-right {
          flex: 1;
          display: flex;
          justify-content: flex-end;
          align-items: center;
        }
        
        .action-buttons {
          display: flex;
          justify-content: flex-end;
          gap: 12px !important;
          align-items: center;
          flex-wrap: nowrap;
          isolation: isolate;
        }
        
        .action-button {
          position: relative;
          padding: 8px 20px !important;
          border-radius: 10px;
          font-size: 14px !important;
          font-weight: 600;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border: none;
          display: flex;
          align-items: center;
          gap: 6px;
          min-height: 40px;
          overflow: hidden;
          letter-spacing: -0.2px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
          width: auto !important; /* 너비 자동 조정 */
          min-width: fit-content !important; /* 최소 너비를 콘텐츠에 맞춤 */
          margin: 0 !important; /* 외부 마진 제거 */
          flex-shrink: 0; /* 버튼이 축소되지 않도록 */
        }
        
        .action-button::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }
        
        .action-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
        }
        
        .action-button:hover::before {
          width: 300px;
          height: 300px;
        }
        
        .action-button:active {
          transform: translateY(0);
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
        }
        
        /* Button Variants */
        .save-button {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white;
        }
        
        .save-button:hover {
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
        }
        
        .next-button, .complete-button {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
        }
        
        .next-button:hover, .complete-button:hover {
          background: linear-gradient(135deg, #059669 0%, #047857 100%);
        }
        
        .contract-button {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          color: white;
        }
        
        .contract-button:hover {
          background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
        }
        
        .capture-button {
          background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
          color: white;
        }
        
        .capture-button:hover {
          background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
        }
        
        /* Status Selectors - Modern Design */
        .status-selectors {
          display: flex;
          gap: 16px !important;
          align-items: center;
          flex-wrap: nowrap;
          isolation: isolate;
        }
        
        .status-selector {
          display: flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
          min-width: 0;
          padding: 6px 12px;
          background: rgba(0, 0, 0, 0.02);
          border-radius: 10px;
          transition: all 0.2s ease;
        }
        
        .status-selector:hover {
          background: rgba(0, 0, 0, 0.04);
        }
        
        .selector-label {
          font-size: 13px;
          color: #64748b;
          white-space: nowrap;
          flex-shrink: 0;
          font-weight: 600;
          letter-spacing: 0.2px;
        }
        
        .selector-dropdown {
          width: 130px;
          font-size: 14px;
          border-radius: 8px;
          border: 2px solid rgba(203, 213, 225, 0.5);
          background: white;
          font-weight: 600;
          padding: 6px 12px;
          transition: all 0.2s ease;
        }
        
        .selector-dropdown:hover {
          border-color: rgba(59, 130, 246, 0.3);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
        }
        
        .selector-dropdown:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        /* Modern Badge Styles */
        .k-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.3px;
          text-transform: uppercase;
          box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
          transition: all 0.2s ease;
        }
        
        .k-badge:hover {
          transform: scale(1.05);
        }
        
        /* Animations */
        @keyframes ripple {
          0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, -50%) scale(4);
            opacity: 0;
          }
        }
        
        @keyframes slideInFromTop {
          from {
            transform: translateY(-10px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        .topbar {
          animation: slideInFromTop 0.3s ease;
        }
        
        /* Kendo Button 기본 스타일 오버라이드 - 버튼 너비 자동 조정 */
        .action-button.k-button {
          width: auto !important;
          min-width: fit-content !important;
          max-width: none !important;
          margin-left: 0 !important;
          margin-right: 0 !important;
        }
        
        .action-button .k-button-text {
          white-space: nowrap;
        }
        
        /* TopBar 내부 버튼들이 다른 컴포넌트의 스타일에 영향받지 않도록 보호 */
        .topbar .action-buttons > * {
          margin: 0 !important;
        }
        
        .topbar .status-selectors .action-button {
          margin: 0 !important;
        }
        
        /* 반응형 디자인 - Modern Approach */
        @media (max-width: 1280px) {
          .topbar-inner {
            padding: 10px 20px;
          }
          
          .meta-info {
            margin-left: 20px;
            padding-left: 20px;
            gap: 16px;
          }
          
          .selector-dropdown {
            width: 120px;
          }
        }
        
        @media (max-width: 1080px) {
          .status-selectors {
            gap: 12px;
          }
          
          .selector-dropdown {
            width: 110px;
          }
          
          .action-button {
            padding: 7px 16px;
            font-size: 13px;
            min-height: 36px;
          }
        }
        
        @media (max-width: 992px) {
          .topbar-inner {
            padding: 16px;
          }
          
          .topbar-left {
            flex: 2.3 !important;
          }
          
          .topbar-right {
            flex: 0.7 !important;
          }
          
          .patient-info {
            flex-wrap: wrap;
            gap: 12px;
          }
          
          .meta-info {
            margin-top: 12px;
            margin-left: 0;
            padding-left: 0;
            border-left: none;
            width: 100%;
            padding-top: 12px;
            border-top: 1px solid rgba(226, 232, 240, 0.3);
          }
          
          .meta-info::before {
            display: none;
          }
          
          .action-buttons {
            width: 100%;
            justify-content: flex-start;
            overflow-x: auto;
            padding-bottom: 4px;
          }
          
          .status-selectors {
            flex-wrap: wrap;
            width: 100%;
            gap: 10px;
          }
          
          .status-selector {
            flex: 1;
            min-width: 160px;
            padding: 4px 8px;
          }
        }
        
        @media (max-width: 768px) {
          .topbar-inner {
            flex-direction: column;
            align-items: stretch;
            gap: 16px;
          }
          
          .topbar-left {
            flex: 1 !important;
            width: 100%;
          }
          
          .topbar-right {
            flex: 1 !important;
            width: 100%;
          }
          
          .topbar {
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
          }
          
          .patient-name {
            font-size: 20px;
          }
          
          .patient-birth {
            font-size: 14px;
            padding: 3px 10px;
          }
          
          .meta-info {
            gap: 16px;
            padding-top: 8px;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            -ms-overflow-style: none;
          }
          
          .meta-info::-webkit-scrollbar {
            display: none;
          }
          
          .meta-item {
            flex-shrink: 0;
          }
          
          .staff-person {
            padding: 2px 6px;
          }
          
          .custom-avatar {
            width: 28px;
            height: 28px;
            border-radius: 8px;
          }
          
          .staff-label,
          .meta-label {
            font-size: 10px;
          }
          
          .staff-name,
          .meta-value {
            font-size: 13px;
          }
          
          .action-button {
            flex-shrink: 0;
            padding: 6px 14px;
            font-size: 13px;
            min-height: 34px;
            white-space: nowrap;
          }
          
          .selector-dropdown {
            width: 100px;
            font-size: 13px;
            padding: 4px 8px;
          }
        }
        
        @media (max-width: 576px) {
          .topbar-inner {
            padding: 12px;
          }
          
          .patient-info {
            gap: 8px;
          }
          
          .patient-name {
            font-size: 18px;
          }
          
          .patient-birth {
            font-size: 13px;
            padding: 2px 8px;
          }
          
          .questionnaire-button {
            padding: 4px 10px;
            font-size: 12px;
            border-radius: 8px;
          }
          
          .report-id {
            font-size: 11px;
            padding: 3px 8px;
          }
          
          .meta-info {
            gap: 12px;
            margin-left: 0;
            padding-left: 0;
            margin-top: 8px;
            padding-top: 8px;
            border-top: 1px solid rgba(226, 232, 240, 0.3);
            width: 100%;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
          }
          
          .meta-info::before {
            display: none;
          }
          
          .staff-person {
            gap: 6px;
            padding: 0;
          }
          
          .custom-avatar {
            width: 24px;
            height: 24px;
            border-radius: 6px;
          }
          
          .staff-label,
          .meta-label {
            font-size: 9px;
          }
          
          .staff-name,
          .meta-value {
            font-size: 12px;
          }
          
          .action-button {
            padding: 5px 12px;
            font-size: 12px;
            min-height: 32px;
            border-radius: 8px;
          }
          
          .status-selectors {
            gap: 8px;
          }
          
          .status-selector {
            flex: 1 1 calc(50% - 4px);
            min-width: 0;
            padding: 4px 6px;
          }
          
          .selector-label {
            font-size: 12px;
          }
          
          .selector-dropdown {
            width: 100%;
            font-size: 12px;
          }
        }
        
        @media (max-width: 480px) {
          .topbar-inner {
            padding: 10px;
          }
          
          .patient-name {
            font-size: 16px;
          }
          
          .patient-birth {
            font-size: 12px;
          }
          
          .questionnaire-button {
            padding: 3px 8px;
            font-size: 11px;
          }
          
          .meta-info {
            gap: 10px;
          }
          
          .staff-label,
          .meta-label {
            font-size: 9px;
            display: block;
          }
          
          .staff-name,
          .meta-value {
            font-size: 11px;
          }
          
          .custom-avatar {
            width: 20px;
            height: 20px;
            border-radius: 5px;
          }
          
          .action-button {
            padding: 4px 10px;
            font-size: 11px;
            min-height: 28px;
            gap: 4px;
          }
          
          .action-button .k-icon {
            font-size: 14px;
          }
          
          .selector-label {
            display: none;
          }
          
          .status-selector {
            position: relative;
            padding-top: 16px;
          }
          
          .status-selector::before {
            content: attr(data-label);
            position: absolute;
            top: 0;
            left: 6px;
            font-size: 10px;
            color: #94a3b8;
            font-weight: 600;
            letter-spacing: 0.3px;
          }
        }
        
        /* Modern Dialog Styles */
        .k-dialog {
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
        }
        
        .k-dialog-titlebar {
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          border-bottom: 1px solid rgba(226, 232, 240, 0.5);
          padding: 16px 20px;
        }
        
        .k-dialog-title {
          font-size: 16px;
          font-weight: 700;
          color: #1e293b;
          letter-spacing: -0.2px;
        }
        
        .confirm-dialog-content {
          padding: 24px;
          min-width: 400px;
        }
        
        .confirm-dialog-content p {
          font-size: 15px;
          color: #475569;
          line-height: 1.6;
          margin: 0;
        }
        
        .confirm-dialog-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 28px;
        }
        
        .dialog-button {
          position: relative;
          padding: 10px 20px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          border: none;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          overflow: hidden;
          letter-spacing: -0.2px;
        }
        
        .dialog-button::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }
        
        .dialog-button:hover::before {
          width: 300px;
          height: 300px;
        }
        
        .cancel-button {
          background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
          color: #475569;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
        }
        
        .cancel-button:hover {
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e0 100%);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        }
        
        .continue-button {
          background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
          color: white;
          box-shadow: 0 2px 6px rgba(245, 158, 11, 0.2);
        }
        
        .continue-button:hover {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
        }
        
        .save-continue-button {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white;
          box-shadow: 0 2px 6px rgba(59, 130, 246, 0.2);
        }
        
        .save-continue-button:hover {
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }
        
        .disabled-button {
          opacity: 0.5;
          cursor: not-allowed;
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e0 100%) !important;
          color: #94a3b8 !important;
          box-shadow: none !important;
          pointer-events: none;
        }
        
        .disabled-button:hover {
          transform: none !important;
        }
        
        /* Icon Animations */
        .action-button .k-icon {
          transition: transform 0.3s ease;
        }
        
        .action-button:hover .k-icon {
          transform: scale(1.1);
        }
        
        .next-button:hover .k-icon,
        .contract-button:hover .k-icon {
          transform: translateX(2px);
        }
        
        .save-button:hover .k-icon {
          transform: rotate(10deg) scale(1.1);
        }
        
        .complete-button:hover .k-icon {
          transform: scale(1.2);
        }
        
        /* Loading State */
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
        
        .loading {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        
        /* Tooltips */
        [title] {
          position: relative;
        }
        
        [title]:hover::after {
          content: attr(title);
          position: absolute;
          bottom: 100%;
          left: 50%;
          transform: translateX(-50%);
          padding: 6px 12px;
          background: rgba(30, 41, 59, 0.95);
          color: white;
          font-size: 12px;
          font-weight: 500;
          border-radius: 6px;
          white-space: nowrap;
          pointer-events: none;
          opacity: 0;
          animation: fadeIn 0.2s ease forwards;
          z-index: 1000;
          margin-bottom: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        
        @keyframes fadeIn {
          to {
            opacity: 1;
          }
        }
      `}</style>
    </>
  );
};
