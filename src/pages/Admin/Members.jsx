/**
 * Members
 *-------------------------------------------------------------------------------------------
 * Members 페이지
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
  CardFooter,
} from "@progress/kendo-react-layout";


import { Button } from '@progress/kendo-react-buttons';
import { useGet, usePut, getFormatDate,ShowImageButtom, ShowImageImg, maskingRrn, isEmptyObject, Loading} from 'libs';
import { DetailGrid } from 'components/Grid/DetailGrid'
import { statusDef, memberTypeDef, emptyExtInfo, emptyImage, defaultAvatar  } from 'data/defineDatas'
import { MessageDialog } from 'components/common/MessageDialog';



/* 멤버 상세 정보 */
const DetailComponent = (props) => {
  const {dataItem} = props;
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});  //에러 메시지 다이얼로그 상태

  /* 의료기관 소속 멤버 상세 조회 */
  const { data } = useGet(`/v1/admin/member/${dataItem?.member_id}`,[`memberInfo`,`${dataItem.member_id}`],0,true,false);
  const memberInfo = React.useMemo( 
    () => {
      if(data?.success && data?.data) {          
          const {ext_info,...rest } =  data?.data;
          const obExtinfo = (ext_info === "" || !ext_info) ? {} : JSON.parse(ext_info);
          const newData = Object.assign(
            {
              ...rest, 
              //status: statusDef[rest?.status], 
              //member_type: memberTypeDef[rest?.member_type],
              updated: getFormatDate(rest?.updated,"yyyy/MM/dd hh:mm:ss"),
              created:getFormatDate(rest?.created,"yyyy/MM/dd hh:mm:ss"),
            }, 
            {
              ...obExtinfo,
              rrn: maskingRrn(obExtinfo?.rrn)
            }
          );
          return {...newData};
      }   
      return {};
  }, [data]);
  
  /* 의료기관 활성 수정 */
  const { mutate: activeHospital } = usePut([`activeHospital`], [], 0, (data) => activeSuccess(data), (error) => setMsg({visible: true, title:"의료기관 등록 승인",msg:"승인 실패했습니다."}) );
  const activeSuccess = (data) => {
    if(data?.success) {
      queryClient.invalidateQueries({ queryKey: ["allMemberList"] }); //무효화하고 다시 조회
      setMsg({visible: true,success:true, title:"멤버 활성",msg:`성공`});
    } else {
      setMsg({visible: true,title:"멤버 활성",msg:data?.message});
    }
  }
  const handleActive = () => {
    //if(detailInfo?.id) {
    //  activeHospital({url:`/v1/admin/hospital/active/${detailInfo?.id}`,body:{}});
    //}
  }
  if(isEmptyObject(memberInfo)) {
    return (
      <Loading />
    );
  }

  return (
    <div className='d-flex flex-row'>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <Card className='mx-2' style={{width: '80%'}} type="warning">
		  <CardHeader className="trans-card-header">
		  <CardTitle>멤버 상세 정보</CardTitle>
		  </CardHeader>
		  <CardBody className='d-flex flex-row'> 
        <div className="pr-3" style={{width:'120px'}}>
          <ShowImageImg isPopup={true} value={memberInfo?.photo_file_url} defaultImage={defaultAvatar} width={'100px'} />
        </div>
        <section className='d-flex flex-column' style={{width: '100%'}}>
          <span className='m-1'><strong>{`${localizationService.toLanguageString(`dbcolumms.rrn`)}`}</strong> {memberInfo?.rrn} </span>
          <span className='m-1'><strong>{`${localizationService.toLanguageString(`dbcolumms.license_number`)}`}</strong> {memberInfo?.license_number} </span>
          <span className='m-1'><strong>{`${localizationService.toLanguageString(`dbcolumms.phone_number`)}`}</strong> {memberInfo?.phone_number} </span>
          
          <span className='m-1 d-flex flex-row'>
            <strong>{`${localizationService.toLanguageString(`dbcolumms.signature_file_url`)}`}</strong> <ShowImageButtom value={memberInfo?.signature_file_url}/> 
            <strong>{`${localizationService.toLanguageString(`dbcolumms.license_file_url`)}`}</strong> <ShowImageButtom value={memberInfo?.license_file_url}/> 
          </span>
        </section>
      </CardBody>
      {
        /*(memberInfo?.status === 1) ? (
          <CardActions>
            <Button type="button" themeColor={'primary'} fillMode="solid" onClick={handleActive}>등록승인</Button>
          </CardActions>          
        ) : null*/
      }
      </Card>
    
    </div>

  );
};



const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "name", dir: "acs"}];

