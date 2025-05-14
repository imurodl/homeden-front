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
  CardHeader,
  CardTitle,
  CardBody,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';

import { HighlightCell } from 'components/Grid/CommandCell';
import { MessageDialog } from 'components/common/MessageDialog';
import { 
  useGet, usePut,
  useSelectHospitalStore,
  useSelectHospitalIsLinkedStore,
  FullLoading,
  getFormatDate,
  BadgeSpan,
  convertKoreanPrice
} from 'libs';

import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { CategoryFilterCell } from 'components/Grid/GridCellComponent'
import { agreeContractStatusDef } from 'data/defineDatas';


const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "checkup_date", dir: "desc"}]; //검진일 최신순으로 정렬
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
        return { backgroundColor: '#e8f5e9', color: '#388e3c' };
      case 1: //검진중
        return { backgroundColor: '#ffd3cc', color: '#c72600' };
      case 2: //검진완료
        return { backgroundColor: '#ebebeb', color: '#5a5a5a' };
      case 12: //상담중
        return { backgroundColor: '#f6d8f7', color: '#600071' };
      case 22: //상담완료
        return { backgroundColor: '#ebebeb', color: '#5a5a5a' };
      case 122: //치료중
        return { backgroundColor: '#d2e3f6', color: '#353535' };  
      case 222: //치료완료
        return { backgroundColor: '#cce9f2', color: '#222730' };
      case 322: //치료중단
        return { backgroundColor: '#ffd3cc', color: '#c72600' };
      case 422: //환불
        return { backgroundColor: '#b70000', color: 'white' };
      default:
        return { backgroundColor: '#c5c5c5', color: '#4f4e4f' };
    }
  };
  return (
    <td {...props.tdProps} colSpan={1} style={{textAlign: 'center'}}>
     <BadgeSpan colorStyle={getBadgeStyle(dataItem?.total_status)} text={STATUS_DEF[dataItem?.total_status]} />
    </td>
  );
};


/* 작업수행 Cell */
const CommandCell = props => {
  const { dataItem } = props;
  const navigate = useNavigate();
  const [msg, setMsg] = React.useState({visible:false});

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
  
  /**
   * 검진 페이지 이동 (검진상태 변경
   * 최초 검진페이지 이동시 상태 변경 (검진신청 -> 검진중)
   */
  const goCheckup3Report = () => {
    if(!dataItem?.checkup_status || dataItem?.checkup_status === 0) {
      updateCheckup3CheckupStatus({url:`/v1/dentist/checkup3-report/report/checkup-status/${dataItem?.id}`,body:{ checkup_status: 1}}); //검진신청 -> 검진중
    } else {
      navigate(`/main/checkup3report/${dataItem?.id}`);
    }
  }

  /**
   * 상담 페이지 이동 (상담상태 변경)
   * 검진 완료 상태에서 상담 데이터가 없으면 상담 데이터 추가
   */
  const goCheckup3Consultant = () => {  
    if(dataItem?.checkup_status === 2 && (!dataItem?.consultant_status || dataItem?.consultant_status === 0)) {
      /* 상담 데이터 추가(빈항목) */
      const body = {
        agree_contract: 0,
        consultant_memo: '',
        contractual_precautions: '',
        documents: null,
        consultant_status: 1, //상담중
        payment_status: 0,
        treatment_status: 0,
        treatment_plan_final_price: 0,
        treatment_plan_final: null,
      }
      updateCheckup3Consultant({url:`/v1/dentist/checkup3-report/report/consultant/${dataItem?.id}`,body:body});
    } else {
     navigate(`/main/Checkup3Consultant/${dataItem?.id}`)
    }
  }

  return (
  <td className="k-command-cell">
    <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
    <> 
    {
      <>
      {(dataItem?.checkup_status === 0 && dataItem?.consultant_status === 0) && (
        <Button fillMode={'outline'} themeColor={'primary'} onClick={goCheckup3Report}>검진하기</Button>
      )}
      {(dataItem?.checkup_status > 0 && dataItem?.consultant_status === 0) && (
        <Button themeColor={'primary'} onClick={goCheckup3Report}>검진수정</Button>
      )}  
      </>    
    }
    {
      <>
      {(dataItem?.checkup_status === 2 && dataItem?.consultant_status < 2) && (
        <Button  fillMode={'outline'} themeColor={'success'} onClick={goCheckup3Consultant}>상담하기</Button>
      )}
      {(dataItem?.consultant_status === 2) && (
        <Button themeColor={'success'} onClick={goCheckup3Consultant}>치료계획보기</Button>
      )}      
      </>    
    }

    </>
    
  </td>
  );
};


