/**
 * PaymentSchedulePanel
 *-------------------------------------------------------------------------------------------
 * PaymentSchedulePanel
 * 수납일정 관리
 * 일정의 추가 및 일정 수정 및 삭제 처리
 * 수정 이력 확인
 *-------------------------------------------------------------------------------------------
 */
import React, { useRef } from "react";
import { process } from "@progress/kendo-data-query";
import { parseDate, formatDate } from "@progress/kendo-intl";
import { useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
} from "@progress/kendo-react-layout";
import { DateCell, NumbericCell, PriceCell } from "components/Grid/CommandCell";
import { Button } from "@progress/kendo-react-buttons";
import { InlineEditGrid } from "components/Grid/InlineEditGrid";
import { SvgIcon } from "@progress/kendo-react-common";
import { calendarIcon } from "@progress/kendo-svg-icons";
import { DatePicker } from "@progress/kendo-react-dateinputs";

import { MessageDialog } from "components/common/MessageDialog";
import {
  useGet,
  usePut,
  useDelete,
  usePost,
  getFormatDate,
  convertKoreanPrice,
} from "libs";
import { PaymentSchedulePanelHistory } from "./PaymentSchedulePanelHistory";

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [{ field: "payment_date", dir: "asc" }];

// 설명 셀을 위한 커스텀 컴포넌트 - 현재 사용하지 않지만 CSS 스타일 유지
// const DescriptionCell = (props) => {
//   return (
//     <td {...props.tdProps} title={props.dataItem.description}>
//       <div className="description-cell-content">
//         {props.dataItem.description}
//       </div>
//     </td>
//   );
// };

// 날짜 입력을 위한 커스텀 셀 (Kendo DatePicker 사용, 자동 open 지원)
const SimpleDateCell = (props) => {
  const value = props?.dataItem[props?.field];
  const inputRef = React.useRef(null);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    // 새로 추가된 행(즉, id가 null)이고, inEdit 상태일 때 자동 open
    if (props?.dataItem?.inEdit && props?.dataItem?.id === null) {
      setOpen(true);
    } else {
      setOpen(false);
    }
  }, [props?.dataItem?.inEdit, props?.dataItem?.id]);

  const handleChange = (event) => {
    const makeEvent = {
      dataItem: props?.dataItem,
      field: props?.field,
      value: event.value ? getFormatDate(event.value, "yyyy/MM/dd") : "",
    };
    props?.onChange(makeEvent);
  };
  return (
    <td {...props.tdProps}>
      {props?.dataItem?.inEdit ? (
        <DatePicker
          ref={inputRef}
          value={value ? new Date(value) : null}
          format={"yyyy/MM/dd"}
          onChange={handleChange}
          style={{ width: "100%" }}
          focusedDate={new Date()}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
        />
      ) : (
        <span>{value}</span>
      )}
    </td>
  );
};

// 가격 입력을 위한 커스텀 셀 (상하 버튼 없는 버전)
const SimplePriceCell = (props) => {
  const value = props?.dataItem[props?.field];

  // 포맷팅된 값과 실제 값을 관리
  const [formattedValue, setFormattedValue] = React.useState("");

  // 값이 변경될 때마다 포맷팅된 값 업데이트
  React.useEffect(() => {
    if (props?.dataItem?.inEdit) {
      setFormattedValue(value ? value.toLocaleString() : "0");
    }
  }, [value, props?.dataItem?.inEdit]);

  const handleChange = (event) => {
    // 쉼표를 제거하고 숫자로 변환
    const rawValue = event.target.value.replace(/,/g, "");
    const numValue = rawValue === "" ? 0 : parseInt(rawValue, 10);

    // 숫자가 아닌 경우 처리
    if (isNaN(numValue)) return;

    // 포맷팅된 값 업데이트
    setFormattedValue(numValue.toLocaleString());

    // 실제 값 변경 이벤트 호출
    const makeEvent = {
      dataItem: props?.dataItem,
      field: props?.field,
      value: numValue,
    };
    props?.onChange(makeEvent);
  };

  return (
    <td {...props.tdProps}>
      {props?.dataItem?.inEdit ? (
        <input
          type="text"
          className="k-input k-textbox"
          value={formattedValue}
          onChange={handleChange}
          style={{ width: "100%", textAlign: "right" }}
        />
      ) : (
        <span style={{ display: "block", textAlign: "right" }}>
          {convertKoreanPrice(value)}
        </span>
      )}
    </td>
  );
};

