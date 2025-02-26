/**
 * Hospitals
 *-------------------------------------------------------------------------------------------
 * Hospitals 페이지
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardSubtitle,
} from "@progress/kendo-react-layout";
import { useGet, usePut, getFormatToDate } from 'libs';
import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { statusDef,hospitalTypeDef } from 'data/defineDatas'

const initialSort = [ { field: "name", dir: "acs"}];


export const HospitalManage = () => {
  const localizationService = useLocalization();
  const [msg, setMsg] = React.useState({visible:false});  //에러 메시지 다이얼로그 상태

  /* 의료기관 조회 */
  const { data: datas } = useGet(`/v1/dentist/hospital/list/all`,[`dentist-hospital-list-all`],0,true,false);

  const dataList = React.useMemo( 
    () => {
      if(datas?.success && datas?.data) {   

         return datas?.data.map((data) => {
         const {config,...rest } = data;
          const obExtinfo = (config === "" || !config) ? {} : JSON.parse(config);
          const newData = Object.assign(
            {
              ...rest, 
              status: statusDef[rest?.status], 
              type: hospitalTypeDef[rest?.type],
              updated: getFormatToDate(rest?.updated,"yyyy/MM/dd"),
              created:getFormatToDate(rest?.created,"yyyy/MM/dd"),
            }, 
            obExtinfo);
          return {...newData};
        });	  

      }   
      return [];
  }, [datas]);

  console.log("Hospitals");


  return  (
	  <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
		<CardHeader>
		  <CardTitle>의료기관</CardTitle>
		</CardHeader>
		<CardBody className='d-flex flex-wrap justify-content-start flex-wrap'> 
      <InlineEditGrid 
        width={"auto"}
        isShowToolBar={true}
        initialSort={initialSort}
        isVisiableCommandCell={false}
        columns={[
          { type: "select", field: "type", title: `${localizationService.toLanguageString(`dbcolumms.type`)}`, width:"150px", editable:false, filterable: false, sortable:true, data: Object.values(hospitalTypeDef), editable:true},
          { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"150px", editable:false, filterable: true, sortable:true },
          { type: "text", field: "email", title: `${localizationService.toLanguageString(`dbcolumms.email`)}`, width:"200px", editable:true, filterable: true, sortable:true},		
          { type: "text", field: "phone_number", title: `${localizationService.toLanguageString(`dbcolumms.phone_number`)}`,  width:"150px", editable:false, filterable: true, sortable:true },
          { type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"150px", editable:false, filterable: false, sortable:true, data: Object.values(statusDef), editable:true},
          
          { type: "text", field: "registration_number", title: `${localizationService.toLanguageString(`dbcolumms.registration_number`)}`,  width:"150px", editable:false, filterable: true, sortable:true },
          { type: "text", field: "facility_number", title: `${localizationService.toLanguageString(`dbcolumms.facility_number`)}`,  width:"150px", editable:false, filterable: true, sortable:true },
          { type: "image", field: "registration_file_url", title: `${localizationService.toLanguageString(`dbcolumms.registration_file_url`)}`, width:"80px", editable:false, filterable: false, sortable:false },
          { type: "date", field: "updated", title: `${localizationService.toLanguageString(`dbcolumms.updated`)}`,  width:"200px", editable:false, filterable: true, sortable:true },
          { type: "date", field: "created", title: `${localizationService.toLanguageString(`dbcolumms.created`)}`,  width:"200px", editable:false, filterable: true, sortable:true },

          { type:"command", field: "3", title: ``, editable:false, filterable: false, sortable:false,}
            
        ]} 
        onChange={()=>{}}
        gridData={dataList}
        />
		</CardBody>
	  </Card>
  );
}