export const InHospitalCheckup = () => {         		                    //로그인정보
  const {selectHospital} = useSelectHospitalStore();	                        //선택 작업 의료기관
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();	        //선택 작업 의료기관의 소속 여부
  const [msg, setMsg] = React.useState({visible:false});


  /* 검진데이터 조회 */
  const { data, isLoading } = useGet(`/v1/dentist/checkup3-report/report-list-summary1/${selectHospital?.id}`,[`getcheckup3ReportSummary`,selectHospital?.id],0,true,false);
  const gridDatas = React.useMemo( 
  () => {
    if(!data) {
      return [];
    }
    if(data?.success) {   
      if(data?.code === "0000" && data?.data) {     
        return data?.data.map((data) => {
          return {
            ...data,
            treatment_plan_price: convertKoreanPrice(data?.treatment_plan_price),
            treatment_plan_final_price: convertKoreanPrice(data?.treatment_plan_final_price),
            total_status: data?.checkup_status + data?.consultant_status*10 + data?.treatment_status*100,
            total_status_name: STATUS_DEF[data?.checkup_status + data?.consultant_status*10 + data?.treatment_status*100],
            agree_contract_name: agreeContractStatusDef[data?.agree_contract]??'미동의',
            checkup_status: data?.checkup_status??0,
            consultant_status: data?.consultant_status??0,
            treatment_status: data?.treatment_status??0,  
            checkup_date: getFormatDate( data?.checkup_date,"yyyy/MM/dd"),
            updated: getFormatDate( data?.updated,"yyyy/MM/dd"),
            created:getFormatDate( data?.created,"yyyy/MM/dd"),
          }
        });
      } else {
        setMsg({visible: true,title:"검진데이터 조회 실패",msg:data?.message});
      } 
    }
    return [];
}, [data]);




  if (isLoading) {return (<FullLoading />)} 

  return  (
    <>
     <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
      <CardHeader>
        <CardTitle>
          <h4>
            <span className="mr-3 span-label align-middle" style={{width:'auto', height:'40px', backgroundColor: 'var(--green)'}}>
            {selectHospital?.name}
            </span>
            원내 검진
          </h4>
        </CardTitle>
      </CardHeader>		
      <CardBody className='d-flex flex-wrap justify-content-start flex-wrap'>    
      {selectHospitalIsLinked ? (
          <InlineEditGrid 
            customClassName="reduce-text-cell-grid"
            dataItemKey={DATA_ITEM_KEY}
            width={"auto"}
            height={"600px"}
            isShowToolBar={false}
            initialDataState={INITIAL_DATA_STATE}
            initialSort={INITIAL_SORT}
            isVisiableCommandCell={false}
            detailComponent={null}
            totalFilterable={false}
            totalPageable={true}
            gridData={gridDatas}
            selectable={{
              enabled: false,
              mode: 'single'
            }}
            columns={[
              { type: "text", field: "id", title: `검진번호`, width:"80px", editable:false, filterable: true, sortable:true, columnMenu:true},
              { type: "date", field: "created", title: `등록일`, width:"110px", editable:false, filterable: true, sortable:true, columnMenu:true},
              { type: "date", field: "checkup_date", title: `검진일`, width:"110px", editable:false, filterable: true, sortable:true, columnMenu:true},
              { type: "text", field: "patient_name", title: `환자명`, width:"100px", editable:false, filterable: true, sortable:true, columnMenu:true,
                cells:{data:(props) => <HighlightCell {...props} fontcolor={'blue'} />}
              },
              { type: "text", field: "total_status_name", title: `검진상태`, width:"130px", editable:false, filterable: true, sortable:true, columnMenu:true, 
                cells:{
                  filterCell: (props) =>  <CategoryFilterCell {...props} data={Object.values(STATUS_DEF)}  />,
                  data:(props) => <StatusCustomCell {...props} />
                }  
              },
              { type: "text", field: "treatment_plan_price", title: `예상비용`, width:"100px", editable:false, filterable: true, sortable:true, columnMenu:true},
              { type: "text", field: "treatment_plan_final_price", title: `최종비용`, width:"100px", editable:false, filterable: true, sortable:true, columnMenu:true},
              { type: "text", field: "agree_contract_name", title: `동의여부`, width:"100px", editable:false, filterable: true, sortable:true, columnMenu:true},

              { type: "text", field: "dentist_name", title: `진단의사`, width:"100px", editable:false, filterable: true, sortable:true, columnMenu:true,
                cells:{data:(props) => <HighlightCell {...props} fontcolor={'green'} />}
              },             
              { type: "text", field: "consultant_name", title: `상담사`, width:"100px", editable:false, filterable: true, sortable:true, columnMenu:true,
                cells:{data:(props) => <HighlightCell {...props} fontcolor={'darkmagenta'} />}
              },                         
              { type: "text", field: "consultant_memo", title: `메모`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:true},

              { type: "text", field: "", title: `작업수행`, width:"200px", editable:false, filterable: false, sortable:false, 
                cells:{data:(props) =><CommandCell {...props}/>}
              },

            ]} 
          />          
      ) : (
          <div>
            <h4>소속 의료기관이 아닙니다.</h4>
          </div>
      )}
      </CardBody>
      </Card>
     
    </>
  );
}