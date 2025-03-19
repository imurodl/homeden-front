/**
 * Hospitals
 *-------------------------------------------------------------------------------------------
 * Hospitals 페이지
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocalization } from '@progress/kendo-react-intl';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardSubtitle,
  CardActions
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';

import { useGet, usePut, getFormatToDate,getFormatDate,ShowImageButtom, ShowImageImg, isEmptyObject, Loading } from 'libs';
import { DetailGrid } from 'components/Grid/DetailGrid'
import { statusDef,hospitalTypeDef,memberTypeDef,roleTypeDef, defaultAvatar } from 'data/defineDatas'
import { MessageDialog } from 'components/common/MessageDialog';



/* 그리드 상세 정보 */
const DetailComponent = (props) => {
  const {dataItem} = props;
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});  //에러 메시지 다이얼로그 상태

  /* 의료기관 상세 조회 */
  const { data: data1 } = useGet(`/v1/admin/hospital/${dataItem.id}`,[`hospitalInfo`,`${dataItem.id}`],0,true,false);
  /* 의료기관 소속 멤버 상세 조회 */
  const { data: data2 } = useGet(`/v1/admin/member/${dataItem.dentist_id}`,[`memberInfo`,`${dataItem.dentist_id}`],0,true,false);

  /* 의료기관 승인 수정 */
  const { mutate: activeHospital} = usePut(
    [`activeHospital`], [], 0, (data) => activeSuccess(data), (error) => setMsg({visible: true, title:`의료기관 승인`,msg:`승인 실패했습니다`})
  );
  const activeSuccess = (data) => {
    if(data?.success) {
      queryClient.invalidateQueries({ queryKey: ["adminhospitallist"] }); //무효화하고 다시 조회
      setMsg({visible: true,success:true, title:"의료기관 승인",msg:`성공`});
    } else {
      setMsg({visible: true,title:"의료기관 승인",msg:data?.message});
    }
  }

  const hospitalInfo = React.useMemo( 
    () => {
      if(data1?.success && data1?.data) {          
          const {config,...rest } =  data1?.data;
          const obExtinfo = (config === "" || !config) ? {} : JSON.parse(config);
          const newData = Object.assign(
          {
            ...rest, 
            //status: statusDef[rest?.status], 
            //type: hospitalTypeDef[rest?.type],
            updated: getFormatDate(rest?.updated,"yyyy/MM/dd hh:mm:ss"),
            created:getFormatDate(rest?.created,"yyyy/MM/dd hh:mm:ss"),
          }, 
          obExtinfo);
          return {...newData};
      }   
      return {};
  }, [data1]);

  const dentistAdminInfo = React.useMemo( 
    () => {
      if(data2?.success && data2?.data) {          
          const {ext_info,...rest } =  data2?.data;
          const obExtinfo = (ext_info === "" || !ext_info) ? {} : JSON.parse(ext_info);
          const newData = Object.assign(
          {
            ...rest, 
            //status: statusDef[rest?.status], 
            //member_type: memberTypeDef[rest?.member_type],
            updated: getFormatDate(rest?.updated,"yyyy/MM/dd hh:mm:ss"),
            created:getFormatDate(rest?.created,"yyyy/MM/dd hh:mm:ss"),
          }, 
          obExtinfo);
          return {...newData};
      }   
      return {};
  }, [data2]);

  /* 의료기관 승인 액션 */
  const handleActive = () => {
    if(hospitalInfo?.id) {
      activeHospital({url:`/v1/admin/hospital/active/${hospitalInfo?.id}`,body:{}});
    }
  }
  if(isEmptyObject(hospitalInfo) || isEmptyObject(dentistAdminInfo)) {
    return (
      <Loading />
    );
  }

  return (
   
    <div className={'k-card-group'}>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      {/* 의료기관 상세 카드 */}
      <Card className='mx-2' style={{width: '40%'}} type="primary">
        <CardHeader className="trans-card-header">
        <CardTitle>의료기관 추가정보</CardTitle>
        </CardHeader>
        <CardBody className='d-flex flex-wrap justify-content-start flex-wrap'> 
        <section className='d-flex flex-column' style={{width: '100%'}}>
            <span className='m-1'><strong>{`${localizationService.toLanguageString(`dbcolumms.registration_number`)}:`}</strong> {hospitalInfo?.registration_number} </span>
            <span className='m-1'><strong>{`${localizationService.toLanguageString(`dbcolumms.facility_number`)}:`}</strong> {hospitalInfo?.facility_number} </span>
            <span className='m-1 d-flex flex-row'>
              <strong>{`${localizationService.toLanguageString(`dbcolumms.registration_file_url`)}:`}</strong> <ShowImageButtom value={hospitalInfo?.registration_file_url}/> 
            </span>
          </section>
        </CardBody>
        {
          (hospitalInfo?.status === 0) ? (
            <CardActions layout="end" >
              <Button type="button" themeColor={'primary'} fillMode="solid" onClick={handleActive}>등록승인</Button>
            </CardActions>          
          ) : null
        }
      </Card>

      {/* 등록자 상세 카드 */}
      <Card className='mx-2' style={{width: '40%'}} type="warning">
        <CardHeader className="trans-card-header">
        <CardTitle>의료기관 등록자 정보</CardTitle>
        </CardHeader>
        <CardBody className='d-flex flex-row'> 
          <div className="pr-3" style={{width:'120px'}}>
            <ShowImageImg isPopup={true} value={dentistAdminInfo?.photo_file_url} defaultImage={defaultAvatar} width={'100px'} />
          </div>
          <section className='d-flex flex-column' style={{width: '100%'}}>
            <span className='m-1'><strong className='mx-2'>{`${localizationService.toLanguageString(`dbcolumms.name`)}`}</strong> {dentistAdminInfo?.name} </span>
            <span className='m-1'><strong className='mx-2'>{`${localizationService.toLanguageString(`dbcolumms.email`)}`}</strong> {dentistAdminInfo?.email} </span>
            <span className='m-1'><strong className='mx-2'>{`${localizationService.toLanguageString(`dbcolumms.phone_number`)}`}</strong> {dentistAdminInfo?.phone_number} </span>
            <span className='m-1'><strong className='mx-2'>{`${localizationService.toLanguageString(`dbcolumms.license_number`)}`}</strong> {dentistAdminInfo?.license_number} </span>
            <span className='m-1 d-flex flex-row'>
              <strong className='mx-2'>{`${localizationService.toLanguageString(`dbcolumms.license_file_url`)}`}</strong> <ShowImageButtom value={dentistAdminInfo?.license_file_url}/> 
            </span>
          </section>
        </CardBody>
      </Card>
    
    </div>

  );
};




