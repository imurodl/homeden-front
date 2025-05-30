/**
 * OnlineCheckup
 *-------------------------------------------------------------------------------------------
 * OnlineCheckup 페이지 (비대면 온라인 문의 및 답변)
 *
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import Enumerable from "linq";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalization } from "@progress/kendo-react-intl";
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
} from "@progress/kendo-react-layout";

import {
  useGet,
  usePut,
  getFormatDate,
  useSelectHospitalIdStore,
  useLinkedHospitalStore,
  useSelectHospitalStore,
  useSelectHospitalIsAdminStore,
  useSelectHospitalIsLinkedStore,
  ReviewRankCell,
  FullLoading,
} from "libs";
import { InlineEditGrid } from "components/Grid/InlineEditGrid";
import {
  report2StatusDef,
  memberTypeDef,
  emptyExtInfo,
  emptyImage,
  defaultAvatar,
} from "data/defineDatas";
import { MessageDialog } from "components/common/MessageDialog";
import { report2datas } from "data/testData";
import { Report2Panel } from "components/report2/Report2Panel";
import {
  HighlightCell,
  StatusBadgeCustomCell,
} from "components/Grid/CommandCell";
import { Checkup2EditPanel } from "components/report2/Checkup2EditPanel";
import { PageHeader } from "components/common/PageHeader";

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [{ field: "created", dir: "desc" }];
const INITIAL_DATA_STATE = {
  sort: INITIAL_SORT,
  take: 10,
  skip: 0,
};

export const OnlineCheckup = () => {
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({ visible: false });
  const { selectHospitalId } = useSelectHospitalIdStore(); //선택 작업 의료기관
  const { selectHospital } = useSelectHospitalStore(); //선택 작업 의료기관
  const { selectHospitalIsLinked } = useSelectHospitalIsLinkedStore(); //선택 작업 의료기관의 소속 여부
  const [openCheckup2EditPanel, setOpenCheckup2EditPanel] = React.useState({
    visible: false,
    data: null,
  });

  console.log("selectHospital", selectHospital);

  /* 문의 리스트 조회 */
  const {
    data,
    refetch: getData,
    isLoading,
  } = useGet(
    `/v1/member/checkup-report2/list/${selectHospital?.id}`,
    [`Checkup2ReportList`, selectHospital?.id],
    0,
    true,
    false
  );
  const gridData = React.useMemo(() => {
    if (!data) {
      return [];
    }
    console.log("data >>", data);
    if (data?.success) {
      if (data?.code === "0000" && data?.data) {
        return data?.data.map((data) => {
          return {
            ...data,
            satisfaction: data?.satisfaction ? data?.satisfaction : 0,
            status_text: report2StatusDef[data?.status],
            updated: getFormatDate(data?.updated, "yy/MM/dd"),
            created: getFormatDate(data?.created, "yy/MM/dd"),
            checkup_image:
              data?.checkup_image === "" || !data?.checkup_image
                ? {}
                : JSON.parse(data?.checkup_image),
            answer:
              data?.answer === "" || !data?.answer
                ? {}
                : JSON.parse(data?.answer),
          };
        });
      } else {
        setMsg({
          visible: true,
          title: "검진데이터 조회 실패",
          msg: data?.message,
        });
      }
    }
    return [];
  }, [data]);
  console.log("gridData", gridData);

  /* 의료기관 선택 변경시 데이터 조회 */
  React.useEffect(() => {
    getData();
  }, [selectHospitalId]);

  /* 검진 데이터 항목 수정  
	const { mutate: updateCheckup2Report} = usePut([`updateCheckup2Report`], [], 0, 
		(data) => onSuccess(data), 
		(error) => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
	);
	const onSuccess = (data) => {
		if(data?.success) {
			setMsg({visible: true,title:"검진 수정",msg:"검진 수정에 성공했습니다", isSuccess:true});
			queryClient.invalidateQueries({ queryKey: [`Checkup2ReportList`] }); //요청 리스트 무효화하고 다시 조회
		} else {
			setMsg({visible: true,title:"항목 수정",msg:data?.message});
		}
 }*/

  console.log("selectHospitalIsLinked", selectHospitalIsLinked);

  /* 문의 선택시 패널 표시 */
  const onSelectionChange = (event) => {
    setOpenCheckup2EditPanel({ visible: true, data: event });
  };

  if (isLoading) {
    return <FullLoading />;
  }

  return (
    <>
      <MessageDialog
        msg={msg}
        setMsg={setMsg}
        onOk={() => setMsg({ visible: false })}
      />
      <Checkup2EditPanel
        reportId={openCheckup2EditPanel?.data?.id}
        data={openCheckup2EditPanel}
        setData={setOpenCheckup2EditPanel}
      />

      <Card className="card-container">
        <PageHeader
          hospitalName={selectHospital?.name}
          pageTitle="치아 상담 문의"
          subtitle="제목을 클릭하면 질문과 답변을 볼 수 있습니다"
        />

        <CardBody className="d-flex flex-wrap justify-content-start">
          {selectHospitalIsLinked ? (
            <InlineEditGrid
              customClassName="modern-table checkup-grid"
              dataItemKey={DATA_ITEM_KEY}
              width={"100%"}
              height={"600px"}
              initialDataState={INITIAL_DATA_STATE}
              initialSort={INITIAL_SORT}
              selectable={true}
              onSelectionChange={onSelectionChange}
              isShowToolBar={false}
              totalFilterable={false}
              totalPageable={true}
              detailComponent={null}
              expandable={false}
              noRecords={() => (
                <div className="no-records-container">
                  <div className="no-records-icon">
                    <svg
                      width="64"
                      height="64"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M9 17H15M9 13H15M9 9H15M5 21H19C20.1046 21 21 20.1046 21 19V5C21 3.89543 20.1046 3 19 3H5C3.89543 3 3 3.89543 3 5V19C3 20.1046 3.89543 21 5 21Z"
                        stroke="#a0aec0"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <h4 className="no-records-title">
                    등록된 상담 문의가 없습니다
                  </h4>
                  <p className="no-records-description">
                    새로운 문의가 등록되면 이곳에 표시됩니다
                  </p>
                </div>
              )}
              columns={[
                {
                  type: "date",
                  field: "created",
                  title: `등록일`,
                  width: "100px",
                  editable: false,
                  filterable: true,
                  sortable: true,
                  columnMenu: false,
                  cells: {
                    data: (props) => (
                      <td
                        style={{
                          textAlign: "center",
                          verticalAlign: "middle",
                          padding: "8px",
                        }}
                      >
                        {props.dataItem.created}
                      </td>
                    ),
                  },
                },
                {
                  type: "text",
                  field: "is_regular",
                  title: "단골여부",
                  width: "90px",
                  editable: false,
                  filterable: true,
                  sortable: true,
                  cells: {
                    data: (props) => (
                      <td
                        style={{
                          textAlign: "center",
                          verticalAlign: "middle",
                          padding: "8px",
                          cursor: "pointer",
                        }}
                        onClick={() => onSelectionChange(props.dataItem)}
                      >
                        <span
                          style={{
                            color:
                              props.dataItem.is_regular === 1
                                ? "#0073FF"
                                : "#666666",
                            fontWeight:
                              props.dataItem.is_regular === 1
                                ? "bold"
                                : "normal",
                          }}
                        >
                          {props.dataItem.is_regular === 1 ? "단골" : "일반"}
                        </span>
                      </td>
                    ),
                  },
                },
                {
                  type: "text",
                  field: "patient_name",
                  title: `환자명`,
                  width: "110px",
                  editable: false,
                  filterable: true,
                  sortable: true,
                  columnMenu: false,
                  cells: {
                    data: (props) => (
                      <td
                        style={{
                          textAlign: "center",
                          verticalAlign: "middle",
                          padding: "8px",
                          cursor: "pointer",
                        }}
                        onClick={() => onSelectionChange(props.dataItem)}
                      >
                        <span
                          style={{
                            color: "black",
                            fontWeight: "normal",
                            textAlign: "center",
                            display: "block",
                          }}
                        >
                          {props.dataItem.patient_name}
                        </span>
                      </td>
                    ),
                  },
                },
                {
                  type: "text",
                  field: "phone_number",
                  title: `전화번호`,
                  width: "130px",
                  editable: false,
                  filterable: true,
                  sortable: true,
                  columnMenu: false,
                  cells: {
                    data: (props) => (
                      <td
                        style={{
                          textAlign: "center",
                          verticalAlign: "middle",
                          padding: "8px",
                          cursor: "pointer",
                        }}
                        onClick={() => onSelectionChange(props.dataItem)}
                      >
                        {props.dataItem.phone_number}
                      </td>
                    ),
                  },
                },
                {
                  type: "text",
                  field: "age",
                  title: `나이`,
                  width: "80px",
                  editable: false,
                  filterable: true,
                  sortable: true,
                  columnMenu: false,
                  cells: {
                    data: (props) => (
                      <td
                        style={{
                          textAlign: "center",
                          verticalAlign: "middle",
                          padding: "8px",
                          cursor: "pointer",
                        }}
                        onClick={() => onSelectionChange(props.dataItem)}
                      >
                        {props.dataItem.age}
                      </td>
                    ),
                  },
                },
                {
                  type: "text",
                  field: "title",
                  title: `제목`,
                  width: "200px",
                  editable: false,
                  filterable: true,
                  sortable: true,
                  columnMenu: false,
                },
                {
                  type: "text",
                  field: "status_text",
                  title: `상태`,
                  width: "120px",
                  editable: false,
                  filterable: true,
                  sortable: true,
                  columnMenu: false,
                  cells: {
                    data: (props) => (
                      <StatusBadgeCustomCell
                        {...props}
                        colordefs={{
                          답변대기: {
                            backgroundColor: "#f5dddd",
                            color: "#c72600",
                            boxShadow: "0 2px 4px rgba(199, 38, 0, 0.15)",
                            border: "1px solid #ffccbc",
                          },
                          답변완료: {
                            backgroundColor: "#e8f5e9",
                            color: "#388e3c",
                            boxShadow: "0 2px 4px rgba(56, 142, 60, 0.15)",
                            border: "1px solid #c8e6c9",
                          },
                        }}
                      />
                    ),
                  },
                },
                {
                  type: "text",
                  field: "review",
                  title: `리뷰`,
                  width: "180px",
                  editable: false,
                  filterable: true,
                  sortable: true,
                  columnMenu: false,
                },
                {
                  type: "text",
                  field: "satisfaction",
                  title: `만족도`,
                  width: "120px",
                  editable: false,
                  filterable: true,
                  sortable: true,
                  columnMenu: false,
                  cells: {
                    data: (props) => (
                      <td
                        style={{
                          textAlign: "center",
                          verticalAlign: "middle",
                          padding: "8px",
                        }}
                      >
                        <ReviewRankCell {...props} totalCount={5} />
                      </td>
                    ),
                  },
                },
                {
                  type: "date",
                  field: "updated",
                  title: `수정일`,
                  width: "100px",
                  editable: false,
                  filterable: true,
                  sortable: true,
                  columnMenu: false,
                  cells: {
                    data: (props) => (
                      <td
                        style={{
                          textAlign: "center !important",
                          verticalAlign: "middle",
                          padding: "8px",
                        }}
                      >
                        {props.dataItem.updated}
                      </td>
                    ),
                  },
                },
                {
                  type: "text",
                  field: "consultant_memo",
                  title: `메모`,
                  width: "auto",
                  flex: 1,
                  editable: false,
                  filterable: true,
                  sortable: true,
                  columnMenu: false,
                  style: {
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  },
                },
              ]}
              gridData={gridData}
            />
          ) : (
            <div className="hospital-access-denied">
              <div className="access-denied-icon">
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 15H12.01M12 12V9M5.07183 19H18.9282C20.4678 19 21.4301 17.3333 20.6603 16L13.7321 4C12.9623 2.66667 11.0378 2.66667 10.268 4L3.33978 16C2.56998 17.3333 3.53223 19 5.07183 19Z"
                    stroke="#ff3a5f"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="access-denied-title">
                소속 의료기관 접근 권한이 없습니다
              </h3>
              <p className="access-denied-description">
                HomeDen 치아 상담 문의 서비스는 해당 의료기관의 소속 의사 및
                직원만 이용 가능합니다.
                <br />
                소속 등록이 필요하신 경우 관리자에게 문의해주세요.
              </p>
            </div>
          )}
        </CardBody>
      </Card>

      <style>
        {`
          /* 그리드 헤더 중앙정렬 - 더 구체적인 셀렉터 */
          .modern-table.checkup-grid .k-grid-header .k-header,
          .modern-table.checkup-grid .k-grid-header th,
          .modern-table.checkup-grid .k-grid-header .k-grid-header-table th,
          .checkup-grid .k-grid-header-table .k-header,
          .k-grid .k-grid-header .k-header,
          .k-grid-header th {
            text-align: center !important;
          }
          
          /* 헤더 텍스트 컨테이너도 중앙정렬 */
          .checkup-grid .k-grid-header .k-header .k-link,
          .checkup-grid .k-grid-header .k-header span {
            text-align: center !important;
            justify-content: center !important;
          }
          
          /* 환자명 컬럼 중앙정렬 - HighlightCell 컴포넌트 포함 */
          .checkup-grid .k-grid-content td[data-field="patient_name"],
          .checkup-grid .k-grid-content td[data-field="patient_name"] *,
          .checkup-grid td[data-field="patient_name"],
          .checkup-grid td[data-field="patient_name"] * {
            text-align: center !important;
          }
          
          /* 나이 컬럼 중앙정렬 */
          .checkup-grid .k-grid-content td[data-field="age"],
          .checkup-grid td[data-field="age"] {
            text-align: center !important;
          }
          
          /* 단골여부 컬럼 중앙정렬 (이미 인라인 스타일로 적용되어 있지만 추가) */
          .checkup-grid .k-grid-content td[data-field="is_regular"],
          .checkup-grid td[data-field="is_regular"] {
            text-align: center !important;
          }
          
          /* 메모 열을 확장하여 남은 공간을 모두 차지하도록 설정 */
          .checkup-grid .k-grid-header th[data-field="consultant_memo"],
          .checkup-grid .k-grid-content td[data-field="consultant_memo"] {
            width: auto !important;
            min-width: 200px !important;
            flex-grow: 1 !important;
          }
          
          /* 텍스트가 너무 길면 말줄임표로 표시 */
          .checkup-grid .k-grid-content td[data-field="consultant_memo"] {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 1px; /* 이 값은 flex-grow가 작동하게 함 */
          }
          
          /* 다른 컬럼들은 고정 너비 유지 */
          .checkup-grid .k-grid-header th:not([data-field="consultant_memo"]),
          .checkup-grid .k-grid-content td:not([data-field="consultant_memo"]) {
            flex-grow: 0;
            flex-shrink: 0;
          }
        `}
      </style>

      <div className="notice-container mt-3">
        <h3 className="notice-title">서비스 이용 안내</h3>
        <ul className="notice-list">
          <li>환자명을 클릭하면 상세 문의 내용과 답변을 확인할 수 있습니다.</li>
          <li>48시간 이내 답변하지 않은 문의는 자동으로 상위에 표시됩니다.</li>
          <li>리뷰 및 만족도는 환자가 답변을 받은 후 작성할 수 있습니다.</li>
          <li>
            문의 내용에 첨부된 이미지는 환자의 동의 하에 진단 목적으로만
            사용해야 합니다.
          </li>
        </ul>
      </div>
    </>
  );
};
