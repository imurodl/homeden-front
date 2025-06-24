/**
 * Checkup3Report
 *-------------------------------------------------------------------------------------------
 * Checkup3Report 페이지 (원내검진 데이터 체크)
 * 주 변경 데이터 : checku_result, additional_image (checkup_result 테이블)
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useParams, useNavigate } from "react-router-dom";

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
  useLoginInfoStore, useSelectHospitalStore, useSelectHospitalIsLinkedStore,useSelectHospitalIdStore,
  FullLoading, 
  getFormatDate,
  isEmptyObject
} from 'libs';

import { Checkup3DrawBoard } from 'components/report3/Checkup3DrawBoard'
import { Checkup3TopBar } from 'components/report3/Checkup3TopBar'
import { CheckupDataEditPanel } from 'components/report3/CheckupDataEditPanel'
import { 
  useCheckup3DataStore,
  usePanelSizeChageStore, 
  useCheckup3CurrentSelectReportTypeStore,
  useTreatmentItemListStore
 } from 'components/report3/useCheckup3Stores'

import { TreatmentItemInfo } from 'components/report3/consultant-edit';
import { Button } from '@progress/kendo-react-buttons';
import { videoExternalIcon } from '@progress/kendo-svg-icons';

import { DRAW_INFO_ITEMS } from 'data/defineDatas';

/* 프레임 판넬  (좌:우) - 4:6 비율 */
const FRAME_PANE = [
	{ size: "40%", collapsible: true,resizable: false},
	{ }
];

/* 이미지 판넬  (상:하) - 하:리스트 고정사이즈 높이 */
const IMAGE_PANE = [
  {},
	{ size: '150px', collapsible: false, resizable: false}
];

const IMAGE_PANEL_HEIGHT = "600px";

// 엑스레이 예시 이미지 경로 (chair 이미지 사용)
const XRAY_PLACEHOLDER_IMAGE = '/front_resource/images/chair.png';


/**
 * 원내 검진 데이터 확인
 * 1. additional_image 추가 (체크업 이미지 추가)
 * 2. checkup_image, ai_report 확인
 * 3. checkup_status - 1: 검진중
 */

