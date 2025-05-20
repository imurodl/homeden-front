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
	CardActions
} from "@progress/kendo-react-layout";
import { 
  useGet,usePut,useDelete,
  useLoginInfoStore, useSelectHospitalIdStore,
  getFormatDate,
  ShowImageImg,ShowImageButtom,
  Loading,
  BadgeSpan
  } from 'libs';


import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { statusDef, memberTypeDef, roleTypeDef, defaultAvatar} from 'data/defineDatas'
import { MessageDialog } from 'components/common/MessageDialog';
import { HighlightCell } from 'components/Grid/CommandCell';

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "name", dir: "acs"}];

/* 이름 표시 Cell */
const NameCustomCell = props => {
  const {dataItem, field} = props;
  return (
    <td {...props.tdProps} colSpan={1} style={{textAlign: 'center', fontWeight: 'bold'}}>
      {dataItem[field]}
    </td>
  );
};

/* 멤버 상세 정보 */
const DetailComponent = (props) => {
  const {dataItem} = props;
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});                      //에러 메시지 다이얼로그 상태
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	      //선택 작업 의료기관

  

  /* 의료기관 소속 멤버 상세 조회 */
  const { data, isLoading } = useGet(`/v1/dentist/hospital/joiner/${selectHospitalId}/${dataItem.member_id}`,[`joinerInfo`,`${selectHospitalId}`,`${dataItem.member_id}`], 0,true,false);
  const memberInfo = React.useMemo( 
    () => {
      if(data?.success && data?.data) {                
          const {ext_info,...rest } =  data?.data;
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
  }, [data]);



  /* 멤버 role 변경 */
  const { mutate: changeRole} = usePut(
    [`changeRole`], [], 0, (data) => changeRoleSuccess(data), (error) => setMsg({visible: true, title:`멤버 권한 변경`,msg:`변경 실패했습니다`})
  );
  const changeRoleSuccess = (data) => {
    if(data?.success) {
      setMsg({visible: true,title:"멤버 권한 변경",msg:`권한 변경 성공`, isSuccess:true});
      queryClient.invalidateQueries({ queryKey: [`joinerInfo`,`${selectHospitalId}`,`${dataItem.member_id}`] }); //무효화하고 다시 조회
      queryClient.invalidateQueries({ queryKey: [`allStatusJoinMembers`, `${selectHospitalId}`] }); //무효화하고 다시 조회
    } else {
      setMsg({visible: true,title:"멤버 권한 변경",msg:data?.message});
    }
  }

  const handleChangeRole = (role) => {
    changeRole({url:`/v1/dentist/hospital/joiner/role/${selectHospitalId}/${dataItem.member_id}`,body:{role:role}});
  }

  if(isLoading) {
    return <Loading />
  }

  return ( 
    <div className='d-flex flex-row'>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      {/* 상세 카드 */}
      <Card className='card-container' style={{width: '50%', margin: '10px'}} >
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
          <CardActions layout="end">
              {memberInfo?.role === 0 ? (
                <Button className="action-button checkup-button" onClick={()=>handleChangeRole(1)}>
                  <span className="button-icon">📋</span> 관리자 권한 부여
                </Button>
              ) : (
              <Button className="action-button consult-button" onClick={()=>handleChangeRole(0)}>
                <span className="button-icon">🔒</span> 관리자 권한 해제
              </Button>
              )}
          </CardActions>
        )}
      </Card>
    
    </div>
  );
};

/* 소속 여부 표시 Cell */
const StatusCustomCell = props => {
  const {dataItem} = props;
  const getBadgeStyle = (status) => {
    switch(status) {
      case '소속':
        return { 
          backgroundColor: '#e8f5e9', 
          color: '#388e3c',
          boxShadow: '0 2px 4px rgba(56, 142, 60, 0.15)',
          border: '1px solid #c8e6c9'
        };
      case '가입대기':
        return { 
          backgroundColor: '#ffeae5', 
          color: '#c72600',
          boxShadow: '0 2px 4px rgba(199, 38, 0, 0.15)',
          border: '1px solid #ffccbc'
        };
      default:
        return { 
          backgroundColor: '#e0e0e0', 
          color: '#4f4e4f',
          boxShadow: '0 2px 4px rgba(79, 78, 79, 0.1)',
          border: '1px solid #c5c5c5'
        };
    }
  };
  return (
    <td {...props.tdProps} colSpan={1} style={{textAlign: 'center'}}>
     <BadgeSpan colorStyle={getBadgeStyle(dataItem?.join_status_text)} text={dataItem?.join_status_text} />
    </td>
  );
};

