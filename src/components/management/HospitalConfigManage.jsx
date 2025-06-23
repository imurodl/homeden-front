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
    // 백엔드가 인식하는 필드만 추출
    const body = {
      address1: selectHospital?.address1 || "",
      address2: selectHospital?.address2 || "",
      email: selectHospital?.email || "",
      facility_number: selectHospital?.facility_number || "",
      name: selectHospital?.name || "",
      phone_number: selectHospital?.phone_number || "",
      registration_file_id: selectHospital?.registration_file_id || null,
      registration_number: selectHospital?.registration_number || "",
      type: selectHospital?.type || 0,
      zip_code: selectHospital?.zip_code || "",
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
  // 백엔드가 인식하는 필드만 추출
  const body = {
    address1: selectHospital?.address1 || "",
    address2: selectHospital?.address2 || "",
    email: selectHospital?.email || "",
    facility_number: selectHospital?.facility_number || "",
    name: selectHospital?.name || "",
    phone_number: selectHospital?.phone_number || "",
    registration_file_id: selectHospital?.registration_file_id || null,
    registration_number: selectHospital?.registration_number || "",
    type: selectHospital?.type || 0,
    zip_code: selectHospital?.zip_code || "",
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
  // 백엔드가 인식하는 필드만 추출
  const body = {
    address1: selectHospital?.address1 || "",
    address2: selectHospital?.address2 || "",
    email: selectHospital?.email || "",
    facility_number: selectHospital?.facility_number || "",
    name: selectHospital?.name || "",
    phone_number: selectHospital?.phone_number || "",
    registration_file_id: selectHospital?.registration_file_id || null,
    registration_number: selectHospital?.registration_number || "",
    type: selectHospital?.type || 0,
    zip_code: selectHospital?.zip_code || "",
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
      
      <div className="hospital-config-container">
        <div className="intro-header">
          <h3 className="intro-title">의료기관 설정 관리</h3>
          <p className="intro-description">
            의료기관 설정에 필요한 다양한 항목을 관리합니다.
            진료 상담 정보와 계약 관련 내용을 효율적으로 관리하여 원활한 업무 처리를 지원합니다.
          </p>
        </div>

        <div className="config-layout">
          <div className="column-left"> 
            <div className="section-container">
              <h3 className="section-header">상담 전달사항 체크박스 관리</h3>
              <div className="section-content">
                <ListBoxItem title={""} datas={checkMessageConfigs} onUpdate={updateMessage}/>
              </div>
        </div> 

            <div className="section-container">
              <h3 className="section-header">상담 전달사항 상용구 관리</h3>
              <div className="section-content">
                <ListBoxItem title={""} datas={boilerplateConfigs} onUpdate={updateBoilerPlateMssage}/>
              </div>
            </div>
          </div>

          <div className="column-right"> 
            <div className="section-container">
              <h3 className="section-header">계약상 주의사항 관리</h3>
              <div className="section-content">
                <EditItem title={""} data={contractualPrecautionsConfig} onUpdate={updateContractualPrecautions}/>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>
        {`
          .hospital-config-container {
            padding: 10px;
            max-width: 100%;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          }
          
          .intro-header {
            margin-bottom: 20px;
            border-bottom: 1px solid #e6effd;
            padding-bottom: 16px;
          }
          
          .intro-title {
            font-size: 24px;
            font-weight: 600;
            color: #333;
            margin-bottom: 8px;
          }
          
          .intro-description {
            color: #666;
            font-size: 15px;
            line-height: 1.5;
          }
          
          .config-layout {
            display: flex;
            gap: 20px;
          }
          
          .column-left, .column-right {
            display: flex;
            flex-direction: column;
            gap: 20px;
          }
          
          .column-left {
            flex: 1;
          }
          
          .column-right {
            flex: 2;
          }
          
          .section-container {
            margin-bottom: 20px;
            background-color: #fff;
            border-radius: 12px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
            overflow: hidden;
            transition: all 0.3s ease;
          }
          
          .section-container:hover {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          }
          
          .section-header {
            background-color: #f0f7ff;
            color: #1976d2;
            padding: 16px 20px;
            margin: 0;
            font-size: 18px;
            font-weight: 600;
            border-left: 4px solid #1976d2;
          }
          
          .section-content {
            padding: 20px;
          }
          
          /* ListBoxItem과 EditItem 내부 스타일 조정 */
          .section-content .k-card {
            box-shadow: none;
            border: none;
          }
          
          /* ListBoxItem에서만 헤더 숨김 (EditItem 제외) */
          .column-left .section-content .k-card-header {
            display: none;
          }
          
          .section-content .k-card-body {
            padding: 0;
          }
          
          /* 반응형 디자인 */
          @media (max-width: 992px) {
            .config-layout {
              flex-direction: column;
            }
            
            .column-left, .column-right {
              width: 100%;
            }
          }
          
          @media (max-width: 768px) {
            .hospital-config-container {
              padding: 8px;
            }
            
            .section-header {
              padding: 12px 16px;
            }
            
            .section-content {
              padding: 16px;
            }
          }
        `}
      </style>
	  </>
  );
}