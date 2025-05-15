/**
 * Checkup3Consultant
 *-------------------------------------------------------------------------------------------
 * Checkup3Consultant 페이지 (원내검진 상담)
 *  주 변경 데이터 : checkup3_consultant 테이블
 *  원내검진 서비스는 의료기관에 소속이면 사용 가능 (관리자 권한 없음)
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useParams } from "react-router-dom";

import {
  Card,
  CardHeader,
  CardBody,
} from "@progress/kendo-react-layout";
import { Splitter } from "@progress/kendo-react-layout";
import { useQueryClient } from '@tanstack/react-query';
import { MessageDialog } from 'components/common/MessageDialog';
import { 
  useGet,usePut,
  useLoginInfoStore, useSelectHospitalStore, useSelectHospitalIsLinkedStore, 
  FullLoading, 
  getFormatDate,
  isEmptyObject
} from 'libs';

import { Checkup3DrawBoard } from 'components/report3/Checkup3DrawBoard'
import { ConsultantEditPanel } from 'components/report3/ConsultantEditPanel'
import { Checkup3TopBar } from 'components/report3/Checkup3TopBar'
import { 
  useCheckup3DataStore,
  usePanelSizeChageStore, 
  useTreatmentItemListStore,
  useTreatmentOptionListStore
 } from 'components/report3/useCheckup3Stores'



/* 프레임 판넬  (좌:우) - 4:6 비율 */
const FRAME_PANE = [
	{ size: "40%", collapsible: true,resizable: false},
  { },
];

/* 이미지 판넬  (상:하) - 하:리스트 고정사이즈 높이 */
const IMAGE_PANE = [
  {},
	{ size: '150px', collapsible: false, resizable: false}
];

const IMAGE_PANEL_HEIGHT = "600px";

/**
 * 원내 검진 데이터 확인
 * 1. additional_image 추가 (체크업 이미지 추가)
 * 2. checkup_image, ai_report 확인
 * 3. checkup_status - 1: 검진중
 */

