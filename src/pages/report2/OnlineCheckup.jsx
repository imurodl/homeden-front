/**
 * OnlineCheckup
 *-------------------------------------------------------------------------------------------
 * OnlineCheckup 페이지 (비대면 온라인 문의 및 답변)
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import Enumerable from "linq";
import { useQueryClient } from '@tanstack/react-query';
import { useLocalization } from '@progress/kendo-react-intl';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
} from "@progress/kendo-react-layout";


import { 
  useGet,usePut,
  getFormatDate,
  useSelectHospitalIdStore,useLinkedHospitalStore,useSelectHospitalStore,useSelectHospitalIsAdminStore,useSelectHospitalIsLinkedStore, 
  ReviewRankCell, FullLoading
} from 'libs';
import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { report2StatusDef, memberTypeDef, emptyExtInfo, emptyImage, defaultAvatar  } from 'data/defineDatas'
import { MessageDialog } from 'components/common/MessageDialog';
import { report2datas} from 'data/testData'
import { Report2Panel } from 'components/report2/Report2Panel'
import { HighlightCell,StatusBadgeCustomCell } from 'components/Grid/CommandCell'
import { Checkup2EditPanel } from 'components/report2/Checkup2EditPanel'

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "modified", dir: "desc"}];
const INITIAL_DATA_STATE = {
	sort: INITIAL_SORT,
	take: 10,
	skip: 0,
};

export const OnlineCheckup = () => {
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});
  const {selectHospitalId} = useSelectHospitalIdStore();	            //선택 작업 의료기관
  const {selectHospital} = useSelectHospitalStore();	                //선택 작업 의료기관
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();	  //선택 작업 의료기관의 소속 여부
	const [openCheckup2EditPanel, setOpenCheckup2EditPanel] = React.useState({visible:false, data:null});

  console.log("selectHospital",selectHospital);
 
  /* 문의 리스트 조회 */
  const { data, refetch: getData, isLoading } = useGet(`/v1/member/checkup-report2/list/${selectHospital?.id}`,[`Checkup2ReportList`,selectHospital?.id],0,true,false);
  const gridData = React.useMemo( 
    () => {
      if(!data) {
        return [];
      }
      console.log("data >>",data);
      if(data?.success) {   
        if(data?.code === "0000" && data?.data) {     
        return data?.data.map((data) => {
          return {
            ...data, 
            satisfaction: data?.satisfaction ? data?.satisfaction : 0,
            status_text: report2StatusDef[data?.status], 
            updated: getFormatDate(data?.updated,"yyyy/MM/dd"),
            created:getFormatDate(data?.created,"yyyy/MM/dd"),
            checkup_image: (data?.checkup_image === "" || !data?.checkup_image) ? {} : JSON.parse(data?.checkup_image),
            answer: (data?.answer === "" || !data?.answer) ? {} : JSON.parse(data?.answer) 
            };
          });
        } else {
          setMsg({visible: true,title:"검진데이터 조회 실패",msg:data?.message});
        } 
      }
      return [];
  }, [data]);
  console.log("gridData",gridData);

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

console.log("selectHospitalIsLinked",selectHospitalIsLinked);

 
  /* 문의 선택시 패널 표시 */
  const onSelectionChange = (event) => {
    setOpenCheckup2EditPanel({visible:true, data:event});
  }

  if (isLoading) {return (<FullLoading />)} 

  return  (
	  <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}} >
		  <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      <Checkup2EditPanel reportId={openCheckup2EditPanel?.data?.id}  data={openCheckup2EditPanel}  setData={setOpenCheckup2EditPanel} />

      <CardHeader>
        <CardTitle>
          <h4>
            <span className="mr-3 span-label align-middle" style={{width:'auto', height:'40px', backgroundColor: 'var(--green)'}}>
            {selectHospital?.name}
            </span>
            치아 상담 문의
          </h4>
        </CardTitle>
      </CardHeader>		
      <CardBody className='d-flex flex-wrap justify-content-start'>    
        {selectHospitalIsLinked ? (
          <InlineEditGrid 
            customClassName="reduce-text-cell-grid"
            dataItemKey={DATA_ITEM_KEY}
            width={"auto"}
            height={"600px"}
            initialDataState={INITIAL_DATA_STATE}
            initialSort={INITIAL_SORT}
            selectable={true}
            onSelectionChange={onSelectionChange}
            isShowToolBar={false}
            totalFilterable={false}
            totalPageable={true}
            detailComponent={Report2Panel}
            columns={[
              { type: "text", field: "patient_name", title: `이름`, width:"100px", editable:false, filterable: true, sortable:true, columnMenu:true,
                cells:{data:(props) => <HighlightCell {...props}  fontcolor={'blue'} />}
              },
              { type: "text", field: "phone_number", title: `전화번호`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:true},		
              { type: "text", field: "age", title: `나이`, width:"100px", editable:false, filterable: true, sortable:true, columnMenu:true},		
              { type: "text", field: "title", title: `제목`, width:"250px", editable:false, filterable: true, sortable:true, columnMenu:true},	
               //{ type: "text", field: "question", title: `문의내용`, width:"450px", editable:false, filterable: true, sortable:true, columnMenu:true},		
              { type: "text", field: "status_text", title: `상태`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:true,
                cells:{data:(props) =>
                   <StatusBadgeCustomCell {...props}
                   colordefs={{
                      "답변대기":{backgroundColor: '#f5dddd', color: '#c72600'},
                      "답변완료":{backgroundColor: '#e8f5e9', color: '#388e3c'}
                    }}
                   />
                }
              },	
              { type: "text", field: "review", title: `리뷰`, width:"200px", editable:false, filterable: true, sortable:true, columnMenu:true},		
              { type: "text", field: "satisfaction", title: `만족도`, width:"200px", editable:false, filterable: true, sortable:true, 
                cells:{data:(props) =><ReviewRankCell {...props} totalCount={5}/>}
              },
             { type: "date", field: "updated", title: `수정일`, width:"200px", editable:false, filterable: true, sortable:true, columnMenu:true },
            ]} 
            gridData={gridData}
          />
        ) : (
            <div>
              <h4>소속 의료기관이 아닙니다.</h4>
            </div>
        )}
      </CardBody>
	  </Card>
  );
}