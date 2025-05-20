/**
 * InHospitalCheckup
 *-------------------------------------------------------------------------------------------
 * InHospitalCheckup 페이지 (원내검진)
 * 원내검진 서비스는 의료기관에 소속이면 사용 가능 (관리자 권한 없음)
 * 검진 -> 의사 & 검진중인 의사
 * 상담 -> 의사 & 상담사
 * 
 * 페이지 이동 -> 검진/상담
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardBody,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';

import { MessageDialog } from 'components/common/MessageDialog';
import { PageHeader } from 'components/common/PageHeader';
import { 
  useGet, usePut,
  useSelectHospitalStore,
  useSelectHospitalIsLinkedStore,
  FullLoading,
  getFormatDate,
  BadgeSpan,
  convertKoreanPrice,
  useLoginInfoStore
} from 'libs';

import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { CategoryFilterCell } from 'components/Grid/GridCellComponent'
import { agreeContractStatusDef } from 'data/defineDatas';

// 추가: 상담동의 상태 정의
const agreeStatusDef = {
  0: '미동의',
  1: '부분동의',
  2: '전체동의'
};

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "created", dir: "desc"}]; //등록일 최신순으로 정렬
const INITIAL_DATA_STATE = {
	sort: INITIAL_SORT,
	take: 10,
	skip: 0,
};

//검진 상태 (0: 검진 신청 / 1: 검진중 / 2: 검진완료 )
//상담 상태 (0: 상담 대기 / 1: 상담중 / 2: 상담완료 )
//치료 진행 상태 (0: 대기 / 1: 치료중 / 2: 치료종결 / 3: 치료중단/ 4: 환불)
const STATUS_DEF = {
  0:'검진신청',
	1:'검진중',
  2:'검진완료',
  12:'상담중',
  22:'상담완료',
  122:'치료중',
  222:'치료종결',
  322:'치료중단',
  422:'환불',
}


/* 상태 표시 Cell */
const StatusCustomCell = props => {
  const {dataItem} = props;
  const getBadgeStyle = (status) => {
    switch(status) {
      case 0: //검진신청
        return { 
          backgroundColor: '#e8f5e9', 
          color: '#388e3c',
          boxShadow: '0 2px 4px rgba(56, 142, 60, 0.15)',
          border: '1px solid #c8e6c9'
        };
      case 1: //검진중
        return { 
          backgroundColor: '#ffeae5', 
          color: '#c72600',
          boxShadow: '0 2px 4px rgba(199, 38, 0, 0.15)',
          border: '1px solid #ffccbc'
        };
      case 2: //검진완료
        return { 
          backgroundColor: '#f5f5f5', 
          color: '#5a5a5a',
          boxShadow: '0 2px 4px rgba(90, 90, 90, 0.1)',
          border: '1px solid #e0e0e0'
        };
      case 12: //상담중
        return { 
          backgroundColor: '#f8e8f9', 
          color: '#600071',
          boxShadow: '0 2px 4px rgba(96, 0, 113, 0.15)',
          border: '1px solid #e1bee7'
        };
      case 22: //상담완료
        return { 
          backgroundColor: '#f5f5f5', 
          color: '#5a5a5a',
          boxShadow: '0 2px 4px rgba(90, 90, 90, 0.1)',
          border: '1px solid #e0e0e0'
        };
      case 122: //치료중
        return { 
          backgroundColor: '#e3f2fd', 
          color: '#353535',
          boxShadow: '0 2px 4px rgba(53, 53, 53, 0.1)',
          border: '1px solid #bbdefb'
        };  
      case 222: //치료완료
        return { 
          backgroundColor: '#e0f7fa', 
          color: '#222730',
          boxShadow: '0 2px 4px rgba(34, 39, 48, 0.1)',
          border: '1px solid #b2ebf2'
        };
      case 322: //치료중단
        return { 
          backgroundColor: '#ffeae5', 
          color: '#c72600',
          boxShadow: '0 2px 4px rgba(199, 38, 0, 0.15)',
          border: '1px solid #ffccbc'
        };
      case 422: //환불
        return { 
          backgroundColor: '#b70000', 
          color: 'white',
          boxShadow: '0 2px 4px rgba(183, 0, 0, 0.25)',
          border: '1px solid #8d0000'
        };
      default:
        return { 
          backgroundColor: '#e0e0e0', 
          color: '#4f4e4f',
          boxShadow: '0 2px 4px rgba(79, 78, 79, 0.1)',
          border: '1px solid #c5c5c5'
        };
    }
  };
  return (
    <td {...props.tdProps} colSpan={1} style={{textAlign: 'center'}}>
     <BadgeSpan colorStyle={getBadgeStyle(dataItem?.total_status)} text={STATUS_DEF[dataItem?.total_status]} />
    </td>
  );
};

