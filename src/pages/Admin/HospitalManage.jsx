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

import { useGet, usePut, getFormatToDate,getFormatDate,ShowImageButtom, ShowImageImg } from 'libs';
import { DetailGrid } from 'components/Grid/DetailGrid'
import { statusDef,hospitalTypeDef,memberTypeDef,roleTypeDef, defaultAvatar } from 'data/defineDatas'



const DetailComponent = (props) => {
  const {dataItem} = props;
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});  //에러 메시지 다이얼로그 상태

  /* 의료기관 상세 조회 */
  const { data:hospitalInfo } = useGet(`/v1/admin/hospital/${dataItem.id}`,[`hospitalInfo`,`${dataItem.id}`],0,true,false);
  /* 의료기관 소속 멤버 상세 조회 */
  const { data:memberInfo } = useGet(`/v1/admin/member/${dataItem.dentist_id}`,[`memberInfo`,`${dataItem.dentist_id}`],0,true,false);

  /* 의료기관 활성 수정 */
  const { mutate: activeHospital, isPending, isError, isSuccess } = usePut(
    [`activeHospital`], [], 0, (data) => activeSuccess(data), (error) => fnFailed(error)
  );


const activeSuccess = (data) => {
  console.log("결과",data);
  if(data?.success) {
    console.log("승인 성공",data);
    queryClient.invalidateQueries({ queryKey: ["adminhospitallist"] }); //무효화하고 다시 조회
  } else {
    setMsg({visible: true,title:"의료기관 등록 승인",msg:data?.message});
  }
}

const fnFailed = (error) => {
  setMsg({visible: true, title:"의료기관 등록 승인",msg:"승인 실패했습니다."}
  );
}


const detailInfo = React.useMemo( 
  () => {
    if(hospitalInfo?.success && hospitalInfo?.data) {          
        const {config,...rest } =  hospitalInfo?.data;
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
}, [hospitalInfo]);

const dentistAdminInfo = React.useMemo( 
  () => {
    if(memberInfo?.success && memberInfo?.data) {          
        const {ext_info,...rest } =  memberInfo?.data;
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
}, [memberInfo]);


const handleActive = () => {
  if(detailInfo?.id) {
    activeHospital({url:`/v1/admin/hospital/active/${detailInfo?.id}`,body:{}});
  }
}

  //console.log("세부", detailInfo,dentistAdminInfo);

  return (
    <div className='d-flex flex-row'>
      <Card className='mx-2' style={{width: '50%'}}>
		  <CardHeader style={{background:`var(--kendo-color-surface) !important`, borderColor: `var(--kendo-color-border)`}}>
		  <CardTitle>의료기관 추가정보</CardTitle>
		  </CardHeader>
		  <CardBody className='d-flex flex-wrap justify-content-start flex-wrap'> 
      <section className='d-flex flex-column' style={{width: '100%'}}>
          <span className='m-1'><strong>{`${localizationService.toLanguageString(`dbcolumms.registration_number`)}:`}</strong> {detailInfo?.registration_number} </span>
          <span className='m-1'><strong>{`${localizationService.toLanguageString(`dbcolumms.facility_number`)}:`}</strong> {detailInfo?.facility_number} </span>
          <span className='m-1 d-flex flex-row'>
            <strong>{`${localizationService.toLanguageString(`dbcolumms.registration_file_url`)}:`}</strong> <ShowImageButtom value={detailInfo?.registration_file_url}/> 
          </span>
        </section>
      </CardBody>
      {
        (detailInfo?.status === 0) ? (
          <CardActions>
            <Button type="button" themeColor={'primary'} fillMode="solid" onClick={handleActive}>등록승인</Button>
          </CardActions>          
        ) : null
      }

      </Card>

      <Card className='mx-2' style={{width: '50%'}} >
		  <CardHeader style={{background:`var(--kendo-color-surface) !important`, borderColor: `var(--kendo-color-border)`}}>
		  <CardTitle>의료기관 등록자 정보</CardTitle>
		  </CardHeader>
		  <CardBody className='d-flex flex-row'> 
        <div className="pr-3" style={{width:'300px'}}>
          <ShowImageImg value={dentistAdminInfo?.photo_file_url} defaultImage={defaultAvatar} />
        </div>
        <section className='d-flex flex-column' style={{width: '100%'}}>
          <span className='m-1'><strong>{`${localizationService.toLanguageString(`dbcolumms.name`)}`}</strong> {dentistAdminInfo?.name} </span>
          <span className='m-1'><strong>{`${localizationService.toLanguageString(`dbcolumms.email`)}`}</strong> {dentistAdminInfo?.email} </span>
          <span className='m-1'><strong>{`${localizationService.toLanguageString(`dbcolumms.phone_number`)}`}</strong> {dentistAdminInfo?.phone_number} </span>
          <span className='m-1'><strong>{`${localizationService.toLanguageString(`dbcolumms.license_number`)}`}</strong> {dentistAdminInfo?.license_number} </span>
          <span className='m-1 d-flex flex-row'>
            <strong>{`${localizationService.toLanguageString(`dbcolumms.license_file_url`)}`}</strong> <ShowImageButtom value={dentistAdminInfo?.license_file_url}/> 
          </span>
        </section>
      </CardBody>
      </Card>
    
    </div>

  );
};





const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "created", dir: "desc"}];


