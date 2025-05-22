/**
 * Checkup3Report
 *-------------------------------------------------------------------------------------------
 * Checkup3Report 페이지 (원내검진 치료 계획 )
 * 주 변경 데이터 : treatment_plan, consultant_messages (checkup_result 테이블)
* 원내검진 서비스는 의료기관에 소속이면 사용 가능 (관리자 권한 없음)
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import Enumerable from 'linq';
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
import { TreatmentPlanEditPanel } from 'components/report3/TreatmentPlanEditPanel'
import { Checkup3TopBar } from 'components/report3/Checkup3TopBar'
import { 
  useCheckup3DataStore,
  usePanelSizeChageStore, 
  useTreatmentItemListStore
 } from 'components/report3/useCheckup3Stores'
import { DRAW_INFO_ITEMS } from 'data/defineDatas';


/* 프레임 판넬  (좌:우) - 3:7 비율 */
const FRAME_PANE = [
  { size: "35%", collapsible: true, resizable: true, min: "300px" },
  { min: "400px" }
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

export const Checkup3TreatmentPlan = () => {
  const {reportId} = useParams();
  const queryClient = useQueryClient();
  const {loginInfo} = useLoginInfoStore();            		                    //로그인정보
  const {selectHospital} = useSelectHospitalStore();	                        //선택 작업 의료기관
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();	        //선택 작업 의료기관의 소속 여부
  const {checkup3Data, setCheckup3Data} = useCheckup3DataStore();             //작업 원내검진 데이터
  const {bChangeSizeToggle, setChangeSizeToggle} = usePanelSizeChageStore();  //이미지에 사이즈에 영향을 주는 모든 크기 변경 토글
  const {setTreatmentItemList} = useTreatmentItemListStore();                 //치료 항목 리스트

  const [isOpenPermission, setIsOpenPermission] = React.useState(true);
  const [msg, setMsg] = React.useState({visible:false});
  const [splitterPanes, setSplitterPanes] =  React.useState(FRAME_PANE);      //프레임 판넬
  const [imageList, setImageList] = React.useState([]);
  const [isMobile, setIsMobile] = React.useState(false);
  const [isTablet, setIsTablet] = React.useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = React.useState(false);    // 저장되지 않은 변경사항 상태
  const [originalTreatmentPlan, setOriginalTreatmentPlan] = React.useState(null); // 초기 불러온 데이터 저장
  const [hasMissingToothSelection, setHasMissingToothSelection] = React.useState(false); // 치식 선택 미완료 상태
  const [imageWarnings, setImageWarnings] = React.useState({});  // 이미지별 경고 상태 저장

	const onSplitterChange = (event) => {
    setSplitterPanes(event.newState);
    setChangeSizeToggle(!bChangeSizeToggle);
	};

  /* 윈도우 크기 변경 이벤트 처리 */
  React.useLayoutEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 576);
      setIsTablet(width > 576 && width <= 992);
      // setChangeSizeToggle(!bChangeSizeToggle); // 무한 루프 발생 원인 제거
    };

    let timeoutId;
    const debouncedHandleResize = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(handleResize, 300);
    };

    // 초기 실행
    handleResize();
    
    window.addEventListener('resize', debouncedHandleResize);
    return () => {
      window.removeEventListener('resize', debouncedHandleResize);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, []); // 의존성 배열 비우기

  // 화면 크기 변경을 위한 별도의 이벤트 처리기
  React.useEffect(() => {
    const handleResizeToggle = () => {
      setChangeSizeToggle(prev => !prev);
    };
    
    let timeoutId;
    const debouncedResizeToggle = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(handleResizeToggle, 500);
    };
    
    window.addEventListener('resize', debouncedResizeToggle);
    return () => {
      window.removeEventListener('resize', debouncedResizeToggle);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [setChangeSizeToggle]);



  /* 검진데이터 조회 */
  const { data, isLoading } = useGet(`/v1/dentist/checkup3-report/report/${reportId}`,[`getcheckup3Report`,reportId],0,true,false);
  const reportData = React.useMemo( 
    () => {
      if(!data) {
        return [];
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
        }
      } else {
        setMsg({visible: true,title:"검진 데이터 조회",msg:data?.message});
      }
      return {};
   
    }, [data]);

  /* 초기 데이터 저장 */
  React.useEffect(() => {
    if (reportData && Object.keys(reportData).length > 0) {
      setOriginalTreatmentPlan(JSON.stringify({
        treatment_plan: reportData.treatment_plan,
        consultant_messages: reportData.consultant_messages
      }));
      setHasUnsavedChanges(false);
    }
  }, [reportData]);

  /* 데이터 변경 감지 */
  React.useEffect(() => {
    if (checkup3Data && originalTreatmentPlan && Object.keys(checkup3Data).length > 0) {
      // 초기 로딩 시 건너뛰기
      if (reportData?.id !== checkup3Data?.id) {
        return;
      }
      
      const currentDataStr = JSON.stringify({
        treatment_plan: checkup3Data.treatment_plan,
        consultant_messages: checkup3Data.consultant_messages
      });
      
      if (currentDataStr !== originalTreatmentPlan) {
        setHasUnsavedChanges(true);
      }
    }
  }, [checkup3Data, originalTreatmentPlan, reportData?.id]);

  /* 아이템 항목 수정  */
  const { mutate: updateCheckup3Report} = usePut([`updateCheckup3Report`], [], 0, 
    (data) => onSuccess(data), 
    (error) => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
  );
  const onSuccess = (data) => {
    if(data?.success) {
      setMsg({visible: true,title:"치료계획 수정",msg:"치료계획 수정에 성공했습니다", isSuccess:true});
      queryClient.invalidateQueries({ queryKey: [`getcheckup3Report`] }); //요청 리스트 무효화하고 다시 조회
      setHasUnsavedChanges(false); // 변경사항 저장 완료
    } else {
      setMsg({visible: true,title:"치료계획 수정",msg:data?.message});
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

  React.useEffect(() => {
    setTreatmentItemList(totalItemList);
  }, [totalItemList]);


  /**
   * 초기 데이터 가공 및 권한 체크
   * treatment_plan은 검진단계에서 저장하면 갱신되는 데이터
   * 권한 체크 (검진중인 의사만 수정 가능)
   */

  /* 작업 원내검진 데이터 */
  React.useEffect(()=>{ 
    if(!isEmptyObject(reportData)) {
     
      /* 권한 체크 (검진중인 의사만 수정 가능) */
      //if(reportData?.checkup_status > 0 &&  reportData?.dentist_id && reportData?.dentist_id !== loginInfo?.member_id) {
      /* 소속 의사만 수정 가능 */
      if(!selectHospitalIsLinked || loginInfo?.member_type !== "D") {
        setIsOpenPermission(false);
      } else {
        setIsOpenPermission(true);
      }

      /* 타입이 없는 데이터 제거 */
      const tp1 = Enumerable.from(reportData?.treatment_plan).where(item => (item.type !== null && item.type !== undefined)).toArray();
      const tp2 = Enumerable.from(reportData?.treatment_plan_final).where(item => (item.type !== null && item.type !== undefined)).toArray();
      setCheckup3Data({...reportData, treatment_plan: tp1, treatment_plan_final: tp2});
     
    }
  },[reportData,loginInfo]);

  /* 치아번호 불일치 확인 */
  React.useEffect(() => {
    if (checkup3Data && checkup3Data.checkup_result) {
      const warnings = {};
      
      // 각 이미지별로 치아번호 확인
      Object.entries(checkup3Data.checkup_result).forEach(([imageName, imageData]) => {
        // 상악/하악 이미지만 검사
        if (imageName !== "maxilla" && imageName !== "mandible") return;

        let hasUpperTeeth = false;
        let hasLowerTeeth = false;

        // 이미지의 모든 검출 데이터 확인
        Object.values(imageData || {}).forEach(detections => {
          if (!Array.isArray(detections)) return;
          
          detections.forEach(detection => {
            const toothNumber = detection?.value?.tooth_number;
            if (!toothNumber) return;
            
            // 10번대, 20번대는 상악 치아
            if (toothNumber >= 11 && toothNumber <= 28) {
              hasUpperTeeth = true;
            }
            // 30번대, 40번대는 하악 치아
            if (toothNumber >= 31 && toothNumber <= 48) {
              hasLowerTeeth = true;
            }
          });
        });

        // 치료 계획에서 치아 번호 확인
        if (checkup3Data.treatment_plan && checkup3Data.treatment_plan.length > 0) {
          checkup3Data.treatment_plan.forEach(item => {
            const part = item.part;
            if (!part) return;
            
            // 10번대, 20번대는 상악 치아
            if (part >= 11 && part <= 28) {
              hasUpperTeeth = true;
            }
            // 30번대, 40번대는 하악 치아
            if (part >= 31 && part <= 48) {
              hasLowerTeeth = true;
            }
          });
        }

        // 상악 이미지인데 하악 치아가 검출됨
        if (imageName === "maxilla" && hasLowerTeeth) {
          warnings[imageName] = "하악 사진입니다, 치아번호를 확인 후 수정해주세요";
        }
        // 하악 이미지인데 상악 치아가 검출됨
        else if (imageName === "mandible" && hasUpperTeeth) {
          warnings[imageName] = "상악 사진입니다, 치아번호를 확인 후 수정해주세요";
        }
      });
      
      setImageWarnings(warnings);
    }
  }, [checkup3Data]);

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

  // 치식 선택 미완료 여부 체크 (AI 기본 검진항목만 체크)
  React.useEffect(() => {
    if (checkup3Data?.treatment_plan && checkup3Data.treatment_plan.length > 0) {
      // AI 기본 검진항목이면서 part가 0인 항목만 체크
      const hasTotalAreaSelection = checkup3Data.treatment_plan.some(item => 
        item.part === 0 && DRAW_INFO_ITEMS.includes(item.ai_key)
      );
      setHasMissingToothSelection(hasTotalAreaSelection);
    } else {
      setHasMissingToothSelection(false);
    }
  }, [checkup3Data?.treatment_plan]);


  /**
   * 검진 저장 로직
   * treatment_plan 수정
   * consultant_messages 수정
   * 
   */
  const onSave = React.useCallback(() => {
    if(checkup3Data) {
      const body = {
        additional_image:isEmptyObject(checkup3Data?.additional_image) ? null : JSON.stringify(checkup3Data?.additional_image),
        checkup_result: isEmptyObject(checkup3Data?.checkup_result) ? null : JSON.stringify(checkup3Data?.checkup_result),
        consultant_messages: isEmptyObject(checkup3Data?.consultant_messages) ? null : JSON.stringify(checkup3Data?.consultant_messages),
        treatment_plan: isEmptyObject(checkup3Data?.treatment_plan) ? null : JSON.stringify(checkup3Data?.treatment_plan),
        checkup_status: checkup3Data?.checkup_status === 0 ? 1 : checkup3Data?.checkup_status
      }
      updateCheckup3Report({url:`/v1/dentist/checkup3-report/report/checkup/${checkup3Data?.id}`,body:body});
    }
  },[checkup3Data]);



  if (isLoading || isLoading1) {return (<FullLoading />)} 
  return  (
    <>
     <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <Card className='treatment-card' style={{margin: '15px', padding: '10px', display: 'flex', flex: 1}}>
      <CardHeader className='p-0'>
      { (selectHospitalIsLinked && isOpenPermission) &&
        <Checkup3TopBar 
          reportData={reportData} 
          step={"treatmentplan"} 
          onSave={onSave} 
          hasUnsavedChanges={hasUnsavedChanges}
          hasMissingToothSelection={hasMissingToothSelection}
        /> 
      }
      </CardHeader>		

      <CardBody className='p-0 d-flex flex-wrap justify-content-start flex-wrap'>    
      { (selectHospitalIsLinked && isOpenPermission) ? 
      (
        <div className="layout-container">
          {isMobile ? (
            // 모바일 레이아웃 - 세로로 쌓임
            <div className="mobile-layout">
              <div className="mobile-image-panel">
                <div className="panel-container">
                 
                  <div className="image-container">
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
                      pageType="treatment"
                      imageWarnings={imageWarnings}
                    />
                  </div>
                </div>
              </div>
              <div className="mobile-treatment-panel">
                <TreatmentPlanEditPanel width={"100%"} height={"100%"} />
              </div>
            </div>
          ) : (
            // 태블릿 & 데스크탑 레이아웃 - 스플리터 사용
            <Splitter
              style={{ width: "100%", height: "auto"}}
              panes={splitterPanes}
              onChange={onSplitterChange}
            >
              {/* 왼쪽 ai데이터 포함 이미지 판넬 */}
              <div className="panel-container">
                
                <div className="image-container">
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
                    pageType="treatment"
                    imageWarnings={imageWarnings}
                  />
                </div>
              </div>
              {/* 오른쪽 치료계획 판넬 */}
              <TreatmentPlanEditPanel width={"100%"} height={"100%"} />
            </Splitter>
          )}
        </div> 
      ) : (
          <div>
            <h4>권한이 없습니다. 소속 의사회원만 이용 가능합니다.</h4>
          </div>
      )}
      </CardBody>
      
      </Card>
      <style>{`
        .layout-container {
          width: 100%;
          display: flex;
          flex-direction: column;
        }
        
        .mobile-layout {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        
        .mobile-image-panel {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: flex-start;
        }
        
        .mobile-treatment-panel {
          width: 100%;
        }
        
        @media (max-width: 576px) {
          .treatment-card {
            margin: 5px !important;
            padding: 5px !important;
          }
        }

        .panel-container {
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 100%;
          align-items: flex-start;
          justify-content: flex-start;
          overflow: auto;
        }

        .panel-header {
          background-color: #f9fafc;
          padding: 6px 12px;
          border-bottom: 1px solid #edf2f7;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 40px;
        }

        .image-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          width: 100%;
          align-items: flex-start;
          justify-content: flex-start;
        }

        .panel-title {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
          color: #4a5568;
        }

        .image-warning {
          border: 2px solid #FF0000;
          position: relative;
        }

        .image-warning::after {
          content: attr(data-warning);
          position: absolute;
          top: 4px;
          left: 4px;
          background-color: #FF0000;
          color: white;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
          z-index: 10;
        }
      `}</style>
    </>
  );
}