/* 멤버 리스트 정보 */
export const Members = () => {
  const localizationService = useLocalization();
  const [msg, setMsg] = React.useState({visible:false});

  /* 멤버리스트 조회 */
  const { data } = useGet(`/v1/admin/member/list`,[`allMemberList`],0,true,false);
  const gridData = React.useMemo( 
    () => {
      if(data?.success && data?.data) {   
        return data?.data.map((data) => {
          const {ext_info,...rest } = data;
          const obExtinfo = (ext_info === "" || !ext_info) ? emptyExtInfo : JSON.parse(ext_info);
          const newData = Object.assign(
            {
              ...rest, 
              status: statusDef[rest?.status], 
              member_type: memberTypeDef[rest?.member_type],
              updated: getFormatDate(rest?.updated,"yyyy/MM/dd"),
              created:getFormatDate(rest?.created,"yyyy/MM/dd"),
            }, 
            obExtinfo);
          return {...newData};
        });		
      }     
      return [];
  }, [data]);


  /* 멤버 수정 */
  const { mutate: memberUpdate} = usePut(
      [`memberUpdate`], [], 0, (data) => updateSuccess(data), (error) => updateFailed(error)
    );
  const updateSuccess = (data) => {
    if(data?.success) {
      console.log("성공",data);
       setMsg({visible: true, success:true, title:"멤버정보 수정",msg:"수정 완료!"}	);
    } else {
      setMsg({visible: true,title:"멤버수정",msg:data?.message});
    }
  }
  const updateFailed = (error) => {
    setMsg({visible: true,title:"멤버수정",msg:"변경 실패했습니다."}
    );
  }

  const changeData = (datas) => {
    console.log("changeData",datas);
    const finalData = {
      email: datas?.email,
      member_type: datas?.member_type,
      name:datas?.name,
      phone_number:datas?.phone_number,
      ext_info: JSON.stringify(
      {
        rrn:datas?.rrn,
        license_number:datas?.license_number,
        license_file_id: datas?.license_file_id,	
        signature_file_id: datas?.signature_file_id,
        photo_file_id: datas?.photo_file_id,
    })}
    console.log(finalData);
    //memberUpdate({url:`/v1/member/info`,body:formDatas.values});
  }





  return  (
	  <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      <CardHeader>
        <CardTitle>멤버리스트</CardTitle>
      </CardHeader>
      <CardBody className='d-flex flex-wrap justify-content-start'>    
        
          <DetailGrid 
            dataItemKey={DATA_ITEM_KEY}
            initialSort={INITIAL_SORT}
            width={"auto"}
            isShowToolBar={false}
            totalFilterable={true}
            totalPageable={true}
            detailComponent={DetailComponent }
            columns={[
              { 
                field: "1", title: `기본정보`, editable:false, filterable: false, sortable:false,
                child: [
                  { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"150px", editable:false, filterable: true, sortable:true },		
                  { type: "text", field: "email", title: `${localizationService.toLanguageString(`dbcolumms.email`)}`, width:"200px", editable:false, filterable: true, sortable:true},		
                  { type: "select", field: "member_type", title: `${localizationService.toLanguageString(`dbcolumms.member_type`)}`, width:"200px", editable:false, filterable: true, sortable:true, data: Object.values(memberTypeDef), editable:true  },
                  { type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"150px", editable:false, filterable: true, sortable:true, data: Object.values(statusDef), editable:true},
                  //{ type: "text", field: "phone_number", title: `${localizationService.toLanguageString(`dbcolumms.phone_number`)}`,  width:"150px", editable:false, filterable: true, sortable:true },
                ]
              },
              /*{ 
                field: "2", title: `추가정보`, editable:false, filterable: false, sortable:false,
                child: [
                  {  type: "text", field: "rrn", title: `${localizationService.toLanguageString(`dbcolumms.rrn`)}`, width:"150px", editable:false, filterable: true, sortable:true },
                  {  type: "text", field: "license_number", title: `${localizationService.toLanguageString(`dbcolumms.license_number`)}`, width:"100px", editable:true, filterable: true, sortable:true },
                  {  type: "image", field: "license_file_url", title: `${localizationService.toLanguageString(`dbcolumms.license_file_url`)}`, width:"80px", editable:false, filterable: false, sortable:false },
                  {  type: "image", field: "signature_file_url", title: `${localizationService.toLanguageString(`dbcolumms.signature_file_url`)}`, width:"80px", editable:false, filterable: false, sortable:false },
                  {  type: "image", field: "photo_file_url", title: `${localizationService.toLanguageString(`dbcolumms.photo_file_url`)}`, width:"80px", editable:false, filterable: false, sortable:false },
                ]
              },*/
              { type: "date", field: "updated", title: `${localizationService.toLanguageString(`dbcolumms.updated`)}`, width:"200px", editable:false, filterable: true, sortable:true },
              { type: "date", field: "created", title: `${localizationService.toLanguageString(`dbcolumms.created`)}`, width:"200px", editable:false, filterable: true, sortable:true },
              //{ type:"command",  field: "3", title: ``, editable:false, filterable: false, sortable:false}
            ]} 
            onChange={changeData}
            gridData={gridData}
            />
      </CardBody>
      <CardFooter>
          <section>
            <p className='m-1'>* Admin만 조회 가능</p>
            <p className='m-1'>* 상세 정보 표시 항목 결정 필요 </p>
          </section>  
        </CardFooter>
	  </Card>
  );
}