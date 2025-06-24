/**
 * OrthodonticDiaryCheckup
 *-------------------------------------------------------------------------------------------
 * 교정일기 AI 검진 결과 페이지
 * Checkup3Report 구조를 기반으로 교정일기용으로 수정
 * 좌측: 구강 이미지 (AI 검출/Dentist 검진), 우측: X-ray 이미지 (읽기 전용)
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
import { OrthodonticTopBar } from 'components/orthodontic/OrthodonticTopBar'
import { CheckupDataEditPanel } from 'components/report3/CheckupDataEditPanel'
import { 
  useCheckup3DataStore,
  usePanelSizeChageStore, 
  useCheckup3CurrentSelectReportTypeStore,
  useTreatmentItemListStore
 } from 'components/report3/useCheckup3Stores'

import { TreatmentItemInfo } from 'components/report3/consultant-edit';
import { Button } from '@progress/kendo-react-buttons';
import { videoExternalIcon, arrowLeftIcon, eyeIcon } from '@progress/kendo-svg-icons';
import { SvgIcon } from "@progress/kendo-react-common";

import { DRAW_INFO_ITEMS } from 'data/defineDatas';

/* 프레임 판넬  (좌:중:우) - 4:4:2 비율 */
const FRAME_PANE = [
	{ size: "40%", collapsible: true,resizable: false},
	{ size: "40%", collapsible: true,resizable: false},
	{ }
];

/* 이미지 판넬  (상:하) - 썸네일 영역을 0px로 설정하여 숨김 */
const IMAGE_PANE = [
  {},
  { size: '0px', collapsible: false, resizable: false }
];

const IMAGE_PANEL_HEIGHT = "600px";

// 엑스레이 예시 이미지 경로
const XRAY_PLACEHOLDER_IMAGE = '/front_resource/images/chair.png';

// 사진 타입 정의 (교정일기용)
const PHOTO_TYPES = {
  'upper_occlusal': '상악 교합면',
  'frontal': '정면',
  'right_buccal': '우측',
  'left_buccal': '좌측',
  'lower_occlusal': '하악 교합면',
  'panoramic': 'Panoramic',
  'cephalometric': 'Cephalometric'
};