/* 상담동의 상태 표시 Cell */
const AgreeStatusCustomCell = props => {
  const {dataItem} = props;
  const getBadgeStyle = (status) => {
    switch(status) {
      case 0: // 미동의
        return { 
          backgroundColor: '#ffeae5', 
          color: '#c72600',
          boxShadow: '0 2px 4px rgba(199, 38, 0, 0.15)',
          border: '1px solid #ffccbc'
        };
      case 1: // 부분동의
        return { 
          backgroundColor: '#fff8e5', 
          color: '#975a00',
          boxShadow: '0 2px 4px rgba(151, 90, 0, 0.15)',
          border: '1px solid #ffe5b2'
        };
      case 2: // 전체동의
        return { 
          backgroundColor: '#e8f5e9', 
          color: '#388e3c',
          boxShadow: '0 2px 4px rgba(56, 142, 60, 0.15)',
          border: '1px solid #c8e6c9'
        };
      default:
        return { 
          backgroundColor: '#e0e0e0', 
          color: '#4f4e4f',
          boxShadow: '0 2px 4px rgba(79, 78, 79, 0.1)',
          border: '1px solid #c5c5c5'
        };
    }
  };
  return (
    <td {...props.tdProps} colSpan={1} style={{textAlign: 'center'}}>
      <BadgeSpan colorStyle={getBadgeStyle(dataItem?.agree_status)} text={dataItem?.agree_status_name || '미동의'} />
    </td>
  );
};

/* 이름 표시 Cell */
const NameCustomCell = props => {
  const {dataItem, field} = props;
  return (
    <td {...props.tdProps} colSpan={1} style={{textAlign: 'center', fontWeight: 'bold'}}>
      {dataItem[field]}
    </td>
  );
};

