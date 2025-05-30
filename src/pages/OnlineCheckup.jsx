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
  CardSubtitle,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { Rating  } from '@progress/kendo-react-inputs';

import { 
  useGet,
  getFormatDate,
  useSelectHospitalIdStore,useLinkedHospitalStore,useSelectHospitalStore,useSelectHospitalIsAdminStore,
  ReviewRankCell, FullLoading
} from 'libs';
import { DetailGrid } from 'components/Grid/DetailGrid'
import { report2StatusDef, memberTypeDef, emptyExtInfo, emptyImage, defaultAvatar  } from 'data/defineDatas'
import { MessageDialog } from 'components/common/MessageDialog';
import { report2datas} from 'data/testData'
import { Report2Panel } from 'components/report2/Report2Panel'



const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "modified", dir: "desc"}];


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
              status: report2StatusDef[data?.status], 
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
          <DetailGrid 
            customClassName="reduce-text-cell-grid"
            dataItemKey={DATA_ITEM_KEY}
            initialSort={INITIAL_SORT}
            width={"auto"}
            isShowToolBar={false}
            totalFilterable={true}
            totalPageable={true}
            detailComponent={Report2Panel}
            columns={[
              //{ type: "text", field: "id", title: `${localizationService.toLanguageString(`dbcolumms.id`)}`, width:"100px", editable:false, filterable: false, sortable:true },		
              { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"150px", editable:false, filterable: true, sortable:true },		
              { type: "text", field: "question", title: `${localizationService.toLanguageString(`dbcolumms.question`)}`, width:"200px", editable:false, filterable: true, sortable:true},		
              { type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"150px", editable:false, filterable: true, sortable:true, data: Object.values(report2StatusDef), editable:true},
              { type: "date", field: "updated", title: `${localizationService.toLanguageString(`dbcolumms.updated`)}`, width:"200px", editable:false, filterable: true, sortable:true },
              { type: "text", field: "satisfaction", title: `${localizationService.toLanguageString(`dbcolumms.satisfaction`)}`, width:"200px", editable:false, filterable: true, sortable:true, 
                cells:{data:(props) =><ReviewRankCell {...props} totalCount={5}/>}
              },
              { type: "text", field: "is_regular", title: "단골여부", width:"100px", editable:false, filterable: true, sortable:true,
                cells: {
                  data: (props) => (
                    <td style={{ 
                      textAlign: 'center',
                      verticalAlign: 'middle',
                      padding: '8px'
                    }}>
                      <span style={{ 
                        color: props.dataItem.is_regular === 1 ? '#0073FF' : '#666666',
                        fontWeight: props.dataItem.is_regular === 1 ? 'bold' : 'normal'
                      }}>
                        {props.dataItem.is_regular === 1 ? '단골' : '일반'}
                      </span>
                    </td>
                  )
                }
              },
              { type: "empty", field: "", title: ``,  width:"300px"}   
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

<style>
  {`
    .k-grid th {
      text-align: center !important;
    }
    .k-grid th[data-field="is_regular"] {
      text-align: center !important;
    }
    .k-grid td[data-field="is_regular"] {
      text-align: center !important;
    }
  `}
</style>