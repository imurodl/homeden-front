/**
 * OrthodonticDiaryCompare
 *-------------------------------------------------------------------------------------------
 * 교정일기 이미지 비교 및 코멘트 작성 페이지
 * 이번 촬영 사진과 이전 치료 사진을 비교하고 코멘트 작성
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useParams, useNavigate } from "react-router-dom";
import { useQueryClient } from '@tanstack/react-query';

import {
  Card,
  CardHeader,
  CardBody,
} from "@progress/kendo-react-layout";
import { Splitter } from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { MessageDialog } from 'components/common/MessageDialog';
import { Notification, NotificationGroup } from "@progress/kendo-react-notification";
import { Fade } from "@progress/kendo-react-animation";
import { 
  useGet,usePut,usePost,
  useLoginInfoStore, useSelectHospitalStore, useSelectHospitalIsLinkedStore,useSelectHospitalIdStore,
  FullLoading, 
  getFormatDate,
  isEmptyObject,
  useOrthodonticDiaryImageStore
} from 'libs';
import config from '../../config/env';

import { Checkup3DrawBoard } from 'components/report3/Checkup3DrawBoard'
import { OrthodonticTopBar } from 'components/orthodontic/OrthodonticTopBar'
import { 
  useCheckup3DataStore,
  usePanelSizeChageStore, 
  useCheckup3CurrentSelectReportTypeStore,
  useTreatmentItemListStore
} from 'components/report3/useCheckup3Stores'
import { SvgIcon } from "@progress/kendo-react-common";
import { pencilIcon, eyeIcon } from '@progress/kendo-svg-icons';
import { DRAW_INFO_ITEMS } from 'data/defineDatas';

/* 프레임 판넬  (좌:중:우) - 3.5:3.5:3 비율 */
const FRAME_PANE = [
	{ size: "35%", collapsible: true, resizable: false},
	{ size: "35%", collapsible: true, resizable: false},
	{ }
];

/* 이미지 판넬  (상:하) - 썸네일 영역을 0px로 설정하여 숨김 */
const IMAGE_PANE = [
  {},
  { size: '0px', collapsible: false, resizable: false }
];

const IMAGE_PANEL_HEIGHT = "500px";

// 이미지 타입별 라벨
const IMAGE_TYPE_LABELS = {
  'upper_occlusal': '상악',
  'lower_occlusal': '하악',
  'frontal': '정면',
  'left_buccal': '좌측면',
  'right_buccal': '우측면',
  'panoramic': 'Panoramic',
  'cephalometric': 'Cephalometric'
};

// 코멘트 템플릿 예시
const COMMENT_TEMPLATES = [
  { id: 1, category: '치료중', text: '치료 경과가 매우 양호합니다. 현재 계획대로 진행되고 있습니다.' },
  { id: 2, category: '치료중', text: '구강 위생 관리에 더 신경 써주시기 바랍니다. 치태가 일부 관찰됩니다.' },
  { id: 3, category: '치료중', text: '와이어를 조정하였습니다. 2-3일간 약간의 불편감이 있을 수 있습니다.' },
  { id: 4, category: '치료중', text: '치아 이동이 순조롭게 진행되고 있습니다. 다음 내원시 추가 조정 예정입니다.' },
  { id: 5, category: '치료중', text: '브라켓 주변 청결 상태가 개선되었습니다. 계속 유지해주세요.' },
  { id: 6, category: '개선사항', text: '교정 장치 주변 음식물이 끼지 않도록 주의해주세요.' },
  { id: 7, category: '개선사항', text: '다음 내원 시까지 고무줄을 꾸준히 착용해주세요.' },
  { id: 8, category: '주의사항', text: '딱딱하거나 끈적이는 음식은 피해주세요.' }
];

// 이미지 데이터 생성 헬퍼 함수
const createImageData = (type, imageUrl, checkupResult) => {
  return {
    name: IMAGE_TYPE_LABELS[type] || type,
    path: imageUrl,
    orgPath: imageUrl,
    file_url: imageUrl,
    filename: type,
    drawInfo: checkupResult?.[type] || {}
  };
};

