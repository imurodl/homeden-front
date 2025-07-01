/**
 * Members
 *-------------------------------------------------------------------------------------------
 * Members 페이지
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
  CardFooter,
} from "@progress/kendo-react-layout";



import { useGet, usePut, getFormatDate,ShowImageButtom, ShowImageImg, maskingRrn, Loading, BadgeSpan, FullLoading} from 'libs';
import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { statusDef, memberTypeDef, emptyExtInfo, defaultAvatar  } from 'data/defineDatas'
import { MessageDialog } from 'components/common/MessageDialog';
import { HighlightCell } from 'components/Grid/CommandCell';


/* 멤버 상세 정보 */
const DetailComponent = (props) => {
  const {dataItem} = props;
  const localizationService = useLocalization();
  const [msg, setMsg] = React.useState({visible:false});  //에러 메시지 다이얼로그 상태

  /* 의료기관 소속 멤버 상세 조회 */ // Fetch detailed info of a member belonging to the hospital
  // 의료기관 소속 멤버의 상세 정보를 조회합니다.
  const { data, isLoading } = useGet(`/v1/admin/member/${dataItem?.member_id}`,[`memberInfo`,`${dataItem.member_id}`],0,true,false);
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
            {
              ...obExtinfo,
              rrn: maskingRrn(obExtinfo?.rrn)
            }
          );
          return {...newData};
      }   
      return {};
  }, [data]);
  


  if(isLoading) {
    return (
      <Loading />
    );
  }

  return (
    <div className='d-flex flex-row'>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <Card className='mx-2' style={{width: '80%'}} type="warning">
		  <CardHeader className="trans-card-header">
		  <CardTitle><strong>멤버 상세 정보</strong></CardTitle>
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
      </Card>
    
    </div>

  );
};


/* 상태 표시 Cell */
const StatusCustomCell = props => {
  const {dataItem} = props;
  const getBadgeStyle = (status) => {
    switch(status) {
      case '가입대기':
      case '활성':
        return { backgroundColor: '#e8f5e9', color: '#388e3c' };
      case '비활성':
      case '탈퇴':
        return { backgroundColor: '#ffd3cc', color: '#c72600' };
      default:
        return { backgroundColor: '#c5c5c5', color: '#4f4e4f' };
    }
  };
  return (
    <td {...props.tdProps} colSpan={1} style={{textAlign: 'center'}}>
     <BadgeSpan colorStyle={getBadgeStyle(dataItem?.status_name)} text={dataItem?.status_name} />
    </td>
  );
};


const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "name", dir: "acs"}];

/* 멤버 리스트 정보 */
export const Members = () => {
  const localizationService = useLocalization();
  const [msg, setMsg] = React.useState({visible:false});
  // Add pagination state // 페이지네이션 상태 추가
  // 멤버 리스트의 페이지네이션 상태를 관리합니다.
  const [dataState, setDataState] = React.useState({
    skip: 0,
    take: 10, // default page size
    sort: INITIAL_SORT,
  });

  /* 멤버리스트 조회 */ // Fetch member list
  // 멤버 리스트를 조회합니다.
  const { data, isLoading } = useGet(`/v1/admin/member/list`,[`allMemberList`],0,true,false);
  const gridData = React.useMemo( 
    () => {
      if(data?.success && data?.data) {   
        return data?.data.map((data) => {
          const {ext_info,...rest } = data;
          const obExtinfo = (ext_info === "" || !ext_info) ? emptyExtInfo : JSON.parse(ext_info);
          const newData = Object.assign(
            {
              ...rest, 
              status_name: statusDef[rest?.status], 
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

  // Reset pagination when data changes // 데이터 변경 시 페이지네이션 초기화
  // 데이터가 변경될 때 페이지네이션을 초기화합니다.
  React.useEffect(() => {
    setDataState(prev => ({ ...prev, skip: 0 }));
  }, [gridData.length]);

 if(isLoading) {
  return (
    <FullLoading /> // 데이터 로딩 중 표시
    // 데이터를 불러오는 중일 때 표시합니다.
  );
 }

  return  (
    <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      <CardHeader>
        <CardTitle>멤버리스트</CardTitle>
      </CardHeader>
      <CardBody className='d-flex flex-wrap justify-content-start'>    
        <InlineEditGrid 
          dataItemKey={DATA_ITEM_KEY}
          initialSort={INITIAL_SORT}
          initialDataState={dataState}
          onDataStateChange={e => setDataState(e.dataState)}
          width={"auto"}
          isShowToolBar={false}
          totalFilterable={false}
          totalPageable={true}
          detailComponent={DetailComponent }
          columns={[
            { type: "text", field: "name", title: `이름`, width:"150px", editable:false, filterable: false, sortable:true,
              cells:{data:(props) => <HighlightCell {...props} fontcolor={'blue'} targetValue={''}/>} 
            },  
            { type: "text", field: "email", title: `이메일`, width:"200px", editable:false, filterable: false, sortable:true},    
            { type: "text", field: "member_type", title: `멤버타입`, width:"100px", editable:false, filterable: false, sortable:true,
              cells:{data:(props) => <HighlightCell {...props} fontcolor={'red'} targetValue={'관리자'}/>} 
            },
            { type: "text", field: "status_name", title: `상태`, width:"120px", editable:false, filterable: true, sortable:true, columnMenu:true,
              cells:{data:(props) => <StatusCustomCell {...props} />} 
            },                               
            { type: "date", field: "updated", title: `수정일`, width:"150px", editable:false, filterable: true, sortable:true },
            { type: "date", field: "created", title: `등록일`, width:"150px", editable:false, filterable: true, sortable:true },
           ]} 
          gridData={gridData}
          />
      </CardBody>
      <CardFooter>
          <section>
            <p className='m-1'>* Admin만 조회 가능</p> {/* Only Admin can view / 관리자만 조회 가능 */}
            <p className='m-1'>* 상세 정보 표시 항목 결정 필요 </p> {/* Need to decide which detail fields to show / 상세 정보 표시 항목 결정 필요 */}
          </section>  
        </CardFooter>
    </Card>
  );
}