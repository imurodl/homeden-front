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
  useGet,
  getFormatDate,
  useSelectHospitalIdStore,useLinkedHospitalStore,useSelectHospitalStore,useSelectHospitalIsAdminStore,
  ReviewRankCell, FullLoading
} from 'libs';
import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { report2StatusDef, memberTypeDef, emptyExtInfo, emptyImage, defaultAvatar  } from 'data/defineDatas'
import { MessageDialog } from 'components/common/MessageDialog';
import { report2datas} from 'data/testData'
import { Report2Panel } from 'components/report2/Report2Panel'
import { HighlightCell,StatusBadgeCustomCell } from 'components/Grid/CommandCell'


const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "modified", dir: "desc"}];
const INITIAL_DATA_STATE = {
	sort: INITIAL_SORT,
	take: 10,
	skip: 0,
};

export const OnlineCheckup = () => {
  const localizationService = useLocalization();
  const [msg, setMsg] = React.useState({visible:false});
  const {selectHospitalId} = useSelectHospitalIdStore();	            //선택 작업 의료기관
  const {selectHospital} = useSelectHospitalStore();	                //선택 작업 의료기관
  const {selectHospitalIsAdmin} = useSelectHospitalIsAdminStore();	  //선택 작업 의료기관의 관리 권한 여부


 
  /* 문의 리스트 조회 */
  const { data, refetch: getData } = useGet(`/v1/member/checkup-report2/list/${selectHospitalId}`,[`allOnlineCheckupList`],0,false,false);
  const gridData = React.useMemo( 
    () => {
      if(data?.success && data?.data) {   
        return data?.data.map((data) => {
          const newData = 
            {
              ...data, 
              status_text: report2StatusDef[data?.status], 
              updated: getFormatDate(data?.updated,"yyyy/MM/dd"),
              created:getFormatDate(data?.created,"yyyy/MM/dd"),
              checkup_image: (data?.checkup_image === "" || !data?.checkup_image) ? {} : JSON.parse(data?.checkup_image),
              ai_report: (data?.ai_report === "" || !data?.ai_report) ? {} : JSON.parse(data?.ai_report),
              answer: (data?.answer === "" || !data?.answer) ? {} : JSON.parse(data?.answer) 
            };
          return {...newData};
        });		
      }     
      return [];
  }, [data]);

  /* 의료기관 선택 변경시 데이터 조회 */
  React.useEffect(() => {
    getData();
  }, [selectHospitalId]);

 console.log(report2datas);

  if (!selectHospital || !data) {return (<FullLoading />)} 
  return  (
	  <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}} >
		  <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      <CardHeader>
        <CardTitle>
          <h4>
            <span className="mr-3 span-label align-middle" style={{width:'auto', height:'40px', backgroundColor: 'var(--green)'}}>
            {selectHospital?.name}
            </span>
            비대면 정기 검진 문의 (TEST)
          </h4>
        </CardTitle>
      </CardHeader>		
      <CardBody className='d-flex flex-wrap justify-content-start'>    
        {selectHospitalIsAdmin ? (
          <InlineEditGrid 
            customClassName="reduce-text-cell-grid"
            dataItemKey={DATA_ITEM_KEY}
            width={"auto"}
            height={"600px"}
            initialDataState={INITIAL_DATA_STATE}
            initialSort={INITIAL_SORT}

            isShowToolBar={false}
            totalFilterable={false}
            totalPageable={true}
            detailComponent={Report2Panel}
            columns={[
              { type: "text", field: "patient_name", title: `이름`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:true,
                cells:{data:(props) => <HighlightCell {...props}  fontcolor={'blue'} />}
              },
              { type: "text", field: "question", title: `문의내용`, width:"450px", editable:false, filterable: true, sortable:true, columnMenu:true},		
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
              { type: "date", field: "updated", title: `수정일`, width:"200px", editable:false, filterable: true, sortable:true, columnMenu:true },
              { type: "text", field: "satisfaction", title: `${localizationService.toLanguageString(`dbcolumms.satisfaction`)}`, width:"200px", editable:false, filterable: true, sortable:true, 
                cells:{data:(props) =><ReviewRankCell {...props} totalCount={5}/>}
              }
            ]} 
            gridData={report2datas}
          />
        ) : (
            <div>
              <h4>관리자 권한이 없습니다.</h4>
            </div>
        )}
      </CardBody>
	  </Card>
  );
}