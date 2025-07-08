/**
 * OrthodonticDiaryCheckup
 *-------------------------------------------------------------------------------------------
 * 교정일기 AI 검진 결과 페이지
 * Checkup3Report 구조를 기반으로 교정일기용으로 수정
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
  // useGet, // API 호출 제거
  usePut,
  useLoginInfoStore, useSelectHospitalIsLinkedStore,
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
import { videoExternalIcon } from '@progress/kendo-svg-icons';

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
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();
  const [isOpenPermission, setIsOpenPermission] = React.useState(true); 

  const {checkup3Data, setCheckup3Data} = useCheckup3DataStore();
  const {bChangeSizeToggle, setChangeSizeToggle} = usePanelSizeChageStore();
  const {currentSelectReportType, setCurrentSelectReportType} = useCheckup3CurrentSelectReportTypeStore();
  const [drawEditMode, setDrawEditMode] = React.useState(false);
  const [splitterPanes, setSplitterPanes] = React.useState(FRAME_PANE);
  const [msg, setMsg] = React.useState({visible:false});
  const [originalCheckup3Data, setOriginalCheckup3Data] = React.useState(null);
  const [openTreatmentItemInfo, setOpenTreatmentItemInfo] = React.useState({visible:false, data:null});
  const [imageWarnings, setImageWarnings] = React.useState({});
  const [currentImageLines, setCurrentImageLines] = React.useState({});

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
  
  /* 치료 항목 목업 데이터 */
  const [data2, setData2] = React.useState(null);
  const [isLoading2, setIsLoading2] = React.useState(false);
  
  React.useEffect(() => {
    // 목업 데이터 설정
    setIsLoading2(true);
    const mockTreatmentItems = [
      {
        category_name: "교정 기본",
        image_info: "[]",
        info: '{}',
        updated: new Date().toISOString(),
        created: new Date().toISOString()
      },
      {
        category_name: "교정 장치",
        image_info: "[]",
        info: '{}',
        updated: new Date().toISOString(),
        created: new Date().toISOString()
      }
    ];
    setData2({ success: true, code: "0000", data: mockTreatmentItems });
    setIsLoading2(false);
  }, []);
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
  const [dataLoaded, setDataLoaded] = React.useState(false);
  
  React.useEffect(() => {
    // sessionStorage에서 기존 검진 데이터 확인
    const storedCheckup = sessionStorage.getItem('orthodontic_diary_checkup');
    if (storedCheckup) {
      const parsedCheckup = JSON.parse(storedCheckup);
      if (parsedCheckup.diaryId === id) {
        setExistingCheckupData(parsedCheckup);
        
        // 직선 데이터 복원
        if (parsedCheckup.lines) {
          setCurrentImageLines(parsedCheckup.lines);
        }
      }
    }
    setDataLoaded(true);
    
    // diaryImages가 없으면 로딩 상태 유지
    if (!diaryImages || Object.keys(diaryImages).length === 0) {
      return;
    }
    
    setIsLoading(false);
  }, [id, diaryImages]);
  
  
  // 교정일기 데이터를 checkup3 형식으로 변환
  const reportData = React.useMemo(() => {
      if(dataLoaded && diaryImages && Object.keys(diaryImages).length > 0) {
        // 사진 데이터를 checkup3 형식으로 변환
        const checkupImages = {};
        const additionalImages = [];
        
        // diaryImages는 {type: photoData} 형식
        Object.entries(diaryImages).forEach(([type, photo]) => {
          if(['maxilla', 'frontal', 'right_buccal', 'left_buccal', 'mandible'].includes(type)) {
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
        
        // 기본 빈 구조 생성
        const createEmptyCheckupData = () => {
          const data = {};
          ['maxilla', 'mandible', 'frontal', 'left_buccal', 'right_buccal'].forEach(imageType => {
            data[imageType] = {
              crown: [],
              resin: [],
              inlay: [],
              implant: []
            };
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
        // AI 검출 결과 생성 또는 가져오기
        let aiReportData = existingCheckupData?.aiReport || createEmptyCheckupData();
        let checkupResultData = existingCheckupData?.checkupResult || null;
        
        // checkupResult가 없으면 aiReport 복사
        if (!checkupResultData || isEmptyObject(checkupResultData)) {
          checkupResultData = JSON.parse(JSON.stringify(aiReportData));
        }
        
        const newData = {
          id: id,
          patient_id: patientInfo.patient_id,
          patient_name: patientInfo.patient_name,
          patient_phone: patientInfo.patient_phone,
          orthodontic_start_date: new Date().toISOString(),
          checkup_status: existingCheckupData ? 2 : 1,  // 기존 데이터가 있으면 완료 상태
          consultant_status: 0,
          additional_image: existingCheckupData?.additionalImages || additionalImages,
          ai_report: aiReportData,
          checkup_image: checkupImages,
          checkup_result: checkupResultData,  // 이미 ai_report로 초기화됨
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
      
  }, [diaryImages, id, existingCheckupData, dataLoaded]);

  /* 초기 데이터 저장 - 최초 1회만 실행 */
  React.useEffect(() => {
    if (reportData && Object.keys(reportData).length > 0 && !originalCheckup3Data) {
      // 초기 데이터는 reportData를 그대로 저장
      setOriginalCheckup3Data(JSON.stringify(reportData));
    }
  }, [reportData, originalCheckup3Data]);


  /* 교정일기 검진 데이터 수정 */
  const { mutate: updateOrthodonticDiary} = usePut([`updateOrthodonticDiary`], [], 0, 
    (data) => onSuccess(data), 
    () => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
  );
  const onSuccess = (data) => {
    if(data?.success) {
      setMsg({visible: true,title:"검진 수정",msg:"검진 수정에 성공했습니다", isSuccess:true});
      queryClient.invalidateQueries({ queryKey: [`getOrthodonticDiaryCheckup`] });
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
      const isEditMode = currentSelectReportType !== "ai_report";
      setDrawEditMode(isEditMode);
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
    return convertCheckupImageList(checkup3Data?.checkup_image, 'maxilla');
  }, [checkup3Data?.checkup_image]);

  const lowerOcclusalImages = React.useMemo(() => {
    return convertCheckupImageList(checkup3Data?.checkup_image, 'mandible');
  }, [checkup3Data?.checkup_image]);
  
  /* 초기 데이터 설정 - reportData가 준비되면 store에 설정 */
  React.useEffect(() => {
    if (reportData && Object.keys(reportData).length > 0) {
      // 이미 reportData 생성 시 변환되어 있으므로 추가 변환 불필요
      setCheckup3Data(reportData);
    }
  }, [reportData, setCheckup3Data]);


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
        lines: currentImageLines,  // 직선 데이터 추가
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
    // 직선 데이터 저장
    if (lines !== undefined) {
      setCurrentImageLines(prev => ({
        ...prev,
        [imageType]: lines || []
      }));
    }
    
    // checkup3Data 업데이트
    const updatedData = { ...checkup3Data };
    if (!updatedData.checkup_result) {
      updatedData.checkup_result = {};
    }
    
    // 드로잉 데이터와 직선 데이터를 함께 저장
    updatedData.checkup_result[imageType] = {
      ...drawData,
      lines: lines || []
    };
    
    setCheckup3Data(updatedData);
    
    
    // 기존 sessionStorage 데이터 가져오기
    const storedCheckup = sessionStorage.getItem('orthodontic_diary_checkup');
    let checkupDataForStorage = storedCheckup ? JSON.parse(storedCheckup) : {};
    
    // 업데이트된 데이터로 덮어쓰기 - 교정일기 형식 그대로 저장
    checkupDataForStorage = {
      ...checkupDataForStorage,
      diaryId: id,
      checkupResult: updatedData.checkup_result,
      aiReport: updatedData.ai_report || checkup3Data.ai_report,
      lines: currentImageLines,  // 직선 데이터 추가
      updatedAt: new Date().toISOString()
    };
    
    sessionStorage.setItem('orthodontic_diary_checkup', JSON.stringify(checkupDataForStorage));
  }, [checkup3Data, setCheckup3Data, id]);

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
          hasUnsavedChanges={false}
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
                  key={`upper_${currentSelectReportType}`}
                  boardId="maxilla"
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
                  onDataChange={(drawData, lines) => handleImageDataChange('maxilla', drawData, lines)}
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
                  key={`lower_${currentSelectReportType}`}
                  boardId="mandible"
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
                  onDataChange={(drawData, lines) => handleImageDataChange('mandible', drawData, lines)}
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