/* 작업수행 Cell */
const CommandCell = props => {
  const { dataItem } = props;
  const navigate = useNavigate();
  const [msg, setMsg] = React.useState({visible:false});
  const {loginInfo} = useLoginInfoStore();  // 로그인 정보 추가

  /* 검진 상태 수정  */
  const { mutate: updateCheckup3CheckupStatus} = usePut([`updateCheckup3CheckupStatus`], [], 0, 
    (data) => {
      if(data?.success && data?.code === "0000") {
        navigate(`/main/checkup3report/${dataItem?.id}`);
      } else {
        setMsg({visible: true,title:"상태 변경",msg:data?.message});
      }  
    }, 
    (error) => setMsg({visible: true, title:`상태 변경`,msg:`상태 변경에 실패했습니다`})
  );
  /* 상담 상태 수정  */
  const { mutate: updateCheckup3ConsultantStatus} = usePut([`updateCheckup3ConsultantStatus`], [], 0, 
    (data) => {
      if(data?.success && data?.code === "0000") {
        navigate(`/main/Checkup3Consultant/${dataItem?.id}`);
      } else {
        setMsg({visible: true,title:"상태 변경",msg:data?.message});
      }  
    }, 
    (error) => setMsg({visible: true, title:`상태 변경`,msg:`상태 변경에 실패했습니다`})
  );
  /* 상담 데이터 수정  */
  const { mutate: updateCheckup3Consultant} = usePut([`updateCheckup3Consultant`], [], 0, 
    (data) => {
      if(data?.success && data?.code === "0000") {
        navigate(`/main/Checkup3Consultant/${dataItem?.id}`);
      } else {
        setMsg({visible: true,title:"항목 수정",msg:data?.message});
      }  
    },  
    (error) => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
  );
  
  /* 검진 페이지 이동 (검진상태 변경) */
  const goCheckup3Report = () => {
    if(!dataItem?.checkup_status || dataItem?.checkup_status === 0) {
      updateCheckup3CheckupStatus({url:`/v1/dentist/checkup3-report/report/checkup-status/${dataItem?.id}`,body:{ checkup_status: 1}}); //검진신청 -> 검진중
    } else {
      navigate(`/main/checkup3report/${dataItem?.id}`);
    }
  }

  /* 상담 페이지 이동 (상담상태 변경) */
  const goCheckup3Consultant = () => {
    //검진 완료 상태에서 
    if(dataItem?.checkup_status === 2 && (!dataItem?.consultant_status || dataItem?.consultant_status === 0)) {
      /* 상담 데이터 추가(빈항목) */
      const body = {
        agree_contract: 0,
        consultant_memo: '',
        contractual_precautions: '',
        documents: null,
        consultant_status: 1,
        payment_status: 0,
        treatment_status: 0,
        treatment_plan_final_price: 0, // 명시적으로 숫자 0 추가 (null이면 에러 발생)
        treatment_plan_final: null,
        // 상담사 정보 추가 (현재 로그인한 사용자)
        consultant_id: loginInfo?.id,
        consultant_name: loginInfo?.name
      }
      updateCheckup3Consultant({url:`/v1/dentist/checkup3-report/report/consultant/${dataItem?.id}`,body:body});
    } else {
     navigate(`/main/Checkup3Consultant/${dataItem?.id}`)
    }
  }

  return (
  <td className="k-command-cell">
    <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
    <div className="command-buttons-container">
    {
      <>
      {(dataItem?.checkup_status === 0 && dataItem?.consultant_status === 0) && (
        <Button onClick={goCheckup3Report} className="action-button checkup-button">
          <span className="button-icon">🔍</span> 검진하기
        </Button>
      )}
      {(dataItem?.checkup_status > 0 && dataItem?.consultant_status === 0) && (
        <Button onClick={goCheckup3Report} className="action-button edit-button">
          <span className="button-icon">✏️</span> 검진수정
        </Button>
      )}  
      </>    
    }
    {
      <>
      {(dataItem?.checkup_status === 2 && dataItem?.consultant_status < 2) && (
        <Button onClick={goCheckup3Consultant} className="action-button consult-button">
          <span className="button-icon">💬</span> 상담하기
        </Button>
      )}
      {(dataItem?.consultant_status === 2) && (
        <Button onClick={goCheckup3Consultant} className="action-button plan-button">
          <span className="button-icon">📋</span> 치료계획
        </Button>
      )}      
      </>    
    }
    </div>
  </td>
  );
};


