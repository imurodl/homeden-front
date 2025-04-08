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
import { InputSeparator, InputSuffix, TextBox,InputClearValue } from '@progress/kendo-react-inputs';
import { SvgIcon } from '@progress/kendo-react-common';
import { cancelIcon,plusIcon,trashIcon } from "@progress/kendo-svg-icons";
import { Button } from '@progress/kendo-react-buttons';
import { ListBox, ListBoxToolbar, processListBoxData } from '@progress/kendo-react-listbox';

import { 
  usePut,
  useManageHospitalStore,useSelectHospitalIdStore,
  isExistItemArray,isEmptyObject
} from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';
import { ListBoxItem } from './ListBoxItem';
import { EditItem } from './EditItem';


/* 치료 항목 리스트 정보 */
export const HospitalConfigManage = () => {
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	      //선택 작업 의료기관
  const {manageHospitals} = useManageHospitalStore();                         //관리중인 의료기관리스트
  const [selectHospital, setSelectHospital] = React.useState(null);
  const [config, setConfig] = React.useState({});
  const [messagesList, setMessagesList] = React.useState([]);


  /* 권한이 있는 선택 의료기관  */
  React.useEffect(() => {
    if(manageHospitals?.length > 0 && selectHospitalId) {
      const manageHospital = manageHospitals.find(x => x.id === selectHospitalId);
      if(manageHospital) {
        setSelectHospital(manageHospital);
      } else {
        setSelectHospital(null);
      }
    } else {
      setSelectHospital(null);
    }
  }, [selectHospitalId, manageHospitals ]);

  /* config 초기화 */
  React.useEffect(() => {
    if(selectHospital?.config) {
      setConfig(JSON.parse(selectHospital?.config));
    } else {
      setConfig({});
    }
  }, [selectHospital]);

  /* 1. 상담 전달 체크 항목 */
  const messagesConfigs = React.useMemo(() => {
    if(config && config?.consultant_messages) {
      return config?.consultant_messages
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
    console.log("config",config);
    if(config && config?.contractual_precaution ) {
      return config?.contractual_precaution
    } else {
      return {};
    }
  }, [config]);

  console.log("contractualPrecautionsConfig",contractualPrecautionsConfig);

  /* 병원 config 수정 수정 */
  const { mutate: updateHospitalConfig} = usePut([`updateHospitalConfig`,selectHospitalId], [], 0, 
    (data) => onSuccess(data), 
    (error) => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
  );
  const onSuccess = (data) => {
    if(data?.success) {
      queryClient.invalidateQueries({ queryKey: [`my-manage-hospital-list`] }); //요청 리스트 무효화하고 다시 조회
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
          consultant_messages: [...data]
        }
      ),
    }
    updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospitalId}`,body:body});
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
  updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospitalId}`,body:body});
}

/* 계약상 주의사항 관리 */
const updateContractualPrecautions = (data) => {
  console.log("updateContractualPrecautions",data);
  const body = {
    ...selectHospital,
    config: 
    JSON.stringify(
      {
        ...config,
        contractual_precaution: data
      }
    ),
  }
  console.log("ddd",body);
  updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospitalId}`,body:body});
}

  return  (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      <CardBody className='d-flex flex-row p-0 m-0'>   
        
        <div className='d-flex flex-column m-1'> 
          {/* 상당 전달 체크 사항 관리 */}
          <ListBoxItem title={"상담 전달사항 체크박스 관리"} datas={messagesConfigs} onUpdate={updateMessage}/>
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