export const HospitalManage = () => {
  const localizationService = useLocalization();
  const [msg, setMsg] = React.useState({visible:false});  //에러 메시지 다이얼로그 상태

  /* 의료기관 조회 */
  const { data: datas } = useGet(`/v1/admin/hospital`,[`adminhospitallist`],0,true,false);
  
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




  return  (
	  <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
		<CardHeader>
		  <CardTitle>의료기관 관리</CardTitle>
		</CardHeader>
		<CardBody className='d-flex flex-wrap justify-content-start flex-wrap'> 
      <DetailGrid 
        dataItemKey={DATA_ITEM_KEY}
        initialSort={INITIAL_SORT}
        width={"auto"}
        isShowToolBar={false}
        totalFilterable={true}
        totalPageable={true}
        detailComponent={DetailComponent}
        columns={[
          //{ type: "select", field: "type", title: `${localizationService.toLanguageString(`dbcolumms.type`)}`, width:"150px", editable:false, filterable: true, sortable:true, data: Object.values(hospitalTypeDef)},
          { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:false},
          { type: "text", field: "address1", title: `${localizationService.toLanguageString(`dbcolumms.address1`)}`, width:"250px", editable:false, filterable: true, sortable:true, columnMenu:false },
          { type: "text", field: "email", title: `${localizationService.toLanguageString(`dbcolumms.email`)}`, width:"200px", editable:false, filterable: true, sortable:true, columnMenu:false},		
          { type: "text", field: "phone_number", title: `전화번호`,  width:"150px", editable:false, filterable: true, sortable:true },
          { type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"200px", editable:true, filterable: true, sortable:true, columnMenu:false,
            data: Object.values(statusDef)
          },
          
          //{ type: "text", field: "registration_number", title: `${localizationService.toLanguageString(`dbcolumms.registration_number`)}`,  width:"150px", editable:false, filterable: true, sortable:true },
          //{ type: "text", field: "facility_number", title: `${localizationService.toLanguageString(`dbcolumms.facility_number`)}`,  width:"150px", editable:false, filterable: true, sortable:true },
          //{ type: "image", field: "registration_file_id", title: `${localizationService.toLanguageString(`dbcolumms.registration_file_id`)}`, width:"80px", editable:false, filterable: true, sortable:false },
          //{ type: "date", field: "updated", title: `${localizationService.toLanguageString(`dbcolumms.updated`)}`,  width:"200px", editable:false, filterable: true, sortable:true },
          { type: "date", field: "created", title: `등록일`,  width:"200px", editable:false, filterable: true, sortable:true, columnMenu:false },   
        ]} 
        onChange={()=>{}}
        gridData={dataList}
        />
		</CardBody>
	  </Card>
  );
}