export const InHospitalCheckup = () => {         		                    //로그인정보
  const {selectHospital} = useSelectHospitalStore();	                        //선택 작업 의료기관
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();	        //선택 작업 의료기관의 소속 여부
  const [msg, setMsg] = React.useState({visible:false});
  const {loginInfo} = useLoginInfoStore();  // 로그인 정보 추가

  /* 검진데이터 조회 */
  const { data, isLoading } = useGet(`/v1/dentist/checkup3-report/report-list-summary1/${selectHospital?.id}`,[`getcheckup3ReportSummary`,selectHospital?.id],0,true,false);
  
  /* 병원 치료 옵션 목록 가져오기 - 진단금액 계산용 */
  const { data: optionData, isLoading: optionLoading } = useGet(
    `/v1/dentist/checkup-report3/hospital-treatment-option/list/${selectHospital?.id}`,
    [`treatmentoptionlist`, selectHospital?.id],
    0,
    true,
    false
  );

  // 치료 옵션 데이터 처리
  const treatmentOptions = React.useMemo(() => {
    if (!optionData?.success || !optionData?.data) return [];
    return optionData.data;
  }, [optionData]);

  // 진단금액 계산 함수
  const calculateDiagnosisPrice = React.useCallback((treatmentPlan, treatmentPlanFinal) => {
    if (!treatmentPlan || treatmentPlan.length === 0) return 0;
    
    // 최종 치료 계획이 없는 경우 진단금액을 0으로 처리
    if (!treatmentPlanFinal || treatmentPlanFinal.length === 0) return 0;
    
    // 옵션 데이터가 아직 로드되지 않은 경우 빈 배열로 처리
    const options = treatmentOptions || [];
    
    // 각 치료 항목 코드별 옵션 그룹화
    const optionsByItemCode = {};
    options.forEach(option => {
      if (!optionsByItemCode[option.item_code]) {
        optionsByItemCode[option.item_code] = [];
      }
      optionsByItemCode[option.item_code].push(option);
    });
    
    // 상담 과정에서 선택된 옵션 정보 활용
    const finalOptionMap = {};
    if (treatmentPlanFinal && treatmentPlanFinal.length > 0) {
      treatmentPlanFinal.forEach(item => {
        if (item.code && item.part) {
          const key = `${item.code}_${item.part}`;
          finalOptionMap[key] = {
            option_code: item.option_code,
            price: item.price
          };
        }
      });
    }
    
    // 각 치료 항목에 대해 가격 계산
    return treatmentPlan.reduce((total, item) => {
      if (!item.code) return total;
      
      // 1. treatment_plan_final에서 옵션 가격 확인
      if (item.part) {
        const finalOptionKey = `${item.code}_${item.part}`;
        if (finalOptionMap[finalOptionKey] && finalOptionMap[finalOptionKey].price) {
          return total + Number(finalOptionMap[finalOptionKey].price);
        }
      }
      
      // 2. 상담이 없는 경우(최종치료계획이 없는 경우) 0을 반환하므로 
      // 이 부분은 실행되지 않지만, 코드 일관성을 위해 유지
      return total;
    }, 0);
  }, [treatmentOptions]);
  
  const gridDatas = React.useMemo( 
  () => {
    if(data?.success && data?.data) {      
      return data?.data.map((data) => {
        // 검진일이 유효한지 확인 (1970/01/01 또는 null, undefined 체크)
        const formattedCheckupDate = data?.checkup_date ? 
          (new Date(data.checkup_date).getFullYear() > 1970 ? 
            getFormatDate(data.checkup_date, "yyyy/MM/dd") : 
            "") : 
          "";
          
        // treatment_plan 및 treatment_plan_final 파싱
        let treatmentPlan = [];
        let treatmentPlanFinal = [];
        
        try {
          if (data?.treatment_plan) {
            treatmentPlan = JSON.parse(data.treatment_plan);
          }
          if (data?.treatment_plan_final) {
            treatmentPlanFinal = JSON.parse(data.treatment_plan_final);
          }
        } catch (e) {
          console.error("데이터 파싱 오류:", e);
        }
        
        // 진단금액 계산 (treatmentPlanFinal 정보도 함께 전달)
        const diagnosisPrice = calculateDiagnosisPrice(treatmentPlan, treatmentPlanFinal);
          
        return {
          ...data,
          diagnosis_price: convertKoreanPrice(diagnosisPrice), // 추가: 진단금액
          treatment_plan_price: convertKoreanPrice(data?.treatment_plan_price),
          treatment_plan_final_price: convertKoreanPrice(data?.treatment_plan_final_price),
          total_status: data?.checkup_status + data?.consultant_status*10 + data?.treatment_status*100,
          total_status_name: STATUS_DEF[data?.checkup_status + data?.consultant_status*10 + data?.treatment_status*100],
          agree_contract_name: agreeContractStatusDef[data?.agree_contract]??'미동의',
          agree_status_name: agreeStatusDef[data?.agree_status]??'미동의', // 상담동의 상태 이름 추가
          checkup_status: data?.checkup_status??0,
          consultant_status: data?.consultant_status??0,
          treatment_status: data?.treatment_status??0,  
          checkup_date: formattedCheckupDate,
          created_date: getFormatDate(data?.created, "yyyy/MM/dd"), // 화면 표시용 필드
          created: data?.created, // 원본 날짜 데이터 보존 (정렬용)
          updated: getFormatDate(data?.updated, "yyyy/MM/dd"),
        }
      });
    }   
    return [];
}, [data, calculateDiagnosisPrice]);


  if (isLoading || optionLoading) {return (<FullLoading />)} 

  return  (
    <>
     <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <Card className="card-container">
      <PageHeader hospitalName={selectHospital?.name} pageTitle="스마트 검진" />
      <CardBody className="d-flex flex-wrap justify-content-start flex-wrap">
      {selectHospitalIsLinked ? (
          <InlineEditGrid 
            customClassName="modern-table checkup-grid"
            dataItemKey={DATA_ITEM_KEY}
            width={"100%"}
            height={"600px"}
            isShowToolBar={false}
            initialDataState={INITIAL_DATA_STATE}
            initialSort={INITIAL_SORT}
            isVisiableCommandCell={false}
            detailComponent={null}
            totalFilterable={false}
            totalPageable={true}
            gridData={gridDatas}
            noRecords={() => (
              <div className="no-records-container">
                <div className="no-records-icon">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 17H15M9 13H15M9 9H15M5 21H19C20.1046 21 21 20.1046 21 19V5C21 3.89543 20.1046 3 19 3H5C3.89543 3 3 3.89543 3 5V19C3 20.1046 3.89543 21 5 21Z" 
                      stroke="#a0aec0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h4 className="no-records-title">등록된 검진 내역이 없습니다</h4>
                <p className="no-records-description">새로운 검진을 등록하면 이곳에 표시됩니다</p>
              </div>
            )}
            selectable={{
              enabled: false,
              mode: 'single'
            }}
            columns={[
              { type: "date", field: "created_date", title: `등록일`, width:"120px", editable:false, filterable: true, sortable:true, orderField: "created", columnMenu:false},
              { type: "date", field: "checkup_date", title: `검진일`, width:"120px", editable:false, filterable: true, sortable:true, columnMenu:false},
              { type: "text", field: "patient_name", title: `환자명`, width:"110px", editable:false, filterable: true, sortable:true, columnMenu:false,
                cells:{data:(props) => <NameCustomCell {...props} />}
              },
              { type: "text", field: "total_status_name", title: `검진상태`, width:"130px", editable:false, filterable: true, sortable:true, columnMenu:false, 
                cells:{
                  filterCell: (props) =>  <CategoryFilterCell {...props} data={Object.values(STATUS_DEF)}  />,
                  data:(props) => <StatusCustomCell {...props} />
                }  
              },
              { type: "text", field: "diagnosis_price", title: `진단금액`, width:"120px", editable:false, filterable: true, sortable:true, columnMenu:false},
              { type: "text", field: "treatment_plan_price", title: `상담동의금액`, width:"120px", editable:false, filterable: true, sortable:true, columnMenu:false},
              { type: "text", field: "treatment_plan_final_price", title: `최종비용`, width:"120px", editable:false, filterable: true, sortable:true, columnMenu:false},
              { type: "text", field: "agree_status_name", title: `상담동의`, width:"100px", editable:false, filterable: true, sortable:true, columnMenu:false,
                cells:{
                  filterCell: (props) =>  <CategoryFilterCell {...props} data={Object.values(agreeStatusDef)}  />,
                  data: (props) => <AgreeStatusCustomCell {...props} />
                }
              },
              { type: "text", field: "agree_contract_name", title: `동의여부`, width:"120px", editable:false, filterable: true, sortable:true, columnMenu:false},

              { type: "text", field: "dentist_name", title: `진단의사`, width:"120px", editable:false, filterable: true, sortable:true, columnMenu:false,
                cells:{data:(props) => <NameCustomCell {...props} />}
              },             
              { type: "text", field: "consultant_name", title: `상담사`, width:"120px", editable:false, filterable: true, sortable:true, columnMenu:false,
                cells:{data:(props) => <NameCustomCell {...props} />}
              },                         
              
              { type: "text", field: "", title: `작업수행`, width:"140px", editable:false, filterable: false, sortable:false, columnMenu:false, 
                cells:{data:(props) =><CommandCell {...props}/>}
              },
              
              { type: "text", field: "consultant_memo", title: `메모`, width:"700px", editable:false, filterable: true, sortable:true, columnMenu:false},
              
             

            ]} 
          />          
      ) : (
          <div className="hospital-access-denied">
            <div className="access-denied-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 15H12.01M12 12V9M5.07183 19H18.9282C20.4678 19 21.4301 17.3333 20.6603 16L13.7321 4C12.9623 2.66667 11.0378 2.66667 10.268 4L3.33978 16C2.56998 17.3333 3.53223 19 5.07183 19Z" 
                  stroke="#ff3a5f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3 className="access-denied-title">소속 의료기관 접근 권한이 없습니다</h3>
            <p className="access-denied-description">
              HomeDen 스마트 검진 서비스는 해당 의료기관의 소속 의사 및 직원만 이용 가능합니다.<br/>
              소속 등록이 필요하신 경우 관리자에게 문의해주세요.
            </p>
          </div>
      )}
      </CardBody>
      </Card>
    </>
  );
}