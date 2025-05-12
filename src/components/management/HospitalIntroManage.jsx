/**
 * HospitalIntroManage
 *-------------------------------------------------------------------------------------------
 * HospitalIntroManage 페이지
 * 
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import { useQueryClient } from '@tanstack/react-query';
 import {
   CardBody,
 } from "@progress/kendo-react-layout";
 
 import { 
   usePut,
   useSelectHospitalStore,useSelectHospitalIsAdminStore,
 } from 'libs';
 import { MessageDialog } from 'components/common/MessageDialog';
 import { EditItem } from './EditItem';
 
 
 /* 의료기관 소개 관리 */
 export const HospitalIntroManage = () => {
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
 
 
   /* 3. 의료기관 소개 관리 */
   const introductionConfig = React.useMemo(() => {
     if(config && config?.introduction ) {
       return config?.introduction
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
       setMsg({visible: true,title:"소개 수정",msg:"소개 수정에 성공했습니다",isSuccess:true});
       queryClient.invalidateQueries({ queryKey: [`my-manage-hospital-list`] }); //요청 리스트 무효화하고 다시 조회
       queryClient.invalidateQueries({ queryKey: [`my-linked-hospital-list`] }); //요청 리스트 무효화하고 다시 조회 (선택 의료기관 결정 요소)
      } else {
       setMsg({visible: true,title:"소개 수정",msg:data?.message});
     }
   } 
 
 /* config 수정 */
 const updateConfig = (data) => {
   const body = {
     ...selectHospital,
     config: 
     JSON.stringify(
       {
         ...config,
         introduction: data
       }
     ),
   }
   updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospital?.id}`,body:body});
 }
 
   return  (
     <>
       <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
       <CardBody className='d-flex flex-row p-0 m-0'>   
         
         <div className='m-1 mx-3'> 
           {/* 병원 소개 관리 */}
           <EditItem title={"병원 소개 관리"} data={introductionConfig} onUpdate={updateConfig}/>
         </div> 

       </CardBody>
 
     </>
   );
 }