export const OrthodonticDiaryCheckup = () => {
  const {id} = useParams();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const {loginInfo} = useLoginInfoStore();
  const {selectHospital} = useSelectHospitalStore();
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();
  const [isOpenPermission, setIsOpenPermission] = React.useState(true); 

  const {checkup3Data, setCheckup3Data} = useCheckup3DataStore();
  const {bChangeSizeToggle, setChangeSizeToggle} = usePanelSizeChageStore();
  const {currentSelectReportType, setCurrentSelectReportType} = useCheckup3CurrentSelectReportTypeStore();
  const [drawEditMode, setDrawEditMode] = React.useState(false);
  const [splitterPanes, setSplitterPanes] = React.useState(FRAME_PANE);
  const [msg, setMsg] = React.useState({visible:false});
  const [imageList, setImageList] = React.useState([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = React.useState(false);
  const [originalCheckup3Data, setOriginalCheckup3Data] = React.useState(null);
  const [openTreatmentItemInfo, setOpenTreatmentItemInfo] = React.useState({visible:false, data:null});
  const [imageWarnings, setImageWarnings] = React.useState({});
  const {selectHospitalId} = useSelectHospitalIdStore();

  // 페이지 진입 시 Dentist 검진 모드를 기본으로 설정
  React.useEffect(() => {
    setCurrentSelectReportType('checkup_result');
  }, [setCurrentSelectReportType]);

	const onSplitterChange = (event) => {
		setSplitterPanes(event.newState);
		setChangeSizeToggle(!bChangeSizeToggle);
	};

	/* 패널 사이즈 변경 시 재랜더링 */
	React.useEffect(()=>{
		const nextPanes = [...splitterPanes];
		setSplitterPanes(nextPanes);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	},[bChangeSizeToggle]);

  /* ========================================================================================= */
  /* ====================================== API 호출 ========================================= */
  /* ========================================================================================= */
  
  /* 치료 항목 조회 */
  const getUrl2 = loginInfo?.member_type === "D" 
    ? `/v1/dentist/treatment-item-category/${selectHospitalId}?user_id=${loginInfo?.id}`
    : `/v1/public/treatment-item-category?hospital_code=${selectHospital?.hospital_code}`;
  const getKey2 = loginInfo?.member_type === "D" 
    ? [`getTreatmentItemCategory2`,'D',selectHospitalId,loginInfo?.id] 
    : [`getTreatmentItemCategory2`,'P',selectHospital?.hospital_code];
  
  const { data: data2, isLoading: isLoading2 } = useGet(getUrl2, getKey2, 0, true, false);
  const totalItemList = React.useMemo(
    () => {
      if(data2?.success ) {
        if(data2?.code === "0000" && data2?.data) {
          return data2?.data.map((data,index) => {
              return {
                ...data, 
                id: index,
                image_info: (data?.image_info === "" || !data?.image_info) ? [] : JSON.parse(data?.image_info),
                info: (data?.info === "" || !data?.info) ? {} : JSON.parse(data?.info),
                updated: getFormatDate(data?.updated,"yyyy/MM/dd"),
                created:getFormatDate(data?.created,"yyyy/MM/dd"),
              }
            });
        } else {
          setMsg({visible: true,title:"치료 항목 조회",msg:data2?.message});
        }
      }
      return [];
  }, [data2]);

  // 치료 항목 리스트 저장
  const { setTreatmentItemList } = useTreatmentItemListStore();
  React.useEffect(() => {
    setTreatmentItemList(totalItemList);
  }, [totalItemList, setTreatmentItemList]);

  /* 교정일기 데이터 조회 */
  const { data, isLoading } = useGet(`/v1/dentist/orthodontic-diary/${id}`,[`getOrthodonticDiaryCheckup`,id],0,true,false);
  
  // 교정일기 데이터를 checkup3 형식으로 변환
  const reportData = React.useMemo(() => {
      if(data?.success && data?.data) {
        const orthodonticData = data.data;
        
        // 교정일기 데이터가 있는 경우
        if (orthodonticData) {
          // 사진 데이터를 checkup3 형식으로 변환
          const checkupImages = {};
          const additionalImages = [];
          
          if (orthodonticData.photos && Array.isArray(orthodonticData.photos)) {
            orthodonticData.photos.forEach(photo => {
              if(['upper_occlusal', 'frontal', 'right_buccal', 'left_buccal', 'lower_occlusal'].includes(photo.type)) {
                // 구강 내 사진은 checkup_image로
                checkupImages[photo.type] = {
                  file_id: photo.id,
                  file_url: photo.url,
                  size: photo.size || "",
                  type: photo.type
                };
              } else if(['panoramic', 'cephalometric'].includes(photo.type)) {
                // X-ray 이미지는 additional_image로
                additionalImages.push({
                  file_id: photo.id,
                  filename: photo.type,
                  size: photo.size || "",
                  file_url: photo.url,
                  image_type: "xray"
                });
              }
            });
          }
          
          // checkup3 형식으로 데이터 구성
          const newData = {
            id: orthodonticData.id,
            patient_id: orthodonticData.patient_id,
            patient_name: orthodonticData.patient_name,
            patient_phone: orthodonticData.patient_phone,
            orthodontic_start_date: orthodonticData.orthodontic_start_date,
            checkup_status: orthodonticData.checkup_status || 0,
            consultant_status: orthodonticData.consultant_status || 0,
            additional_image: additionalImages,
            ai_report: orthodonticData.ai_result || {},
            checkup_image: checkupImages,
            checkup_result: orthodonticData.checkup_result || {},
            consultant_messages: {consultant_check_items:[],consultant_boilerplate_texts:[]},
            contractual_precautions: {},
            documents: [],
            treatment_plan: orthodonticData.treatment_plan || [],
            treatment_plan_final: [],
            updated: getFormatDate(orthodonticData.updated,"yyyy/MM/dd"),
            created: getFormatDate(orthodonticData.created,"yyyy/MM/dd"),
          };
          
          return {...newData};
        }
      } else {
        setMsg({visible: true,title:"교정일기 데이터 조회",msg:data?.message});
      }
 
      return {};       
      
  }, [data]);

  /* 초기 데이터 저장 */
  React.useEffect(() => {
    if (reportData && reportData.id) {
      setCheckup3Data(reportData);
      setOriginalCheckup3Data(JSON.stringify(reportData));
    }
  }, [reportData, setCheckup3Data]);

  /* 변경사항 추적 */
  React.useEffect(() => {
    if (checkup3Data && originalCheckup3Data) {
      if (!reportData?.id) {
        return;
      }
      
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
      
      if (currentDataStr !== originalDataStr) {
        setHasUnsavedChanges(true);
      }
    }
  }, [checkup3Data, originalCheckup3Data, reportData?.id]);

  /* 교정일기 검진 데이터 수정 */
  const { mutate: updateOrthodonticDiary} = usePut([`updateOrthodonticDiary`], [], 0, 
    (data) => onSuccess(data), 
    () => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
  );
  const onSuccess = (data) => {
    if(data?.success) {
      setMsg({visible: true,title:"검진 수정",msg:"검진 수정에 성공했습니다", isSuccess:true});
      queryClient.invalidateQueries({ queryKey: [`getOrthodonticDiaryCheckup`] });
      setHasUnsavedChanges(false);
    } else {
      setMsg({visible: true,title:"항목 수정",msg:data?.message});
    }
  }

  /**
   * 초기 데이터 가공 및 권한 체크
   */
  React.useEffect(()=>{
    if(!isEmptyObject(reportData)) {
      /* 권한 체크 (소속 의사만 수정 가능) */
      if(!selectHospitalIsLinked || loginInfo?.member_type !== "D") {
        setIsOpenPermission(false);
      } else {
        setIsOpenPermission(true);
      }
    }
  },[reportData, selectHospitalIsLinked, loginInfo?.member_type]);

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
      
      Object.entries(checkup3Data[currentSelectReportType]).forEach(([imageName, imageData]) => {
        if (imageName !== "maxilla" && imageName !== "mandible") return;

        let hasUpperTeeth = false;
        let hasLowerTeeth = false;

        Object.values(imageData || {}).forEach(detections => {
          if (!Array.isArray(detections)) return;
          
          detections.forEach(detection => {
            const toothNumber = detection?.value?.tooth_number;
            if (!toothNumber) return;
            
            if (toothNumber >= 11 && toothNumber <= 28) {
              hasUpperTeeth = true;
            }
            if (toothNumber >= 31 && toothNumber <= 48) {
              hasLowerTeeth = true;
            }
          });
        });

        if (imageName === "maxilla" && hasLowerTeeth) {
          warnings[imageName] = "하악 사진입니다";
        }
        else if (imageName === "mandible" && hasUpperTeeth) {
          warnings[imageName] = "상악 사진입니다";
        }
      });
      
      setImageWarnings(warnings);
    }
  }, [checkup3Data, currentSelectReportType]);

  /**
   * 검진 저장 로직
   */
  const onSave = React.useCallback(() => {  
    // treatment_plan 처리
    let newTreatmentPlan = [];
    if(checkup3Data?.treatment_plan && checkup3Data?.treatment_plan?.length > 0) {
      newTreatmentPlan = checkup3Data?.treatment_plan.filter((data) => !DRAW_INFO_ITEMS.includes(data?.ai_key));
    }
    
    const items = Object.values(checkup3Data?.checkup_result);
    if(items.length > 0) {
      items.forEach((item) => {
        if(item) {
          Object.entries(item).forEach(([key, value]) => {
            const tItem = totalItemList.find((item) => item?.ai_key === key);
            value.forEach((v) => {
              newTreatmentPlan.push(
                {
                  ai_key:key,
                  code: tItem?.code??"",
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

    newTreatmentPlan.sort((a, b) => {
      return a.code.localeCompare(b.code);
    });

    // 교정일기 저장 (임시 - 실제 API로 변경 필요)
    if(checkup3Data) {
      
      // 저장 후 비교 페이지로 이동
      setMsg({
        visible: true,
        title: "검진 완료",
        msg: "AI 검진이 완료되었습니다. 비교 페이지로 이동합니다.",
        isSuccess: true
      });
      
      setTimeout(() => {
        navigate(`/main/orthodontic-diary-compare/${id}`);
      }, 1500);
    }
	
  },[checkup3Data,totalItemList,id,navigate]);

  /* 모드 변경 함수 */
  const handleModeChange = (mode) => {
    setCurrentSelectReportType(mode);
  };

  /* 영상 정보 보기 */
  const handleOpenVideoInfo = (item) => {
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
        <OrthodonticTopBar 
          diaryData={reportData} 
          step={"checkup"} 
          onSave={onSave}
          hasUnsavedChanges={hasUnsavedChanges}
        /> 
      }
      </CardHeader>		

      <CardBody className='p-0 d-flex flex-wrap justify-content-start flex-wrap'>    
      { (selectHospitalIsLinked && isOpenPermission) ? 
      (
        <>
          <Splitter
            style={{ width: "100%", height: "auto"}}
            panes={splitterPanes}
            onChange={onSplitterChange}
          >
            {/* 왼쪽 ai데이터 포함 이미지 판넬 */}
            <div className="panel-container">
              <div className="panel-header">
                <h3 className="panel-title">상악 교합면</h3>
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
                  imageSizeHeightBase={true}
                  drawDataMode={true}
                  updateData={updateOrthodonticDiary}
                  pageType="checkup"
                  imageWarnings={imageWarnings}
                  isShowFileName={true}
                />
              </div>
            </div>
            {/* 오른쪽 하악이미지 판넬  */}
            <div className="panel-container">
              <div className="panel-header">
                <h3 className="panel-title">하악 교합면</h3>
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
                  imageSizeHeightBase={true}
                  drawDataMode={true}
                  updateData={updateOrthodonticDiary}
                  pageType="checkup"
                  imageWarnings={imageWarnings}
                  isShowFileName={true}
                />
              </div>
            </div>
            {/* 오른쪽 검진항목 표시 판넬 */}
            <div className="panel-container" style={{ backgroundColor: '#f9fafb' }}>
              <div className="panel-header">
                <h3 className="panel-title">검진 정보</h3>
              </div>
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <CheckupDataEditPanel 
                  editMode={drawEditMode} 
                  onInfoClick={handleOpenVideoInfo}
                />
              </div>
            </div>
          </Splitter>
          
          {/* 액션 버튼 영역 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            padding: '20px',
            borderTop: '1px solid #e5e7eb',
            backgroundColor: '#f9fafb'
          }}>
            <Button
              onClick={() => navigate(`/main/orthodontic-diary-compare/${id}`)}
              themeColor="primary"
              size="large"
              style={{ minWidth: '120px' }}
              disabled={!checkup3Data?.checkup_result || Object.keys(checkup3Data.checkup_result).length === 0}
            >
              <SvgIcon icon={eyeIcon} size="small" style={{ marginRight: '8px' }} />
              비교 페이지
            </Button>
          </div>
        </>
      ) : (
        <div style={{width:"100%",height:"100%",display:"flex",justifyContent:"center",alignItems:"center"}}>
          <h3>해당 화면을 볼 수 있는 권한이 없습니다.</h3>
        </div>
      )}
      </CardBody>
      </Card>

      <style jsx>{`
        .panel-container {
          padding: 20px;
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 2px solid #e5e7eb;
        }

        .panel-title {
          font-size: 18px;
          font-weight: 600;
          color: #374151;
          margin: 0;
        }

        .mode-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
        }

        .mode-label {
          cursor: pointer;
          color: #9ca3af;
          transition: color 0.2s ease;
        }

        .mode-label:hover {
          color: #6b7280;
        }

        .mode-label.active {
          color: #3b82f6;
          font-weight: 600;
        }

        .separator {
          color: #d1d5db;
        }

        .image-container {
          flex: 1;
          background-color: #f9fafb;
          border-radius: 12px;
          padding: 12px;
          overflow: hidden;
        }

        .treatment-card {
          background-color: white;
          border-radius: 16px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </>
  )
};