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
import {
  useDelete,
  useLoginInfoStore, useLinkedHospitalStore,
  setMsg,
  setHospitalData 
} from 'libs';
import { DetailGrid } from 'components/Grid/DetailGrid'
import { statusDef, hospitalTypeDef} from 'data/defineDatas'
import { MessageDialog } from 'components/common/MessageDialog';

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "name", dir: "acs"}];
const AUTH = ['A','O','D'];



export const MyLinkedHospitals = (props) => {
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const {loginInfo} = useLoginInfoStore();                      //로그인정보
  const {linkedHospitals} = useLinkedHospitalStore();           //연결 의료기관리스트
  const [msg, setMsg] = React.useState({visible:false});        //에러 메시지 다이얼로그 상태

  const gridData = React.useMemo( 
    () => {
      if(linkedHospitals) {   
        return setHospitalData(linkedHospitals);
      }
      return [];
  }, [linkedHospitals]);


  /* 의료기관 탈퇴 요청 */
  const { mutate: withdrawHospital} = useDelete([`withdrawHospital`], [`${loginInfo?.member_id}`], 0, 
    (data) => withdrawSuccess(data), 
    (error) => setMsg({visible: true, title:`의료기관 소속 탈퇴`,msg:`요청 실패했습니다`})
  );
  const withdrawSuccess = (data) => {
    if(data?.success) {
      queryClient.invalidateQueries({ queryKey: [`my-linked-hospital-list`] }); //무효화하고 다시 조회
      setMsg({visible: true,success:true, title:"탈퇴 요청",msg:`성공`});
    } else {
      setMsg({visible: true,title:"의료기관 소속 탈퇴",msg:data?.message});
    }
  }
  


  const actionProcess = (name,id) => {
    console.log(name,id);
    if(name === "소속 탈퇴") {
      //withdrawHospital(`/v1/dentist/hospital/join/withdraw/${id}`);
    }
  }

  return  (
    <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", padding: '20px', display: 'flex', flex: 1}}>
    <CardBody className='p-0 d-flex flex-wrap justify-content-start'> 
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
        {/* 소속 의료기관 리스트 */}
        <DetailGrid 
          dataItemKey={DATA_ITEM_KEY}
          width={"auto"}
          isShowToolBar={false}
          initialSort={INITIAL_SORT}
          isVisiableCommandCell={false}
          detailComponent={null}
          totalFilterable={true}
          columns={[
            { type: "select", field: "type", title: `${localizationService.toLanguageString(`dbcolumms.type`)}`, width:"160px", editable:false, filterable: true, sortable:true, columnMenu:false, data: Object.values(hospitalTypeDef) },
            { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"150px", editable:false, filterable: true, sortable:true },
            { type: "text", field: "address1", title: `${localizationService.toLanguageString(`dbcolumms.address1`)}`, width:"250px", editable:false, filterable: true, sortable:true },
            //{ type: "text", field: "email", title: `${localizationService.toLanguageString(`dbcolumms.email`)}`, width:"200px", editable:false, filterable: true, sortable:true},		
            { type: "text", field: "phone_number", title: `전화번호`,  width:"150px", editable:false, filterable: true, sortable:true },
            { type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:false, data: Object.values(statusDef)},
            { type: "date", field: "created", title: `등록일`,  width:"200px", editable:false, filterable: true, sortable:true },   
            
            { type: "action-button", field: "", name: `소속 탈퇴`, bgcolor:`error`, width:"150px", editable:false, filterable: false, sortable:true }, 
          ]} 
          onAction={actionProcess}
          gridData={gridData}
        />
      </CardBody>
      <CardFooter>    
        <section>
          <p className='m-1'>* 기능 </p>
          <p className='m-1'>* 소속된 의료기관 리스트</p>
          <p className='m-1'>* 탈퇴기능 (탈퇴 정책에 따른 세부 기능 필요) </p>
        </section>
      </CardFooter>
    </Card>
  );
}