// 설명란을 위한 커스텀 셀 (세로 길이 조절)
const DescriptionInputCell = (props) => {
  const value = props?.dataItem[props?.field];

  const handleChange = (event) => {
    const makeEvent = {
      dataItem: props?.dataItem,
      field: props?.field,
      value: event.target.value,
    };
    props?.onChange(makeEvent);
  };

  return (
    <td {...props.tdProps}>
      {props?.dataItem?.inEdit ? (
        <input
          type="text"
          className="k-input k-textbox description-input"
          value={value || ""}
          onChange={handleChange}
          style={{ width: "100%", height: "26px" }}
        />
      ) : (
        <div className="description-cell-content">{value}</div>
      )}
    </td>
  );
};

// 수납여부 체크박스 커스텀 셀
const CheckboxCell = (props) => {
  const value = props?.dataItem[props?.field];

  const handleChange = (event) => {
    const makeEvent = {
      dataItem: props?.dataItem,
      field: props?.field,
      value: event.target.checked,
    };
    props?.onChange(makeEvent);
  };

  return (
    <td {...props.tdProps}>
      <div className="checkbox-container">
        {props?.dataItem?.inEdit ? (
          <input
            type="checkbox"
            className="custom-checkbox"
            checked={value || false}
            onChange={handleChange}
          />
        ) : (
          <span className={`payment-status ${value ? "completed" : "pending"}`}>
            {value ? "완료" : "미완료"}
          </span>
        )}
      </div>
    </td>
  );
};

