/**
 * MemberManage
 *-------------------------------------------------------------------------------------------
 * 소속 멤버 관리
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import Enumerable from "linq";
import { useLocalization } from '@progress/kendo-react-intl';
import { Badge, BadgeContainer } from '@progress/kendo-react-indicators';
import { Button } from '@progress/kendo-react-buttons';
import {
	Card,
	CardHeader,
	CardTitle,
	CardBody,
	CardSubtitle,
	CardImage,
	CardActions
} from "@progress/kendo-react-layout";
import { 
  useGet,usePut,useDelete,
  useLoginInfoStore, useSelectHospitalIdStore,
  getFormatDate,
  ShowImageImg,ShowImageButtom,
  isEmptyObject,
  Loading
  } from 'libs';


import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { DetailGrid } from 'components/Grid/DetailGrid'
import { emptyImage, statusDef, memberTypeDef, roleTypeDef, defaultAvatar} from 'data/defineDatas'
import { MessageDialog } from 'components/common/MessageDialog';

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "name", dir: "acs"}];
const AUTH = ['A','O','D'];




/* 멤버 상세 정보 */
const DetailComponent = (props) => {
  const {dataItem} = props;
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});  //에러 메시지 다이얼로그 상태
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	      //선택 작업 의료기관

  console.log("selectHospitalId",selectHospitalId);

  console.log("사용자 정보", dataItem,  selectHospitalId, dataItem.member_id);

  /* 의료기관 소속 멤버 상세 조회 */
  const { data: data2 } = useGet(`/v1/dentist/hospital/joiner/${selectHospitalId}/${dataItem.member_id}`,[`joinerInfo`,`${selectHospitalId}`,`${dataItem.member_id}`], 0,true,false);
  const memberInfo = React.useMemo( 
    () => {
      if(data2?.success && data2?.data) {                
          const {ext_info,...rest } =  data2?.data;
          const obExtinfo = (ext_info === "" || !ext_info) ? {} : JSON.parse(ext_info);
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
  }, [data2]);
  console.log(" 소속 멤버 상세 조회", memberInfo);


  /* 멤버 role 변경 */
  const { mutate: changeRole} = usePut(
    [`changeRole`], [], 0, (data) => changeRoleSuccess(data), (error) => setMsg({visible: true, title:`멤버 권한 변경`,msg:`변경 실패했습니다`})
  );
  const changeRoleSuccess = (data) => {
    if(data?.success) {
      queryClient.invalidateQueries({ queryKey: [`joinerInfo`,`${selectHospitalId}`,`${dataItem.member_id}`] }); //무효화하고 다시 조회
      queryClient.invalidateQueries({ queryKey: [`allStatusJoinMembers`, `${selectHospitalId}`] }); //무효화하고 다시 조회
      setMsg({visible: true,success:true, title:"멤버 권한 변경",msg:`성공`});
    } else {
      setMsg({visible: true,title:"멤버 권한 변경",msg:data?.message});
    }
  }

  const handleChangeRole = (role) => {
    changeRole({url:`/v1/dentist/hospital/joiner/role/${selectHospitalId}/${dataItem.member_id}`,body:{role:role}});
  }

  if(isEmptyObject(memberInfo)) {
    return (
      <Loading />
    );
  }

  return ( 
    <div className='d-flex flex-row'>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      {/* 상세 카드 */}
      <Card className='mx-2' style={{width: '50%'}} >
        <CardHeader style={{background:`var(--kendo-color-surface) !important`, borderColor: `var(--kendo-color-border)`}}>
        <CardTitle>멤버 추가 정보</CardTitle>
        </CardHeader>
        <CardBody className='d-flex flex-row'> 
          {/* 프로필 이미지 */}
          <div className="pr-3" style={{width:'100px'}}>
            <ShowImageImg isPopup={true} value={memberInfo?.photo_file_url} defaultImage={defaultAvatar} width={'100px'} />
          </div>
          {/* 상세 정보 */}
          <section className='d-flex flex-column' style={{width: '100%'}}>
            <span className='m-1'><strong className='mx-2'>{`${localizationService.toLanguageString(`dbcolumms.name`)}`}</strong> 
            {memberInfo?.name} 
            <BadgeContainer className='mx-2'>
              <Badge align={{ vertical: 'top', horizontal: 'end' }} position={'outside'} themeColor={'warning'} size={'large'}>
                {memberTypeDef[memberInfo?.member_type]}
              </Badge>
            </BadgeContainer>
            </span>

            <span className='m-1'><strong className='mx-2'>{`${localizationService.toLanguageString(`dbcolumms.phone_number`)}`}</strong> {memberInfo?.phone_number} </span>
            <span className='m-1'><strong className='mx-2'>{`${localizationService.toLanguageString(`dbcolumms.role`)}`}</strong> {roleTypeDef[memberInfo?.role]} </span>

            {/* 추가 정보 */}
            {memberInfo?.member_type === "D" && (
              <span className='m-1 d-flex flex-row'>
                <strong className='mx-2'>{`${localizationService.toLanguageString(`dbcolumms.license_number`)}`}</strong> {memberInfo?.license_number}
                <ShowImageButtom value={memberInfo?.license_file_url}/> 
              </span>
            )}
          </section>
        </CardBody>
        {dataItem?.join_status === 1 && (
          <CardActions layout="end" style={{background:`var(--kendo-color-surface) !important`, borderColor: `var(--kendo-color-border)`, borderWidth: '1px'}}>
              {memberInfo?.role === 0 ? (
                <Button type="button" fillMode="solid" themeColor="secondary" onClick={()=>handleChangeRole(1)}>
                  관리자 권한 부여
                </Button>
              ) : (
              <Button type="button" fillMode="solid" themeColor="error" onClick={()=>handleChangeRole(0)}>
                  관리자 권한 해제
              </Button>
              )}


          </CardActions>
        )}
      </Card>
    
    </div>

  );
};