const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "created", dir: "desc"}];

/* 그리드 리스트 */
export const HospitalManage = () => {
  const localizationService = useLocalization();
  const [msg, setMsg] = React.useState({visible:false});  //에러 메시지 다이얼로그 상태

  /* 의료기관 조회 */
  const { data: data1 } = useGet(`/v1/admin/hospital`,[`adminhospitallist`],0,true,false);
  const gridData = React.useMemo( 
    () => {
      if(data1?.success && data1?.data) {   
         return data1?.data.map((data) => {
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
  }, [data1]);


  /* 가입 대기 수 컬러 처리 */
  const CustomCell = props => {
    console.log("props >>>",props);
    return (
      <td {...props.tdProps} colSpan={1} >
        {props?.dataItem?.status=== "가입대기" ? (
          <>
          <span>{props.children}</span>
          <span className="ml-2 px-1" style={{color: 'white', backgroundColor: 'var(--kendo-color-error)'}}>신규</span>
          </>
        ) : (props.children)}
      </td>
    )
  };

  return  (
	  <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <CardHeader>
        <CardTitle>의료기관 관리</CardTitle>
      </CardHeader>
      <CardBody className='d-flex flex-wrap justify-content-start'> 
        <DetailGrid 
          dataItemKey={DATA_ITEM_KEY}
          initialSort={INITIAL_SORT}
          width={"auto"}
          isShowToolBar={false}
          totalFilterable={true}
          totalPageable={true}
          detailComponent={DetailComponent}
          columns={[
            //{ type: "text", field: "id", title: `${localizationService.toLanguageString(`dbcolumms.id`)}`, width:"150px", editable:false, filterable: true, sortable:true, data: Object.values(hospitalTypeDef)},
            { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:false,cells:{data:CustomCell}},
            { type: "select", field: "type", title: `${localizationService.toLanguageString(`dbcolumms.type`)}`, width:"150px", editable:false, filterable: true, sortable:true, data: Object.values(hospitalTypeDef)},
            { type: "text", field: "address1", title: `${localizationService.toLanguageString(`dbcolumms.address1`)}`, width:"250px", editable:false, filterable: true, sortable:true, columnMenu:false },
            { type: "text", field: "email", title: `${localizationService.toLanguageString(`dbcolumms.email`)}`, width:"200px", editable:false, filterable: true, sortable:true, columnMenu:false},		
            { type: "text", field: "phone_number", title: `전화번호`,  width:"150px", editable:false, filterable: true, sortable:true },
            { type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"200px", editable:true, filterable: true, sortable:true, columnMenu:false, data: Object.values(statusDef)},
            { type: "date", field: "created", title: `등록일`,  width:"200px", editable:false, filterable: true, sortable:true, columnMenu:false },   
          ]} 
          onChange={()=>{}}
          gridData={gridData}
          />
      </CardBody>
	  </Card>
  );
}