/* 수납일정 리스트 판넬 */
export const PaymentSchedulePanel = React.memo((props) => {
  const { reportId, width, height } = props;
  const [msg, setMsg] = React.useState({ visible: false });
  const [dataList, setDataList] = React.useState([]);
  const queryClient = useQueryClient();
  const [openHistory, setOpenHistory] = React.useState({ visible: false });
  const gridRef = useRef(null);

  const handleSuccess = React.useCallback((title, message) => {
    setMsg({ visible: true, title, msg: message, isSuccess: true });
  }, []);

  const handleError = React.useCallback(() => {
    setMsg({
      visible: true,
      title: "예상치료 종료 시기 정보 변경",
      msg: "변경에 실패했습니다",
    });
  }, []);

  /* 수납 일정 리스트 조회 */
  const { data } = useGet(
    `/v1/dentist/checkup3-report/report/payment-schedule/${reportId}`,
    [`getPaymentSchedule`, reportId],
    0,
    true,
    false
  );
  React.useEffect(() => {
    if (data?.success && data?.data) {
      const newData = data?.data.map((data) => {
        return {
          ...data,
          payment_date: getFormatDate(data?.payment_date, "yyyy/MM/dd"),
          payment_completed: data?.payment_completed === 1 ? true : false,
          updated: getFormatDate(data?.updated, "yyyy/MM/dd"),
          created: getFormatDate(data?.created, "yyyy/MM/dd"),
        };
      });
      setDataList(newData);
    }
  }, [data]);

  /* 수납일정 리스트 추가  */
  const { mutate: insertPaymentSchedule } = usePost(
    [`insertPaymentSchedule`],
    [],
    0,
    React.useCallback(
      (data) => {
        if (data?.success && data?.code === "0000") {
          handleSuccess("수납일정 추가", "수납일정 변경 완료");
          queryClient.invalidateQueries({
            queryKey: [`getPaymentSchedule`, reportId],
          });
        }
      },
      [handleSuccess, queryClient, reportId]
    ),
    handleError
  );

  /* 수납일정 리스트 수정  */
  const { mutate: updatePaymentSchedule } = usePut(
    [`updatePaymentSchedule`],
    [],
    0,
    React.useCallback(
      (data) => {
        if (data?.success && data?.code === "0000") {
          handleSuccess("수납일정 수정", "수납일정 수정 완료");
          queryClient.invalidateQueries({
            queryKey: [`getPaymentSchedule`, reportId],
          });
        }
      },
      [handleSuccess, queryClient, reportId]
    ),
    handleError
  );
  /* 수납일정 삭제 */
  const { mutate: deletePaymentSchedule } = useDelete(
    [`deletePaymentSchedule`],
    [],
    0,
    React.useCallback(
      (data) => {
        if (data?.success && data?.code === "0000") {
          handleSuccess("수납일정 삭제", "수납일정 삭제 완료");
          queryClient.invalidateQueries({
            queryKey: [`getPaymentSchedule`, reportId],
          });
        }
      },
      [handleSuccess, queryClient, reportId]
    ),
    handleError
  );

  //항목 추가
  const addRecord = () => {
    let index = dataList.findIndex((record) => record?.id === null);
    if (index > -1) {
      setMsg({
        visible: true,
        title: "추가",
        msg: "이미 추가 작업 항목이 있습니다.",
      });
      return;
    }

    const newRecord = {
      id: null,
      payment_date: getFormatDate(new Date(), "yyyy/MM/dd"),
      description: "",
      payment_completed: false,
      payment_price: 0,
    };
    setDataList([...dataList, newRecord]);
  };

  //항목 삭제
  const removeRecord = (dataItem) => {
    if (dataItem?.id === null) {
      setDataList((prev) => prev.filter((item) => item.id !== null));
    } else {
      deletePaymentSchedule(
        `/v1/dentist/checkup3-report/report/payment-schedule/${reportId}/${dataItem?.id}`
      );
    }
  };

  //항목 저장
  const saveRecord = (dataItem) => {
    if (dataItem?.description !== "" && dataItem?.treatment_date !== "") {
      const body = {
        description: dataItem?.description,
        payment_completed: dataItem?.payment_completed ? 1 : 0,
        payment_price: dataItem?.payment_price,
        payment_date: new Date(dataItem?.payment_date),
      };
      if (dataItem?.id === null) {
        //추가
        insertPaymentSchedule({
          url: `/v1/dentist/checkup3-report/report/payment-schedule/${reportId}`,
          body: body,
        });
      } else {
        //수정
        updatePaymentSchedule({
          url: `/v1/dentist/checkup3-report/report/payment-schedule/${reportId}/${dataItem?.id}`,
          body: body,
        });
      }
    } else {
      setMsg({
        visible: true,
        title: "수납일정 정보 변경",
        msg: "빈 항목이 있습니다. ",
      });
    }
  };

  return (
    <Card className="m-2" style={{ width: width }}>
      <MessageDialog
        msg={msg}
        setMsg={setMsg}
        onOk={() => setMsg({ visible: false })}
      />
      <PaymentSchedulePanelHistory
        reportId={reportId}
        data={openHistory}
        setData={setOpenHistory}
      />
      <CardHeader
        className="panel-header p-3"
        style={{
          display: "flex",
          alignItems: "center",
          backgroundColor: "#f8f9fa",
          boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
          borderRadius: "8px 8px 0 0",
          height: "64px",
        }}
      >
        <div className="header-title-container">
          <h4 className="header-title">수납일정</h4>
          <div className="header-divider"></div>
          <div className="header-subtitle">결제 일정 관리</div>
          <SvgIcon
            icon={calendarIcon}
            className="header-icon"
            style={{ marginLeft: "8px" }}
          />
        </div>
        <div className="ml-auto d-flex">
          <Button
            type="button"
            themeColor="primary"
            fillMode={"outline"}
            size={"small"}
            className="mr-2"
            onClick={() => gridRef.current && gridRef.current.addNew()}
          >
            일정 추가
          </Button>
          <Button
            type="button"
            themeColor="primary"
            fillMode={"outline"}
            size={"small"}
            onClick={() => setOpenHistory({ visible: true })}
          >
            수정 이력
          </Button>
        </div>
      </CardHeader>
      <CardBody className="pt-0 d-flex flex-column w-100">
        <InlineEditGrid
          ref={gridRef}
          dataItemKey={DATA_ITEM_KEY}
          initialSort={INITIAL_SORT}
          width={"100%"}
          isShowToolBar={false}
          totalFilterable={false}
          totalPageable={false}
          columns={[
            {
              type: "text",
              field: "payment_date",
              title: `일정`,
              width: "160px",
              editable: true,
              filterable: false,
              sortable: false,
              cells: {
                data: (props) => <SimpleDateCell {...props} />,
              },
            },
            {
              type: "text",
              field: "payment_completed",
              title: `수납`,
              width: "60px",
              editable: true,
              filterable: false,
              sortable: false,
              editor: "boolean",
              cells: {
                data: (props) => <CheckboxCell {...props} />,
              },
            },
            {
              type: "text",
              field: "description",
              title: `설명`,
              width: "130px",
              editable: true,
              filterable: false,
              sortable: true,
              columnMenu: false,
              cells: {
                data: (props) => <DescriptionInputCell {...props} />,
              },
            },
            {
              type: "text",
              field: "payment_price",
              title: `결제금액`,
              width: "100px",
              editable: true,
              filterable: false,
              sortable: false,
              columnMenu: false,
              cells: {
                data: (props) => <SimplePriceCell {...props} min={0} />,
              },
            },
            {
              type: "commandStyle2",
              field: "",
              title: ``,
              width: "90px",
              editable: false,
              filterable: false,
              sortable: false,
              onlyEdit: false,
            },
          ]}
          gridData={dataList}
          emptyItem={{
            id: null,
            payment_date: getFormatDate(new Date(), "yyyy/MM/dd"),
            description: "",
            payment_completed: false,
            payment_price: 0,
          }}
          addButtonName={`일정 추가`}
          buttonSize={"small"}
          onInsert={saveRecord}
          onUpdate={saveRecord}
          onDelete={removeRecord}
          customClassName={"payment-schedule-grid"}
          noRecords={() => (
            <div className="empty-schedule-container">
              <div className="empty-icon">
                <SvgIcon icon={calendarIcon} />
              </div>
              <div className="empty-text">등록된 일정이 없습니다</div>
              <Button
                themeColor="primary"
                fillMode={"outline"}
                size="small"
                className="empty-add-button"
                onClick={() => gridRef.current && gridRef.current.addNew()}
              >
                일정 추가하기
              </Button>
            </div>
          )}
        />
      </CardBody>

      <style>
        {`
       .header-title-container {
         display: flex;
         align-items: center;
         height: 100%;
       }
       .header-title {
         font-weight: 600;
         color: #333;
         margin: 0;
         font-size: 18px;
         letter-spacing: -0.01em;
       }
       .header-divider {
         width: 1px;
         height: 24px;
         background-color: #ddd;
         margin: 0 12px;
       }
       .header-subtitle {
         color: #666;
         font-size: 14px;
         font-weight: 400;
       }
       .header-icon {
         color: var(--kendo-color-primary);
       }
       
       /* 그리드 표 스타일 개선 */
       .payment-schedule-grid.k-grid {
         border-radius: 8px;
         border: 1px solid #e2e8f0;
         overflow: hidden;
         box-shadow: 0 1px 3px rgba(0,0,0,0.02);
       }
       
       .payment-schedule-grid.k-grid .k-table-th {
         background-color: #f5f7f9;
         font-weight: 600;
         color: #333;
         padding: 8px 6px;
         border-bottom: 1px solid #e2e8f0;
         height: 36px;
         font-size: 13px;
       }
       
       .payment-schedule-grid.k-grid tbody tr {
         transition: background-color 0.2s ease;
       }
       
       .payment-schedule-grid.k-grid tbody tr:hover {
         background-color: #f8f9fa;
       }
       
       .payment-schedule-grid.k-grid td {
         padding: 6px;
         vertical-align: middle;
         border-color: #edf2f7;
         height: 36px;
         font-size: 13px;
       }
       
       .payment-schedule-grid.k-grid .k-button {
         border-radius: 4px;
         transition: all 0.2s;
         padding: 3px 6px;
         font-size: 12px;
         line-height: 1.2;
       }
       
       .payment-schedule-grid.k-grid .k-button:hover {
         transform: translateY(-1px);
         box-shadow: 0 1px 2px rgba(0,0,0,0.1);
       }
       
       /* 편집/삭제 버튼 스타일 개선 */
       .payment-schedule-grid.k-grid .k-command-cell .k-button {
         margin: 0 1px;
         min-width: 32px;
         height: 24px;
         padding: 2px 6px;
         font-size: 11px;
         line-height: 1.2;
         border-radius: 3px;
         display: inline-flex;
         align-items: center;
         justify-content: center;
       }
       
       .payment-schedule-grid.k-grid .k-command-cell {
         text-align: center !important;
         white-space: nowrap;
         padding: 6px 4px !important;
         vertical-align: middle;
       }
       
       .payment-schedule-grid.k-grid .k-command-cell .btn-actions-container {
         display: flex;
         justify-content: center;
         align-items: center;
         gap: 2px;
         height: 100%;
       }
       
       .payment-schedule-grid.k-grid .k-command-cell .edit-btn,
       .payment-schedule-grid.k-grid .k-command-cell .delete-btn,
       .payment-schedule-grid.k-grid .k-command-cell .cancel-btn,
       .payment-schedule-grid.k-grid .k-command-cell .save-btn {
         min-width: 32px;
         height: 24px;
         padding: 2px 6px;
         font-size: 11px;
         line-height: 1.2;
         border-radius: 3px;
         margin: 0;
         display: inline-flex;
         align-items: center;
         justify-content: center;
         box-sizing: border-box;
       }
       
       /* 모든 셀의 높이 통일 */
       .payment-schedule-grid.k-grid tr {
         height: 36px;
       }
       
       .payment-schedule-grid.k-grid tr.k-grid-edit-row {
         height: 36px;
       }
       
       /* 입력 필드 개선 */
       .payment-schedule-grid.k-grid input, 
       .payment-schedule-grid.k-grid .k-input, 
       .payment-schedule-grid.k-grid .k-dropdown {
         border-radius: 4px;
         border-color: #e2e8f0;
         height: 26px;
         min-height: 26px;
         padding: 0 6px;
         font-size: 13px;
         box-shadow: 0 1px 2px rgba(0,0,0,0.02);
       }
       
       /* 수납여부 체크박스 개선 */
       .custom-checkbox {
         width: 16px;
         height: 16px;
         cursor: pointer;
         margin: 0;
         border-radius: 3px;
       }
       
       /* 상태 표시 크기 줄임 */
       .payment-status {
         display: inline-block;
         padding: 2px 6px;
         font-size: 11px;
         border-radius: 4px;
         font-weight: 500;
         text-align: center;
       }
       
       /* 수납여부 체크박스 컨테이너 */
       .checkbox-container {
         display: flex;
         justify-content: center;
         align-items: center;
         height: 100%;
       }
       
       /* 수납 상태 표시 */
       .payment-status.completed {
         background-color: #e6f7ee;
         color: #0ca678;
       }
       
       .payment-status.pending {
         background-color: #fff4e6;
         color: #fd7e14;
       }
       
       /* 설명 셀 스타일 - 말줄임표 적용 */
       .description-cell-content {
         white-space: nowrap;
         overflow: hidden;
         text-overflow: ellipsis;
         max-width: 100%;
         display: block;
       }
       
       /* 빈 상태 스타일 추가 */
       .empty-schedule-container {
         display: flex;
         flex-direction: column;
         align-items: center;
         justify-content: center;
         padding: 30px 0;
         background-color: #f8fafc;
         border-radius: 8px;
       }
       
       .empty-icon {
         width: 50px;
         height: 50px;
         background-color: #fff;
         border-radius: 50%;
         display: flex;
         align-items: center;
         justify-content: center;
         margin-bottom: 16px;
         box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
       }
       
       .empty-icon svg {
         color: var(--kendo-color-primary);
         width: 24px;
         height: 24px;
         opacity: 0.8;
       }
       
       .empty-text {
         font-size: 14px;
         color: #718096;
         margin-bottom: 16px;
       }
       
       .empty-add-button {
         padding: 6px 12px;
         font-size: 13px;
       }
       
       /* 날짜 입력 컨테이너 스타일 */
       .date-input-container {
         display: flex;
         align-items: center;
         width: 100%;
         position: relative;
         background-color: white;
         border: 1px solid #e2e8f0;
         border-radius: 4px;
         padding: 0 6px;
         height: 26px;
       }
       
       .date-icon {
         color: var(--kendo-color-primary);
         width: 14px;
         height: 14px;
         margin-right: 6px;
         flex-shrink: 0;
         cursor: pointer;
       }
       
       .date-input {
         border: none !important;
         background: transparent !important;
         padding: 0 !important;
         margin: 0 !important;
         width: 100% !important;
         height: 100% !important;
         box-shadow: none !important;
         outline: none !important;
       }
       
       .date-input::-webkit-calendar-picker-indicator {
         display: none;
       }
       
       .date-input-container:hover {
         border-color: var(--kendo-color-primary);
       }
       
       .date-input-container:focus-within {
         border-color: var(--kendo-color-primary);
         box-shadow: 0 0 0 2px rgba(0, 115, 255, 0.1);
       }
     `}
      </style>
    </Card>
  );
});
