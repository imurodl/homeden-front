/**
 * MyManageHospitals
 *-------------------------------------------------------------------------------------------
 * 나의 관리 의료기관 리스트
 * 
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import Enumerable from "linq";
 import { useLocalization } from '@progress/kendo-react-intl';
 import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardSubtitle,
  CardActions
} from "@progress/kendo-react-layout";
 import { useQueryClient } from '@tanstack/react-query';
 import { 
  useLoginInfoStore,
  useGet, usePut,
  getFormatDate
 } from 'libs';
 import { DetailGrid } from 'components/Grid/DetailGrid'
 import { EditHospital } from 'components/hospital/EditHospital'
 import { emptyImage, statusDef, memberTypeDef, hospitalTypeDef, roleTypeDef} from 'data/defineDatas'

 import { JoinMembers } from './JoinMembers'
 
 



 const DetailComponent = (props) => {
  const {dataItem} = props;
  const {loginInfo} = useLoginInfoStore();            //로그인정보
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});  //에러 메시지 다이얼로그 상태
console.log(loginInfo);


  /* 의료기관 상세 조회 */
  const { data:data1 } = useGet(`/v1/dentist/hospital/${dataItem.id}`,[`hospitalInfo`,`${dataItem.id}`],0,true,false);
  const hospitalInfo = React.useMemo( 
    () => {
      if(data1?.success && data1?.data) {          
          const {config,...rest } =  data1?.data;
          const obExtinfo = (config === "" || !config) ? {} : JSON.parse(config);
          const newData = Object.assign(
          {
            ...rest,
            updated: getFormatDate(rest?.updated,"yyyy/MM/dd hh:mm:ss"),
            created:getFormatDate(rest?.created,"yyyy/MM/dd hh:mm:ss"),
          }, 
          obExtinfo);
          return {...newData};
      }   
      return {};
  }, [data1]);

  /* 의료기관 소속 멤버 상세 조회 */
  const { data:data2 } = useGet(`/v1/dentist/hospital/joiner/list/${dataItem.id}`,[`joinMembers`,`${dataItem.id}`],0,true,false);
  const joinMembers = React.useMemo( 
    () => {
      if(data2?.success && data2?.data) {   
        //자신은 제외
        let datas = Enumerable.from(data2?.data).where((item) => item?.member_id !== loginInfo?.member_id).toArray()
        
        return datas.map((data) => {        
            const {ext_info,...rest } = data;
            const obExtinfo = (ext_info === "" || !ext_info) ? {} : JSON.parse(ext_info);
            const newData = Object.assign(
              {
                ...rest, 
                status: '가입대기',//statusDef[rest?.status], 
                member_type: memberTypeDef[rest?.member_type],
                role: roleTypeDef[rest?.role],
                updated: getFormatDate(rest?.updated,"yyyy/MM/dd"),
                created:getFormatDate(rest?.created,"yyyy/MM/dd"),
              }, 
              obExtinfo);
            return {...newData};            
        });		
      }   
      return [];
  }, [data2]);

  const actionProcess = (name,id) => {
    console.log(name,id);
  }


  return (
    <>
      <Card className='mx-2' style={{width: '95%'}}>
        <CardHeader style={{background:`var(--kendo-color-surface) !important`, borderColor: `var(--kendo-color-border)`}}>
        <CardTitle>소속 멤버 리스트</CardTitle>
        </CardHeader>
        <CardBody className='d-flex flex-wrap justify-content-start flex-wrap'> 
          {/*<EditHospital data={detailInfo}/>*/}
          <JoinMembers gridData={joinMembers} onActionProcess={actionProcess} />
        </CardBody>
      </Card>
    </>
  );
 }


 const DATA_ITEM_KEY = "id";
 const INITIAL_SORT = [ { field: "name", dir: "acs"}];

export const MyManageHospitals = (props) => {
  const {gridData,onActionProcess} = props;
  const {loginInfo} = useLoginInfoStore();            //로그인정보
  const localizationService = useLocalization();


  return  (
    <div style={{width:`1500px`}}>
    {/* 소속 의료기관 리스트 */}
      <DetailGrid 
        dataItemKey={DATA_ITEM_KEY}
        width={"auto"}
        isShowToolBar={false}
        initialSort={INITIAL_SORT}
        isVisiableCommandCell={false}
        detailComponent={DetailComponent}
        totalFilterable={false}
        totalPageable={true}
        columns={[
          { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"150px", editable:false, filterable: true, sortable:true },
          { type: "text", field: "address1", title: `${localizationService.toLanguageString(`dbcolumms.address1`)}`, width:"250px", editable:false, filterable: true, sortable:true },
          //{ type: "text", field: "email", title: `${localizationService.toLanguageString(`dbcolumms.email`)}`, width:"200px", editable:false, filterable: true, sortable:true},		
          //{ type: "text", field: "phone_number", title: `전화번호`,  width:"150px", editable:false, filterable: true, sortable:true },
          { type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"150px", editable:false, filterable: true, sortable:true, data: Object.values(statusDef)},
          
          //{ type: "text", field: "registration_number", title: `${localizationService.toLanguageString(`dbcolumms.registration_number`)}`,  width:"150px", editable:false, filterable: true, sortable:true },
          //{ type: "text", field: "facility_number", title: `${localizationService.toLanguageString(`dbcolumms.facility_number`)}`,  width:"150px", editable:false, filterable: true, sortable:true },
          //{ type: "image", field: "registration_file_id", title: `${localizationService.toLanguageString(`dbcolumms.registration_file_id`)}`, width:"80px", editable:false, filterable: true, sortable:false },
          //{ type: "date", field: "updated", title: `${localizationService.toLanguageString(`dbcolumms.updated`)}`,  width:"200px", editable:false, filterable: true, sortable:true },
          { type: "date", field: "created", title: `등록일`,  width:"200px", editable:false, filterable: true, sortable:true },   
          { type: "empty", field: "", title: ``,  width:"600px"}   
          
        ]} 
        //onAction={requestSignup}
        gridData={gridData}
        />

    <section className='my-3' style={{backgroundColor: `lightgray`}}>
      <p className='m-2'>* 기능 </p>
      <p className='m-2'>- 의사 & 의료기관의 관리자 권한 보유자 조회 가능</p>
      <p className='m-2'>- 병원의 세부내역 수정 여부 고려 (시스템 운영자가 확인 후 승인하는데 승인 이후 의사가 다르게 변경하는 경우...) </p>

      <p className='m-2'>*</p>
    </section>
    </div>
  );
}