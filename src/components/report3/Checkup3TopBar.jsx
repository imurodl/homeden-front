/**
 * Checkup3TopBar
 *-------------------------------------------------------------------------------------------
 * Checkup3TopBar 
 * 각 페이지 상단 표시 컴포넌트 (공통)
 * 상태에 따라 버튼 표시 및 이벤트 처리
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useNavigate } from "react-router-dom";
import { useQueryClient } from '@tanstack/react-query';
import { AppBar, AppBarSection, AppBarSpacer } from '@progress/kendo-react-layout';
import { SvgIcon } from '@progress/kendo-react-common';
import { chevronLeftIcon, chevronRightIcon, saveIcon, checkOutlineIcon, envelopIcon} from '@progress/kendo-svg-icons';
import { Button } from '@progress/kendo-react-buttons';
import { Avatar } from '@progress/kendo-react-layout';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { MessageDialog } from 'components/common/MessageDialog';

import { 
  usePut,
  getFormatDate,
  BadgeSpan
} from 'libs';
import { 
  checkupStatusDef, 
  consultantStatusDef, 
  treatmentStatusDef, treatmentStatusArray,
  paymentStatusDef,  paymentStatusArray
} from 'data/defineDatas';


export const Checkup3TopBar = (props) => {
  const {reportData, onSave, step} = props;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});



  /* 검진 상태 수정  */
  const { mutate: updateCheckup3ReportStatus} = usePut([`updateCheckup3ReportStatus`], [], 0, 
    (data) => {
      if(data?.success) {
        queryClient.invalidateQueries({ queryKey: [`getcheckup3Report`] }); //요청 리스트 무효화하고 다시 조회
        setMsg({visible: true,title:"검진 상태 변경",msg:"검진 상태 변경 완료",isSuccess:true});
      } else {
        setMsg({visible: true,title:"검진 상태 변경",msg:data?.message});
      }   
    }, 
    (error) => setMsg({visible: true, title:`검진 변경`,msg:`검진 상태 변경에 실패했습니다`})
  );

  /* 상담 데이터 수정  */
  const { mutate: updateCheckup3Consultant} = usePut([`updateCheckup3Consultant`], [], 0, 
  (data) => {
    if(data?.success && data?.code === "0000") {
      navigate(`/main/Checkup3Consultant/${reportData?.id}`);
    } else {
      setMsg({visible: true,title:"항목 수정",msg:data?.message});
    }  
  },  
  (error) => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
  );

  /* 상담 상태 수정  */
  const { mutate: updateCheckup3ConsultantStatus} = usePut([`updateCheckup3ConsultantStatus`], [], 0, 
    (data) => {
      if(data?.success) {
        queryClient.invalidateQueries({ queryKey: [`getcheckup3Report`] }); //요청 리스트 무효화하고 다시 조회
        setMsg({visible: true,title:"상담 상태 변경",msg:"상담 상태 변경 완료",isSuccess:true});
        navigate(`/main/checkup3consultant/${reportData?.id}`);
      } else {
        setMsg({visible: true,title:"상담 상태 변경",msg:data?.message});
      }   
    }, 
    (error) => setMsg({visible: true, title:`상담 상태 변경`,msg:`상담 상태 변경에 실패했습니다`})
  );

  /* 치료 상태 수정  */
  const { mutate: updateCheckup3TreatmentStatus} = usePut([`updateCheckup3TreatmentStatus`], [], 0, 
    (data) => {
      if(data?.success) {
        queryClient.invalidateQueries({ queryKey: [`getcheckup3Report`] }); //요청 리스트 무효화하고 다시 조회
        setMsg({visible: true,title:"치료 상태 변경",msg:"치료 상태 변경 완료",isSuccess:true});
        navigate(`/main/checkup3consultant/${reportData?.id}`);
      } else {
        setMsg({visible: true,title:"치료 상태 변경",msg:data?.message});
      }   
    }, 
    (error) => setMsg({visible: true, title:`치료 상태 변경`,msg:`치료 상태 변경에 실패했습니다`})
  );

  /* 수납 상태 수정  */
  const { mutate: updateCheckup3PaymentStatus} = usePut([`updateCheckup3PaymentStatus`], [], 0, 
    (data) => {
      if(data?.success) {
        queryClient.invalidateQueries({ queryKey: [`getcheckup3Report`] }); //요청 리스트 무효화하고 다시 조회
        setMsg({visible: true,title:"수납 상태 변경",msg:"수납 상태 변경 완료",isSuccess:true});
        navigate(`/main/checkup3consultant/${reportData?.id}`);
      } else {
        setMsg({visible: true,title:"수납 상태 변경",msg:data?.message});
      }   
    }, 
    (error) => setMsg({visible: true, title:`수납 상태 변경`,msg:`수납 상태 변경에 실패했습니다`})
  );
  

  /* 검진 치료계획 페이지 이동 */
  const goTreatmentPlan = () => {

    if(!reportData?.treatment_plan) {
      setMsg({visible: true,title:"치료계획",msg:"치료계획이 없습니다. 저장 후 이동해주세요."});
    } else {
      navigate(`/main/checkup3treatmentplan/${reportData?.id}`)
    }
  }

  /**
   * 상담 페이지 이동 (상담상태 변경)
   * 검진 완료 상태에서 상담 데이터가 없으면 상담 데이터 추가
   */
  const goCheckup3Consultant = () => {
    //검진 완료 상태에서 상담 데이터가 없으면 상담 데이터 추가
    if(reportData?.checkup_status === 2 && (!reportData?.consultant_status || reportData?.consultant_status === 0)) {
      /* 상담 데이터 추가(빈항목) */
      const body = {
        agree_contract: 0,
        consultant_memo: '',
        contractual_precautions: '',
        documents: null,
        consultant_status: 1, //상담대기 -> 상담중
        payment_status: 0,
        treatment_status: 0,
        treatment_plan_final_price: 0,
        treatment_plan_final: null,
      }

      updateCheckup3Consultant({url:`/v1/dentist/checkup3-report/report/consultant/${reportData?.id}`,body:body});
     } else {
      
     navigate(`/main/checkup3consultant/${reportData?.id}`)
    }
  }


  /* 검진 완료 (검진상태 변경) 검진중 -> 검진완료 */
  const checkupComplete = () => {
    if(reportData?.checkup_status === 1) {
      updateCheckup3ReportStatus({url:`/v1/dentist/checkup3-report/report/checkup-status/${reportData?.id}`,body:{ checkup_status: 2}}); //검진중 -> 검진완료
    } 
  }
  /* 치료상태 변경 */
  const changeTreatmentStatus = (e) => {
    if(reportData?.consultant_status === 2) {
      updateCheckup3TreatmentStatus({url:`/v1/dentist/checkup3-report/report/treatment-status/${reportData?.id}`,body:{ treatment_status: e.value.key}});
    } else {
      setMsg({visible: true,title:"치료 상태 변경",msg:"상담 상태가 완료되지 않았습니다."});
    }
    
  }

  /* 수납상태 변경 */
  const changePaymentStatus = (e) => {
    if(reportData?.consultant_status === 2) {
      updateCheckup3PaymentStatus({url:`/v1/dentist/checkup3-report/report/payment-status/${reportData?.id}`,body:{ payment_status: e.value.key}});
    } else {
      setMsg({visible: true,title:"수납 상태 변경",msg:"상담 상태가 완료되지 않았습니다."});
    }
  }

  return  (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <AppBar className='w-100' themeColor="inherit" positionMode={`static`} style={{height:"auto",boxShadow:"none"}}>
        <AppBarSection>
          <h1 className="title"><b> ID:{reportData?.id}</b></h1>
        </AppBarSection>
        {/* 목록 버튼 */}
        <AppBarSection style={{width: `300px`}}>
          <Button className='mr-2' type="button" themeColor={'primary'} fillMode={'outline'} startIcon={<SvgIcon icon={chevronLeftIcon} />} onClick={()=>navigate("/main/inhospitalcheckup")}>
          목록
          </Button>
          {
            /* 이전 단계 이동 버튼 표시 */
            (step === "treatmentplan") ? (
              /* 치료계획 페이지이면 (검진수정) 버튼 표시 */
              <Button className='ml-2' type="button" themeColor={'primary'} fillMode={'outline'} startIcon={<SvgIcon icon={chevronLeftIcon} />} onClick={()=>navigate(`/main/checkup3report/${reportData?.id}`)}>
                검진수정
              </Button>
            ) : (step === "consultant") ? (
              /* 상담 페이지이면 (치료계획수정) 버튼 표시 */
              <Button className='ml-2' type="button" themeColor={'primary'} fillMode={'outline'} startIcon={<SvgIcon icon={chevronLeftIcon} />} onClick={()=>navigate(`/main/checkup3treatmentplan/${reportData?.id}`)}>
                치료계획수정
              </Button>
            ) : null
          }
        </AppBarSection>

      
        {/* 페이지 제목 표시 */}
        <AppBarSection>
          <h1 className="title">
            <b>
              {
              (step === "checkup") ? `검진 (${checkupStatusDef[reportData?.checkup_status]})`:
              (step === "treatmentplan") ? `치료계획 (${checkupStatusDef[reportData?.checkup_status]})`:
              (step === "consultant") ? `상담 (${consultantStatusDef[reportData?.consultant_status]})`:""
              }
          </b>
          </h1>
        </AppBarSection>

        {/* 환자 정보 */}
        <AppBarSection>
          <Button style={{cursor:"default"}} type="button" themeColor={'base'} fillMode={'outline'}  >
          {`${reportData?.patient_name??""} / ${getFormatDate(reportData?.checkup_date,"yyyy.MM.dd")}`}
          </Button>
        </AppBarSection>

        <AppBarSpacer style={{width: 4}} />
        {/* 담당의사 */}
        <AppBarSection>
          <BadgeSpan colorStyle={{ backgroundColor: '#a1c3f5', color: '#000000' }} >
            <Avatar 
              style={{width:"30px",height:"30px"}} 
              type="image"
              rounded={'full'}
              fillMode={'outline'}
              border={true}
            >
              <img src={`${process.env.PUBLIC_URL}/front_resource/svg-icons/dentist_avatar.svg`} alt="담당의사" style={{width:"35px",height:"35px"}} />
            </Avatar>
            <span className='mr-2'>{`${reportData?.dentist_name??""}`}</span>
          </BadgeSpan>
        </AppBarSection>

        <AppBarSpacer style={{width: 4}} />

        {/* 상담자 */}
        <AppBarSection>
          <BadgeSpan colorStyle={{ backgroundColor: '#f6d8f7', color: '#000000' }} >
            <Avatar 
              style={{width:"30px",height:"30px"}} 
              type="image"
              rounded={'full'}
              fillMode={'outline'}
              border={true}
            >
              <img src={`${process.env.PUBLIC_URL}/front_resource/svg-icons/staff_avatar.svg`} alt="상담자" style={{width:"35px",height:"35px"}} />
            </Avatar>
            <span className='ml-2'>{`${reportData?.consultant_name??""}`}</span>
          </BadgeSpan>
        </AppBarSection>

        <AppBarSpacer />

        {/* 저장 버튼 */}
        <AppBarSection>
          <Button className='mr-2' type="button" themeColor={'primary'} fillMode={'solid'} endIcon={<SvgIcon icon={saveIcon} />} onClick={()=>onSave()}>
            저장
          </Button>
        </AppBarSection>	


        {/* 다음 단계 이동 버튼 표시 */}
        <AppBarSection>
        { 
          (step === "checkup") ? (
            /* 검진 페이지이면 (치료계획설정) 버튼 표시 */
            <Button type="button" themeColor={'success'} fillMode={'solid'} endIcon={<SvgIcon icon={chevronRightIcon} />} onClick={goTreatmentPlan}>
              치료계획설정 
            </Button>
          ) : (step === "treatmentplan") ? (
            /* 치료계획 페이지이면 (검진완료 or 상담하기) 버튼 표시 */
            <>
            {
              (reportData?.checkup_status === 1) ? ( //검진중 -> 검진완료 처리
                <Button type="button" themeColor={'success'} fillMode={'solid'} endIcon={<SvgIcon icon={checkOutlineIcon} />} onClick={checkupComplete}>
                  검진완료
                </Button>
              ) : (reportData?.checkup_status === 2) ? (//검진완료 -> 상담페이지 이동
                <Button type="button" themeColor={'success'} fillMode={'solid'} endIcon={<SvgIcon icon={chevronRightIcon} />} onClick={goCheckup3Consultant}>
                  상담하기
                </Button>
              ) : null
            }
            </>
            ) : null
        }
        </AppBarSection>

        {/* 상담 페이지 전용 버튼 표시 */}
        { (step === "consultant") && (
          <>
            {(reportData?.consultant_status === 2) && (
              <AppBarSection>
               <span style={{marginRight:`var(--kendo-spacing-2)`}}>치료상태</span>
                <DropDownList
                style={{width:"130px"}}
                  textField={'value'}
                  dataItemKey={'key'}
                  data={treatmentStatusArray || []}
                  value={{key:reportData?.treatment_status, value:treatmentStatusDef[reportData?.treatment_status]}}
                  onChange={changeTreatmentStatus}
                />				
              </AppBarSection>   
            )}
            {(reportData?.consultant_status === 2) && (
              <AppBarSection>
                <span style={{marginRight:`var(--kendo-spacing-2)`}}>수납상태</span>
                <DropDownList
                  style={{width:"130px"}}
                  textField={'value'}
                  dataItemKey={'key'}
                  data={paymentStatusArray || []}
                  value={{key:reportData?.payment_status, value:paymentStatusDef[reportData?.payment_status]}}
                  onChange={changePaymentStatus}
                />				
              </AppBarSection>
            )}
            {(reportData?.consultant_status === 2) && (
              <AppBarSection>
                <Button type="button" themeColor={'error'} fillMode={'solid'} startIcon={<SvgIcon icon={envelopIcon} />} onClick={()=>{
                  alert("계약서 전송 구현 필요");
                }}>
                계약서 전송
               </Button>              
              </AppBarSection>
            )}
              



       


          </>
        )}


      </AppBar>
    </>
  );
}