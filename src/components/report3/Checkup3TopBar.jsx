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
} from "@progress/kendo-svg-icons";
import { Button } from "@progress/kendo-react-buttons";
import { DropDownList } from "@progress/kendo-react-dropdowns";
import { MessageDialog } from "components/common/MessageDialog";
import { Dialog } from "@progress/kendo-react-dialogs";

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
  } = props;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { loginInfo } = useLoginInfoStore();
  const [msg, setMsg] = React.useState({ visible: false });
  const [showConfirmDialog, setShowConfirmDialog] = React.useState(false);
  const [pendingAction, setPendingAction] = React.useState(null);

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
                answer: data.answers.find((a) => a.id === "q11")?.answer,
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
        agree_contract: 0,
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
          // 저장되지 않은 변경사항이 있으면 저장 후 완료, 아니면 그냥 완료
          if (hasUnsavedChanges) {
            onSave();
            setTimeout(() => {
              if (reportData?.consultant_status === 1) {
                updateCheckup3ConsultantStatus({
                  url: `/v1/dentist/checkup3-report/report/consultant-status/${reportData?.id}`,
                  body: { consultant_status: 2 },
                });
              }
            }, 300);
          } else {
            if (reportData?.consultant_status === 1) {
              updateCheckup3ConsultantStatus({
                url: `/v1/dentist/checkup3-report/report/consultant-status/${reportData?.id}`,
                body: { consultant_status: 2 },
              });
            }
          }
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

  return (
    <>
      <MessageDialog
        msg={msg}
        setMsg={setMsg}
        onOk={() => setMsg({ visible: false })}
      />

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
          <div className="topbar-left">
            <div className="patient-info">
              <span className="patient-name">
                {reportData?.patient_name ?? ""}
              </span>
              <span className="patient-birth">
                (
                {reportData?.resident_number
                  ? getBirthDate(reportData.resident_number)
                  : "생년월일 없음"}
                )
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
              <span className="report-id">ID:{reportData?.id}</span>
              {renderStatusBadge()}
              <div className="meta-info">
                <div className="checkup-date">
                  <span className="meta-label">검진일</span>
                  <span className="meta-value">
                    {getFormatDate(reportData?.checkup_date, "yyyy.MM.dd")}
                  </span>
                </div>
                <div className="staff-person">
                  <div className="custom-avatar dentist">
                    <img
                      src={`${process.env.PUBLIC_URL}/front_resource/svg-icons/dentist_avatar.svg`}
                      alt="담당의사"
                    />
                  </div>
                  <span>{reportData?.dentist_name ?? ""}</span>
                </div>
                <div className="staff-person">
                  <div className="custom-avatar consultant">
                    <img
                      src={`${process.env.PUBLIC_URL}/front_resource/svg-icons/staff_avatar.svg`}
                      alt="상담자"
                    />
                  </div>
                  <span>{reportData?.consultant_name ?? ""}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 오른쪽 섹션: 액션 버튼 */}
          <div className="topbar-right">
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
                </div>
              )}
            </div>
          </div>
        </div>
      </AppBar>

      <style>{`
        .topbar {
          background-color: #ffffff;
          border-bottom: 1px solid rgba(0, 0, 0, 0.06);
          box-shadow: 0 1px 6px rgba(0, 0, 0, 0.03);
          padding: 0;
          height: auto;
        }
        
        .topbar-inner {
          display: flex;
          width: 100%;
          padding: 8px 16px;
          justify-content: space-between;
          align-items: center;
        }
        
        /* 왼쪽 섹션 */
        .topbar-left {
          display: flex;
          align-items: center;
          flex: 2;
        }
        
        .patient-info {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        
        .patient-name {
          font-size: 22px;
          font-weight: 700;
          color: #2d3748;
          margin-right: 5px;
        }
        
        .patient-birth {
          font-size: 17px;
          color: #4a5568;
          font-weight: 500;
          padding-left: 3px;
        }
        
        .patient-chart-number {
          font-size: 14px;
          color: #718096;
        }
        
        .questionnaire-button {
          margin-left: 10px;
          padding: 4px 12px;
          font-size: 14px;
          font-weight: 500;
          color: #2b6cb0;
          background-color: #ebf8ff;
          border: 1px solid #bee3f8;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .questionnaire-button:hover {
          background-color: #e6f6ff;
          border-color: #90cdf4;
        }
        
        .report-id {
          font-size: 14px;
          font-weight: 600;
          color: #718096;
          background-color: #f7fafc;
          padding: 2px 6px;
          border-radius: 4px;
          border: 1px solid #e2e8f0;
        }
        
        .meta-info {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-left: 16px;
          border-left: 1px solid rgba(226, 232, 240, 0.6);
          padding-left: 16px;
        }
        
        .checkup-date {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        
        .meta-label {
          font-size: 14px;
          color: #718096;
        }
        
        .meta-value {
          font-size: 15px;
          font-weight: 600;
          color: #2d3748;
        }
        
        .staff-person {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 500;
          color: #4a5568;
        }
        
        .custom-avatar {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 3px;
          border: 1px solid rgba(226, 232, 240, 0.6);
        }
        
        .custom-avatar img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        
        .custom-avatar.dentist {
          background-color: rgba(235, 244, 255, 0.8);
          border-color: rgba(180, 209, 255, 0.6);
        }
        
        .custom-avatar.consultant {
          background-color: rgba(250, 240, 255, 0.8);
          border-color: rgba(225, 200, 255, 0.6);
        }
        
        /* 오른쪽 섹션 */
        .topbar-right {
          flex: 1;
          display: flex;
          justify-content: flex-end;
          align-items: center;
        }
        
        .action-buttons {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          align-items: center;
        }
        
        .action-button {
          padding: 6px 14px;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          transition: all 0.2s ease;
          background-color: #f7fafc;
          color: #2d3748;
          border: 1px solid rgba(226, 232, 240, 0.6);
          display: flex;
          align-items: center;
          gap: 4px;
          min-height: 32px;
        }
        
        .action-button:hover {
          background-color: #edf2f7;
        }
        
        .save-button {
          background-color: #ebf8ff;
          border-color: #bee3f8;
          color: #2b6cb0;
        }
        
        .save-button:hover {
          background-color: #e6f6ff;
        }
        
        .next-button, .complete-button {
          background-color: #f0fff4;
          border-color: #c6f6d5;
          color: #276749;
        }
        
        .next-button:hover, .complete-button:hover {
          background-color: #e6ffea;
        }
        
        .contract-button {
          background-color: #fff5f5;
          border-color: #fed7d7;
          color: #c53030;
        }
        
        .contract-button:hover {
          background-color: #ffeaea;
        }
        
        .status-selectors {
          display: flex;
          gap: 12px;
          align-items: center;
          flex-wrap: nowrap;
        }
        
        .status-selector {
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          min-width: 0;
        }
        
        .selector-label {
          font-size: 14px;
          color: #718096;
          white-space: nowrap;
          flex-shrink: 0;
        }
        
        .selector-dropdown {
          width: 120px;
          font-size: 14px;
          border-radius: 6px;
        }
        
        /* 반응형 디자인 */
        @media (max-width: 1280px) {
          .meta-info {
            margin-left: 0;
            border-left: none;
            padding-left: 0;
            margin-top: 8px;
            width: 100%;
          }
          
          .selector-dropdown {
            width: 110px;
          }
        }
        
        @media (max-width: 1080px) {
          .status-selectors {
            gap: 8px;
          }
          
          .selector-dropdown {
            width: 100px;
          }
          
          .action-button {
            padding: 6px 10px;
            font-size: 13px;
          }
        }
        
        @media (max-width: 992px) {
          .topbar-inner {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }
          
          .topbar-right {
            width: 100%;
          }
          
          .patient-info {
            flex-wrap: wrap;
          }
          
          .action-buttons {
            width: 100%;
          }
          
          .status-selectors {
            flex-wrap: wrap;
            width: 100%;
            gap: 10px;
          }
          
          .status-selector {
            flex-basis: auto;
            flex-shrink: 0;
          }
          
          .selector-dropdown {
            width: 110px;
          }
        }
        
        @media (max-width: 768px) {
          .meta-info {
            flex-direction: row;
            align-items: center;
            gap: 12px;
            flex-wrap: nowrap;
            overflow-x: auto;
            white-space: nowrap;
          }
          
          .staff-person {
            flex-shrink: 0;
            font-size: 14px;
          }
          
          .checkup-date {
            flex-shrink: 0;
          }
          
          .meta-label {
            font-size: 12px;
          }
          
          .meta-value {
            font-size: 13px;
          }
          
          .custom-avatar {
            width: 24px;
            height: 24px;
          }
          
          .action-buttons {
            flex-wrap: nowrap;
            gap: 8px;
            overflow-x: auto;
          }
          
          .action-button {
            flex-shrink: 0;
            padding: 6px 10px;
            font-size: 13px;
            white-space: nowrap;
          }
          
          .status-selector {
            flex-basis: auto;
            min-width: 0;
          }
          
          .selector-label {
            width: 60px;
            font-size: 13px;
          }
          
          .selector-dropdown {
            width: 100px;
            min-width: 0;
          }
          
          .contract-button {
            margin-top: 4px;
            width: 100%;
          }
        }
        
        @media (max-width: 576px) {
          .topbar-inner {
            padding: 8px;
          }
          
          .patient-info {
            gap: 8px;
          }
          
          .patient-name {
            font-size: 18px;
          }
          
          .patient-birth {
            font-size: 14px;
          }
          
          .questionnaire-button {
            padding: 3px 8px;
            font-size: 12px;
            margin-left: 6px;
          }
          
          .meta-info {
            gap: 10px;
            margin-left: 12px;
            padding-left: 12px;
          }
          
          .staff-person {
            font-size: 13px;
            gap: 6px;
          }
          
          .custom-avatar {
            width: 20px;
            height: 20px;
          }
          
          .action-button {
            padding: 5px 8px;
            font-size: 12px;
            min-height: 28px;
          }
          
          .status-selectors {
            flex-direction: row;
            align-items: center;
            flex-wrap: wrap;
            gap: 8px;
          }
          
          .status-selector {
            flex-grow: 1;
            min-width: 0;
            max-width: calc(50% - 4px);
          }
          
          .selector-label {
            width: auto;
            font-size: 12px;
          }
          
          .selector-dropdown {
            flex-grow: 1;
            width: auto;
            font-size: 13px;
          }
          
          .contract-button {
            width: 100%;
            margin-top: 4px;
            margin-left: 0;
          }
        }
        
        @media (max-width: 480px) {
          .patient-name {
            font-size: 16px;
          }
          
          .patient-birth {
            font-size: 13px;
          }
          
          .questionnaire-button {
            padding: 2px 6px;
            font-size: 11px;
          }
          
          .meta-info {
            gap: 8px;
            margin-left: 8px;
            padding-left: 8px;
          }
          
          .staff-person {
            font-size: 12px;
            gap: 4px;
          }
          
          .custom-avatar {
            width: 18px;
            height: 18px;
          }
          
          .meta-label {
            font-size: 11px;
          }
          
          .meta-value {
            font-size: 12px;
          }
          
          .action-button {
            padding: 4px 6px;
            font-size: 11px;
            min-height: 26px;
          }
          
          .selector-label {
            display: none;
          }
          
          .status-selector {
            position: relative;
          }
          
          .status-selector::before {
            content: attr(data-label);
            position: absolute;
            top: -18px;
            left: 2px;
            font-size: 11px;
            color: #718096;
          }
          
          .selector-dropdown {
            width: 100%;
          }
        }
        
        /* 대화상자 스타일 */
        .confirm-dialog-content {
          padding: 10px;
          min-width: 400px;
        }
        
        .confirm-dialog-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 20px;
        }
        
        .dialog-button {
          padding: 8px 16px;
          border-radius: 4px;
          font-size: 14px;
          font-weight: 500;
        }
        
        .cancel-button {
          background-color: #f7fafc;
          border-color: #e2e8f0;
          color: #4a5568;
        }
        
        .continue-button {
          background-color: #fff5f7;
          border-color: #fed7e2;
          color: #b83280;
        }
        
        .save-continue-button {
          background-color: #ebf8ff;
          border-color: #bee3f8;
          color: #2b6cb0;
        }
        
        .disabled-button {
          opacity: 0.6;
          cursor: not-allowed;
          background-color: #e2e8f0 !important;
          border-color: #cbd5e0 !important;
          color: #718096 !important;
          box-shadow: none !important;
        }
        
        .disabled-button:hover {
          background-color: #e2e8f0 !important;
          transform: none !important;
          box-shadow: none !important;
        }
      `}</style>
    </>
  );
};