export const MemberManage = (props) => {
  const queryClient = useQueryClient();
  const localizationService = useLocalization();
  const {loginInfo} = useLoginInfoStore();                                    //로그인정보
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	      //선택 작업 의료기관
  const [msg, setMsg] = React.useState({visible:false});                      //에러 메시지 다이얼로그 상태



  /* 의료기관 소속 멤버 상세 조회 */
  const { data } = useGet(`/v1/dentist/hospital/joiner-with-pending/list/${selectHospitalId}`,[`allStatusJoinMembers`,`${selectHospitalId}`],0,true,false);
  const gridData = React.useMemo( 
    () => {
      if(data?.success && data?.data) {   
        //자신은 제외
        let datas = Enumerable.from(data?.data).where((item) => item?.member_id !== loginInfo?.member_id).toArray()
        return datas.map((data) => {        
            const {ext_info,...rest } = data;
            const obExtinfo = (ext_info === "" || !ext_info) ? {} : JSON.parse(ext_info);
            const newData = Object.assign(
              {
                ...rest, 
                status: statusDef[rest?.status], //	0:'가입대기',1:'활성',2:'비활성',3:'탈퇴',
                join_status_text: rest?.join_status === 0 ? '가입대기' : '소속',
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
  }, [data]);

  console.log("gridData",gridData);


  /* 의료기관 소속 승인 */
  const { mutate: joinApprove} = usePut([`joinApprove`], [`${loginInfo?.member_id}`], 0, 
    (data) => joinApproveSuccess(data), 
    (error) => setMsg({visible: true, title:`요청 승인`,msg:`승인 실패했습니다`})
  );
  const joinApproveSuccess = (data) => {
    if(data?.success) {
      queryClient.invalidateQueries({ queryKey: [`allStatusJoinMembers`] }); //요청 리스트 무효화하고 다시 조회
      setMsg({visible: true,success:true, title:"요청 승인",msg:`성공`});
    } else {
      setMsg({visible: true,title:"요청 승인",msg:data?.message});
    }
  }
  /* 의료기관 소속 거절 */
  const { mutate: joinReject} = useDelete([`joinReject`], [`${loginInfo?.member_id}`], 0, 
    (data) =>joinRejectSuccess(data), 
    (error) => setMsg({visible: true, title:`요청 거절`,msg:`거절 실패했습니다`})
  );
  const joinRejectSuccess = (data) => {
    if(data?.success) {
      queryClient.invalidateQueries({ queryKey: [`allStatusJoinMembers`] }); //무효화하고 다시 조회
      setMsg({visible: true,success:true, title:"요청 거절",msg:`성공`});
    } else {
      setMsg({visible: true,title:"요청 거절",msg:data?.message});
    }
  }

  /* 승인 처리 */
  const actionProcess = (name, memberId) => {
    console.log(name,memberId)
    if(name === "승인") {
      joinApprove({url:`/v1/dentist/hospital/join/approve/${selectHospitalId}`,body:{dentist_id:`${memberId}`}});
    } else if(name === "거절") {
      //joinReject({url:`/v1/dentist/hospital/join/reject/${selectHospitalId}`,body:{dentist_id:`${memberId}`}});
    }
  }


  return  (
    <>
    <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
    {/* 소속 의료기관 리스트 */}
      <InlineEditGrid 
        dataItemKey={DATA_ITEM_KEY}
        width={"auto"}
        isShowToolBar={false}
        initialSort={INITIAL_SORT}
        isVisiableCommandCell={false}
        detailComponent={DetailComponent}
        totalFilterable={false}
        totalPageable={true}
        columns={[
                { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"100px", editable:false, filterable: false, sortable:true },		
                { type: "text", field: "email", title: `${localizationService.toLanguageString(`dbcolumms.email`)}`, width:"150px", editable:false, filterable: false, sortable:true},		
                { type: "text", field: "member_type", title: `${localizationService.toLanguageString(`dbcolumms.member_type`)}`, width:"100px", editable:false, filterable: false, sortable:true, data: Object.values(memberTypeDef), editable:true  },
                //{ type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"100px", editable:false, filterable: false, sortable:true, data: Object.values(statusDef), editable:true},
                { type: "text", field: "phone_number", title: `${localizationService.toLanguageString(`dbcolumms.phone_number`)}`,  width:"150px", editable:false, filterable: false, sortable:true },
                { type: "text", field: "role", title: `${localizationService.toLanguageString(`dbcolumms.role`)}`,  width:"100px", editable:false, filterable: false, sortable:true },
                 
                { type: "date", field: "created", title: `${localizationService.toLanguageString(`dbcolumms.created`)}`, width:"150px", editable:false, filterable: true, sortable:true },
                { type: "text", field: "join_status_text", title: `소속여부`, width:"100px", editable:false, filterable: false, sortable:true },		
                { type:"approveCommand",  targetField:"join_status"},
    
        ]} 
        onAction={actionProcess}
        gridData={gridData}
      />
            
    </>
  );
}