// 드로잉 데이터 수집 헬퍼 함수
const collectDrawingData = (checkupResult, imageType = null) => {
  const drawings = [];
  
  if (!checkupResult) return drawings;
  
  Object.entries(checkupResult).forEach(([imgType, imageData]) => {
    if (imageType && imgType !== imageType) return;
    
    if (imageData?.etc && Array.isArray(imageData.etc)) {
      imageData.etc.forEach(drawing => {
        if (drawing && drawing.type === 'shape') {
          drawings.push({
            ...drawing,
            imageType: imgType
          });
        }
      });
    }
  });
  
  return drawings;
};

export const OrthodonticDiaryCompare = () => {
  const {diaryId} = useParams();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const {loginInfo} = useLoginInfoStore();
  const {selectHospital} = useSelectHospitalStore();
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();
  const {selectHospitalId} = useSelectHospitalIdStore();
  const [isOpenPermission, setIsOpenPermission] = React.useState(true); 

  const [msg, setMsg] = React.useState({visible:false});
  const [splitterPanes, setSplitterPanes] = React.useState(FRAME_PANE);
  const [hasUnsavedChanges, setHasUnsavedChanges] = React.useState(false);
  
  // 상태 관리
  const [selectedTab, setSelectedTab] = React.useState(0);
  const [currentImages, setCurrentImages] = React.useState([]);
  const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
  const [selectedPreviousDiary, setSelectedPreviousDiary] = React.useState(null);
  const [selectedPreviousImage, setSelectedPreviousImage] = React.useState(null);
  const [comment, setComment] = React.useState('');
  const [comparisons, setComparisons] = React.useState([]);
  const [showNotification, setShowNotification] = React.useState(false);
  const [drawEditMode, setDrawEditMode] = React.useState(true);
  const [currentImageList, setCurrentImageList] = React.useState([]);
  const [previousImageList, setPreviousImageList] = React.useState([]);
  const [checkupFromStorage, setCheckupFromStorage] = React.useState(null);
  const [currentImageMap, setCurrentImageMap] = React.useState({});
  const [previousImageMap, setPreviousImageMap] = React.useState({});
  const [currentImageLines, setCurrentImageLines] = React.useState({});
  
  // Zustand store에서 이미지 가져오기
  const { getDiaryImages } = useOrthodonticDiaryImageStore();
  const diaryImages = getDiaryImages(diaryId);
  
  // Store 사용
  const {checkup3Data, setCheckup3Data} = useCheckup3DataStore();
  const {bChangeSizeToggle, setChangeSizeToggle} = usePanelSizeChageStore();
  const {currentSelectReportType, setCurrentSelectReportType} = useCheckup3CurrentSelectReportTypeStore();

  const onSplitterChange = (event) => {
    setSplitterPanes(event.newState);
  };

  // sessionStorage에서 검진 데이터 불러오기
  React.useEffect(() => {
    const storedCheckup = sessionStorage.getItem('orthodontic_diary_checkup');
    
    if (storedCheckup) {
      const parsedCheckup = JSON.parse(storedCheckup);
      if (parsedCheckup.diaryId === diaryId) {
        setCheckupFromStorage(parsedCheckup);
      }
    }
  }, [diaryId]);

  // currentData는 사용하지 않으므로 제거

  /* 이전 교정일기 목록 조회 (임시로 스마트 검진 목록 API 사용) */
  const { data: previousData, isLoading: isPreviousLoading } = useGet(
    `/v1/dentist/checkup3-report/report-list-summary1/${selectHospitalId}`,
    [`getPreviousOrthodonticDiaries`,selectHospitalId],
    0,true,false
  );

  /* 현재 이미지 설정 - Zustand store에서 데이터 사용 */
  React.useEffect(() => {
    console.log('OrthodonticDiaryCompare - diaryImages:', diaryImages);
    console.log('OrthodonticDiaryCompare - checkupFromStorage:', checkupFromStorage);
    console.log('OrthodonticDiaryCompare - checkupResult detail:', checkupFromStorage?.checkupResult);
    
    if(diaryImages && Object.keys(diaryImages).length > 0) {
      console.log('Using images from store in Compare page');
      const images = [];
      const imageList = [];
      const imageMap = {};
      
      // 정해진 순서대로 이미지 처리
      const imageOrder = ['upper_occlusal', 'lower_occlusal', 'frontal', 'left_buccal', 'right_buccal'];
      
      imageOrder.forEach(type => {
        const photo = diaryImages[type];
        if (photo) {
          const imageUrl = photo.url || photo.preview;
          console.log(`Processing ${type}:`, photo);
          console.log(`Image URL for ${type}:`, imageUrl);
          
          images.push({
            type: type,
            url: imageUrl,
            label: IMAGE_TYPE_LABELS[type] || type
          });
          
          const imageData = {
            name: IMAGE_TYPE_LABELS[type] || type,
            path: imageUrl,
            orgPath: imageUrl,
            file_url: imageUrl,  // file_url 추가
            filename: type,  // filename 추가
            drawInfo: checkupFromStorage?.checkupResult?.[type] || {}  // 전체 검진 데이터 전달
          };
          
          // 디버깅: 전체 검진 데이터 확인
          console.log(`${type} drawInfo:`, checkupFromStorage?.checkupResult?.[type]);
          console.log(`${type} etc 필드:`, checkupFromStorage?.checkupResult?.[type]?.etc);
          
          imageList.push(imageData);
          imageMap[type] = imageData;
        }
      });
      
      // X-ray 이미지 처리
      ['panoramic', 'cephalometric'].forEach(type => {
        const photo = diaryImages[type];
        if (photo) {
          const imageUrl = photo.url || photo.preview;
          console.log(`Processing X-ray ${type}:`, photo);
          console.log(`X-ray Image URL for ${type}:`, imageUrl);
          
          images.push({
            type: type,
            url: imageUrl,
            label: IMAGE_TYPE_LABELS[type] || 'X-ray'
          });
          
          // X-ray 이미지도 imageMap과 imageList에 추가
          const imageData = createImageData(type, imageUrl, checkupFromStorage?.checkupResult);
          
          imageList.push(imageData);
          imageMap[type] = imageData;
        }
      });
      
      console.log('Processed imageList:', imageList);
      console.log('Processed imageMap:', imageMap);
      
      setCurrentImages(images);
      setCurrentImageList(imageList);
      setCurrentImageMap(imageMap);
      
      // checkup3Data 설정
      if(checkupFromStorage) {
        // checkupResult를 깊은 복사하여 etc 필드 포함
        const checkupResult = checkupFromStorage.checkupResult || {};
        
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
        
        setCheckup3Data({
          id: diaryId,
          patient_id: patientInfo.patient_id,
          patient_name: patientInfo.patient_name,
          patient_phone: patientInfo.patient_phone,
          checkup_result: checkupResult,
          ai_report: checkupFromStorage.aiReport || {},
          treatment_plan: checkupFromStorage.treatmentPlan || [],
          additional_image: checkupFromStorage.additionalImages || [],
          etc: checkupResult.etc || [] // 전역 etc 필드도 포함
        });
        
        // currentSelectReportType을 'checkup_result'로 설정
        setCurrentSelectReportType('checkup_result');
        
        // 저장된 직선 데이터 복원
        if(checkupResult) {
          const savedLines = {};
          Object.entries(checkupResult).forEach(([imageType, data]) => {
            if(data?.lines) {
              savedLines[imageType] = data.lines;
            }
          });
          setCurrentImageLines(savedLines);
        }
      }
    } else if (!diaryImages || Object.keys(diaryImages).length === 0) {
      // Zustand store에 데이터가 없는 경우
      console.warn('Zustand store에서 사진 데이터를 찾을 수 없습니다.');
      
      // 비어있는 상태로 설정
      setCurrentImages([]);
      setCurrentImageList([]);
      setCurrentImageMap({});
      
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
      
      setCheckup3Data({
        id: diaryId,
        patient_id: patientInfo.patient_id,
        patient_name: patientInfo.patient_name,
        patient_phone: patientInfo.patient_phone,
        checkup_result: {},
        ai_report: {},
        treatment_plan: [],
        additional_image: [],
        etc: []
      });
    }
  }, [diaryImages, checkupFromStorage, diaryId, setCheckup3Data, setCurrentSelectReportType]);

  /* 이전 교정일기 목록 설정 (현재 환자의 이전 기록만 필터링) */
  React.useEffect(() => {
    if(previousData?.success && previousData?.data) {
      // sessionStorage에서 환자 정보가 없으므로 모든 이전 기록을 표시
      const filtered = previousData.data
        .filter(item => 
          item.id !== parseInt(diaryId) &&
          item.checkup_status === 2 // 전송완료된 것만
        );
      
      // 첫 번째 이전 데이터로 자동 설정
      if (filtered.length > 0) {
        handlePreviousDiarySelect(filtered[0]);
      }
    }
  }, [previousData, diaryId]);

  /* 이전 교정일기 선택 시 해당 이미지 로드 */
  const handlePreviousDiarySelect = React.useCallback(async (diary) => {
    if(!diary) return;
    
    try {
      // 선택한 이전 교정일기의 상세 데이터 조회
                  const response = await fetch(`${config.API_BASE_URL}/common/v1/dentist/checkup3-report/report/${diary.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('HOMEDEN_ACCESS_TOKEN')}`
        }
      });
      
      const result = await response.json();
      
      if(result.success && result.data) {
        const data = result.data;
        const images = [];
        const imageList = [];
        
        // 이전 일기의 이미지 추출 (현재와 동일한 방식)
        if(data.checkup_image) {
          const checkupImages = JSON.parse(data.checkup_image || '{}');
          Object.entries(checkupImages).forEach(([key, value]) => {
            if(value && (value.file_url || value.url)) {
              images.push({
                type: value.type || key,
                url: value.file_url || value.url,
                label: IMAGE_TYPE_LABELS[value.type || key] || key
              });
              
              // Checkup3DrawBoard용 이미지 리스트
              imageList.push({
                name: IMAGE_TYPE_LABELS[value.type || key] || key,
                path: value.file_url || value.url,
                orgPath: value.file_url || value.url,
                file_url: value.file_url || value.url,  // file_url 추가
                filename: value.type || key,  // filename 추가
                drawInfo: data[`${key}_draw_info`] || []
              });
            }
          });
        }
        
        // additional_image에서 X-ray 이미지 추출
        if(data.additional_image) {
          const additionalImages = JSON.parse(data.additional_image || '[]');
          additionalImages.forEach(img => {
            if(img && (img.file_url || img.url)) {
              images.push({
                type: img.filename || img.type || 'xray',
                url: img.file_url || img.url,
                label: IMAGE_TYPE_LABELS[img.filename || img.type] || 'X-ray'
              });
            }
          });
        }
        
        // 현재 선택된 이미지와 같은 타입의 이미지 자동 선택
        const currentType = currentImages[currentImageIndex]?.type;
        const sameTypeImage = images.find(img => img.type === currentType);
        
        setSelectedPreviousDiary(diary);
        setSelectedPreviousImage(sameTypeImage || images[0]);
        setPreviousImageList(imageList);
        
        // 이전 이미지 타입별 맵 생성
        const prevImageMap = {};
        imageList.forEach((img, index) => {
          const type = ['upper_occlusal', 'frontal', 'right_buccal', 'left_buccal', 'lower_occlusal'][index];
          if (type) {
            prevImageMap[type] = img;
          }
        });
        setPreviousImageMap(prevImageMap);
      }
    } catch (error) {
      console.error('이전 교정일기 로드 실패:', error);
      setMsg({visible: true, title: "오류", msg: "이전 교정일기를 불러오는데 실패했습니다."});
    }
  }, [currentImages, selectedTab]);

  /* 드로잉 데이터 업데이트 */
  const updateOrthodonticDiary = React.useCallback((imageType, drawInfo) => {
    // 현재 이미지의 드로잉 정보 업데이트
    const updatedImageList = [...currentImageList];
    if (updatedImageList[selectedTab]) {
      updatedImageList[selectedTab].drawInfo = drawInfo;
      setCurrentImageList(updatedImageList);
    }
    
    // checkup3Data 업데이트
    const updatedData = { ...checkup3Data };
    const typeKey = currentImages[selectedTab]?.type;
    if (typeKey) {
      updatedData[`${typeKey}_draw_info`] = drawInfo;
      setCheckup3Data(updatedData);
    }
    
    setHasUnsavedChanges(true);
  }, [currentImageList, selectedTab, checkup3Data, currentImages, setCheckup3Data]);
  
  /* 드로잉 및 직선 데이터 변경 핸들러 */
  const handleDataChange = React.useCallback((drawData, lines) => {
    const typeKey = currentImages[selectedTab]?.type;
    console.log('handleDataChange called:', typeKey, drawData, lines);
    
    if (typeKey) {
      // 직선 데이터 저장
      setCurrentImageLines(prev => ({
        ...prev,
        [typeKey]: lines || []
      }));
      
      // checkup3Data의 etc 필드 업데이트
      const updatedData = { ...checkup3Data };
      if (!updatedData.checkup_result) {
        updatedData.checkup_result = {};
      }
      
      // 이미지별로 드로잉 데이터 저장
      if (!updatedData.checkup_result[typeKey]) {
        updatedData.checkup_result[typeKey] = {};
      }
      
      // drawData가 있는 경우에만 처리
      if (drawData && typeof drawData === 'object') {
        // drawData의 etc 필드(드로잉 데이터)를 저장
        if (drawData.etc) {
          updatedData.checkup_result[typeKey].etc = drawData.etc;
        }
        
        // 기존 검진 박스 데이터도 유지
        Object.keys(drawData).forEach(key => {
          if (key !== 'etc') {
            updatedData.checkup_result[typeKey][key] = drawData[key];
          }
        });
      }
      
      // 직선 데이터를 별도 필드에 저장
      if (lines && lines.length > 0) {
        if (!updatedData.checkup_result[typeKey]) {
          updatedData.checkup_result[typeKey] = {};
        }
        updatedData.checkup_result[typeKey].lines = lines;
      }
      
      console.log('Updated checkup3Data:', updatedData);
      setCheckup3Data(updatedData);
      
      setHasUnsavedChanges(true);
    }
  }, [selectedTab, currentImages, checkup3Data, setCheckup3Data]);

  /* 코멘트 변경 */
  const handleCommentChange = (value) => {
    setComment(value);
    setHasUnsavedChanges(true);
  };

  /* 모드 변경 함수 */
  const handleModeChange = (mode) => {
    setCurrentSelectReportType(mode);
  };

  /* 저장 */
  const onSave = React.useCallback(async () => {
    try {
      // 기존 검진 데이터 가져오기
      const storedCheckup = sessionStorage.getItem('orthodontic_diary_checkup');
      let checkupData = {};
      
      if (storedCheckup) {
        const parsedCheckup = JSON.parse(storedCheckup);
        if (parsedCheckup.diaryId === diaryId) {
          checkupData = parsedCheckup;
        }
      }
      
      // 모든 이미지의 직선 데이터를 수집
      const allLines = [];
      Object.entries(currentImageLines).forEach(([imageType, lines]) => {
        if (lines && lines.length > 0) {
          lines.forEach(line => {
            allLines.push({
              type: 'shape',
              value: {
                shape_type: 'Line',
                shape_value: {
                  points: line.points,
                  stroke: line.stroke,
                  strokeWidth: line.strokeWidth,
                  lineJoin: 'round',
                  imageType: imageType // 어떤 이미지에 그려진 직선인지 표시
                }
              }
            });
          });
        }
      });
      
      // 모든 이미지의 드로잉 데이터를 수집
      const allDrawings = collectDrawingData(checkup3Data.checkup_result);
      
      // checkup3Data 업데이트 - 직선과 드로잉을 전역 etc에 저장
      const updatedCheckup3Data = {
        ...checkup3Data,
        checkup_result: {
          ...checkup3Data.checkup_result,
          etc: [
            ...allDrawings,
            ...allLines
          ]
        }
      };
      
      console.log('Saving data - drawings:', allDrawings, 'lines:', allLines);
      
      // 검진 데이터 업데이트 - 직선 데이터는 각 이미지의 lines 필드에 이미 저장되어 있음
      const updatedCheckupData = {
        ...checkupData,
        checkupResult: checkup3Data.checkup_result, // 여기에 각 이미지별 lines 필드가 포함됨
        aiReport: checkup3Data.ai_report || updatedCheckup3Data.ai_report,
        treatmentPlan: checkupData.treatmentPlan || [],
        additionalImages: checkupData.additionalImages || [],
        updatedAt: new Date().toISOString()
      };
      
      sessionStorage.setItem('orthodontic_diary_checkup', JSON.stringify(updatedCheckupData));
      
      // 비교 데이터도 저장
      const compareDataForStorage = {
        diaryId,
        comment,
        comparisons,
        selectedPreviousDiaryId: selectedPreviousDiary?.id,
        updatedAt: new Date().toISOString()
      };
      
      sessionStorage.setItem('orthodontic_diary_compare', JSON.stringify(compareDataForStorage));
      
      setMsg({visible: true, title: "저장 완료", msg: "비교 및 코멘트가 저장되었습니다."});
      setHasUnsavedChanges(false);
      
    } catch (error) {
      setMsg({visible: true, title: "저장 실패", msg: "저장 중 오류가 발생했습니다."});
    }
  }, [diaryId, checkup3Data, comment, comparisons, selectedPreviousDiary, currentImageLines]);

  // 로딩 상태 개선 - sessionStorage 데이터가 없어도 진입 가능하도록
  const isLoading = isPreviousLoading;
  if (isLoading) {return (<FullLoading />)} 

  return  (
    <>
     <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
     
     {/* 템플릿 추가 알림 */}
     <NotificationGroup
       style={{
         position: 'fixed',
         bottom: 20,
         right: 20,
         zIndex: 10000
       }}
     >
       <Fade transitionEnterDuration={250} transitionExitDuration={250}>
         {showNotification && (
           <Notification
             type={{ style: 'success', icon: true }}
             closable={false}
           >
             <span>템플릿이 추가되었습니다!</span>
           </Notification>
         )}
       </Fade>
     </NotificationGroup>
     
     <Card className='treatment-card' style={{margin: '15px', display: 'flex', flex: 1}}>
      <CardHeader className='p-0'>
      { (selectHospitalIsLinked && isOpenPermission) &&
        <OrthodonticTopBar 
          diaryData={{ id: diaryId, ...checkup3Data }} 
          step={"compare"} 
          onSave={onSave}
          hasUnsavedChanges={hasUnsavedChanges}
        /> 
      }
      </CardHeader>		

      <CardBody className='p-0 d-flex flex-column'>    
      { (selectHospitalIsLinked && isOpenPermission) ? 
      (
        <>
          {/* 부위 선택 UI */}
          <div style={{ 
            display: 'flex', 
            gap: '8px', 
            padding: '16px 24px',
            backgroundColor: 'white',
            borderBottom: '1px solid #e5e7eb',
            flexWrap: 'wrap'
          }}>
            {['upper_occlusal', 'lower_occlusal', 'frontal', 'left_buccal', 'right_buccal', 'panoramic', 'cephalometric'].map((type, index) => (
              <div
                key={type}
                onClick={() => setSelectedTab(index)}
                style={{
                  padding: '8px 20px',
                  backgroundColor: selectedTab === index ? '#3b82f6' : 'white',
                  color: selectedTab === index ? 'white' : '#6b7280',
                  border: selectedTab === index ? '2px solid #3b82f6' : '2px solid #e5e7eb',
                  borderRadius: '20px',
                  fontWeight: selectedTab === index ? '600' : '500',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: selectedTab === index ? '0 2px 4px rgba(59, 130, 246, 0.2)' : 'none',
                  transform: selectedTab === index ? 'scale(1.05)' : 'scale(1)'
                }}
                onMouseEnter={(e) => {
                  if (selectedTab !== index) {
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                    e.currentTarget.style.transform = 'scale(1.02)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedTab !== index) {
                    e.currentTarget.style.backgroundColor = 'white';
                    e.currentTarget.style.transform = 'scale(1)';
                  }
                }}
              >
                {IMAGE_TYPE_LABELS[type]}
              </div>
            ))}
          </div>

          {/* 이미지 비교 영역 */}
          <Splitter
            style={{ width: "100%", height: "auto"}}
            panes={splitterPanes}
            onChange={onSplitterChange}
          >
            {/* 왼쪽 패널: 현재 회차 선택된 부위 */}
            <div className="panel-container">
              <div className="panel-header">
                <h3 className="panel-title" style={{ paddingTop: '6px' }}>현재 회차 - {IMAGE_TYPE_LABELS[['upper_occlusal', 'lower_occlusal', 'frontal', 'left_buccal', 'right_buccal', 'panoramic', 'cephalometric'][selectedTab]]}</h3>
              </div>
              <div className="image-container">
                {(() => {
                  const imageType = ['upper_occlusal', 'lower_occlusal', 'frontal', 'left_buccal', 'right_buccal', 'panoramic', 'cephalometric'][selectedTab];
                  const currentImage = currentImageMap[imageType];
                  console.log('Rendering current image:', imageType, currentImage);
                  console.log('Current image path:', currentImage?.path);
                  console.log('Current image map:', currentImageMap);
                  console.log('Images array for DrawBoard:', currentImage ? [currentImage] : []);
                  return currentImage && currentImage.path ? (
                    <Checkup3DrawBoard 
                      panes={IMAGE_PANE} 
                      panelOrientation={"vertical"} 
                      drawEditMode={drawEditMode} 
                      imageListEditMode={false} 
                      showZoomEnable={false}
                      images={[currentImage]}
                      boardWidth={"100%"} 
                      boardHeight={IMAGE_PANEL_HEIGHT}
                      imagePath={""}
                      imageSizeHeightBase={imageType === 'cephalometric' ? false : true}
                      drawDataMode={true}
                      updateData={updateOrthodonticDiary}
                      pageType="orthodontic_compare"
                      imageWarnings={{}}
                      isShowFileName={false}
                      onDataChange={handleDataChange}
                    />
                  ) : (
                    <div style={{
                      height: IMAGE_PANEL_HEIGHT,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#f9fafb',
                      borderRadius: '8px'
                    }}>
                      <div style={{
                        textAlign: 'center',
                        color: '#6b7280'
                      }}>
                        <p style={{ fontSize: '14px', marginBottom: '8px' }}>이미지 없음</p>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* 중앙 패널: 이전 회차 같은 부위 */}
            <div className="panel-container">
              <div className="panel-header">
                <h3 className="panel-title">이전 회차 - {IMAGE_TYPE_LABELS[['upper_occlusal', 'lower_occlusal', 'frontal', 'left_buccal', 'right_buccal', 'panoramic', 'cephalometric'][selectedTab]]}</h3>
                <div className="mode-indicator">
                  <select
                    value={selectedPreviousDiary?.id || ''}
                    onChange={(e) => {
                      const diary = previousData?.data?.find(d => d.id === parseInt(e.target.value));
                      if (diary) handlePreviousDiarySelect(diary);
                    }}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      border: '1px solid #e5e7eb',
                      fontSize: '13px',
                      backgroundColor: 'white',
                      cursor: 'pointer',
                      minWidth: '140px',
                      height: '28px'
                    }}
                  >
                    <option value="">회차 선택</option>
                    {previousData?.data?.filter(item => 
                      item.id !== parseInt(diaryId) &&
                      item.checkup_status === 2
                    ).map((diary) => (
                      <option key={diary.id} value={diary.id}>
                        {diary.times || 1}회차 - {getFormatDate(diary.checkup_date, 'yyyy-MM-dd')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="image-container">
                {(() => {
                  const imageType = ['upper_occlusal', 'lower_occlusal', 'frontal', 'left_buccal', 'right_buccal', 'panoramic', 'cephalometric'][selectedTab];
                  const previousImage = previousImageMap[imageType];
                  return previousImage && previousImage.path ? (
                    <Checkup3DrawBoard 
                      panes={IMAGE_PANE} 
                      panelOrientation={"vertical"} 
                      drawEditMode={false} 
                      imageListEditMode={false} 
                      showZoomEnable={false}
                      images={[previousImage]}
                      boardWidth={"100%"} 
                      boardHeight={IMAGE_PANEL_HEIGHT}
                      imagePath={""}
                      imageSizeHeightBase={imageType === 'cephalometric' ? false : true}
                      drawDataMode={true}
                      updateData={() => {}}
                      pageType="orthodontic_compare"
                      imageWarnings={{}}
                      isShowFileName={false}
                    />
                  ) : (
                    <div style={{
                      height: IMAGE_PANEL_HEIGHT,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#f9fafb',
                      borderRadius: '8px'
                    }}>
                      <div style={{
                        textAlign: 'center',
                        color: '#6b7280'
                      }}>
                        <p style={{ fontSize: '14px', marginBottom: '8px' }}>이전 회차를 선택해주세요</p>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* 오른쪽 패널: 비교 코멘트 */}
            <div className="panel-container" style={{ backgroundColor: '#f9fafb' }}>
              <div className="panel-header">
                <h3 className="panel-title" style={{ paddingTop: '6px' }}>비교 코멘트</h3>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
                {/* 상용구 드롭다운 */}
                <div style={{ marginBottom: '16px' }}>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: '600' }}>
                    상용구 선택
                  </h4>
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        const selectedTemplate = COMMENT_TEMPLATES.find(t => t.id === parseInt(e.target.value));
                        if (selectedTemplate) {
                          setComment(prev => prev + (prev ? '\n' : '') + selectedTemplate.text);
                        }
                        e.target.value = ''; // 선택 후 초기화
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: '1px solid #e5e7eb',
                      fontSize: '14px',
                      backgroundColor: 'white',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="">상용구를 선택하세요</option>
                    {COMMENT_TEMPLATES.map((template) => (
                      <option key={template.id} value={template.id}>
                        [{template.category}] {template.text}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 비교 코멘트 입력 */}
                <div>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: '600' }}>
                    {IMAGE_TYPE_LABELS[['upper_occlusal', 'lower_occlusal', 'frontal', 'left_buccal', 'right_buccal', 'panoramic', 'cephalometric'][selectedTab]]} 비교 분석
                  </h4>
                  <textarea
                    value={comment}
                    onChange={(e) => handleCommentChange(e.target.value)}
                    placeholder={`현재 회차와 이전 회차의 ${IMAGE_TYPE_LABELS[['upper_occlusal', 'lower_occlusal', 'frontal', 'left_buccal', 'right_buccal', 'panoramic', 'cephalometric'][selectedTab]]} 변화를 비교하여 코멘트를 작성해주세요...`}
                    style={{
                      width: '100%',
                      minHeight: '350px',
                      padding: '12px',
                      borderRadius: '8px',
                      border: '2px solid #e5e7eb',
                      fontSize: '14px',
                      resize: 'vertical'
                    }}
                  />
                </div>
              </div>
            </div>
          </Splitter>

        </>
      ) : (
          <div className="hospital-access-denied">
            <div className="access-denied-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 15H12.01M12 12V9M5.07183 19H18.9282C20.4678 19 21.4301 17.3333 20.6603 16L13.7321 4C12.9623 2.66667 11.0378 2.66667 10.268 4L3.33978 16C2.56998 17.3333 3.53223 19 5.07183 19Z" 
                  stroke="#ff3a5f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3 className="access-denied-title">소속 의료기관 접근 권한이 없습니다</h3>
            <p className="access-denied-description">
              HomeDen 교정일기 서비스는 해당 의료기관의 소속 의사 및 직원만 이용 가능합니다.<br/>
              소속 등록이 필요하신 경우 관리자에게 문의해주세요.
            </p>
          </div>
      )}
      </CardBody>
      </Card>
      
      {/* 커스텀 스타일 */}
      <style jsx="true">{`
        .treatment-card {
          background-color: white;
          border-radius: 16px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        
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
        }
        
        .mode-label {
          font-size: 14px;
          color: #6b7280;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .mode-label.active {
          color: #3b82f6;
          font-weight: 600;
        }
        
        .separator {
          color: #d1d5db;
          font-size: 14px;
        }
        
        .image-container {
          flex: 1;
          background-color: #f9fafb;
          border-radius: 12px;
          padding: 12px;
          overflow: hidden;
        }
        
        .thumbnails::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
        
        .thumbnail {
          flex-shrink: 0;
          width: 80px;
          height: 80px;
          border-radius: 6px;
          overflow: hidden;
          cursor: pointer;
          border: 2px solid transparent;
          transition: all 0.2s ease;
          position: relative;
          background-color: #f9fafb;
        }
        
        .thumbnail:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
          border-color: #e0e7ff;
        }
        
        .thumbnail.active {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .thumbnail .thumbnail-label {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
          color: white;
          padding: 4px 6px;
          font-size: 11px;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .comparison-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .comparison-item {
          padding: 12px;
          background-color: #f9fafb;
          border-radius: 6px;
          border: 1px solid #e5e7eb;
        }
        
        .comparison-info {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }
        
        .image-type {
          font-weight: 600;
          color: #111827;
        }
        
        .vs-label {
          font-size: 14px;
          color: #6b7280;
        }
        
        .comparison-comment {
          font-size: 14px;
          color: #374151;
          line-height: 1.5;
        }
        
        .hospital-access-denied {
          text-align: center;
          padding: 60px 20px;
        }
        
        .access-denied-icon {
          margin-bottom: 24px;
        }
        
        .access-denied-title {
          font-size: 24px;
          font-weight: 600;
          color: #111827;
          margin-bottom: 12px;
        }
        
        .access-denied-description {
          font-size: 16px;
          color: #6b7280;
          line-height: 1.5;
        }
      `}</style>
    </>
  );
}