/* 작업수행 Cell */
const CommandCell = props => {
  const { dataItem } = props;
  const queryClient = useQueryClient();
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	      //선택 작업 의료기관
  const {loginInfo} = useLoginInfoStore();                                    //로그인정보
  const [msg, setMsg] = React.useState({visible:false});

  /* 의료기관 소속 승인 */
  const { mutate: joinApprove} = usePut([`joinApprove`], [`${loginInfo?.member_id}`], 0, 
    (data) => joinApproveSuccess(data), 
    (error) => setMsg({visible: true, title:`요청 승인`,msg:`승인 실패했습니다`})
  );
  const joinApproveSuccess = (data) => {
    if(data?.success) {
      setMsg({visible: true, title:"요청 승인",msg:`승인 성공`,isSuccess:true});
      queryClient.invalidateQueries({ queryKey: [`allStatusJoinMembers`] }); //요청 리스트 무효화하고 다시 조회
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
      setMsg({visible: true,success:true, title:"요청 거절",msg:`요청 거절 성공`,isSuccess:true});
      queryClient.invalidateQueries({ queryKey: [`allStatusJoinMembers`] }); //무효화하고 다시 조회
    } else {
      setMsg({visible: true,title:"요청 거절",msg:data?.message});
    }
  }

  return (
    <td className="k-command-cell">
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <div className="command-buttons-container">
      { /* 검진 신청,  검진중 상태 */
        dataItem?.join_status === 0 && (
          <>
            <Button className="action-button checkup-button" 
              onClick={() => {
                joinApprove({url:`/v1/dentist/hospital/join/approve/${selectHospitalId}`,body:{dentist_id:`${dataItem?.member_id}`}});
              }}
              ><span className="button-icon">✓</span> 승인</Button>
            <Button className="action-button consult-button" 
                onClick={() => {
                  //joinReject({url:`/v1/dentist/hospital/join/reject/${selectHospitalId}`,body:{dentist_id:`${dataItem?.member_id}`}});
              }}
            ><span className="button-icon">✕</span> 거절</Button>
          </>
        )
      }
      </div>
    </td>
  );
};

/* 멤버 상세 카드 표시 */
export const MemberManage = (props) => {
  const queryClient = useQueryClient();
  const localizationService = useLocalization();
  const {loginInfo} = useLoginInfoStore();                                    //로그인정보
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	      //선택 작업 의료기관
  const [msg, setMsg] = React.useState({visible:false});                      //에러 메시지 다이얼로그 상태


  /* 의료기관 소속 멤버 상세 조회 */
  const { data, isLoading } = useGet(`/v1/dentist/hospital/joiner-with-pending/list/${selectHospitalId}`,[`allStatusJoinMembers`,`${selectHospitalId}`],0,true,false);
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

  if(isLoading) {
    return <Loading />
  }

  return  (
    <>
    <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
    {/* 소속 의료기관 리스트 */}
      <InlineEditGrid 
        customClassName="modern-table checkup-grid"
        dataItemKey={DATA_ITEM_KEY}
        width={"100%"}
        isShowToolBar={false}
        initialSort={INITIAL_SORT}
        isVisiableCommandCell={false}
        detailComponent={DetailComponent}
        totalFilterable={false}
        totalPageable={true}
        columns={[
                { type: "text", field: "name", title: `이름`, width:"100px", editable:false, filterable: false, sortable:true, columnMenu:false,
                  cells:{data:(props) => <NameCustomCell {...props} />}
                },		
                { type: "text", field: "email", title: `이메일`, width:"200px", editable:false, filterable: false, sortable:true, columnMenu:false},		
                { type: "text", field: "member_type", title: `멤버타입`, width:"100px", editable:false, filterable: false, sortable:true, data: Object.values(memberTypeDef), editable:true, columnMenu:false },
                { type: "text", field: "phone_number", title: `핸드폰`,  width:"150px", editable:false, filterable: false, sortable:true, columnMenu:false },
                { type: "text", field: "role", title: `권한`,  width:"100px", editable:false, filterable: false, sortable:true, columnMenu:false,
                  cells:{data:(props) => <NameCustomCell {...props} />}
                },
                 
                { type: "date", field: "created", title: `등록일`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:false },
                { type: "text", field: "join_status_text", title: `소속여부`, width:"100px", editable:false, filterable: false, sortable:true, columnMenu:false, 
                  cells:{data:(props) => <StatusCustomCell {...props} />}
                },	
                { type: "text", field: "", title: `작업`, width:"150px", editable:false, filterable: false, sortable:false, columnMenu:false, 
                  cells:{data:(props) => <CommandCell {...props} />}
                },
        ]} 
        gridData={gridData}
      />
            
    </>
  );
}