/**
 * OrthodonticDiaryCompare
 *-------------------------------------------------------------------------------------------
 * 교정일기 이미지 비교 및 코멘트 작성 페이지
 * 이번 촬영 사진과 이전 치료 사진을 비교하고 코멘트 작성
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useQueryClient } from '@tanstack/react-query';

import {
  Card,
  CardHeader,
  CardBody,
} from "@progress/kendo-react-layout";
import { Splitter } from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { MessageDialog } from 'components/common/MessageDialog';
import { Dialog, DialogActionsBar } from "@progress/kendo-react-dialogs";
import { Notification, NotificationGroup } from "@progress/kendo-react-notification";
import { Fade } from "@progress/kendo-react-animation";
import { 
  useGet,
  usePut,usePost,
  useLoginInfoStore, useSelectHospitalStore, useSelectHospitalIsLinkedStore,
  FullLoading, 
  getFormatDate,
  isEmptyObject,
  useOrthodonticDiaryImageStore,
  clearOrthodonticDiaryMemory
} from 'libs';
// import config from '../../config/env'; // API 호출 제거로 불필요

import { Checkup3DrawBoard } from 'components/report3/Checkup3DrawBoard'
import { OrthodonticTopBar } from 'components/orthodontic/OrthodonticTopBar'
import { 
  useCheckup3DataStore,
  usePanelSizeChageStore, 
  useCheckup3CurrentSelectReportTypeStore,
  useTreatmentItemListStore
} from 'components/report3/useCheckup3Stores'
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
  'maxilla': '상악',
  'mandible': '하악',
  'frontal': '정면',
  'left': '좌측면',
  'right': '우측면',
  'xray': 'Panoramic',
  'ceph': 'Cephalometric'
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
const createImageData = (type, imageUrl, checkupResult, checkupFromStorage = null) => {
  const drawingLines = checkupFromStorage?.lines?.[type] || [];
  const drawingShapes = checkupFromStorage?.shapes?.[type] || [];
  
  return {
    name: IMAGE_TYPE_LABELS[type] || type,
    path: imageUrl,
    orgPath: imageUrl,
    file_url: imageUrl,
    filename: type,
    drawInfo: {
      ...checkupResult?.[type],  // AI 결과 포함
      lines: drawingLines,       // 드로잉 데이터 오버라이드
      etc: drawingShapes         // 자유곡선 데이터 오버라이드
    }
  };
};


// Memoized current image display component
const CurrentImageDisplay = React.memo(({ 
  imageType, 
  currentImage, 
  updateOrthodonticDiary, 
  handleDataChange,
  currentSelectReportType 
}) => {
  if (!currentImage || !currentImage.path) {
    return (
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
  }
  
  return (
    <Checkup3DrawBoard 
      panes={IMAGE_PANE} 
      panelOrientation={"vertical"} 
      drawEditMode={true}
      imageListEditMode={false} 
      showZoomEnable={false}
      images={[currentImage]}
      boardWidth={"100%"} 
      boardHeight={IMAGE_PANEL_HEIGHT}
      imagePath={""}
      imageSizeHeightBase={imageType === 'ceph' ? false : true}
      drawDataMode={true}
      updateData={updateOrthodonticDiary}
      pageType="orthodontic_compare"
      imageWarnings={{}}
      isShowFileName={false}
      onDataChange={handleDataChange}
      currentSelectReportType={currentSelectReportType}
    />
  );
});

// Memoized previous image display component
const PreviousImageDisplay = React.memo(({ 
  imageType, 
  previousImage, 
  hasPreviousSelection,
  handlePreviousDataChange 
}) => {
  if (!previousImage || !previousImage.path) {
    return (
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
          <p style={{ fontSize: '14px', marginBottom: '8px' }}>
            {
              !hasPreviousSelection 
                ? '회차를 선택해주세요'
                : '해당 회차에 이미지가 없습니다'
            }
          </p>
        </div>
      </div>
    );
  }
  
  return (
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
      imageSizeHeightBase={imageType === 'ceph' ? false : true}
      drawDataMode={true}
      updateData={() => {}}
      pageType="orthodontic_compare"
      imageWarnings={{}}
      isShowFileName={false}
      onDataChange={handlePreviousDataChange}
    />
  );
});

export const OrthodonticDiaryCompare = () => {
  const {diaryId} = useParams();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const {loginInfo} = useLoginInfoStore();
  const {selectHospital} = useSelectHospitalStore();
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();
  const [isOpenPermission, setIsOpenPermission] = React.useState(true); 

  const [msg, setMsg] = React.useState({visible:false});
  const [splitterPanes, setSplitterPanes] = React.useState(FRAME_PANE);
  const [hasUnsavedChanges, setHasUnsavedChanges] = React.useState(false);
  const [showFirstTimeDialog, setShowFirstTimeDialog] = React.useState(false);
  const [hasShownFirstTimeDialog, setHasShownFirstTimeDialog] = React.useState(false);
  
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
  const [previousImages, setPreviousImages] = React.useState([]);
  const [checkupFromStorage, setCheckupFromStorage] = React.useState(null);
  const [currentImageMap, setCurrentImageMap] = React.useState({});
  const [previousImageMap, setPreviousImageMap] = React.useState({});
  const [currentImageLines, setCurrentImageLines] = React.useState({});
  const [previousImageLines, setPreviousImageLines] = React.useState({});
  const [currentImageShapes, setCurrentImageShapes] = React.useState({});
  const [previousImageShapes, setPreviousImageShapes] = React.useState({});
  
  // Preserve original AI checkup data separately to prevent overwrites
  const [originalCheckupData, setOriginalCheckupData] = React.useState(null);
  const [originalDrawingData, setOriginalDrawingData] = React.useState({
    lines: {},
    shapes: {}
  });
  
  // Edit mode detection
  const [isEditMode, setIsEditMode] = React.useState(false);
  
  // Auto-selection tracking
  const [hasAutoSelected, setHasAutoSelected] = React.useState(false);
  const [hasAutoSelectedComparison, setHasAutoSelectedComparison] = React.useState(false);
  
  // Per-image-type state management
  const [selectedPreviousDiaryPerType, setSelectedPreviousDiaryPerType] = React.useState({
    maxilla: null,
    mandible: null,
    frontal: null,
    left: null,
    right: null,
    xray: null,
    ceph: null
  });
  const [commentsPerType, setCommentsPerType] = React.useState({
    maxilla: '',
    mandible: '',
    frontal: '',
    left: '',
    right: '',
    xray: '',
    ceph: ''
  });
  
  // Zustand store에서 이미지 가져오기
  const { getDiaryImages } = useOrthodonticDiaryImageStore();
  const images = React.useMemo(() => getDiaryImages(diaryId), [diaryId, getDiaryImages]);
  // Store 사용
  const {checkup3Data, setCheckup3Data} = useCheckup3DataStore();
  const {bChangeSizeToggle, setChangeSizeToggle} = usePanelSizeChageStore();
  const {currentSelectReportType, setCurrentSelectReportType} = useCheckup3CurrentSelectReportTypeStore();
  
  // Get orthoDiaryId from navigation state or sessionStorage
  const orthoDiaryId = React.useMemo(() => {
    // First try navigation state
    if (location.state?.orthoDiaryId) {
      return location.state.orthoDiaryId;
    }
    
    // Then try sessionStorage patient data
    const patientData = sessionStorage.getItem('orthodontic_diary_patient');
    if (patientData) {
      const parsed = JSON.parse(patientData);
      if (parsed.id) {
        return parsed.id;
      }
    }
    
    // Fallback to diaryId (not ideal but better than nothing)
    return diaryId;
  }, [location.state, diaryId]);

  // FIX: Move useMemo for OrthodonticTopBar diaryData to top level
  const topBarDiaryData = React.useMemo(() => {
    // Get times from sessionStorage if not available in checkup3Data
    const storedPhotosMeta = sessionStorage.getItem('orthodontic_diary_images_meta');
    let times = checkup3Data?.times || 1;
    if (!checkup3Data?.times && storedPhotosMeta) {
      const parsedPhotosMeta = JSON.parse(storedPhotosMeta);
      times = parsedPhotosMeta.round || 1;
    }
    return ({ 
      id: diaryId, 
      ...checkup3Data,
      times: times  // Ensure times is always present
    });
  }, [diaryId, checkup3Data]);
  
  
  
  // 컴포넌트 언마운트 시 클린업
  React.useEffect(() => {
    return () => {
      // 다른 교정일기 관련 페이지로 이동하는 경우는 제외
      const currentPath = window.location.pathname;
      const isOrthodonticPage = currentPath.includes('/orthodontic-diary');
      
      if (!isOrthodonticPage) {
        clearOrthodonticDiaryMemory(diaryId);
      }
    };
  }, [diaryId]);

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
        
        // 원본 AI 체크업 데이터를 별도로 저장
        setOriginalCheckupData(parsedCheckup);
        
        // 직선 데이터 복원
        if (parsedCheckup.lines) {
          setCurrentImageLines(parsedCheckup.lines);
          setOriginalDrawingData(prev => ({ ...prev, lines: parsedCheckup.lines }));
        }
        // 자유곡선 데이터 복원
        if (parsedCheckup.shapes) {
          setCurrentImageShapes(parsedCheckup.shapes);
          setOriginalDrawingData(prev => ({ ...prev, shapes: parsedCheckup.shapes }));
        }
      }
    }
  }, [diaryId]);

  // Edit mode detection and navigation source 확인
  React.useEffect(() => {
    // Check if in edit mode
    const editModeFlag = sessionStorage.getItem('orthodontic_diary_edit_mode');
    const isEdit = editModeFlag === 'true' || location.state?.isEditMode;
    setIsEditMode(isEdit);
    
    // Check navigation source from sessionStorage
    const navigationFrom = sessionStorage.getItem('orthodontic_diary_navigation_from');
    const fromCheckup = navigationFrom === 'checkup';
    
    if (fromCheckup) {
      // Clear comparison data if coming from checkup
      sessionStorage.removeItem('orthodontic_diary_compare');
      sessionStorage.removeItem('orthodontic_diary_navigation_from');
      // Reset comments explicitly
      setCommentsPerType({
        maxilla: '',
        mandible: '',
        frontal: '',
        left: '',
        right: '',
        xray: '',
        ceph: ''
      });
      setComment(''); // Global comment도 초기화
      setComparisons([]); // Comparisons도 초기화
    } else {
      // Load comparison data from sessionStorage only if not from checkup
      const storedCompare = sessionStorage.getItem('orthodontic_diary_compare');
      if (storedCompare) {
        const parsedCompare = JSON.parse(storedCompare);
        if (parsedCompare.diaryId === diaryId) {
          // Restore per-type comments
          if (parsedCompare.commentsPerType) {
            setCommentsPerType(parsedCompare.commentsPerType);
          }
          // Restore comparisons array
          if (parsedCompare.comparisons) {
            setComparisons(parsedCompare.comparisons);
          }
          // Restore global comment
          if (parsedCompare.comment) {
            setComment(parsedCompare.comment);
          }
          // Restore shape data if available
          if (parsedCompare.currentImageShapes) {
            setCurrentImageShapes(parsedCompare.currentImageShapes);
          }
          if (parsedCompare.previousImageShapes) {
            setPreviousImageShapes(parsedCompare.previousImageShapes);
          }
          // Restore selected previous diary per type
          if (parsedCompare.selectedPreviousDiaryPerType) {
            setSelectedPreviousDiaryPerType(parsedCompare.selectedPreviousDiaryPerType);
          }
        }
      }
    }
  }, [diaryId]);

  /* 이전 교정일기 목록 - Timeline API 사용 */
  // Using the ortho diary ID to get timeline - moved before useEffect that uses it
  const { data: timelineData, isLoading: isPreviousLoading } = useGet(
    `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline`,
    ['orthodonticDiaryTimeline', orthoDiaryId],
    0,
    !!orthoDiaryId,
    false
  );

  // Get existing timeline data for edit mode - for pre-filling comments and drawings
  const { data: existingTimelineData, isLoading: isLoadingExisting } = useGet(
    isEditMode && diaryId && orthoDiaryId ? 
      `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline/${diaryId}` : null,
    ['orthodonticDiaryTimelineEdit', orthoDiaryId, diaryId],
    0,
    !!(isEditMode && diaryId && orthoDiaryId),
    false
  );

  // Pre-populate comparison data in edit mode from timeline API
  React.useEffect(() => {
    if (isEditMode && existingTimelineData?.data?.comparison_comments && timelineData?.data) {
      const comparisons = existingTimelineData.data.comparison_comments;
      const newCommentsPerType = { ...commentsPerType };
      const newCurrentLines = {};
      const newPreviousLines = {};
      const newCurrentShapes = {};
      const newPreviousShapes = {};
      const existingIds = {};
      const newSelectedPreviousDiaryPerType = {};
      
      // Process each existing comparison
      comparisons.forEach(comp => {
        // Store existing comparison ID for tracking
        existingIds[comp.image_type] = comp.id;
        
        // Set comment
        newCommentsPerType[comp.image_type] = comp.comment || '';
        
        // Pre-select the previous diary based on reference_page_id
        if (comp.reference_page_id && timelineData.data) {
          const diaries = timelineData.data
            .filter(entry => {
              const hasPageId = entry.page_id;
              const notCurrentDiary = entry.page_id && entry.page_id.toString() !== diaryId;
              return hasPageId && notCurrentDiary;
            })
            .map((entry, index, filteredArray) => ({
              id: entry.page_id,
              checkup_date: entry.checkup_date,
              times: filteredArray.length - index,
              checkup_status: 2
            }));
          
          const referencedDiary = diaries.find(d => d.id === comp.reference_page_id);
          if (referencedDiary) {
            newSelectedPreviousDiaryPerType[comp.image_type] = referencedDiary;
          }
        }
        
        // Parse and set drawing data
        if (comp.drawing_data) {
          try {
            const drawingData = typeof comp.drawing_data === 'string' 
              ? JSON.parse(comp.drawing_data) 
              : comp.drawing_data;
            
            if (drawingData.lines) {
              newCurrentLines[comp.image_type] = drawingData.lines;
            }
            if (drawingData.previous_lines) {
              newPreviousLines[comp.image_type] = drawingData.previous_lines;
            }
            if (drawingData.shapes) {
              newCurrentShapes[comp.image_type] = drawingData.shapes;
            }
            if (drawingData.previous_shapes) {
              newPreviousShapes[comp.image_type] = drawingData.previous_shapes;
            }
          } catch (e) {
            console.error('Failed to parse drawing_data:', e);
          }
        }
      });
      
      // Update states with loaded data
      setCommentsPerType(newCommentsPerType);
      setCurrentImageLines(newCurrentLines);
      setPreviousImageLines(newPreviousLines);
      setCurrentImageShapes(newCurrentShapes);
      setPreviousImageShapes(newPreviousShapes);
      setSelectedPreviousDiaryPerType(newSelectedPreviousDiaryPerType);
      
      // Store existing IDs in sessionStorage for summary page
      const compareData = sessionStorage.getItem('orthodontic_diary_compare');
      if (compareData) {
        const parsed = JSON.parse(compareData);
        parsed.existingComparisonIds = existingIds;
        sessionStorage.setItem('orthodontic_diary_compare', JSON.stringify(parsed));
      }
      
      // IMPORTANT: In edit mode, we need to ensure all comparison data is loaded
      // even if user doesn't click each tab. Store the loaded state.
      const loadedComparisons = {};
      comparisons.forEach(comp => {
        if (comp.reference_page_id) {
          loadedComparisons[comp.image_type] = {
            referencePageId: comp.reference_page_id,
            comment: comp.comment || '',
            needsImageLoad: true
          };
        }
      });
      
      // Store this in sessionStorage so we know which images need to be loaded
      sessionStorage.setItem('orthodontic_diary_edit_comparisons', JSON.stringify({
        diaryId,
        comparisons: loadedComparisons,
        timestamp: new Date().toISOString()
      }));
      
      // In edit mode, also load the checkup data if available
      if (existingTimelineData.data.checkup_result) {
        const checkupData = {
          diaryId: diaryId,
          checkupResult: typeof existingTimelineData.data.checkup_result === 'string' 
            ? JSON.parse(existingTimelineData.data.checkup_result)
            : existingTimelineData.data.checkup_result,
          lines: newCurrentLines,
          shapes: newCurrentShapes,
          aiReport: existingTimelineData.data.ai_report ? 
            (typeof existingTimelineData.data.ai_report === 'string' 
              ? JSON.parse(existingTimelineData.data.ai_report)
              : existingTimelineData.data.ai_report) : {},
          updatedAt: new Date().toISOString()
        };
        
        // Save to sessionStorage for the image loading effect
        sessionStorage.setItem('orthodontic_diary_checkup', JSON.stringify(checkupData));
        setCheckupFromStorage(checkupData);
        setOriginalCheckupData(checkupData);
      }
    }
  }, [isEditMode, existingTimelineData, timelineData, diaryId]);

  // Determine which images need to be fetched in edit mode
  const editModeImageFetchNeeded = React.useMemo(() => {
    if (!isEditMode || !existingTimelineData?.data?.comparison_comments) return {};
    
    const needed = {};
    existingTimelineData.data.comparison_comments.forEach(comp => {
      // Only fetch if we have BOTH current image AND reference_page_id
      if (comp.reference_page_id && currentImageMap[comp.image_type]) {
        needed[comp.image_type] = comp.reference_page_id;
      }
    });
    return needed;
  }, [isEditMode, existingTimelineData, currentImageMap]);

  // Get current image type for API call
  const currentImageType = React.useMemo(() => {
    const types = ['maxilla', 'mandible', 'frontal', 'left', 'right', 'xray', 'ceph'];
    return types[selectedTab];
  }, [selectedTab]);
  

  // API call for fetching diary detail based on current image type selection
  const selectedPreviousDiaryForCurrentType = selectedPreviousDiaryPerType[currentImageType];
  const { data: selectedEpisodeData } = useGet(
    selectedPreviousDiaryForCurrentType?.id && orthoDiaryId ? 
      `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline/${selectedPreviousDiaryForCurrentType.id}` : null,
    ['orthodonticDiaryTimelineDetail', orthoDiaryId, selectedPreviousDiaryForCurrentType?.id],
    0,
    !!selectedPreviousDiaryForCurrentType?.id,
    false
  );
  
  // Helper function to determine if we should fetch comparison for a type
  const shouldFetchComparison = React.useCallback((imageType) => {
    const shouldFetch = currentImageMap[imageType]?.path && 
           selectedPreviousDiaryPerType[imageType]?.id &&
           orthoDiaryId &&
           !previousImageMap[imageType]?.path; // Don't refetch if already loaded
    
    if (shouldFetch) {
      console.log(`[OrthodonticDiaryCompare] Will fetch comparison for ${imageType}:`, {
        currentImage: currentImageMap[imageType]?.path,
        selectedDiaryId: selectedPreviousDiaryPerType[imageType]?.id,
        orthoDiaryId: orthoDiaryId,
        alreadyLoaded: !!previousImageMap[imageType]?.path
      });
    }
    
    return shouldFetch;
  }, [currentImageMap, selectedPreviousDiaryPerType, orthoDiaryId, previousImageMap]);
  
  // API hooks for all image types to load comparisons automatically
  const { data: maxillaComparison } = useGet(
    shouldFetchComparison('maxilla') ? 
      `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline/${selectedPreviousDiaryPerType.maxilla.id}` : null,
    ['comparisonLoad', 'maxilla', orthoDiaryId, selectedPreviousDiaryPerType.maxilla?.id],
    0,
    shouldFetchComparison('maxilla'),
    false
  );
  
  const { data: mandibleComparison } = useGet(
    shouldFetchComparison('mandible') ? 
      `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline/${selectedPreviousDiaryPerType.mandible.id}` : null,
    ['comparisonLoad', 'mandible', orthoDiaryId, selectedPreviousDiaryPerType.mandible?.id],
    0,
    shouldFetchComparison('mandible'),
    false
  );
  
  const { data: frontalComparison } = useGet(
    shouldFetchComparison('frontal') ? 
      `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline/${selectedPreviousDiaryPerType.frontal.id}` : null,
    ['comparisonLoad', 'frontal', orthoDiaryId, selectedPreviousDiaryPerType.frontal?.id],
    0,
    shouldFetchComparison('frontal'),
    false
  );
  
  const { data: leftComparison } = useGet(
    shouldFetchComparison('left') ? 
      `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline/${selectedPreviousDiaryPerType.left.id}` : null,
    ['comparisonLoad', 'left', orthoDiaryId, selectedPreviousDiaryPerType.left?.id],
    0,
    shouldFetchComparison('left'),
    false
  );
  
  const { data: rightComparison } = useGet(
    shouldFetchComparison('right') ? 
      `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline/${selectedPreviousDiaryPerType.right.id}` : null,
    ['comparisonLoad', 'right', orthoDiaryId, selectedPreviousDiaryPerType.right?.id],
    0,
    shouldFetchComparison('right'),
    false
  );
  
  const { data: xrayComparison } = useGet(
    shouldFetchComparison('xray') ? 
      `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline/${selectedPreviousDiaryPerType.xray.id}` : null,
    ['comparisonLoad', 'xray', orthoDiaryId, selectedPreviousDiaryPerType.xray?.id],
    0,
    shouldFetchComparison('xray'),
    false
  );
  
  const { data: cephComparison } = useGet(
    shouldFetchComparison('ceph') ? 
      `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline/${selectedPreviousDiaryPerType.ceph.id}` : null,
    ['comparisonLoad', 'ceph', orthoDiaryId, selectedPreviousDiaryPerType.ceph?.id],
    0,
    shouldFetchComparison('ceph'),
    false
  );

  // Batch API call for all edit mode images
  // Create array of needed images for batch fetching
  const editModeImageRequests = React.useMemo(() => {
    if (!isEditMode || !orthoDiaryId) return [];
    
    const requests = [];
    Object.entries(editModeImageFetchNeeded).forEach(([imageType, pageId]) => {
      if (pageId) {
        requests.push({ imageType, pageId });
      }
    });
    return requests;
  }, [isEditMode, orthoDiaryId, editModeImageFetchNeeded]);
  
  // Single batch API call for all images
  const { data: batchImagesData } = useGet(
    editModeImageRequests.length > 0 && orthoDiaryId ? 
      `/v1/member/ortho-diary/${orthoDiaryId}/images` : null,
    ['orthodonticDiaryBatchImages', orthoDiaryId, ...editModeImageRequests.map(r => r.pageId)],
    0,
    editModeImageRequests.length > 0,
    false
  );
  
  // Process batch images data
  const processedEditModeImages = React.useMemo(() => {
    if (!batchImagesData?.data) return {};
    
    const processed = {};
    editModeImageRequests.forEach(({ imageType, pageId }) => {
      const imageData = batchImagesData.data.find(
        img => img.page_id === pageId && img.image_type === imageType
      );
      if (imageData) {
        processed[imageType] = {
          data: {
            checkup_images: JSON.stringify({
              [imageType]: {
                file_url: imageData.image_url,
                url: imageData.image_url
              }
            })
          }
        };
      }
    });
    return processed;
  }, [batchImagesData, editModeImageRequests]);
  
  // Transform timeline data to previous diaries format
  const previousData = React.useMemo(() => {
    if (timelineData?.code === '0000' && timelineData?.data) {
      const diaries = timelineData.data
        .filter(entry => {
          const hasPageId = entry.page_id;
          const notCurrentDiary = entry.page_id && entry.page_id.toString() !== diaryId;
          
          return hasPageId && notCurrentDiary;
        })
        .map((entry, index, filteredArray) => ({
          id: entry.page_id,
          checkup_date: entry.checkup_date,
          times: filteredArray.length - index, // Reverse numbering: newest = highest number
          checkup_status: 2 // Assume completed status for timeline entries
        }))
        .sort((a, b) => b.times - a.times); // Sort by round number descending (newest first)
      
      return { success: true, data: diaries };
    }
    return { success: false, data: [] };
  }, [timelineData, diaryId, orthoDiaryId]);
  
  // Memoized previous diary options to prevent re-rendering
  const previousDiaryOptions = React.useMemo(() => {
    if (!previousData?.data) return [];
    
    const currentTimes = checkup3Data?.times || topBarDiaryData?.times || 1;
    
    return previousData.data.filter(item => {
      const isNotCurrentDiary = item.id !== parseInt(diaryId);
      const isCompleted = item.checkup_status === 2;
      const isNotSameRound = item.times !== currentTimes;
      
      // Add condition to hide future rounds in edit mode
      if (isEditMode) {
        const isNotFuture = item.times <= currentTimes;
        return isNotCurrentDiary && isCompleted && isNotFuture && isNotSameRound;
      }
      
      return isNotCurrentDiary && isCompleted && isNotSameRound;
    });
  }, [previousData, diaryId, checkup3Data?.times, topBarDiaryData?.times, isEditMode]);

  // Process batch-fetched images for edit mode
  React.useEffect(() => {
    if (!isEditMode || Object.keys(editModeImageFetchNeeded).length === 0) return;
    
    const newPreviousImageMap = { ...previousImageMap };
    
    // Use processedEditModeImages instead of individual episode data
    Object.entries(processedEditModeImages).forEach(([type, episodeData]) => {
      if (episodeData?.data?.checkup_images && editModeImageFetchNeeded[type]) {
        try {
          const checkupImages = JSON.parse(episodeData.data.checkup_images);
          
          if (checkupImages[type]) {
            let imageUrl = null;
            const imageData = checkupImages[type];
            
            if (typeof imageData === 'string') {
              imageUrl = imageData;
            } else if (imageData?.file_url) {
              imageUrl = imageData.file_url;
            } else if (imageData?.url) {
              imageUrl = imageData.url;
            }
            
            if (imageUrl) {
              newPreviousImageMap[type] = {
                name: IMAGE_TYPE_LABELS[type] || type,
                path: imageUrl,
                orgPath: imageUrl,
                file_url: imageUrl,
                filename: type,
                drawInfo: {},
                lines: [],
                etc: []
              };
            }
          }
        } catch (e) {
          console.error(`Error parsing checkup_images for ${type}:`, e);
        }
      }
    });
    
    setPreviousImageMap(newPreviousImageMap);
  }, [
    isEditMode, 
    editModeImageFetchNeeded,
    processedEditModeImages
  ]);

  /* 현재 이미지 설정 - Zustand store에서 데이터 사용 */
  React.useEffect(() => {
    if(images && Object.keys(images).length > 0) {
      const currentImages = [];
      const imageList = [];
      const imageMap = {};
      
      // 정해진 순서대로 이미지 처리
      const imageOrder = ['maxilla', 'mandible', 'frontal', 'left', 'right'];
      
      imageOrder.forEach(type => {
        const photo = images[type];
        if (photo) {
          const imageUrl = photo.url || photo.preview;
          
          currentImages.push({
            type: type,
            url: imageUrl,
            label: IMAGE_TYPE_LABELS[type] || type
          });
          
          // 원본 AI 체크업 데이터 사용 (상태 변경에 영향받지 않도록)
          const checkupResult = checkupFromStorage?.checkupResult || {};
          const drawingLines = checkupFromStorage?.lines?.[type] || [];
          const drawingShapes = checkupFromStorage?.shapes?.[type] || [];
          
          const imageData = {
            name: IMAGE_TYPE_LABELS[type] || type,
            path: imageUrl,
            orgPath: imageUrl,
            file_url: imageUrl,  // file_url 추가
            filename: type,  // filename 추가
            drawInfo: {
              ...checkupResult[type],  // 모든 AI 결과 포함
              lines: drawingLines,     // 드로잉 직선 데이터
              etc: drawingShapes       // 드로잉 자유곡선 데이터
            }
          };
          
          imageList.push(imageData);
          imageMap[type] = imageData;
        }
      });
      
      // X-ray 이미지 처리
      ['xray', 'ceph'].forEach(type => {
        const photo = images[type];
        if (photo) {
          const imageUrl = photo.url || photo.preview;
          
          currentImages.push({
            type: type,
            url: imageUrl,
            label: IMAGE_TYPE_LABELS[type] || 'X-ray'
          });
          
          // X-ray 이미지도 imageMap과 imageList에 추가
          const imageData = createImageData(type, imageUrl, checkupFromStorage?.checkupResult, checkupFromStorage);
          
          imageList.push(imageData);
          imageMap[type] = imageData;
        }
      });
      
      setCurrentImages(currentImages);
      setCurrentImageList(imageList);
      setCurrentImageMap(imageMap);
      
      // checkup3Data 설정 - 함수형 업데이트로 변경
      if(checkupFromStorage) {
        // checkupResult 사용 (이미 교정일기 형식으로 저장됨)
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
        
        // sessionStorage에서 photos_meta 정보 가져오기 (round 정보 포함)
        const storedPhotosMeta = sessionStorage.getItem('orthodontic_diary_images_meta');
        let times = 1; // 기본값
        
        if (storedPhotosMeta) {
          const parsedPhotosMeta = JSON.parse(storedPhotosMeta);
          times = parsedPhotosMeta.round || 1;
        }
        
        // 이전 상태와 비교하여 변경이 필요한 경우에만 업데이트
        setCheckup3Data(prevData => {
          // 이미 같은 데이터가 설정되어 있으면 업데이트하지 않음
          if (prevData?.id === diaryId && 
              prevData?.times === times &&
              JSON.stringify(prevData?.checkup_result) === JSON.stringify(checkupResult)) {
            return prevData;
          }
          
          return {
            id: diaryId,
            patient_id: patientInfo.patient_id,
            patient_name: patientInfo.patient_name,
            patient_phone: patientInfo.patient_phone,
            times: times,  // 회차 정보 추가
            checkup_result: checkupResult,
            ai_report: checkupFromStorage.aiReport || {},
            treatment_plan: checkupFromStorage.treatmentPlan || [],
            additional_image: checkupFromStorage.additionalImages || [],
            etc: checkupResult.etc || [] // 전역 etc 필드도 포함
          };
        });
        
        // currentSelectReportType을 'checkup_result'로 설정
        // 별도의 useEffect에서 처리
        
        // 저장된 직선 및 자유곡선 데이터는 originalDrawingData에서 처리됨
      }
    } else if (!images || Object.keys(images).length === 0) {
      // Zustand store에 데이터가 없는 경우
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
      
      // sessionStorage에서 photos_meta 정보 가져오기 (round 정보 포함)
      const storedPhotosMeta = sessionStorage.getItem('orthodontic_diary_images_meta');
      let times = 1; // 기본값
      
      if (storedPhotosMeta) {
        const parsedPhotosMeta = JSON.parse(storedPhotosMeta);
        times = parsedPhotosMeta.round || 1;
      }
      
      // 함수형 업데이트 사용
      setCheckup3Data(prevData => {
        // 이미 빈 데이터가 설정되어 있으면 업데이트하지 않음
        if (prevData?.id === diaryId && 
            prevData?.times === times &&
            Object.keys(prevData?.checkup_result || {}).length === 0 &&
            Object.keys(prevData?.ai_report || {}).length === 0) {
          return prevData;
        }
        
        return {
          id: diaryId,
          patient_id: patientInfo.patient_id,
          patient_name: patientInfo.patient_name,
          patient_phone: patientInfo.patient_phone,
          times: times,  // 회차 정보 추가
          checkup_result: {},
          ai_report: {},
          treatment_plan: [],
          additional_image: [],
          etc: []
        };
      });
    }
  }, [diaryId, images, checkupFromStorage]); // 필요한 의존성 추가
  
  /* 모든 비교 데이터 처리 - 탭 클릭 없이 자동 로드 */
  React.useEffect(() => {
    const allComparisons = {
      maxilla: maxillaComparison,
      mandible: mandibleComparison,
      frontal: frontalComparison,
      left: leftComparison,
      right: rightComparison,
      xray: xrayComparison,
      ceph: cephComparison
    };
    
    const newPreviousImageMap = {};
    let hasUpdates = false;
    
    // Process all loaded comparison data
    Object.entries(allComparisons).forEach(([imageType, comparisonData]) => {
      if (comparisonData?.code === '0000' && comparisonData?.data) {
        // Process checkup_images
        if (comparisonData.data.checkup_images) {
          try {
            const checkupImages = JSON.parse(comparisonData.data.checkup_images);
            if (checkupImages[imageType]) {
              let imageUrl = null;
              const imageData = checkupImages[imageType];
              
              if (typeof imageData === 'string') {
                imageUrl = imageData;
              } else if (imageData?.file_url) {
                imageUrl = imageData.file_url;
              } else if (imageData?.url) {
                imageUrl = imageData.url;
              }
              
              if (imageUrl) {
                newPreviousImageMap[imageType] = {
                  name: IMAGE_TYPE_LABELS[imageType] || imageType,
                  path: imageUrl,
                  orgPath: imageUrl,
                  file_url: imageUrl,
                  filename: imageType,
                  drawInfo: {},
                  lines: [],
                  etc: []
                };
                hasUpdates = true;
              }
            }
          } catch (e) {
            console.error(`Error parsing checkup_images for ${imageType}:`, e);
            
            // Try checkup_image (singular) as fallback
            if (comparisonData.data.checkup_image) {
              try {
                const checkupImages = JSON.parse(comparisonData.data.checkup_image);
                if (checkupImages[imageType]) {
                  let imageUrl = null;
                  const imageData = checkupImages[imageType];
                  
                  if (typeof imageData === 'string') {
                    imageUrl = imageData;
                  } else if (imageData?.file_url) {
                    imageUrl = imageData.file_url;
                  } else if (imageData?.url) {
                    imageUrl = imageData.url;
                  }
                  
                  if (imageUrl) {
                    newPreviousImageMap[imageType] = {
                      name: IMAGE_TYPE_LABELS[imageType] || imageType,
                      path: imageUrl,
                      orgPath: imageUrl,
                      file_url: imageUrl,
                      filename: imageType,
                      drawInfo: {},
                      lines: [],
                      etc: []
                    };
                    hasUpdates = true;
                  }
                }
              } catch (e2) {
                console.error(`Error parsing checkup_image for ${imageType}:`, e2);
              }
            }
          }
        }
      }
    });
    
    // Update previousImageMap if we have new data
    if (hasUpdates) {
      setPreviousImageMap(prev => ({
        ...prev,
        ...newPreviousImageMap
      }));
    }
  }, [
    maxillaComparison,
    mandibleComparison,
    frontalComparison,
    leftComparison,
    rightComparison,
    xrayComparison,
    cephComparison
  ]);

  /* 첫 번째 사용 가능한 이미지 탭 자동 선택 */
  React.useEffect(() => {
    // currentImageMap이 비어있으면 실행하지 않음
    if (!currentImageMap || Object.keys(currentImageMap).length === 0) {
      return;
    }

    // 자동 선택이 이미 실행되었으면 실행하지 않음
    if (hasAutoSelected) {
      return;
    }

    const imageTypes = ['maxilla', 'mandible', 'frontal', 'left', 'right', 'xray', 'ceph'];
    
    // 첫 번째 사용 가능한 이미지 탭 찾기
    for (let i = 0; i < imageTypes.length; i++) {
      const imageType = imageTypes[i];
      if (currentImageMap[imageType]?.path) {
        setSelectedTab(i);
        setHasAutoSelected(true);
        break;
      }
    }
  }, [currentImageMap, hasAutoSelected]);

  /* report type 설정 */
  React.useEffect(() => {
    if (checkupFromStorage) {
      setCurrentSelectReportType('checkup_result');
    }
  }, [checkupFromStorage, setCurrentSelectReportType]);
  
  // Removed useEffect that was causing re-renders

  /* 탭 변경 시에도 currentSelectReportType 유지 */
  React.useEffect(() => {
    // checkupFromStorage가 있고, 이미 report type이 설정되어 있을 때만 재설정
    if (checkupFromStorage && currentSelectReportType !== 'checkup_result') {
      setCurrentSelectReportType('checkup_result');
    }
  }, [selectedTab, checkupFromStorage, currentSelectReportType, setCurrentSelectReportType]);

  /* 1회차 확인 및 다이얼로그 표시 */
  React.useEffect(() => {
    // times 정보 가져오기
    const times = checkup3Data?.times || 
                  topBarDiaryData?.times || 
                  (() => {
                    const storedImagesMeta = sessionStorage.getItem('orthodontic_diary_images_meta');
                    if (storedImagesMeta) {
                      const parsed = JSON.parse(storedImagesMeta);
                      return parsed.round || 1;
                    }
                    const storedPatient = sessionStorage.getItem('orthodontic_diary_patient');
                    if (storedPatient) {
                      const parsed = JSON.parse(storedPatient);
                      return parsed.times || 1;
                    }
                    return 1;
                  })();
    
    // 1회차이고 아직 다이얼로그를 표시하지 않았다면
    if (times === 1 && !hasShownFirstTimeDialog && checkup3Data) {
      // 약간의 지연 후 다이얼로그 표시 (페이지 로드 완료 후)
      setTimeout(() => {
        setShowFirstTimeDialog(true);
        setHasShownFirstTimeDialog(true);
      }, 500);
    }
  }, [checkup3Data, topBarDiaryData, hasShownFirstTimeDialog]);

  /* 이전 교정일기 목록 설정 (현재 환자의 이전 기록만 필터링) */
  React.useEffect(() => {
    if(previousData?.success && previousData?.data) {
      // sessionStorage에서 환자 정보가 없으므로 모든 이전 기록을 표시
      const filtered = previousData.data
        .filter(item => 
          item.id !== parseInt(diaryId) &&
          item.checkup_status === 2 // 전송완료된 것만
        );
      
      // 자동 선택: edit mode가 아니고, 아직 자동 선택을 하지 않은 경우
      // 각 이미지 타입별로 가장 최근 diary를 자동 선택
      if (filtered.length > 0 && !isEditMode && !hasAutoSelectedComparison) {
        const imageTypes = ['maxilla', 'mandible', 'frontal', 'left', 'right', 'xray', 'ceph'];
        const mostRecentDiary = filtered[0]; // 이미 시간순으로 정렬됨 (최신이 먼저)
        
        const newSelections = {};
        let hasAnySelection = false;
        
        imageTypes.forEach(imageType => {
          // 현재 이미지가 있고, 아직 선택이 없는 경우에만 자동 선택
          if (currentImageMap[imageType]?.path && !selectedPreviousDiaryPerType[imageType]) {
            newSelections[imageType] = mostRecentDiary;
            hasAnySelection = true;
          }
        });
        
        if (hasAnySelection) {
          setSelectedPreviousDiaryPerType(prev => ({
            ...prev,
            ...newSelections
          }));
          setHasAutoSelectedComparison(true);
        }
      }
    }
  }, [previousData, diaryId, isEditMode, currentImageMap, hasAutoSelectedComparison]);

  /* 이전 교정일기 선택 시 해당 이미지 로드 */
  const handlePreviousDiarySelect = React.useCallback(async (diary, imageType) => {
    if(!diary || !imageType) return;
    
    // Update selection for specific image type only
    setSelectedPreviousDiaryPerType(prev => ({
      ...prev,
      [imageType]: diary
    }));
    
    // Keep global selection for backward compatibility
    setSelectedPreviousDiary(diary);
  }, []);
  
  /* 선택된 에피소드의 이미지 데이터 처리 */
  React.useEffect(() => {
    // 선택이 해제된 경우 해당 타입의 이미지 제거
    if (!selectedPreviousDiaryForCurrentType) {
      setPreviousImageMap(prev => {
        const updated = { ...prev };
        delete updated[currentImageType];
        return updated;
      });
      return;
    }
    
    if(selectedEpisodeData?.code === '0000' && selectedEpisodeData?.data) {
      const prevImages = [];
      const imageList = [];
      const prevImageMap = {};
      
      // Process checkup_images from timeline detail response
      if (selectedEpisodeData.data.checkup_images) {
        try {
          const checkupImages = JSON.parse(selectedEpisodeData.data.checkup_images);
          
          Object.entries(checkupImages).forEach(([type, imageData]) => {
            // Handle both formats: direct URL string or object with file_url
            let imageUrl = null;
            if (imageData) {
              if (typeof imageData === 'string') {
                imageUrl = imageData;
              } else if (imageData.file_url) {
                imageUrl = imageData.file_url;
              } else if (imageData.url) {
                imageUrl = imageData.url;
              }
            }
            
            if (imageUrl && IMAGE_TYPE_LABELS[type]) {
              prevImages.push({
                type: type,
                url: imageUrl,
                label: IMAGE_TYPE_LABELS[type]
              });
              
              const imageDataObj = {
                name: IMAGE_TYPE_LABELS[type] || type,
                path: imageUrl,
                orgPath: imageUrl,
                file_url: imageUrl,
                filename: type,
                drawInfo: {}, // Previous diary doesn't have draw info in compare mode
                lines: []
              };
              
              imageList.push(imageDataObj);
              prevImageMap[type] = imageDataObj;
            }
          });
        } catch (e) {
          console.error('Error parsing previous checkup_images:', e);
        }
      }
      
      // Also check checkup_image (singular) if checkup_images is not available
      if (!Object.keys(prevImageMap).length && selectedEpisodeData.data.checkup_image) {
        try {
          const checkupImages = JSON.parse(selectedEpisodeData.data.checkup_image);
          
          Object.entries(checkupImages).forEach(([type, imageData]) => {
            let imageUrl = null;
            if (imageData) {
              if (typeof imageData === 'string') {
                imageUrl = imageData;
              } else if (imageData.file_url) {
                imageUrl = imageData.file_url;
              } else if (imageData.url) {
                imageUrl = imageData.url;
              }
            }
            
            if (imageUrl && IMAGE_TYPE_LABELS[type]) {
              prevImages.push({
                type: type,
                url: imageUrl,
                label: IMAGE_TYPE_LABELS[type]
              });
              
              const imageDataObj = {
                name: IMAGE_TYPE_LABELS[type] || type,
                path: imageUrl,
                orgPath: imageUrl,
                file_url: imageUrl,
                filename: type,
                drawInfo: {},
                lines: []
              };
              
              imageList.push(imageDataObj);
              prevImageMap[type] = imageDataObj;
            }
          });
        } catch (e) {
          console.error('Error parsing previous checkup_image:', e);
        }
      }
      
      // 현재 타입의 이미지만 업데이트
      setPreviousImageMap(prev => ({
        ...prev,
        [currentImageType]: prevImageMap[currentImageType] || null
      }));
      setPreviousImages(prevImages);
      setPreviousImageList(imageList);
    } else if (!selectedEpisodeData && selectedPreviousDiaryForCurrentType) {
      // Fallback to localStorage mock data if API is not available
      try {
        const mockDiaries = JSON.parse(localStorage.getItem('orthodontic_diaries') || '[]');
        const selectedDiary = mockDiaries.find(d => d.id === selectedPreviousDiaryForCurrentType.id);
        
        if(selectedDiary) {
          const prevImages = [];
          const imageList = [];
          
          // 이전 일기의 이미지 추출 (현재와 동일한 방식)
          if(selectedDiary.checkup_image) {
            const checkupImages = JSON.parse(selectedDiary.checkup_image || '{}');
            Object.entries(checkupImages).forEach(([key, value]) => {
              if(value && (value.file_url || value.url)) {
                prevImages.push({
                  type: value.type || key,
                  url: value.file_url || value.url,
                  label: IMAGE_TYPE_LABELS[value.type || key] || key
                });
                
                // Checkup3DrawBoard용 이미지 리스트
                imageList.push({
                  name: IMAGE_TYPE_LABELS[value.type || key] || key,
                  path: value.file_url || value.url,
                  orgPath: value.file_url || value.url,
                  file_url: value.file_url || value.url,
                  filename: value.type || key,
                  drawInfo: selectedDiary[`${key}_draw_info`] || []
                });
              }
            });
          }
          
          // additional_image에서 X-ray 이미지 추출
          if(selectedDiary.additional_image) {
            const additionalImages = JSON.parse(selectedDiary.additional_image || '[]');
            additionalImages.forEach(img => {
              if(img && (img.file_url || img.url)) {
                prevImages.push({
                  type: img.filename || img.type || 'xray',
                  url: img.file_url || img.url,
                  label: IMAGE_TYPE_LABELS[img.filename || img.type] || 'X-ray'
                });
              }
            });
          }
          
          // 이미지 리스트만 설정 (자동 선택 제거)
          setPreviousImageList(imageList);
          
          // 이전 이미지 타입별 맵 생성
          const prevImageMap = {};
          imageList.forEach((img, index) => {
            const type = ['maxilla', 'mandible', 'frontal', 'left', 'right'][index];
            if (type) {
              prevImageMap[type] = img;
            }
          });
          
          // 현재 타입의 이미지만 업데이트
          setPreviousImageMap(prev => ({
            ...prev,
            [currentImageType]: prevImageMap[currentImageType] || null
          }));
        }
      } catch (error) {
        console.error('이전 교정일기 로드 실패:', error);
      }
    }
  }, [selectedEpisodeData, selectedPreviousDiaryForCurrentType, currentImages, selectedTab, currentImageType]);

  /* 드로잉 데이터 업데이트 */
  const updateOrthodonticDiary = React.useCallback((imageType, drawInfo) => {
    // 현재 이미지의 타입 가져오기
    const typeKey = currentImages[selectedTab]?.type;
    if (!typeKey) return;
    
    // 원본 AI 데이터를 보존하면서 업데이트
    setCheckup3Data(prevData => {
      const updatedData = { ...prevData };
      if (!updatedData.checkup_result) {
        updatedData.checkup_result = {};
      }
      
      // 원본 AI 데이터가 있으면 보존
      const originalAIData = originalCheckupData?.checkupResult?.[typeKey] || {};
      
      if (!updatedData.checkup_result[typeKey]) {
        updatedData.checkup_result[typeKey] = originalAIData;
      }
      
      // 검진 박스 데이터 병합 (원본 AI 데이터 유지)
      updatedData.checkup_result[typeKey] = {
        ...originalAIData,
        ...updatedData.checkup_result[typeKey],
        ...drawInfo
      };
      
      // 즉시 sessionStorage에 저장
      const storedCheckup = sessionStorage.getItem('orthodontic_diary_checkup');
      let checkupData = {};
      
      if (storedCheckup) {
        const parsedCheckup = JSON.parse(storedCheckup);
        if (parsedCheckup.diaryId === diaryId) {
          checkupData = parsedCheckup;
        }
      }
      
      // checkupResult 업데이트
      checkupData.checkupResult = updatedData.checkup_result;
      checkupData.lines = currentImageLines;  // 직선 데이터 저장
      checkupData.updatedAt = new Date().toISOString();
      
      sessionStorage.setItem('orthodontic_diary_checkup', JSON.stringify(checkupData));
      
      return updatedData;
    });
    
    setHasUnsavedChanges(true);
  }, [selectedTab, currentImages, setCheckup3Data, diaryId, originalCheckupData, currentImageLines]);
  
  /* 드로잉 및 직선 데이터 변경 핸들러 */
  const handleDataChange = React.useCallback((drawData, lines) => {
    const typeKey = currentImages[selectedTab]?.type;
    
    if (typeKey) {
      // 직선 데이터 저장
      setCurrentImageLines(prev => ({
        ...prev,
        [typeKey]: lines || []
      }));
      
      // 자유곡선(shapes) 데이터 저장
      const shapes = drawData?.etc || [];
      setCurrentImageShapes(prev => ({
        ...prev,
        [typeKey]: shapes
      }));
      
      // checkup3Data의 etc 필드 업데이트 - 함수형 업데이트 사용
      setCheckup3Data(prevData => {
        const updatedData = { ...prevData };
        if (!updatedData.checkup_result) {
          updatedData.checkup_result = {};
        }
        
        // 원본 AI 데이터 보존
        const originalAIData = originalCheckupData?.checkupResult?.[typeKey] || {};
        
        // 이미지별로 드로잉 데이터 저장
        if (!updatedData.checkup_result[typeKey]) {
          updatedData.checkup_result[typeKey] = originalAIData;
        }
        
        // 원본 AI 데이터를 유지하면서 드로잉 데이터만 업데이트
        updatedData.checkup_result[typeKey] = {
          ...originalAIData,
          ...updatedData.checkup_result[typeKey]
        };
        
        // Compare 페이지에서 직선과 자유곡선 모두 저장
        if (lines && lines.length >= 0) {  // 빈 배열도 저장
          updatedData.checkup_result[typeKey].lines = lines;
        }
        
        // 자유곡선(etc) 데이터도 저장
        if (shapes && shapes.length >= 0) {  // 빈 배열도 저장
          updatedData.checkup_result[typeKey].etc = shapes;
        }
        
        // sessionStorage에 저장
        const storedCheckup = sessionStorage.getItem('orthodontic_diary_checkup');
        let checkupData = {};
        
        if (storedCheckup) {
          const parsedCheckup = JSON.parse(storedCheckup);
          if (parsedCheckup.diaryId === diaryId) {
            checkupData = parsedCheckup;
          }
        }
        
        // checkupResult 업데이트 (교정일기 형식 그대로 저장)
        checkupData.checkupResult = updatedData.checkup_result;
        checkupData.lines = currentImageLines;  // 직선 데이터 저장
        checkupData.shapes = currentImageShapes;  // 자유곡선 데이터 저장
        checkupData.updatedAt = new Date().toISOString();
        
        sessionStorage.setItem('orthodontic_diary_checkup', JSON.stringify(checkupData));
        
        return updatedData;
      });
      
      setHasUnsavedChanges(true);
    }
  }, [selectedTab, currentImages, setCheckup3Data, diaryId, currentImageLines, currentImageShapes, originalCheckupData]);

  /* 이전회차 직선 및 자유곡선 데이터 변경 핸들러 */
  const handlePreviousDataChange = React.useCallback((drawData, lines) => {
    const typeKey = currentImages[selectedTab]?.type;
    
    if (typeKey) {
      // 이전회차 직선 데이터 저장
      setPreviousImageLines(prev => ({
        ...prev,
        [typeKey]: lines || []
      }));
      
      // 이전회차 자유곡선(shapes) 데이터 저장
      const shapes = drawData?.etc || [];
      setPreviousImageShapes(prev => ({
        ...prev,
        [typeKey]: shapes
      }));
      
      setHasUnsavedChanges(true);
    }
  }, [selectedTab, currentImages]);

  /* 코멘트 변경 */
  const handleCommentChange = (value, imageType = null) => {
    if (imageType) {
      // Update comment for specific image type
      setCommentsPerType(prev => ({
        ...prev,
        [imageType]: value
      }));
    } else {
      // Backward compatibility: set global comment
      setComment(value);
    }
    setHasUnsavedChanges(true);
  };

  /* 모드 변경 함수 */
  const handleModeChange = (mode) => {
    setCurrentSelectReportType(mode);
  };

  /* 저장 */
  const onSave = React.useCallback(async () => {
    try {
      // Build comparisons array from per-type data
      const comparisonsArray = [];
      const imageTypes = ['maxilla', 'mandible', 'frontal', 'left', 'right', 'xray', 'ceph'];
      
      imageTypes.forEach(type => {
        const previousDiary = selectedPreviousDiaryPerType[type];
        const comment = commentsPerType[type];
        
        // 현재 이미지와 이전 이미지가 모두 있는지 확인
        const hasCurrentImage = currentImageMap[type]?.path;
        const hasPreviousImage = previousImageMap[type]?.path;
        
        // 이전 회차가 선택되고, 현재와 이전 이미지가 모두 있는 경우에만 저장
        if (previousDiary && hasCurrentImage && hasPreviousImage) {
          const comparisonItem = {
            type: type,
            referencePageId: previousDiary.id,
            comment: comment?.trim() || '',  // 코멘트가 없어도 빈 문자열로 저장
            drawing_data: {
              lines: currentImageLines[type] || [],  // 현재회차 직선
              previous_lines: previousImageLines[type] || [],  // 이전회차 직선
              shapes: currentImageShapes[type] || [],  // 현재회차 자유곡선
              previous_shapes: previousImageShapes[type] || []  // 이전회차 자유곡선
            }
          };
          comparisonsArray.push(comparisonItem);
        }
      });
      
      // Get existing comparison IDs from timeline data
      let existingIds = {};
      if (isEditMode && existingTimelineData?.data?.comparison_comments) {
        existingTimelineData.data.comparison_comments.forEach(comp => {
          existingIds[comp.image_type] = comp.id;
        });
      }
      
      // 비교 데이터 저장
      const compareDataForStorage = {
        diaryId,
        comment: comment || '', // Keep global comment for backward compatibility
        comparisons: comparisonsArray,
        selectedPreviousDiaryId: selectedPreviousDiary?.id, // Keep for backward compatibility
        selectedPreviousDiaryPerType: selectedPreviousDiaryPerType, // Store per-type selections
        commentsPerType: commentsPerType, // Store per-type comments
        updatedAt: new Date().toISOString(),
        // 수정 모드 관련 정보 추가
        isEditMode: isEditMode,
        pageId: diaryId, // summary API 호출 시 필요
        currentImageLines: currentImageLines,
        previousImageLines: previousImageLines,
        currentImageShapes: currentImageShapes,
        previousImageShapes: previousImageShapes,
        existingComparisonIds: existingIds // Store existing IDs for update logic
      };
      
      sessionStorage.setItem('orthodontic_diary_compare', JSON.stringify(compareDataForStorage));
      
      // 현재 회차 가져오기 함수
      const getCurrentTimes = () => {
        const storedPatient = sessionStorage.getItem('orthodontic_diary_patient');
        if (storedPatient) {
          const parsedPatient = JSON.parse(storedPatient);
          return parsedPatient.times || 1;
        }
        return 1;
      }
      
      // 이미지 데이터 저장 (summary 페이지에서 필요)
      if (images && Object.keys(images).length > 0) {
        // 전체 이미지 데이터를 Zustand store에 저장 (이미 저장되어 있음)
        // sessionStorage에는 크기 제한을 고려하여 최소한의 데이터만 저장
        
        try {
          // 메타데이터만 저장
          const imagesMetaData = {
            diaryId,
            images: Object.entries(images).map(([type, photo]) => ({
              type,
              filename: photo.filename || photo.file?.name || type,
              size: photo.size || photo.file?.size || 0,
              hasFile: true,
              timestamp: photo.timestamp || new Date().toISOString()
            })),
            round: checkup3Data?.times || getCurrentTimes(),
            updatedAt: new Date().toISOString(),
            status: 'compared' // 비교 완료 상태
          };
          
          sessionStorage.setItem('orthodontic_diary_images_meta', JSON.stringify(imagesMetaData));
          
          // 비교 데이터와 함께 저장할 사진 정보 (Summary에서 필요)
          const compareImagesData = {
            diaryId,
            currentImages: Object.entries(images).reduce((acc, [type, photo]) => {
              acc[type] = {
                hasImage: true,
                filename: photo.filename || type,
                size: photo.size || 0
              };
              return acc;
            }, {}),
            comparisons: comparisons
          };
          
          sessionStorage.setItem('orthodontic_diary_compare_images', JSON.stringify(compareImagesData));
        } catch (storageError) {
          console.error('SessionStorage error:', storageError);
          // 저장 실패해도 계속 진행
        }
      }
      
      // 환자 정보도 유지 (summary 페이지에서 필요)
      const existingPatient = sessionStorage.getItem('orthodontic_diary_patient');
      if (!existingPatient && checkup3Data?.patient_id) {
        const patientData = {
          patient_id: checkup3Data.patient_id,
          patient_name: checkup3Data.patient_name,
          patient_phone: checkup3Data.patient_phone,
          orthodontic_start_date: checkup3Data.orthodontic_start_date,
          times: checkup3Data.times || 1
        };
        sessionStorage.setItem('orthodontic_diary_patient', JSON.stringify(patientData));
      }
      
      setMsg({visible: true, title: "저장 완료", msg: "비교 및 코멘트가 저장되었습니다."});
      setHasUnsavedChanges(false);
      
    } catch (error) {
      setMsg({visible: true, title: "저장 실패", msg: "저장 중 오류가 발생했습니다."});
    }
  }, [diaryId, comment, selectedPreviousDiary, images, selectedPreviousDiaryPerType, commentsPerType, checkup3Data, currentImageLines, previousImageLines, currentImageShapes, previousImageShapes, currentImageMap, previousImageMap, isEditMode, existingTimelineData]);

  // 로딩 상태 개선 - sessionStorage 데이터가 없어도 진입 가능하도록
  const isLoading = isPreviousLoading;
  if (isLoading) {return (<FullLoading />)}

  return  (
    <>
     <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
     
     {/* 1회차 안내 다이얼로그 */}
     {showFirstTimeDialog && (
       <Dialog 
         title="첫 회차 안내" 
         width={500}
         closable={false}
       >
         <div style={{ padding: '20px' }}>
           <div style={{ marginBottom: '20px', textAlign: 'center' }}>
             <div style={{ 
               width: '80px', 
               height: '80px', 
               margin: '0 auto 20px',
               backgroundColor: '#fef3c7',
               borderRadius: '50%',
               display: 'flex',
               alignItems: 'center',
               justifyContent: 'center'
             }}>
               <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                 <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
                   stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
               </svg>
             </div>
             <h3 style={{ margin: '0 0 16px', fontSize: '20px', fontWeight: '600' }}>
               첫 번째 교정일기입니다
             </h3>
             <p style={{ 
               fontSize: '16px', 
               lineHeight: '1.6',
               color: '#6b7280'
             }}>
               첫 회차는 비교할 이전 기록이 없습니다.<br/>
               바로 요약 페이지로 이동해주세요.
             </p>
           </div>
         </div>
         <DialogActionsBar>
           <Button 
             onClick={() => {
               setShowFirstTimeDialog(false);
               navigate(`/main/orthodontic-diary-summary/${diaryId}`);
             }}
             themeColor="primary"
           >
             요약 페이지로 이동
           </Button>
         </DialogActionsBar>
       </Dialog>
     )}
     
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
          diaryData={topBarDiaryData}
          step={"compare"} 
          onSave={onSave}
          hasUnsavedChanges={hasUnsavedChanges}
          isEditMode={isEditMode}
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
            {['maxilla', 'mandible', 'frontal', 'left', 'right', 'xray', 'ceph'].map((type, index) => {
              const hasCurrentImage = currentImageMap[type]?.path;
              const isDisabled = !hasCurrentImage;
              
              return (
                <div
                  key={type}
                  onClick={() => {
                    if (!isDisabled) {
                      setSelectedTab(index);
                    }
                  }}
                  style={{
                    padding: '8px 20px',
                    backgroundColor: selectedTab === index ? '#3b82f6' : 'white',
                    color: selectedTab === index ? 'white' : isDisabled ? '#d1d5db' : '#6b7280',
                    border: selectedTab === index ? '2px solid #3b82f6' : isDisabled ? '2px solid #e5e7eb' : '2px solid #e5e7eb',
                    borderRadius: '20px',
                    fontWeight: selectedTab === index ? '600' : '500',
                    fontSize: '14px',
                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: selectedTab === index ? '0 2px 4px rgba(59, 130, 246, 0.2)' : 'none',
                    transform: selectedTab === index ? 'scale(1.05)' : 'scale(1)',
                    opacity: isDisabled ? 0.5 : 1,
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedTab !== index && !isDisabled) {
                      e.currentTarget.style.backgroundColor = '#f3f4f6';
                      e.currentTarget.style.transform = 'scale(1.02)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedTab !== index && !isDisabled) {
                      e.currentTarget.style.backgroundColor = 'white';
                      e.currentTarget.style.transform = 'scale(1)';
                    }
                  }}
                  title={isDisabled ? '현재 이미지가 없습니다' : ''}
                >
                  {IMAGE_TYPE_LABELS[type]}
                </div>
              );
            })}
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
                <h3 className="panel-title" style={{ paddingTop: '6px' }}>현재 회차 - {IMAGE_TYPE_LABELS[['maxilla', 'mandible', 'frontal', 'left', 'right', 'xray', 'ceph'][selectedTab]]}</h3>
              </div>
              <div className="image-container">
                <CurrentImageDisplay
                  imageType={['maxilla', 'mandible', 'frontal', 'left', 'right', 'xray', 'ceph'][selectedTab]}
                  currentImage={currentImageMap[['maxilla', 'mandible', 'frontal', 'left', 'right', 'xray', 'ceph'][selectedTab]]}
                  updateOrthodonticDiary={updateOrthodonticDiary}
                  handleDataChange={handleDataChange}
                  currentSelectReportType={currentSelectReportType}
                />
              </div>
            </div>

            {/* 중앙 패널: 이전 회차 같은 부위 */}
            <div className="panel-container">
              <div className="panel-header">
                <h3 className="panel-title">이전 회차 - {IMAGE_TYPE_LABELS[['maxilla', 'mandible', 'frontal', 'left', 'right', 'xray', 'ceph'][selectedTab]]}</h3>
                <div className="mode-indicator">
                  <select
                    value={selectedPreviousDiaryPerType[currentImageType]?.id || ''}
                    disabled={!currentImageMap[currentImageType]?.path}
                    onChange={(e) => {
                      if (e.target.value === '') {
                        // "회차 선택"을 선택한 경우 - 선택 초기화
                        setSelectedPreviousDiaryPerType(prev => ({
                          ...prev,
                          [currentImageType]: null
                        }));
                      } else {
                        const diary = previousData?.data?.find(d => d.id === parseInt(e.target.value));
                        if (diary) handlePreviousDiarySelect(diary, currentImageType);
                      }
                    }}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      border: '1px solid #e5e7eb',
                      fontSize: '13px',
                      backgroundColor: 'white',
                      cursor: currentImageMap[currentImageType]?.path ? 'pointer' : 'not-allowed',
                      minWidth: '140px',
                      height: '28px',
                      opacity: currentImageMap[currentImageType]?.path ? 1 : 0.5
                    }}
                    title={!currentImageMap[currentImageType]?.path ? '현재 이미지가 없어 비교할 수 없습니다' : ''}
                  >
                    <option value="">회차 선택</option>
                    {previousDiaryOptions.map((diary) => (
                      <option key={diary.id} value={diary.id}>
                        {diary.times || 1}회차 - {diary.checkup_date ? diary.checkup_date.substring(0, 10).replace(/-/g, '.') : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="image-container">
                <PreviousImageDisplay
                  imageType={['maxilla', 'mandible', 'frontal', 'left', 'right', 'xray', 'ceph'][selectedTab]}
                  previousImage={previousImageMap[['maxilla', 'mandible', 'frontal', 'left', 'right', 'xray', 'ceph'][selectedTab]]}
                  hasPreviousSelection={selectedPreviousDiaryPerType[currentImageType]}
                  handlePreviousDataChange={handlePreviousDataChange}
                />
              </div>
            </div>

            {/* 오른쪽 패널: 비교 코멘트 */}
            <div className="panel-container" style={{ backgroundColor: '#f9fafb' }}>
              <div className="panel-header">
                <h3 className="panel-title" style={{ paddingTop: '6px' }}>비교 코멘트</h3>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
                {/* 안내 문구 */}
                <div style={{
                  backgroundColor: '#fef3c7',
                  border: '1px solid #fcd34d',
                  borderRadius: '8px',
                  padding: '12px',
                  marginBottom: '16px',
                  fontSize: '13px',
                  color: '#92400e'
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ display: 'inline-block', marginRight: '8px', verticalAlign: 'text-bottom' }}>
                    <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
                      stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  비교 코멘트가 작성된 부위만 저장됩니다.
                </div>
                
                {/* 상용구 드롭다운 */}
                <div style={{ marginBottom: '16px' }}>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: '600' }}>
                    상용구 선택
                  </h4>
                  <select
                    disabled={!currentImageMap[currentImageType]?.path}
                    onChange={(e) => {
                      if (e.target.value) {
                        const selectedTemplate = COMMENT_TEMPLATES.find(t => t.id === parseInt(e.target.value));
                        if (selectedTemplate) {
                          setCommentsPerType(prev => ({
                            ...prev,
                            [currentImageType]: prev[currentImageType] + (prev[currentImageType] ? '\n' : '') + selectedTemplate.text
                          }));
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
                      cursor: currentImageMap[currentImageType]?.path ? 'pointer' : 'not-allowed',
                      opacity: currentImageMap[currentImageType]?.path ? 1 : 0.5
                    }}
                    title={!currentImageMap[currentImageType]?.path ? '현재 이미지가 없어 비교할 수 없습니다' : ''}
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
                    {IMAGE_TYPE_LABELS[['maxilla', 'mandible', 'frontal', 'left', 'right', 'xray', 'ceph'][selectedTab]]} 비교 분석
                  </h4>
                  <textarea
                    value={commentsPerType[currentImageType] || ''}
                    disabled={!currentImageMap[currentImageType]?.path}
                    onChange={(e) => handleCommentChange(e.target.value, currentImageType)}
                    placeholder={!currentImageMap[currentImageType]?.path 
                      ? '현재 이미지가 없어 비교할 수 없습니다' 
                      : `현재 회차와 이전 회차의 ${IMAGE_TYPE_LABELS[currentImageType]} 변화를 비교하여 코멘트를 작성해주세요...`}
                    style={{
                      width: '100%',
                      minHeight: '350px',
                      padding: '12px',
                      borderRadius: '8px',
                      border: '2px solid #e5e7eb',
                      fontSize: '14px',
                      resize: 'vertical',
                      cursor: currentImageMap[currentImageType]?.path ? 'text' : 'not-allowed',
                      opacity: currentImageMap[currentImageType]?.path ? 1 : 0.5,
                      backgroundColor: currentImageMap[currentImageType]?.path ? 'white' : '#f9fafb'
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