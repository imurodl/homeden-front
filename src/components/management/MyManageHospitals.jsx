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
  CardFooter
} from "@progress/kendo-react-layout";


 import { useQueryClient } from '@tanstack/react-query';
 import { 
  useLoginInfoStore, useManageHospitalStore,
  setHospitalData,
  isEmptyObject,
  Loading
 } from 'libs';
 import { DetailGrid } from 'components/Grid/DetailGrid'
 import { EditHospital } from 'components/hospital/EditHospital'
 import { emptyImage, statusDef, memberTypeDef, hospitalTypeDef, roleTypeDef} from 'data/defineDatas'
 import { MessageDialog } from 'components/common/MessageDialog';
 import { JoinMembers } from './JoinMembers'
 
 



 const DetailComponent = (props) => {
  const {dataItem} = props;
  const queryClient = useQueryClient();
  const localizationService = useLocalization();
  const {loginInfo} = useLoginInfoStore();                //로그인정보
  const [msg, setMsg] = React.useState({visible:false});  //에러 메시지 다이얼로그 상태

  /* 의료기관 상세 조회 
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
  }, [data1]);*/

  return (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: true})}/>
      <Card className='mx-2' style={{width: '95%'}} type="warning">
        <CardHeader className="trans-card-header">
        <CardTitle>소속 멤버 리스트</CardTitle>
        </CardHeader>
        <CardBody className='d-flex flex-wrap justify-content-start flex-wrap'> 
          {/*<EditHospital data={detailInfo}/>*/}
          <JoinMembers hospitalId={dataItem.id} />
        </CardBody>
      </Card>
    </>
  );
 }


 const DATA_ITEM_KEY = "id";
 const INITIAL_SORT = [ { field: "name", dir: "acs"}];

export const MyManageHospitals = (props) => {
  const localizationService = useLocalization();
  const {loginInfo} = useLoginInfoStore();                //로그인정보
  const {manageHospitals} = useManageHospitalStore();     //관리중인 의료기관리스트
  
  const gridData = React.useMemo( 
    () => {
      if(manageHospitals) {   
        return setHospitalData(manageHospitals);
      }
      return [];
  }, [manageHospitals]);

  /* 가입 대기 수 컬러 처리 */
  const CustomCell = props => {
    return (
      <td {...props.tdProps} colSpan={1} >
        {props?.dataItem?.pending_member_count > 0 ? (
          <span className="px-3" style={{color: 'white', backgroundColor: 'var(--kendo-color-error)'}}>
            {props.children}
          </span>
        ) : (props.children)}
      </td>
    )
  };
    
  console.log("ccc",gridData);


  return  (
    <Card className="m-0 p-0" style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
     <CardBody className='d-flex flex-wrap justify-content-start'> 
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
          //{ type: "text", field: "id", title: `${localizationService.toLanguageString(`dbcolumms.id`)}`, width:"160px", editable:false, filterable: true, sortable:true, columnMenu:false, data: Object.values(hospitalTypeDef) },
          //{ type: "select", field: "type", title: `${localizationService.toLanguageString(`dbcolumms.type`)}`, width:"160px", editable:false, filterable: true, sortable:true, columnMenu:false, data: Object.values(hospitalTypeDef) },
          { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:false},
          { type: "text", field: "address1", title: `${localizationService.toLanguageString(`dbcolumms.address1`)}`, width:"250px", editable:false, filterable: true, sortable:true, columnMenu:false },
          { type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:false, data: Object.values(statusDef)},
          { type: "date", field: "created", title: `등록일`,  width:"200px", editable:false, filterable: true, sortable:true , columnMenu:false},   
          { type: "text", field: "member_count", title: `소속 멤버 수`,  width:"100px", editable:false, filterable: true, sortable:true , columnMenu:false},   
          { type: "text", field: "pending_member_count", title: `가입 대기 수`,  width:"100px", editable:false, filterable: true, sortable:true , columnMenu:false,  cells:{data:CustomCell} },   
          { type: "empty", field: "", title: ``,  width:"300px"}   
        ]} 
        //onAction={requestSignup}
        gridData={gridData}
        />
    </CardBody>
    <CardFooter>
    <section>
          <p className='m-1'>* 의사 & 의료기관의 관리자 권한 보유자 조회 가능 (스텝도 포함할지 결정 필요)</p>
          <p className='m-1'>* 병원의 세부내역 수정 여부 고려 (시스템 운영자가 확인 후 승인하는데 승인 이후 의사가 다르게 변경하는 경우...) </p>
          <p className='m-1'>* 멤버 관리 - 소속 신청 승인/ 거절 </p>
          <p className='m-1'>* 멤버의 권한 수정 (일반/관리) </p>
        </section>  
    </CardFooter>
    </Card>
  );
}