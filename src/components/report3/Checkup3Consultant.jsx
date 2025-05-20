import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { 
  usePut, 
  useLoginInfoStore,
  isEmptyObject
} from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';

/**
   * 검진 저장 로직
   * treatment_plan_final, consultant_memo수정
   * contractual_precautions, documents 수정
   * consultant_status, payment_status, treatment_status 수정
   * treatment_plan_final_price 수정
   * 
   */
  const onSave = React.useCallback(() => {
    if(checkup3Data) {
      // 최종가격이 0이거나 없는 경우 알림 표시
      if (checkup3Data?.treatment_plan_final_price === 0 || 
          checkup3Data?.treatment_plan_final_price === null || 
          checkup3Data?.treatment_plan_final_price === undefined) {
        setMsg({
          visible: true, 
          title: "최종가격 확인", 
          msg: "최종가격이 입력되지 않았습니다. 계속 진행하시겠습니까?",
          isConfirm: true,
          onOk: () => saveConsultantData(0) // 0으로 설정하고 저장 진행
        });
        return;
      }
      
      // 정상적인 경우 바로 저장 진행
      saveConsultantData(checkup3Data?.treatment_plan_final_price);
    }
  },[checkup3Data, setCheckup3Data]);

  /* 동의여부 상태 수정 API */
  const { mutate: updateAgreeStatus} = usePut([`updateAgreeStatus`], [], 0, 
    (data) => {
      if(data?.success && data?.code === "0000") {
        // 동의여부 업데이트에 성공한 경우 다른 로직 없이 조용히 성공 처리
      } else {
        console.error("동의여부 상태 업데이트 실패:", data?.message);
      }  
    },  
    (error) => console.error("동의여부 상태 업데이트 실패:", error?.message)
  );

  // 상담 데이터 저장 함수 분리 (코드 재사용성 향상)
  const saveConsultantData = (finalPrice) => {
    if(!checkup3Data) return;
    
    // 동의여부 자동 계산
    // 전체합계와 선택합계 계산
    const calculateTotalPrice = (items) => {
      if(items) {
        return items.reduce((acc, item) => acc + (item?.price || 0), 0) || 0;
      }
      return 0;
    };
    
    const calculateSelectedPrice = (items) => {
      if(items) {
        return items.reduce((acc, item) => acc + ((item?.price || 0) * (Number(item?.select) || 0)), 0) || 0;
      }
      return 0;
    };
    
    const totalPrice = calculateTotalPrice(checkup3Data?.treatment_plan_final);
    const selectedPrice = calculateSelectedPrice(checkup3Data?.treatment_plan_final);
    
    // 동의여부 결정
    let agreeStatusValue = 0; // 기본값: 미동의
    
    if (selectedPrice > 0) {
      if (totalPrice === selectedPrice) {
        agreeStatusValue = 2; // 전체동의
      } else {
        agreeStatusValue = 1; // 부분동의
      }
    } else {
      agreeStatusValue = 0; // 선택합계가 0이면 미동의
    }
    
    // agree_status 업데이트 (별도 API 호출)
    updateAgreeStatus({
      url: `/v1/dentist/checkup3-report/report/agree-status/${checkup3Data?.id}`, 
      body: { agree_status: agreeStatusValue }
    });
    
    // 상태 업데이트 (UI에 즉시 반영)
    setCheckup3Data({...checkup3Data, agree_status: agreeStatusValue});
    
    // 현재 로그인한 사용자의 정보를 상담사로 설정 (이미 설정되어 있지 않은 경우)
    const consultantId = checkup3Data?.consultant_id || loginInfo?.id;
    const consultantName = checkup3Data?.consultant_name || loginInfo?.name;
    
    const body = {
      // agree_contract는 더 이상 웹에서 업데이트하지 않음
      consultant_memo: checkup3Data?.consultant_memo??'',
      contractual_precautions: isEmptyObject(checkup3Data?.contractual_precautions)? null : JSON.stringify(checkup3Data?.contractual_precautions),
      documents: isEmptyObject(checkup3Data?.documents) ? null : JSON.stringify(checkup3Data?.documents),
      consultant_status: checkup3Data?.consultant_status === 0 ? 1 : checkup3Data?.consultant_status,
      payment_status: checkup3Data?.payment_status??0,
      treatment_status: checkup3Data?.treatment_status??0,
      treatment_plan_final_price: finalPrice, // 매개변수로 전달된 값 사용 (항상 숫자로 보장)
      treatment_plan_final: isEmptyObject(checkup3Data?.treatment_plan_final) ? null : JSON.stringify(checkup3Data?.treatment_plan_final),
      consultant_id: consultantId,
      consultant_name: consultantName
    }

    updateCheckup3Consultant({url:`/v1/dentist/checkup3-report/report/consultant/${checkup3Data?.id}`, body:body});
  };

  /* 상담 데이터 수정 API */
  const { mutate: updateCheckup3Consultant} = usePut([`updateCheckup3Consultant`], [], 0, 
    (data) => {
      if(data?.success) {
        // 목록 화면과 현재 데이터 모두 갱신
        queryClient.invalidateQueries({ queryKey: [`getcheckup3Report`] });
        queryClient.invalidateQueries({ queryKey: [`getcheckup3ReportSummary`] });
        queryClient.invalidateQueries({ queryKey: [`getcheckup3ReportSummary`, selectHospital?.id] });
        
        const agreeStatusText = checkup3Data?.agree_status === 0 ? "미동의" : 
                               checkup3Data?.agree_status === 1 ? "부분동의" : "전체동의";
        
        setMsg({
          visible: true, 
          title: "저장 성공", 
          msg: `상담 정보가 저장되었습니다. 동의여부는 ${agreeStatusText}입니다.`, 
          isSuccess: true
        });
      } else {
        setMsg({visible: true, title:"저장 실패", msg:data?.message || "저장에 실패했습니다."});
      }
    }, 
    (error) => setMsg({visible: true, title:`저장 실패`, msg:`저장에 실패했습니다.`})
  ); 