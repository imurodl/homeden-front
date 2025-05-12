/**
 * MyLinkedHospitals
 *-------------------------------------------------------------------------------------------
 * 나의 소속 의료기관 리스트
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocalization } from '@progress/kendo-react-intl';
import {
	Card,
	CardBody,
  CardFooter
} from "@progress/kendo-react-layout";
import { Button } from "@progress/kendo-react-buttons";
import {
  useDelete,
  useLoginInfoStore, useLinkedHospitalStore,
  setMsg,
  setHospitalData2,
  BadgeSpan
} from 'libs';
import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { MessageDialog } from 'components/common/MessageDialog';
import { HighlightCell } from 'components/Grid/CommandCell';

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "name", dir: "acs"}];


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


/* 작업수행 Cell */
const CommandCell = props => {
  const { dataItem } = props;
  const queryClient = useQueryClient();
  const {loginInfo} = useLoginInfoStore();                                //로그인정보
  const [msg, setMsg] = React.useState({visible:false});


  /* 의료기관 탈퇴 요청 */
  const { mutate: withdrawHospital} = useDelete([`withdrawHospital`], [`${loginInfo?.member_id}`], 0, 
    (data) => {
      if(data?.success) {
        queryClient.invalidateQueries({ queryKey: [`my-linked-hospital-list`] }); //무효화하고 다시 조회
        setMsg({visible: true,title:"탈퇴 요청",msg:`성공`, isSuccess:true});
      } else {
        setMsg({visible: true,title:"의료기관 소속 탈퇴",msg:data?.message});
      }
    }, 
    (error) => setMsg({visible: true, title:`의료기관 소속 탈퇴`,msg:`요청 실패했습니다`})
  );

  const requestWithdraw = () => {
    withdrawHospital(`/v1/dentist/hospital/join/withdraw/${dataItem?.id}`);
  }

  return (
    <td className="k-command-cell">
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <Button fillMode={'solid'} themeColor={'error'} onClick={requestWithdraw}>소속탈퇴</Button>
    </td>

  );
};

export const MyLinkedHospitals = (props) => {
  const {loginInfo} = useLoginInfoStore();                      //로그인정보
  const {linkedHospitals} = useLinkedHospitalStore();           //연결 의료기관리스트
  const [msg, setMsg] = React.useState({visible:false});        //에러 메시지 다이얼로그 상태

  const gridData = React.useMemo( 
    () => {
      if(linkedHospitals) {   
        return setHospitalData2(linkedHospitals);
      }
      return [];
  }, [linkedHospitals]);


  return  (
    <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", padding: '20px', display: 'flex', flex: 1}}>
    <CardBody className='p-0 d-flex flex-wrap justify-content-start'> 
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
        {/* 소속 의료기관 리스트 */}
        <InlineEditGrid 
          customClassName="reduce-text-cell-grid"
          dataItemKey={DATA_ITEM_KEY}
          width={"auto"}
          isShowToolBar={false}
          initialSort={INITIAL_SORT}
          isVisiableCommandCell={false}
          detailComponent={null}
          totalFilterable={false}
          totalPageable={true}
          columns={[
            { type: "text", field: "name", title: `치과명`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:true,
              cells:{data:(props) => <HighlightCell {...props} fontcolor={'lightcoral'} targetValue={''}/>}
             },
            { type: "text", field: "type", title: `유형`, width:"100px", editable:false, filterable: true, sortable:true, columnMenu:true},
            { type: "text", field: "address1", title: `주소`, width:"250px", editable:false, filterable: true, sortable:true,columnMenu:true },
             { type: "text", field: "phone_number", title: `전화번호`,  width:"150px", editable:false, filterable: true, sortable:true },
             { type: "text", field: "status_name", title: `상태`, width:"120px", editable:false, filterable: true, sortable:true, columnMenu:true,
              cells:{data:(props) => <StatusCustomCell {...props} />}
            },            
            { type: "date", field: "created", title: `등록일`,  width:"200px", editable:false, filterable: true, sortable:true , columnMenu:true},   
            { type: "text", field: "isLinked", title: ` `, width:"150px", editable:false, filterable: false, sortable:true, columnMenu:true, 
              cells:{data:(props) =><CommandCell {...props}/>}
            },
          ]} 
          gridData={gridData}
        />
      </CardBody>
    </Card>
  );
}