export const Checkup3Consultant = () => {
  const {reportId} = useParams();
  const queryClient = useQueryClient();
  const {loginInfo} = useLoginInfoStore();            		                    //로그인정보
  const {selectHospital} = useSelectHospitalStore();	                        //선택 작업 의료기관
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();	        //선택 작업 의료기관의 소속 여부
  const {checkup3Data, setCheckup3Data} = useCheckup3DataStore();             //작업 원내검진 데이터
  const {bChangeSizeToggle, setChangeSizeToggle} = usePanelSizeChageStore();  //이미지에 사이즈에 영향을 주는 모든 크기 변경 토글
  const {setTreatmentItemList} = useTreatmentItemListStore();                 //치료 항목 리스트
  const {setTreatmentOptionList} = useTreatmentOptionListStore();             //치료 옵션 리스트

  const [msg, setMsg] = React.useState({visible:false});
  const [splitterPanes, setSplitterPanes] =  React.useState(FRAME_PANE);      //프레임 판넬
  const [imageList, setImageList] = React.useState([]);



	const onSplitterChange = (event) => {
    setSplitterPanes(event.newState);
    setChangeSizeToggle(!bChangeSizeToggle);
	};

  /* 윈도우 크기 변경 이벤트 처리 */
  React.useLayoutEffect(() => {
    let timeoutId;
    const handleResize = () => {
      // 이전 타이머가 있다면 취소
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      // 500ms 후에 실행되도록 타이머 설정
      timeoutId = setTimeout(() => {
        setChangeSizeToggle(!bChangeSizeToggle);
      }, 500);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      // 컴포넌트 언마운트 시 타이머 정리
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [bChangeSizeToggle, setChangeSizeToggle]);


  /* 검진데이터 조회 */
  const { data, isLoading } = useGet(`/v1/dentist/checkup3-report/report/${reportId}`,[`getcheckup3Report`,reportId],0,true,false);
  const reportData = React.useMemo( 
  () => {
    if(!data) {
      return {};
    } 

    if(data?.success) {
      if(data?.code === "0000" && data?.data) {      
        const {additional_image,ai_report,checkup_image,checkup_result,consultant_messages,treatment_plan,treatment_plan_final,contractual_precautions,documents,  ...rest } =  data?.data;
        const newData = {
            ...rest, 
            additional_image: (additional_image === "" || !additional_image) ? [] : JSON.parse(additional_image),
            ai_report: (ai_report === "" || !ai_report) ? {} : JSON.parse(ai_report),
            checkup_image: (checkup_image === "" || !checkup_image) ? {} : JSON.parse(checkup_image),
            checkup_result: (checkup_result === "" || !checkup_result) ? {} : JSON.parse(checkup_result),
            consultant_messages: 
              (consultant_messages === "" || !consultant_messages) ? {consultant_check_items:[],consultant_boilerplate_texts:[]} 
              : JSON.parse(consultant_messages),
            contractual_precautions: (contractual_precautions === "" || !contractual_precautions) ? {} : JSON.parse(contractual_precautions),
            documents: (documents === "" || !documents) ? [] : JSON.parse(documents),
            treatment_plan: (treatment_plan === "" || !treatment_plan) ? [] : JSON.parse(treatment_plan),
            treatment_plan_final: (treatment_plan_final === "" || !treatment_plan_final) ? [] : JSON.parse(treatment_plan_final),
            updated: getFormatDate(rest?.updated,"yyyy/MM/dd"),
            created:getFormatDate(rest?.created,"yyyy/MM/dd"),
        }
        return {...newData};
      } else {
        setMsg({visible: true,title:"검진 데이터 조회",msg:data?.message});
      }
    }
    return {};
     
  }, [data]);

  /* 아이템 항목 수정  */
  const { mutate: updateCheckup3Consultant} = usePut([`updateCheckup3Consultant`], [], 0, 
    (data) => onSuccess(data), 
    (error) => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
  );
  const onSuccess = (data) => {
    if(data?.success) {
      setMsg({visible: true,title:"항목 수정",msg:"항목 수정에 성공했습니다", isSuccess:true});
      queryClient.invalidateQueries({ queryKey: [`getcheckup3Report`] }); //요청 리스트 무효화하고 다시 조회
    } else {
      setMsg({visible: true,title:"항목 수정",msg:data?.message});
    }
  }

  /* 치료 항목 조회 */
  const { data: data1, isLoading: isLoading1 } = useGet(`/v1/dentist/checkup-report3/hospital-treatment-item/list/${selectHospital?.id}`,[`treatmentitemlist`,selectHospital?.id],0,true,false);
  const totalItemList = React.useMemo( 
    () => {
      if(!data1) {
        return [];
      }
      if(data1?.success) {
        if(data1?.code === "0000" && data1?.data) {   
          return data1?.data.map((data,index) => {
            return {
            ...data, 
            id: index,
            //video_info: (data?.video_info === "" || !data?.video_info) ? [] : JSON.parse(data?.video_info),
            image_info: (data?.image_info === "" || !data?.image_info) ? [] : JSON.parse(data?.image_info),
            info: (data?.info === "" || !data?.info) ? {} : JSON.parse(data?.info),
            updated: getFormatDate(data?.updated,"yyyy/MM/dd"),
            created:getFormatDate(data?.created,"yyyy/MM/dd"),
            //options: getOptions(data?.code)
          }
        });
      } else {
        setMsg({visible: true,title:"치료 항목 조회",msg:data1?.message});
      }
    }
    return [];
  }, [data1]);

  
  /* 치료 옵션 조회 */
  const { data: data2, isLoading: isLoading2 } = useGet(`/v1/dentist/checkup-report3/hospital-treatment-option/list/${selectHospital?.id}`,[`treatmentoptionlist`,selectHospital?.id],0,true,false);
  const totalOptionList = React.useMemo( 
    () => {
      if(!data2) {
        return [];
      }
      if(data2?.success) {
        if(data2?.code === "0000" && data2?.data) {   
          return data2?.data.map((data,index) => {
            return {
            ...data, 
            id: index,
            //video_info: (data?.video_info === "" || !data?.video_info) ? [] : JSON.parse(data?.video_info),
            image_info: (data?.image_info === "" || !data?.image_info) ? [] : JSON.parse(data?.image_info),
            info: (data?.info === "" || !data?.info) ? {} : JSON.parse(data?.info),
            updated: getFormatDate(data?.updated,"yyyy/MM/dd"),
            created:getFormatDate(data?.created,"yyyy/MM/dd"),
          }
        });
      } else {
        setMsg({visible: true,title:"치료 옵션 조회",msg:data2?.message});
      }
    }
    return [];
  }, [data2]);

  React.useEffect(() => {
    setTreatmentItemList(totalItemList);
  }, [totalItemList]);

  React.useEffect(() => {
    setTreatmentOptionList(totalOptionList);
  }, [totalOptionList]);


  /**
   * 초기 데이터 가공 및 권한 체크
   * treatment_plan_final이 빈경우  treatment_plan 적용
   * select 항목 체크 없으면 기본값 1 적용
   * 권한 체크 (검진중인 의사만 수정 가능)
   */
  /* 작업 원내검진 데이터 */
  React.useEffect(()=>{

    if(!isEmptyObject(reportData)) {
      let newReportData = {...reportData};    

      // treatment_plan_final가 빈경우 treatment_plan으로 설정
      if(!newReportData?.treatment_plan_final || isEmptyObject(newReportData?.treatment_plan_final) || newReportData?.treatment_plan_final?.length === 0 ) {
        newReportData.treatment_plan_final = newReportData?.treatment_plan.map(item => ({
          ...item,
          option_code: item?.option_code || '',
          option_name: item?.option_name || '',
          price: item?.price || 0,
          select: 1,
        }));
      }

      // 옵션 빈경우 기본옵션 적용
      newReportData.treatment_plan_final = newReportData?.treatment_plan_final.map(item => {
        // option_code와 option_name이 모두 존재하면 기존값 유지
        if(item?.option_code && item?.option_code !== "" && item?.option_name && item?.option_name !== "") {
          return item;
        }
        // option_code나 option_name이 없는 경우에만 기본값 설정
        const treatmentItem = totalItemList.find(titem => titem?.code === item?.code);
        if(treatmentItem?.default_option_code) {
          const treatmentOption = totalOptionList.find(oitem => oitem?.code === treatmentItem?.default_option_code);
        
          if(treatmentOption) {
            return {
              ...item,
              option_code: treatmentOption?.code,
              option_name: treatmentOption?.name,
              price: treatmentOption?.price,
            };
          }
        }

        return item;
      });

      
      // select항목체크해서 없으면 기본값 1 저장
      if(newReportData?.treatment_plan_final && !isEmptyObject(newReportData?.treatment_plan_final) && newReportData?.treatment_plan_final?.length > 0) {
        newReportData.treatment_plan_final = newReportData?.treatment_plan_final.map(item => ({
          ...item,
          select: (item?.select === undefined || item?.select === null) ? 1 : item?.select,
        }));
      }

     
      setCheckup3Data(newReportData);
    }
  },[reportData, loginInfo, totalItemList, totalOptionList]);

  /* 체크업 이미지 리스트 만들기 */
  const convertCheckupImageList = (data) => {
    const checupImageList = Object.entries(data?.checkup_image??{})
      .filter(([_, value]) => value && Object.keys(value).length > 0)
      .map(([key, value]) => ({
        file_id: value?.file_id ?? 0,
        filename: key,
        size: value?.size ?? "",
        file_url: value?.file_url ?? "",
        image_type: "notEmpty"
      }));
    //체크업 이미지 리스트에 추가 이미지 리스트 추가
    if(data?.additional_image && data?.additional_image?.length > 0) {
      return checupImageList.concat(data?.additional_image);
    } else {
      return checupImageList;
    }
  }

  /* 체크업 이미지 리스트 만들기 */
  React.useEffect(()=>{
    setImageList(convertCheckupImageList(checkup3Data));
  },[checkup3Data?.checkup_image, checkup3Data?.additional_image]);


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
      const body = {
        agree_contract: checkup3Data?.agree_contract??0,
        consultant_memo: checkup3Data?.consultant_memo??'',
        contractual_precautions: isEmptyObject(checkup3Data?.contractual_precautions)? null : JSON.stringify(checkup3Data?.contractual_precautions),
        documents: isEmptyObject(checkup3Data?.documents) ? null : JSON.stringify(checkup3Data?.documents),
        consultant_status: checkup3Data?.consultant_status === 0 ? 1 : checkup3Data?.consultant_status,
        payment_status: checkup3Data?.payment_status??0,
        treatment_status: checkup3Data?.treatment_status??0,
        treatment_plan_final_price: checkup3Data?.treatment_plan_final_price?? 0,
        treatment_plan_final: isEmptyObject(checkup3Data?.treatment_plan_final) ? null : JSON.stringify(checkup3Data?.treatment_plan_final),
      }


      updateCheckup3Consultant({url:`/v1/dentist/checkup3-report/report/consultant/${checkup3Data?.id}`,body:body});
    }
	
  },[checkup3Data]);
  


  if (isLoading || isLoading1 || isLoading2) {return (<FullLoading />)} 
  return  (
    <>
     <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <Card className='treatment-card' style={{margin: '15px', padding: '10px', display: 'flex', flex: 1}}>
      <CardHeader className='p-0'>
      { (selectHospitalIsLinked) &&
        <Checkup3TopBar reportData={checkup3Data} step={"consultant"} onSave={onSave}/> 
      }
      </CardHeader>		

      <CardBody className='p-0 d-flex flex-wrap justify-content-start flex-wrap'>    
      { (selectHospitalIsLinked) ? 
      (
        <>
          <Splitter
            style={{ width: "100%", height: "auto"}}
            panes={splitterPanes}
            onChange={onSplitterChange}
          >
            {/* 왼쪽 ai데이터 포함 이미지 판넬 */}
            <Checkup3DrawBoard 
              panes={IMAGE_PANE} 
              panelOrientation={"vertical"} 
              drawEditMode={false} 
              imageListEditMode={false} 
              showZoomEnable={false}
              images={imageList}
              data={checkup3Data?.checkup_result??{}} 
              boardWidth={"100%"} 
              boardHeight={IMAGE_PANEL_HEIGHT}
              imageSizeHeightBase={true} //높이기준
              drawDataMode={true}
            />
            {/* 오른쪽 치료계획 판넬 */}
            <ConsultantEditPanel width={"100%"} height={"100%"} />
          </Splitter> 
        </>
      ) : (
          <div>
            <h4>권한이 없습니다.</h4>
          </div>
      )}
      </CardBody>
      
      </Card>
     
    </>
  );
}