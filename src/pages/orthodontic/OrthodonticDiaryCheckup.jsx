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
  isEmptyObject,
  useOrthodonticDiaryImageStore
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
  const {id: paramId} = useParams();
  // ID가 없으면 sessionStorage에서 확인
  const id = React.useMemo(() => {
    if (paramId) return paramId;
    
    // sessionStorage에서 최근 업로드한 교정일기 ID 확인
    const storedMeta = sessionStorage.getItem('orthodontic_diary_photos_meta');
    if (storedMeta) {
      const meta = JSON.parse(storedMeta);
      return meta.diaryId;
    }
    
    return null;
  }, [paramId]);
  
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
  const [hasUnsavedChanges, setHasUnsavedChanges] = React.useState(false);
  const [originalCheckup3Data, setOriginalCheckup3Data] = React.useState(null);
  const [openTreatmentItemInfo, setOpenTreatmentItemInfo] = React.useState({visible:false, data:null});
  const [imageWarnings, setImageWarnings] = React.useState({});
  const {selectHospitalId} = useSelectHospitalIdStore();

  // 페이지 진입 시 Dentist 검진 모드를 기본으로 설정
  React.useEffect(() => {
    // 약간의 지연을 주어 다른 초기화가 완료된 후 실행
    const timer = setTimeout(() => {
        setCurrentSelectReportType('checkup_result');
    }, 100);
    
    return () => clearTimeout(timer);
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

  /* Zustand store에서 사진 데이터 불러오기 */
  const [isLoading, setIsLoading] = React.useState(true);
  const { getDiaryImages } = useOrthodonticDiaryImageStore();
  const diaryImages = React.useMemo(() => {
    return getDiaryImages(id);
  }, [id, getDiaryImages]);
  
  /* sessionStorage에서 기존 검진 데이터 불러오기 */
  const [existingCheckupData, setExistingCheckupData] = React.useState(null);
  
  React.useEffect(() => {
    // sessionStorage에서 기존 검진 데이터 확인
    const storedCheckup = sessionStorage.getItem('orthodontic_diary_checkup');
    if (storedCheckup) {
      const parsedCheckup = JSON.parse(storedCheckup);
      if (parsedCheckup.diaryId === id) {
        setExistingCheckupData(parsedCheckup);
      }
    }
    
    // diaryImages가 없으면 로딩 상태 유지
    if (!diaryImages || Object.keys(diaryImages).length === 0) {
      return;
    }
    
    setIsLoading(false);
  }, [id, diaryImages]);
  
  // 교정일기 데이터를 checkup3 형식으로 변환
  const reportData = React.useMemo(() => {
      if(diaryImages && Object.keys(diaryImages).length > 0) {
        // 사진 데이터를 checkup3 형식으로 변환
        const checkupImages = {};
        const additionalImages = [];
        
        // diaryImages는 {type: photoData} 형식
        Object.entries(diaryImages).forEach(([type, photo]) => {
          if(['upper_occlusal', 'frontal', 'right_buccal', 'left_buccal', 'lower_occlusal'].includes(type)) {
            // 구강 내 사진은 checkup_image로
            checkupImages[type] = {
              file_id: photo.id || `temp_${Date.now()}_${type}`,
              file_url: photo.url || photo.preview,
              size: photo.size || "",
              type: type
            };
          } else if(['panoramic', 'cephalometric'].includes(type)) {
            // X-ray 이미지는 additional_image로
            additionalImages.push({
              file_id: photo.id || `temp_${Date.now()}_${type}`,
              filename: type,
              size: photo.size || "",
              file_url: photo.url || photo.preview,
              image_type: "xray"
            });
          }
        });
        
        // 각 이미지에 대한 기본 검진 데이터 구조 생성
        const initCheckupData = () => {
          const data = {};
          Object.keys(checkupImages).forEach(imageType => {
            // 기존 검진 데이터가 있으면 사용, 없으면 빈 구조 생성
            if (existingCheckupData?.checkupResult?.[imageType]) {
              data[imageType] = existingCheckupData.checkupResult[imageType];
            } else {
              data[imageType] = {
                crown: [],
                resin: [],
                inlay: [],
                implant: []
              };
            }
          });
          return data;
        };

        // sessionStorage에서 환자 정보 가져오기
        const storedPatient = sessionStorage.getItem('orthodontic_diary_patient');
        let patientInfo = {
          patient_id: "temp_patient_id",
          patient_name: "홍길동",
          patient_phone: "010-0000-0000"
        };
        
        if (storedPatient) {
          const parsedPatient = JSON.parse(storedPatient);
          patientInfo = {
            patient_id: parsedPatient.patient_id || "temp_patient_id",
            patient_name: parsedPatient.patient_name || parsedPatient.parent_name || "홍길동",
            patient_phone: parsedPatient.patient_phone || "010-0000-0000"
          };
        }
        
        // checkup3 형식으로 데이터 구성
        const newData = {
          id: id,
          patient_id: patientInfo.patient_id,
          patient_name: patientInfo.patient_name,
          patient_phone: patientInfo.patient_phone,
          orthodontic_start_date: new Date().toISOString(),
          checkup_status: existingCheckupData ? 2 : 1,  // 기존 데이터가 있으면 완료 상태
          consultant_status: 0,
          additional_image: existingCheckupData?.additionalImages || additionalImages,
          ai_report: existingCheckupData?.aiReport || initCheckupData(),
          checkup_image: checkupImages,
          checkup_result: existingCheckupData?.checkupResult || initCheckupData(),
          consultant_messages: {consultant_check_items:[],consultant_boilerplate_texts:[]},
          contractual_precautions: {},
          documents: [],
          treatment_plan: existingCheckupData?.treatmentPlan || [],
          treatment_plan_final: [],
          updated: getFormatDate(new Date(),"yyyy/MM/dd"),
          created: getFormatDate(new Date(),"yyyy/MM/dd"),
        };
        
        return {...newData};
      }
 
      return {};       
      
  }, [diaryImages, id, existingCheckupData]);

  /* 초기 데이터 저장 - 최초 1회만 실행 */
  React.useEffect(() => {
    if (reportData && Object.keys(reportData).length > 0 && !checkup3Data?.id) {
      setCheckup3Data(reportData);
      setOriginalCheckup3Data(JSON.stringify(reportData));
      setHasUnsavedChanges(false);
    }
  }, [reportData, checkup3Data?.id, setCheckup3Data]);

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
      setIsOpenPermission(selectHospitalIsLinked && loginInfo?.member_type === "D");
    }
  },[reportData, selectHospitalIsLinked, loginInfo?.member_type]);

  /* 선택 리포트 데이터가 ai가 아니면 수정 모드 활성화 */
  React.useEffect(()=>{
      setDrawEditMode((currentSelectReportType === "ai_report")? false:true);
  },[currentSelectReportType]);

  /* 체크업 이미지 리스트 만들기 */
  const convertCheckupImageList = (images, filterType) => {
    if (!images || Object.keys(images).length === 0) {
      return [];
    }
    
    return Object.entries(images)
      .filter(([key, value]) => value && Object.keys(value).length > 0 && (!filterType || key === filterType))
      .map(([key, value]) => ({
        file_id: value?.file_id ?? 0,
        filename: key,
        size: value?.size ?? "",
        file_url: value?.file_url ?? "",
        image_type: "notEmpty"
      }));
  }

  /* 상악/하악 이미지 분리 */
  const upperOcclusalImages = React.useMemo(() => {
    return convertCheckupImageList(checkup3Data?.checkup_image, 'upper_occlusal');
  }, [checkup3Data?.checkup_image]);

  const lowerOcclusalImages = React.useMemo(() => {
    return convertCheckupImageList(checkup3Data?.checkup_image, 'lower_occlusal');
  }, [checkup3Data?.checkup_image]);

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

    // 교정일기 검진 데이터 sessionStorage에 저장
    if(checkup3Data) {
      
      const checkupDataForStorage = {
        diaryId: id,
        checkupResult: checkup3Data.checkup_result,
        aiReport: checkup3Data.ai_report,
        treatmentPlan: newTreatmentPlan,
        additionalImages: checkup3Data.additional_image,
        updatedAt: new Date().toISOString()
      };
      
      sessionStorage.setItem('orthodontic_diary_checkup', JSON.stringify(checkupDataForStorage));
      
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

  /* 이미지 데이터 변경 핸들러 */
  const handleImageDataChange = React.useCallback((imageType, drawData, lines) => {
    // checkup3Data 업데이트
    const updatedData = { ...checkup3Data };
    if (!updatedData.checkup_result) {
      updatedData.checkup_result = {};
    }
    updatedData.checkup_result[imageType] = drawData;
    setCheckup3Data(updatedData);
    setHasUnsavedChanges(true);
  }, [checkup3Data, setCheckup3Data]);

  if (!id) {
    return (
      <Card className='treatment-card' style={{margin: '15px', padding: '10px', display: 'flex', flex: 1}}>
        <CardBody className='p-0 d-flex flex-wrap justify-content-center align-items-center'>
          <div style={{textAlign: 'center'}}>
            <h3>교정일기 ID를 찾을 수 없습니다.</h3>
            <Button onClick={() => navigate('/main/orthodontic-diary')} themeColor="primary" style={{marginTop: '20px'}}>
              목록으로 돌아가기
            </Button>
          </div>
        </CardBody>
      </Card>
    );
  }
  
  if (isLoading || isLoading2 || !checkup3Data) {return (<FullLoading />)} 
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
                  images={upperOcclusalImages}
                  boardWidth={"100%"} 
                  boardHeight={IMAGE_PANEL_HEIGHT}
                  imagePath={""}
                  imageSizeHeightBase={true}
                  drawDataMode={true}
                  updateData={updateOrthodonticDiary}
                  pageType="checkup"
                  imageWarnings={imageWarnings}
                  isShowFileName={true}
                  boardId="upper_occlusal"
                  onDataChange={(drawData, lines) => handleImageDataChange('upper_occlusal', drawData, lines)}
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
                  images={lowerOcclusalImages}
                  boardWidth={"100%"} 
                  boardHeight={IMAGE_PANEL_HEIGHT}
                  imagePath={""}
                  imageSizeHeightBase={true}
                  drawDataMode={true}
                  updateData={updateOrthodonticDiary}
                  pageType="checkup"
                  imageWarnings={imageWarnings}
                  isShowFileName={true}
                  boardId="lower_occlusal"
                  onDataChange={(drawData, lines) => handleImageDataChange('lower_occlusal', drawData, lines)}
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