export const Checkup3Report = () => {
  const {reportId} = useParams();
  const queryClient = useQueryClient();
  const {loginInfo} = useLoginInfoStore();            		                    //로그인정보
  const {selectHospital} = useSelectHospitalStore();	                        //선택 작업 의료기관
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();	        //선택 작업 의료기관의 소속 여부
  const [isOpenPermission, setIsOpenPermission] = React.useState(true); 

  const {checkup3Data, setCheckup3Data} = useCheckup3DataStore();                     //작업 원내검진 데이터
  const {bChangeSizeToggle, setChangeSizeToggle} = usePanelSizeChageStore();          //이미지에 사이즈에 영향을 주는 모든 크기 변경 토글
  const {currentSelectReportType, setCurrentSelectReportType} = useCheckup3CurrentSelectReportTypeStore();        //선택된 리포트 타입
  const [drawEditMode, setDrawEditMode] = React.useState(false);                      //드로우 모드
  const [splitterPanes, setSplitterPanes] = React.useState(FRAME_PANE);
  const [msg, setMsg] = React.useState({visible:false});
  const [imageList, setImageList] = React.useState([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = React.useState(false);           // 저장되지 않은 변경사항 상태
  const [originalCheckup3Data, setOriginalCheckup3Data] = React.useState(null);       // 초기 불러온 데이터 저장
  const [openTreatmentItemInfo, setOpenTreatmentItemInfo] = React.useState({visible:false, data:null}); // 영상 재생 팝업 상태 추가
  const [imageWarnings, setImageWarnings] = React.useState({});  // 이미지별 경고 상태 저장
  const {selectHospitalId} = useSelectHospitalIdStore();	    //선택 작업 의료기관 ID
  const [isMobile, setIsMobile] = React.useState(false);
  const [isTablet, setIsTablet] = React.useState(false);

  // 페이지 진입 시 Dentist 검진 모드를 기본으로 설정
  React.useEffect(() => {
    setCurrentSelectReportType('checkup_result');
  }, [setCurrentSelectReportType]);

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
    };

    let timeoutId;
    const debouncedHandleResize = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(() => {
        handleResize();
        setChangeSizeToggle(!bChangeSizeToggle);
      }, 300);
    };

    handleResize(); // 초기 실행
    window.addEventListener('resize', debouncedHandleResize);
    
    return () => {
      window.removeEventListener('resize', debouncedHandleResize);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [bChangeSizeToggle, setChangeSizeToggle]);


  /* 치료 항목 조회 */
  const { data: data2, isLoading: isLoading2} = useGet(`/v1/dentist/checkup-report3/hospital-treatment-item/list/${selectHospitalId}`,[`treatmentitemlist`,selectHospitalId],0,true,false);
  const totalItemList = React.useMemo( 
    () => {
      if(data2?.success ) {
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
                //options: getOptions(data?.code)
              }
            });
        } else {
          setMsg({visible: true,title:"치료 항목 조회",msg:data2?.message});
        }
      }
      return [];
  }, [data2]);

  // 치료 항목 리스트 저장 (TreatmentItemInfo에서 사용할 수 있도록)
  const { setTreatmentItemList } = useTreatmentItemListStore();
  React.useEffect(() => {
    setTreatmentItemList(totalItemList);
  }, [totalItemList, setTreatmentItemList]);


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
      setOriginalCheckup3Data(JSON.stringify(reportData));
      // 초기 로딩 시에는 변경사항 없음으로 설정
      setHasUnsavedChanges(false);
    }
  }, [reportData]);

  /* 데이터 변경 감지 */
  React.useEffect(() => {
    if (checkup3Data && originalCheckup3Data && Object.keys(checkup3Data).length > 0) {
      // 초기 로딩 시에는 변경 감지 로직 건너뛰기
      if (reportData?.id !== checkup3Data?.id) {
        return;
      }
      
      const currentDataStr = JSON.stringify({
        additional_image: checkup3Data.additional_image,
        checkup_result: checkup3Data.checkup_result,
        consultant_messages: checkup3Data.consultant_messages,
        treatment_plan: checkup3Data.treatment_plan
      });
      
      const originalDataObj = JSON.parse(originalCheckup3Data);
      const originalDataStr = JSON.stringify({
        additional_image: originalDataObj.additional_image,
        checkup_result: originalDataObj.checkup_result,
        consultant_messages: originalDataObj.consultant_messages,
        treatment_plan: originalDataObj.treatment_plan
      });
      
      // 실제 데이터가 변경된 경우에만 hasUnsavedChanges를 true로 설정
      if (currentDataStr !== originalDataStr) {
        setHasUnsavedChanges(true);
      }
    }
  }, [checkup3Data, originalCheckup3Data, reportData?.id]);

  /* 검진 데이터 항목 수정 (checkup_result 테이블)  */
  const { mutate: updateCheckup3Report} = usePut([`updateCheckup3Report`], [], 0, 
    (data) => onSuccess(data), 
    (error) => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
  );
  const onSuccess = (data) => {
    if(data?.success) {
      setMsg({visible: true,title:"검진 수정",msg:"검진 수정에 성공했습니다", isSuccess:true});
      queryClient.invalidateQueries({ queryKey: [`getcheckup3Report`] }); //요청 리스트 무효화하고 다시 조회
      setHasUnsavedChanges(false); // 변경사항 저장 완료
    } else {
      setMsg({visible: true,title:"항목 수정",msg:data?.message});
    }
  }

  /**
   * 초기 데이터 가공 및 권한 체크
   * ai_report -> checkup_result로 복사 (초기 데이터가 없는 경우)
   * 권한 체크 (검진중인 의사만 수정 가능)
   */

  React.useEffect(()=>{
    if(!isEmptyObject(reportData)) {
      console.log("loginInfo",loginInfo);

      /* 권한 체크 (검진중인 의사만 수정 가능) */
      //if(reportData?.checkup_status > 0 &&  reportData?.dentist_id && reportData?.dentist_id !== loginInfo?.member_id) {
      /* 소속 의사만 수정 가능 */
      if(!selectHospitalIsLinked || loginInfo?.member_type !== "D") {
        setIsOpenPermission(false);
      } else {
        setIsOpenPermission(true);
      }

      /* checkup_result가 없는 경우 ai_report로 설정 */
      let newReportData = {...reportData};
      if(!newReportData?.checkup_result || isEmptyObject(newReportData?.checkup_result)) {
        newReportData.checkup_result = newReportData?.ai_report;
      }
      setCheckup3Data(newReportData);
    }

  },[reportData,loginInfo]);

  /* 선택 리포트 데이터가 ai가 아니면 수정 모드 활성화 */
  React.useEffect(()=>{
      setDrawEditMode((currentSelectReportType === "ai_report")? false:true);
  },[currentSelectReportType]);

  /* 체크업 이미지 리스트 만들기 */
  const convertCheckupImageList = (images) => {
    const newImageList = Object.entries(images??{})
      .filter(([_, value]) => value && Object.keys(value).length > 0)
      .map(([key, value]) => ({
        file_id: value?.file_id ?? 0,
        filename: key,
        size: value?.size ?? "",
        file_url: value?.file_url ?? "",
        image_type: "notEmpty"
      }));
    return newImageList;
  }

  /* 체크업 이미지 리스트 만들기 */
  React.useEffect(()=>{
    setImageList(convertCheckupImageList(checkup3Data?.checkup_image));
  },[checkup3Data?.checkup_image]);

  /* 치아번호 불일치 확인 */
  React.useEffect(() => {
    if (checkup3Data && !isEmptyObject(checkup3Data[currentSelectReportType])) {
      const warnings = {};
      
      // 각 이미지별로 치아번호 확인
      Object.entries(checkup3Data[currentSelectReportType]).forEach(([imageName, imageData]) => {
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

        // 상악 이미지인데 하악 치아가 검출됨
        if (imageName === "maxilla" && hasLowerTeeth) {
          warnings[imageName] = "하악 사진입니다";
        }
        // 하악 이미지인데 상악 치아가 검출됨
        else if (imageName === "mandible" && hasUpperTeeth) {
          warnings[imageName] = "상악 사진입니다";
        }
      });
      
      setImageWarnings(warnings);
    }
  }, [checkup3Data, currentSelectReportType]);

  /**
   * 검진 저장 로직
   * 1. checkup_result 변경 사항으로 treatment_plan에 반영
   * treatment_plan의 요소에는 select 항목 없음
   * 
   */
  const onSave = React.useCallback(() => {  
    //1. 기존 treatment_plan에서 checkup_result의 아이템은 모두 삭제
    let newTreatmentPlan = [];
    if(checkup3Data?.treatment_plan && checkup3Data?.treatment_plan?.length > 0) {
      newTreatmentPlan = checkup3Data?.treatment_plan.filter((data) => !DRAW_INFO_ITEMS.includes(data?.ai_key));
    }
    //2. checkup_result의 아이템을 treatment_plan으로 설정
    const items = Object.values(checkup3Data?.checkup_result);
    if(items.length > 0) {
      items.map((item) => {
        if(item) {
          Object.entries(item).map(([key, value], index2) => {
            //key(resin) , value(array)
            const tItem = totalItemList.find((item) => item?.ai_key === key);
            value.map((v) => {
              newTreatmentPlan.push(
                {
                  ai_key:key,code:
                  tItem?.code??"",
                  name:tItem?.name??"", 
                  type:tItem?.type,
                  part: Number(v?.value?.tooth_number??0)
                }
              );
            });
          });          
        }

      });
    }

    //3. code 순서대로 정렬
    newTreatmentPlan.sort((a, b) => {
      return a.code.localeCompare(b.code);
    });

    //4. 검진 저장 (DataBase 저장)
    if(checkup3Data) {
      const body = {
        additional_image:isEmptyObject(checkup3Data?.additional_image) ? null : JSON.stringify(checkup3Data?.additional_image),
        checkup_result: isEmptyObject(checkup3Data?.checkup_result) ? null : JSON.stringify(checkup3Data?.checkup_result),
        consultant_messages: isEmptyObject(checkup3Data?.consultant_messages) ? null : JSON.stringify(checkup3Data?.consultant_messages),
        treatment_plan: isEmptyObject(newTreatmentPlan) ? null : JSON.stringify(newTreatmentPlan),
        checkup_status: checkup3Data?.checkup_status === 0 ? 1 : checkup3Data?.checkup_status
      }
      updateCheckup3Report({url:`/v1/dentist/checkup3-report/report/checkup/${checkup3Data?.id}`,body:body});
    }
	
  },[checkup3Data,totalItemList]);

  /* 모드 변경 함수 */
  const handleModeChange = (mode) => {
    setCurrentSelectReportType(mode);
  };

  /* 영상 정보 보기 */
  const handleOpenVideoInfo = (item) => {
    // 치료 항목에서 클릭한 항목을 기반으로 영상 정보 찾기
    const treatmentItem = totalItemList.find(titem => titem?.ai_key === item?.ai_key);
    if (treatmentItem) {
      setOpenTreatmentItemInfo({visible: true, data: treatmentItem});
    } else {
      setMsg({visible: true, title: "정보 없음", msg: "해당 항목의 영상 정보가 없습니다."});
    }
  };

  if (isLoading || isLoading2) {return (<FullLoading />)} 
  return  (
    <>
     <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
     <TreatmentItemInfo data={openTreatmentItemInfo} setData={setOpenTreatmentItemInfo} />
     <Card className='treatment-card' style={{margin: '15px', padding: '10px', display: 'flex', flex: 1}}>
      <CardHeader className='p-0'>
      { (selectHospitalIsLinked && isOpenPermission) &&
        <Checkup3TopBar 
          reportData={reportData} 
          step={"checkup"} 
          onSave={onSave}
          hasUnsavedChanges={hasUnsavedChanges}
        /> 
      }
      </CardHeader>		

      <CardBody className='p-0 d-flex flex-wrap justify-content-start flex-wrap'>    
      { (selectHospitalIsLinked && isOpenPermission) ? 
      (
        <div className="layout-container">
          {isMobile || isTablet ? (
            // 모바일 & 태블릿 레이아웃 - 세로로 쌓임
            <div className="mobile-layout">
              {/* 구강 이미지 패널 */}
              <div className="mobile-image-section">
                <div className="panel-container">
                  <div className="panel-header">
                    <h3 className="panel-title">구강 이미지</h3>
                    <div className="mode-indicator">
                      <span 
                        className={`mode-label ${currentSelectReportType === 'ai_report' ? 'active' : ''}`}
                        onClick={() => handleModeChange('ai_report')}
                      >
                        AI 검출결과
                      </span>
                      <span className="separator">/</span>
                      <span 
                        className={`mode-label ${currentSelectReportType === 'checkup_result' ? 'active' : ''}`}
                        onClick={() => handleModeChange('checkup_result')}
                      >
                        Dentist 검진
                      </span>
                    </div>
                  </div>
                  <div className="image-container">
                    <Checkup3DrawBoard 
                      panes={IMAGE_PANE} 
                      panelOrientation={"vertical"} 
                      drawEditMode={drawEditMode} 
                      imageListEditMode={false} 
                      showZoomEnable={false}
                      images={imageList}
                      boardWidth={"100%"} 
                      boardHeight={isTablet ? "600px" : "500px"}
                      imagePath={""}
                      imageSizeHeightBase={true}
                      drawDataMode={true}
                      updateData={updateCheckup3Report}
                      pageType="checkup"
                      imageWarnings={imageWarnings}
                      isShowFileName={true}
                    />
                  </div>
                </div>
              </div>
              {/* 엑스레이 패널 */}
              <div className="mobile-xray-section">
                <div className="panel-container">
                  <div className="panel-header">
                    <h3 className="panel-title">엑스레이</h3>
                  </div>
                  <div className="image-container">
                    <Checkup3DrawBoard 
                      panes={IMAGE_PANE} 
                      panelOrientation={"vertical"} 
                      drawEditMode={drawEditMode} 
                      imageListEditMode={true} 
                      showZoomEnable={false}
                      images={reportData?.additional_image??[]}
                      boardWidth={"100%"} 
                      boardHeight={isTablet ? "600px" : "500px"}
                      imagePath={"checkup3"}
                      imageSizeHeightBase={true}
                      drawDataMode={false}
                      updateData={updateCheckup3Report}
                      placeholderImage={XRAY_PLACEHOLDER_IMAGE}
                      isShowFileName={true}
                    />
                  </div>
                </div>
              </div>
              {/* 검진 데이터 편집 패널 */}
              <div className="mobile-data-section">
                <CheckupDataEditPanel 
                  editMode={drawEditMode} 
                  onInfoClick={handleOpenVideoInfo}
                />
              </div>
            </div>
          ) : (
            // 데스크탑 레이아웃 - 기존 스플리터 사용
            <>
              <Splitter
                style={{ width: "100%", height: "auto"}}
                panes={splitterPanes}
                onChange={onSplitterChange}
              >
                {/* 왼쪽 ai데이터 포함 이미지 판넬 */}
                <div className="panel-container">
                  <div className="panel-header">
                    <h3 className="panel-title">구강 이미지</h3>
                    <div className="mode-indicator">
                      <span 
                        className={`mode-label ${currentSelectReportType === 'ai_report' ? 'active' : ''}`}
                        onClick={() => handleModeChange('ai_report')}
                      >
                        AI 검출결과
                      </span>
                      <span className="separator">/</span>
                      <span 
                        className={`mode-label ${currentSelectReportType === 'checkup_result' ? 'active' : ''}`}
                        onClick={() => handleModeChange('checkup_result')}
                      >
                        Dentist 검진
                      </span>
                    </div>
                  </div>
                  <div className="image-container">
                    <Checkup3DrawBoard 
                      panes={IMAGE_PANE} 
                      panelOrientation={"vertical"} 
                      drawEditMode={drawEditMode} 
                      imageListEditMode={false} 
                      showZoomEnable={false}
                      images={imageList}
                      boardWidth={"100%"} 
                      boardHeight={IMAGE_PANEL_HEIGHT}
                      imagePath={""}
                      imageSizeHeightBase={true} //넓이기준
                      drawDataMode={true}
                      updateData={updateCheckup3Report}
                      pageType="checkup"
                      imageWarnings={imageWarnings}
                      isShowFileName={true}
                    />
                  </div>
                </div>
                {/* 오른쪽 추가 이미지 판넬 */}
                <div className="panel-container">
                  <div className="panel-header">
                    <h3 className="panel-title">엑스레이</h3>
                  </div>
                  <div className="image-container">
                    <Checkup3DrawBoard 
                      panes={IMAGE_PANE} 
                      panelOrientation={"vertical"} 
                      drawEditMode={drawEditMode} 
                      imageListEditMode={true} 
                      showZoomEnable={false}
                      images={reportData?.additional_image??[]}
                      boardWidth={"100%"} 
                      boardHeight={IMAGE_PANEL_HEIGHT}
                      imagePath={"checkup3"}
                      imageSizeHeightBase={true} //높이기준 (영역의 넓이가 긴 경우)
                      drawDataMode={false}
                      updateData={updateCheckup3Report}
                      pageType="checkup"
                      placeholderImage={XRAY_PLACEHOLDER_IMAGE}
                    />
                  </div>
                </div>
              </Splitter> 
              {/* 하단 ai데이터 정보 및 수정 판넬 */}
              <CheckupDataEditPanel 
                editMode={drawEditMode} 
                onInfoClick={handleOpenVideoInfo} // 정보 버튼 클릭 핸들러 추가
              />
            </>
          )}
        </div>
      ) : (
          <div>
            <h4>권한이 없습니다. 소속 의사회원만 이용 가능합니다.</h4>
          </div>
      )}
      </CardBody>
      
      </Card>
      <style>
        {`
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
          
          .mode-indicator {
            display: flex;
            align-items: center;
            font-size: 13px;
            color: #718096;
            padding: 4px 8px;
            background-color: #f1f5f9;
            border-radius: 4px;
            box-shadow: 0 1px 2px rgba(0,0,0,0.05);
          }
          
          .mode-label {
            padding: 2px 8px;
            transition: all 0.2s ease;
            cursor: pointer;
            position: relative;
            border-radius: 3px;
            white-space: nowrap;
          }
          
          .mode-label:hover {
            color: #4a5568;
            background-color: rgba(203, 213, 225, 0.3);
          }
          
          .mode-label.active {
            color: #2563eb;
            font-weight: 600;
            background-color: rgba(37, 99, 235, 0.1);
            box-shadow: inset 0 0 0 1px rgba(37, 99, 235, 0.2);
          }
          
          .mode-label.active::after {
            content: '';
            position: absolute;
            bottom: -1px;
            left: 0;
            right: 0;
            height: 2px;
            background-color: #2563eb;
            border-radius: 1px;
          }
          
          .mode-label:not(.active):hover::after {
            content: '';
            position: absolute;
            bottom: -1px;
            left: 0;
            right: 0;
            height: 1px;
            background-color: #cbd5e1;
            border-radius: 1px;
          }
          
          .separator {
            color: #cbd5e1;
            margin: 0 2px;
            display: none;
          }

          .info-button {
            opacity: 0.7;
            transition: all 0.2s ease;
          }
          
          .info-button:hover {
            opacity: 1;
            transform: scale(1.1);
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

          .layout-container {
            width: 100%;
            display: flex;
            flex-direction: column;
          }
          
          .mobile-layout {
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 20px;
          }
          
          .mobile-image-section,
          .mobile-xray-section,
          .mobile-data-section {
            width: 100%;
            margin-bottom: 10px;
          }
          
          .mobile-image-section .panel-container,
          .mobile-xray-section .panel-container {
            height: 100%;
          }
          
          .mobile-data-section {
            min-height: 400px;
          }
          
          /* 태블릿 및 모바일 반응형 스타일 */
          @media (max-width: 992px) {
            /* 이미지 썸네일 영역 크기 보장 */
            .k-splitter-vertical .k-pane:last-child {
              min-height: 200px !important;
              height: 200px !important;
            }
          }
          
          /* 모바일 반응형 스타일 */
          @media (max-width: 768px) {
            .k-splitter {
              flex-direction: column !important;
            }
            
            .k-splitter .k-pane {
              width: 100% !important;
              height: auto !important;
              min-height: 300px;
            }
            
            .k-splitter .k-pane:first-child {
              height: 400px !important;
            }
            
            .k-splitter .k-pane:last-child {
              height: 300px !important;
            }
            
            .k-splitter-splitbar {
              width: 100% !important;
              height: 8px !important;
              cursor: row-resize !important;
            }
            
            /* 이미지 패널 내부 Splitter의 하단 패널 크기 조정 */
            .k-splitter .k-splitter-vertical .k-pane:last-child {
              min-height: 190px !important;
              height: 190px !important;
            }
            
            .panel-header {
              flex-direction: column;
              align-items: flex-start;
              height: auto;
              padding: 8px 12px;
              gap: 8px;
            }
            
            .panel-title {
              font-size: 14px;
            }
            
            .mode-indicator {
              font-size: 12px;
              padding: 3px 6px;
              align-self: flex-end;
              width: auto;
            }
            
            .mode-label {
              padding: 2px 6px;
              font-size: 11px;
            }
          }
          
          @media (max-width: 480px) {
            .k-splitter .k-pane:first-child {
              height: 350px !important;
            }
            
            .k-splitter .k-pane:last-child {
              height: 250px !important;
            }
            
            .panel-header {
              padding: 6px 8px;
              gap: 6px;
            }
            
            .panel-title {
              font-size: 13px;
            }
            
            .mode-indicator {
              font-size: 11px;
              padding: 2px 4px;
            }
            
            .mode-label {
              padding: 1px 4px;
              font-size: 10px;
            }
          }
        `}
      </style>
     
    </>
  );
}