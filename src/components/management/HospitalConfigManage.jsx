/**
 * HospitalConfigManage
 *-------------------------------------------------------------------------------------------
 * HospitalConfigManage 페이지
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import Enumerable from "linq";
import { useQueryClient } from '@tanstack/react-query';
import { useLocalization } from '@progress/kendo-react-intl';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardActions,
  CardFooter,
} from "@progress/kendo-react-layout";

import { 
  usePut,
  useSelectHospitalStore,useSelectHospitalIsAdminStore,
} from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';
import { ListBoxItem } from './ListBoxItem';
import { EditItem } from './EditItem';


/* 의료기관 설정 관리 */
export const HospitalConfigManage = () => {
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});
  const [config, setConfig] = React.useState({});
  const {selectHospital} = useSelectHospitalStore();	                        //선택 작업 의료기관
  const {selectHospitalIsAdmin} = useSelectHospitalIsAdminStore();	          //선택 작업 의료기관의 관리 권한 여부



  /* config 초기화 */
  React.useEffect(() => {
    if(selectHospital?.config) {
      setConfig(JSON.parse(selectHospital?.config));
    } else {
      setConfig({});
    }
  }, [selectHospital]);

  /* 1. 상담 전달 체크 항목 */
  const checkMessageConfigs = React.useMemo(() => {
    if(config && config?.consultant_check_items) {
      return config?.consultant_check_items
    } else {
      return [];
    }
  }, [config]);

  /* 2. 상담 전달 상용구 항목 */
  const boilerplateConfigs = React.useMemo(() => {
    if(config && config?.consultant_boilerplate_texts ) {
      return config?.consultant_boilerplate_texts
    } else {
      return [];
    }
  }, [config]);

  /* 3. 계약상 주의사항 관리 */
  const contractualPrecautionsConfig = React.useMemo(() => {
    if(config && config?.contractual_precautions ) {
      return config?.contractual_precautions
    } else {
      return {};
    }
  }, [config]);


  /* 병원 config 수정 수정 */
  const { mutate: updateHospitalConfig} = usePut([`updateHospitalConfig`,selectHospital?.id], [], 0, 
    (data) => onSuccess(data), 
    (error) => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
  );
  const onSuccess = (data) => {
    if(data?.success) {
      setMsg({visible: true,title:"항목 수정",msg:"항목 수정에 성공했습니다",isSuccess:true});
      queryClient.invalidateQueries({ queryKey: [`my-manage-hospital-list`] }); //요청 리스트 무효화하고 다시 조회
      queryClient.invalidateQueries({ queryKey: [`my-linked-hospital-list`] }); //요청 리스트 무효화하고 다시 조회 (선택 의료기관 결정 요소)
     } else {
      setMsg({visible: true,title:"항목 수정",msg:data?.message});
    }
  } 

  /* 상담 전달 체크 항목 수정 */
  const updateMessage  = (data) => {
    const body = {
      ...selectHospital,
      config: 
      JSON.stringify(
        {
          ...config,
          consultant_check_items: [...data]
        }
      ),
    }
    updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospital?.id}`,body:body});
  }

 /* 상담 전달 상용구 항목 수정 */
 const updateBoilerPlateMssage  = (data) => {
  const body = {
    ...selectHospital,
    config: 
    JSON.stringify(
      {
        ...config,
        consultant_boilerplate_texts: [...data]
      }
    ),
  }
  updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospital?.id}`,body:body});
}

/* 계약상 주의사항 관리 */
const updateContractualPrecautions = (data) => {
  const body = {
    ...selectHospital,
    config: 
    JSON.stringify(
      {
        ...config,
        contractual_precautions: data
      }
    ),
  }
  updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospital?.id}`,body:body});
}

  return  (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      <CardBody className='d-flex flex-row p-0 m-0'>   
        
        <div className='d-flex flex-column m-1'> 
          {/* 상당 전달 체크 사항 관리 */}
          <ListBoxItem title={"상담 전달사항 체크박스 관리"} datas={checkMessageConfigs} onUpdate={updateMessage}/>
          {/* 상담 전달 사항 상용구 관리 */}
          <ListBoxItem title={"상담 전달사항 상용구 관리"} datas={boilerplateConfigs} onUpdate={updateBoilerPlateMssage}/>         
        </div>

        <div className='m-1 mx-3'> 
          {/* 계약상 주의사항 관리 */}
          <EditItem title={"계약상 주의사항 관리"} data={contractualPrecautionsConfig} onUpdate={updateContractualPrecautions}/>
        </div> 

      </CardBody>

	  </>
  );
}