/**
 * OrthodonticDiaryCheckup
 *-------------------------------------------------------------------------------------------
 * 교정일기 AI 검진 결과 페이지
 * Checkup3Report 구조를 기반으로 교정일기용으로 수정
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useParams, useNavigate, useLocation } from "react-router-dom";

import {
  Card,
  CardHeader,
  CardBody,
} from "@progress/kendo-react-layout";
import { Splitter } from "@progress/kendo-react-layout";
import { useQueryClient } from '@tanstack/react-query';
import { MessageDialog } from 'components/common/MessageDialog';
import { 
  useGet,
  usePut,
  useLoginInfoStore, useSelectHospitalIsLinkedStore,
  FullLoading, 
  getFormatDate,
  isEmptyObject,
  useOrthodonticDiaryImageStore,
  useSelectHospitalIdStore,
  clearOrthodonticDiaryMemory
} from 'libs';

import { Checkup3DrawBoard } from 'components/report3/Checkup3DrawBoard'
import { OrthodonticTopBar } from 'components/orthodontic/OrthodonticTopBar'
import { CheckupDataEditPanel } from 'components/report3/CheckupDataEditPanel'
import { 
  useCheckup3DataStore,
  usePanelSizeChageStore, 
  useCheckup3CurrentSelectReportTypeStore
 } from 'components/report3/useCheckup3Stores'

import { TreatmentItemInfo } from 'components/report3/consultant-edit';
import { Button } from '@progress/kendo-react-buttons';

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
    const storedMeta = sessionStorage.getItem('orthodontic_diary_images_meta');
    if (storedMeta) {
      const meta = JSON.parse(storedMeta);
      return meta.diaryId;
    }
    
    return null;
  }, [paramId]);
  
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const {loginInfo} = useLoginInfoStore();
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();
  const {selectHospitalId} = useSelectHospitalIdStore();
  const [isOpenPermission, setIsOpenPermission] = React.useState(true); 

  const {checkup3Data, setCheckup3Data} = useCheckup3DataStore();
  const {bChangeSizeToggle, setChangeSizeToggle} = usePanelSizeChageStore();
  const {currentSelectReportType, setCurrentSelectReportType} = useCheckup3CurrentSelectReportTypeStore();
  const [drawEditMode, setDrawEditMode] = React.useState(false);
  const [splitterPanes, setSplitterPanes] = React.useState(FRAME_PANE);
  const [msg, setMsg] = React.useState({visible:false});
  const [openTreatmentItemInfo, setOpenTreatmentItemInfo] = React.useState({visible:false, data:null});
  
  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      // 다른 교정일기 관련 페이지로 이동하는 경우는 제외
      const currentPath = window.location.pathname;
      const isOrthodonticPage = currentPath.includes('/orthodontic-diary');
      
      if (!isOrthodonticPage) {
        clearOrthodonticDiaryMemory(id);
      }
    };
  }, [id]);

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
  
  /* 치료 항목 목록 조회 - 스마트 검진과 동일한 엔드포인트 사용 */
  const { data: data2, isLoading: isLoading2} = useGet(
    `/v1/dentist/checkup-report3/hospital-treatment-item/list/${selectHospitalId}`,
    [`treatmentitemlist`, selectHospitalId],
    0,
    true,
    false
  );
  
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

  /* Zustand store에서 사진 데이터 불러오기 */
  const [isLoading, setIsLoading] = React.useState(true);
  const { getDiaryImages } = useOrthodonticDiaryImageStore();
  const images = React.useMemo(() => {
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
      }
    }
    setDataLoaded(true);
    
    // images가 없으면 로딩 상태 유지
    if (!images || Object.keys(images).length === 0) {
      return;
    }
    
    setIsLoading(false);
  }, [id, images]);
  
  
  // 교정일기 데이터를 checkup3 형식으로 변환
  const reportData = React.useMemo(() => {
      if(dataLoaded && images && Object.keys(images).length > 0) {
        // 사진 데이터를 checkup3 형식으로 변환
        const checkupImages = {};
        const additionalImages = [];
        
        // images는 {type: photoData} 형식
        Object.entries(images).forEach(([type, photo]) => {
          if(['maxilla', 'frontal', 'left', 'right', 'mandible'].includes(type)) {
            // 구강 내 사진은 checkup_image로
            checkupImages[type] = {
              file_id: photo.id || `temp_${Date.now()}_${type}`,
              file_url: photo.url || photo.preview,
              size: photo.size || "",
              type: type
            };
          } else if(['xray', 'ceph'].includes(type)) {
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
          ['maxilla', 'mandible', 'frontal', 'left', 'right'].forEach(imageType => {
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
        
        // sessionStorage에서 photos_meta 정보 가져오기 (round 정보 포함)
        const storedImagesMeta = sessionStorage.getItem('orthodontic_diary_images_meta');
        let times = 1; // 기본값
        
        if (storedImagesMeta) {
          const parsedImagesMeta = JSON.parse(storedImagesMeta);
          times = parsedImagesMeta.round || 1;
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
          times: times,  // 회차 정보 추가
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
      
  }, [images, id, existingCheckupData, dataLoaded]);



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

  /* checkup3Data 변경 감지하여 자동으로 sessionStorage에 저장 */
  React.useEffect(() => {
    // 초기 로드 시에는 저장하지 않음 (reportData와 동일한 경우)
    if (!checkup3Data || !checkup3Data.checkup_result || !id) return;
    
    // checkup_result가 변경되었을 때만 저장
    if (checkup3Data.checkup_result && !isEmptyObject(checkup3Data.checkup_result)) {
      const checkupDataForStorage = {
        diaryId: id,
        checkupResult: checkup3Data.checkup_result,
        aiReport: checkup3Data.ai_report,
        updatedAt: new Date().toISOString()
      };
      
      sessionStorage.setItem('orthodontic_diary_checkup', JSON.stringify(checkupDataForStorage));
    }
  }, [checkup3Data?.checkup_result, checkup3Data?.ai_report, id]);



  /**
   * 검진 저장 로직
   */
  const onSave = React.useCallback(() => {  
    // 교정일기 검진 데이터 sessionStorage에 저장
    if(checkup3Data) {
      const checkupDataForStorage = {
        diaryId: id,
        checkupResult: checkup3Data.checkup_result,
        aiReport: checkup3Data.ai_report,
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
      
      // Set flag in sessionStorage before navigation
      sessionStorage.setItem('orthodontic_diary_navigation_from', 'checkup');
      
      setTimeout(() => {
        navigate(`/main/orthodontic-diary-compare/${id}`, {
          state: { from: 'checkup', orthoDiaryId: location.state?.orthoDiaryId }
        });
      }, 1500);
    }
	
  },[checkup3Data,id,navigate,location.state]);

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
        </>
      ) : (
        <div style={{width:"100%",height:"100%",display:"flex",justifyContent:"center",alignItems:"center"}}>
          <h3>해당 화면을 볼 수 있는 권한이 없습니다.</h3>
        </div>
      )}
      </CardBody>
      </Card>

      <style jsx="true">{`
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