/**
 * OrthodonticDiarySummary
 *-------------------------------------------------------------------------------------------
 * 교정일기 최종 확인 및 저장 페이지
 * 납입금액, 추가비용, 회차메모 등을 입력하고 최종 저장하는 페이지
 *-------------------------------------------------------------------------------------------
 */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  Card,
  CardBody,
  CardTitle,
  CardHeader,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { Switch } from '@progress/kendo-react-inputs';
import { TextArea, Input, NumericTextBox } from "@progress/kendo-react-inputs";
import { Dialog, DialogActionsBar } from '@progress/kendo-react-dialogs';
import { 
  UserIcon, CalendarIcon, EditIcon, 
  FileAltIcon, MoneyIcon, CheckCircleIcon
} from 'components/icons/Icons';

import { MessageDialog } from 'components/common/MessageDialog';
import { PageHeader } from 'components/common/PageHeader';
import { OrthodonticTopBar } from 'components/orthodontic/OrthodonticTopBar';
import { Checkup3DrawBoard } from 'components/report3/Checkup3DrawBoard';
import OrthoImageModal from 'components/orthodontic/OrthoImageModal';
import { 
  useSelectHospitalStore,
  FullLoading,
  getFormatDate,
  convertKoreanPrice,
  useLoginInfoStore,
  useOrthodonticDiaryImageStore,
  useGet,
  usePost,
  usePut,
  updateDocument
} from 'libs';


// Custom hook to fetch previous photos for a specific comparison
const usePreviousPhotoForComparison = (orthoDiaryId, comparison) => {
  const { data } = useGet(
    comparison?.referencePageId && orthoDiaryId ? 
      `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline/${comparison.referencePageId}` : null,
    ['orthodonticDiaryTimelineComparison', orthoDiaryId, comparison?.referencePageId, comparison?.type],
    0,
    !!(comparison?.referencePageId && orthoDiaryId)
  );
  
  return React.useMemo(() => {
    if (!data?.data || !comparison?.type) {
      return null;
    }
    
    // Extract photo URL for the specific type
    if (data.data.checkup_images) {
      try {
        const checkupImages = JSON.parse(data.data.checkup_images);
        
        const imageData = checkupImages[comparison.type];
        
        if (imageData) {
          if (typeof imageData === 'string') {
            return imageData;
          } else if (imageData.file_url) {
            return imageData.file_url;
          } else if (imageData.url) {
            return imageData.url;
          }
        }
      } catch (e) {
        console.error('❌ Error parsing checkup_images for comparison:', e);
      }
    }
    
    return null;
  }, [data, comparison?.type]);
};

// Comparison Card Component
const ComparisonCard = ({ comparison, currentPhoto, orthoDiaryId, allSessionData, formData, timelineData }) => {
  // Fetch previous photo for this specific comparison
  const previousPhotoUrl = usePreviousPhotoForComparison(orthoDiaryId, comparison);
  
  
  // Don't render if no previous photo is available
  if (!previousPhotoUrl) {
    return null;
  }
  
  return (
    <div style={{ marginBottom: '24px' }}>
      <h3 style={{ 
        fontSize: '16px',
        fontWeight: '600',
        marginBottom: '16px',
        color: '#111827'
      }}>
        {formData.allImages.find(img => img.typeKey === comparison.type)?.type || comparison.type}
      </h3>
      <div style={{ 
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div>
          <div style={{ 
            fontSize: '14px',
            fontWeight: '500',
            marginBottom: '8px',
            color: '#374151',
            textAlign: 'center'
          }}>
            현재
          </div>
          <div style={{ 
            aspectRatio: '4/3',
            backgroundColor: '#f3f4f6',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            color: '#6b7280',
            border: '1px solid #e5e7eb',
            overflow: 'hidden',
            position: 'relative'
          }}>
            {currentPhoto?.url ? (
              <Checkup3DrawBoard 
                boardId={`current-${comparison.type}`}
                panes={[{}, { size: '0px', collapsible: false, resizable: false }]}
                panelOrientation={"vertical"} 
                drawEditMode={false}
                imageListEditMode={false} 
                showZoomEnable={false}
                hideDrawingTools={true}
                images={[{
                  path: currentPhoto.url,
                  file_url: currentPhoto.url,
                  filename: comparison.type,
                  drawInfo: (() => {
                    const checkupData = allSessionData.checkup?.checkupResult?.[comparison.type] || {};
                    const currentLines = comparison.drawing_data?.lines || [];
                    const currentShapes = comparison.drawing_data?.shapes || [];
                    const drawInfo = {
                      // Checkup 페이지의 검진 항목 (resin, crown 등)
                      ...checkupData,
                      // Compare 페이지의 현재회차 직선
                      lines: currentLines,
                      // Compare 페이지의 현재회차 자유곡선
                      etc: currentShapes
                    };
                    return drawInfo;
                  })()
                }]}
                boardWidth={"100%"} 
                boardHeight={"100%"}
                imageSizeHeightBase={true}
                drawDataMode={true}
                pageType="orthodontic_summary"
                isShowFileName={false}
              />
            ) : (
              <span>이미지 없음</span>
            )}
          </div>
        </div>
        <div>
          <div style={{ 
            fontSize: '14px',
            fontWeight: '500',
            marginBottom: '8px',
            color: '#6b7280',
            textAlign: 'center'
          }}>
            과거 {(() => {
              // Find which round was selected for this type
              const selectedDiary = allSessionData.compare?.selectedPreviousDiaryPerType?.[comparison.type];
              if (selectedDiary) {
                // Get round info from timeline data
                const timelineEntry = timelineData?.data?.find(entry => entry.page_id === selectedDiary.id);
                if (timelineEntry) {
                  const roundNumber = timelineData.data.length - timelineData.data.indexOf(timelineEntry);
                  return `(${roundNumber}회차)`;
                }
              }
              return '';
            })()}
          </div>
          <div style={{ 
            aspectRatio: '4/3',
            backgroundColor: '#f3f4f6',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            color: '#6b7280',
            border: '1px solid #e5e7eb',
            overflow: 'hidden',
            position: 'relative'
          }}>
            <Checkup3DrawBoard 
              boardId={`previous-${comparison.type}`}
              panes={[{}, { size: '0px', collapsible: false, resizable: false }]}
              panelOrientation={"vertical"} 
              drawEditMode={false}
              imageListEditMode={false} 
              showZoomEnable={false}
              hideDrawingTools={true}
              images={[{
                path: previousPhotoUrl,
                file_url: previousPhotoUrl,
                filename: comparison.type,
                drawInfo: (() => {
                  // 이전회차의 직선 및 자유곡선 데이터 표시
                  const drawingData = typeof comparison.drawing_data === 'string' 
                    ? JSON.parse(comparison.drawing_data) 
                    : comparison.drawing_data;
                  
                  return {
                    lines: drawingData?.previous_lines || [],
                    etc: drawingData?.previous_shapes || []
                  };
                })()
              }]}
              boardWidth={"100%"} 
              boardHeight={"100%"}
              imageSizeHeightBase={true}
              drawDataMode={true}
              pageType="orthodontic_summary"
              isShowFileName={false}
            />
          </div>
        </div>
      </div>
      
      {/* 코멘트 박스 */}
      <div style={{ 
        backgroundColor: '#f3f4f6',
        borderRadius: '8px',
        padding: '16px',
        minHeight: '80px'
      }}>
        <p style={{ 
          margin: 0,
          fontSize: '14px',
          color: '#374151',
          lineHeight: '1.6'
        }}>
          {comparison.comment || '코멘트 텍스트가 여기에 표시됩니다.'}
        </p>
      </div>
    </div>
  );
};

export const OrthodonticDiarySummary = () => {
  const { diaryId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { selectHospital } = useSelectHospitalStore();
  const { loginInfo } = useLoginInfoStore();
  const { getDiaryImages, clearDiaryImages } = useOrthodonticDiaryImageStore();
  
  const [isLoading, setIsLoading] = useState(false);
  const [msg, setMsg] = useState({ visible: false });
  const [sendToPatient, setSendToPatient] = useState(true);
  const [allSessionData, setAllSessionData] = useState({});
  
  // 수정 모드 관련 상태
  const [isEditMode, setIsEditMode] = useState(false);
  const [existingComparisonIds, setExistingComparisonIds] = useState({});
  const [previousDiaryPhotos, setPreviousDiaryPhotos] = useState({});
  const [existingCostItemIds, setExistingCostItemIds] = useState({
    payment: [],
    additional: []
  });
  const [originalComparisons, setOriginalComparisons] = useState([]);
  
  // Get photos from Zustand store
  const zustandPhotos = getDiaryImages(diaryId);
  const [previousDiaryPhotosPerType, setPreviousDiaryPhotosPerType] = useState({});
  
  // Get pageId and orthoDiaryId for API calls
  const pageId = React.useMemo(() => {
    return allSessionData.compare?.pageId || location.state?.pageId || diaryId;
  }, [allSessionData.compare?.pageId, location.state?.pageId, diaryId]);
  
  // Get orthoDiaryId from various sources
  const orthoDiaryIdFromSources = React.useMemo(() => {
    // Try location state first
    if (location.state?.orthoDiaryId) return location.state.orthoDiaryId;
    
    // Try sessionStorage patient data
    const patientData = sessionStorage.getItem('orthodontic_diary_patient');
    if (patientData) {
      const parsed = JSON.parse(patientData);
      if (parsed.id) return parsed.id;
      if (parsed.patient_id) return parsed.patient_id;
    }
    
    // Try allSessionData
    if (allSessionData.patient?.id) return allSessionData.patient.id;
    if (allSessionData.patient?.patient_id) return allSessionData.patient.patient_id;
    
    return null;
  }, [location.state?.orthoDiaryId, allSessionData.patient]);
  
  // Fetch existing page data for edit mode
  const { data: existingPageData, isLoading: isLoadingExisting } = useGet(
    isEditMode && pageId && orthoDiaryIdFromSources ? 
      `/v1/member/ortho-diary/detail/${orthoDiaryIdFromSources}/timeline/${pageId}` : null,
    ['orthodonticDiaryTimelinePage', orthoDiaryIdFromSources, pageId, isEditMode],
    0,
    !!(isEditMode && pageId && orthoDiaryIdFromSources),
    false
  );
  
  // Fetch individual cost items for this orthoDiary (all costs for the patient)
  const { data: costsData } = useGet(
    isEditMode && orthoDiaryIdFromSources ? 
      `/v1/member/ortho-diary/${orthoDiaryIdFromSources}/cost` : null,
    ['orthodonticDiaryCostItems', orthoDiaryIdFromSources, isEditMode],
    0,
    !!(isEditMode && orthoDiaryIdFromSources),
    false
  );
  
  // Modal state for image viewer
  const [imageModalState, setImageModalState] = useState({
    isOpen: false,
    imageType: '',
    imageSrc: '',
    imageAlt: '',
    showAIResults: false
  });
  
  // Function to get current photo URL from Zustand store
  const getCurrentPhotoUrl = (type) => {
    const photo = zustandPhotos?.[type];
    
    if (!photo) {
      return null;
    }
    
    // Check for S3 info first (from hybrid upload)
    if (photo.s3Info?.file_url) {
      return photo.s3Info.file_url;
    }
    
    // Check for direct URL
    if (photo.url) {
      return photo.url;
    }
    
    // Check for file_url
    if (photo.file_url) {
      return photo.file_url;
    }
    
    return null;
  };
  
  // Handle opening the image modal
  const openImageModal = (imageType, imageAlt) => {
    const imageUrl = getCurrentPhotoUrl(imageType);
    
    // Determine if we should show AI results (for first 2 image types)
    const showAIResults = imageType === 'maxilla' || imageType === 'mandible';
    
    setImageModalState({
      isOpen: true,
      imageType: imageType,
      imageSrc: imageUrl || '',
      imageAlt: imageAlt,
      showAIResults: showAIResults && !!allSessionData.checkup
    });
  };
  
  // Handle closing the image modal
  const closeImageModal = () => {
    setImageModalState({
      isOpen: false,
      imageType: '',
      imageSrc: '',
      imageAlt: '',
      showAIResults: false
    });
  };
  
  // Get orthoDiaryId from sessionStorage or navigation state
  const orthoDiaryId = React.useMemo(() => {
    // First try to get from patient data in sessionStorage
    const patientData = sessionStorage.getItem('orthodontic_diary_patient');
    if (patientData) {
      const parsed = JSON.parse(patientData);
      if (parsed.id) {
        return parsed.id;
      }
    }
    
    // Fallback to location state
    const fromLocation = location.state?.orthoDiaryId || location.state?.patientId;
    if (fromLocation) {
      return fromLocation;
    }
    
    // Last resort - try to extract from diaryId (not recommended)
    return diaryId;
  }, [location.state, diaryId]);
  
  // Get current round from sessionStorage
  const currentRound = React.useMemo(() => {
    const storedImagesMeta = sessionStorage.getItem('orthodontic_diary_images_meta');
    if (storedImagesMeta) {
      const parsed = JSON.parse(storedImagesMeta);
      return parsed.round || 1;
    }
    return 1;
  }, []);
  
  // Get full timeline to find previous round
  const { data: timelineData } = useGet(
    `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline`,
    ['orthodonticDiaryFullTimeline', orthoDiaryId],
    0,
    !!orthoDiaryId
  );
  
  // Get costs data including expected monthly cost (for non-edit mode)
  const { data: costsDataForMonthly } = useGet(
    `/v1/member/ortho-diary/detail/${orthoDiaryId}/costs`,
    ['orthodonticDiaryCostsMonthly', orthoDiaryId],
    0,
    !!orthoDiaryId
  );
  
  // Calculate previous diary ID from timeline
  const previousDiaryId = React.useMemo(() => {
    // First check if user selected a specific round in compare page
    const selectedPastRound = sessionStorage.getItem('orthodontic_diary_selected_past_round');
    if (selectedPastRound) {
      return parseInt(selectedPastRound);
    }

    // If no selection, fall back to previous round (currentRound - 1)
    if (!timelineData?.data || !timelineData.data.length) {
      return null;
    }
    
    if (currentRound <= 1) {
      return null;
    }
    
    // Find the entry for the previous round
    // If current round is 4, we want round 3
    const targetRound = currentRound - 1;
    
    // Timeline might be in reverse order (newest first)
    // So index 0 = latest round, index 1 = second latest, etc.
    const targetIndex = timelineData.data.length - targetRound;
    
    if (targetIndex >= 0 && targetIndex < timelineData.data.length) {
      const prevEntry = timelineData.data[targetIndex];
      // Use page_id instead of id
      return prevEntry?.page_id || prevEntry?.id;
    }
    
    return null;
  }, [timelineData, currentRound]);
  
  // Query for previous diary data if ID is available
  const { data: previousDiaryData } = useGet(
    previousDiaryId ? `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline/${previousDiaryId}` : null,
    ['orthodonticDiaryTimelinePage', orthoDiaryId, previousDiaryId],
    0,
    !!previousDiaryId
  );
  
  // Process previous diary photos
  useEffect(() => {
    if (previousDiaryData?.data) {
      const photoMap = {};
      
      // Check checkup_images (plural) - this is what the API returns
      if (previousDiaryData.data.checkup_images) {
        try {
          const checkupImages = JSON.parse(previousDiaryData.data.checkup_images);
          
          Object.entries(checkupImages).forEach(([type, imageData]) => {
            // Handle both formats: direct URL string or object with file_url
            if (imageData) {
              if (typeof imageData === 'string') {
                // Direct URL string
                photoMap[type] = {
                  type: type,
                  url: imageData
                };
              } else if (imageData.file_url) {
                // Object with file_url property
                photoMap[type] = {
                  type: type,
                  url: imageData.file_url
                };
              }
            }
          });
        } catch (e) {
          console.error('Error parsing previous checkup_images:', e);
        }
      }
      
      // Also check checkup_image (singular) for forward compatibility
      if (!Object.keys(photoMap).length && previousDiaryData.data.checkup_image) {
        try {
          const checkupImages = JSON.parse(previousDiaryData.data.checkup_image);
          
          Object.entries(checkupImages).forEach(([type, imageData]) => {
            if (imageData && imageData.file_url) {
              photoMap[type] = {
                type: type,
                url: imageData.file_url
              };
            }
          });
        } catch (e) {
          console.error('Error parsing previous checkup_image:', e);
        }
      }
      
      setPreviousDiaryPhotos(photoMap);
    }
  }, [previousDiaryData]);
  
  // sessionStorage에서 모든 데이터 불러오기
  useEffect(() => {
    const imagesData = sessionStorage.getItem('orthodontic_diary_images_meta');
    const checkupData = sessionStorage.getItem('orthodontic_diary_checkup');
    const compareData = sessionStorage.getItem('orthodontic_diary_compare');
    const patientData = sessionStorage.getItem('orthodontic_diary_patient');
    
    const sessionData = {
      images: imagesData ? JSON.parse(imagesData) : null,
      checkup: checkupData ? JSON.parse(checkupData) : null,
      compare: compareData ? JSON.parse(compareData) : null,
      patient: patientData ? JSON.parse(patientData) : null
    };
    
    setAllSessionData(sessionData);
    
    // 수정 모드 감지
    if (sessionData.compare) {
      setIsEditMode(sessionData.compare.isEditMode || false);
      setExistingComparisonIds(sessionData.compare.existingComparisonIds || {});
    }
    
    // Process per-type selections from compare data
    if (sessionData.compare?.comparisons) {
      const perTypePhotos = {};
      sessionData.compare.comparisons.forEach(comparison => {
        if (comparison.type && comparison.referencePageId) {
          // Store which previous diary ID to use for each image type
          perTypePhotos[comparison.type] = {
            diaryId: comparison.referencePageId,
            loaded: false
          };
        }
      });
      setPreviousDiaryPhotosPerType(perTypePhotos);
    }
  }, []);
  
  // 폼 데이터 - sessionStorage 데이터와 location state를 병합
  const [formData, setFormData] = useState({
    patientInfo: {
      name: "홍길동",
      treatmentDate: "25.06.10",
      round: 1
    },
    // 비교 사진 데이터
    beforeImage: location.state?.beforeImage || null,
    afterImage: location.state?.afterImage || null,
    comparisonComment: location.state?.comparisonComment || '',
    comparedImageTypes: location.state?.comparedImageTypes || [], // 비교된 이미지 타입들
    
    // 전체 사진들
    allImages: location.state?.allImages || [
      { id: 1, type: '상악', typeKey: 'maxilla' },
      { id: 2, type: '하악', typeKey: 'mandible' },
      { id: 3, type: '정면', typeKey: 'frontal' },
      { id: 4, type: '좌측면', typeKey: 'left' },
      { id: 5, type: '우측면', typeKey: 'right' },
      { id: 6, type: 'Panoramic', typeKey: 'xray' },
      { id: 7, type: 'Cephalometric', typeKey: 'ceph' }
    ],
    
    // 비용 정보 - 초기값은 빈 배열
    paymentItems: [],
    additionalCostItems: [],
    roundMemo: '',
    
    // 기타 정보
    ...location.state
  });
  
  // 모달 상태
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showAdditionalCostModal, setShowAdditionalCostModal] = useState(false);
  const [newPaymentItem, setNewPaymentItem] = useState({ name: '', amount: '' });
  const [newAdditionalCostItem, setNewAdditionalCostItem] = useState({ name: '', amount: '' });

  // sessionStorage 데이터가 로드되면 formData 업데이트
  useEffect(() => {
    if (allSessionData.images || allSessionData.checkup || allSessionData.compare || allSessionData.patient) {
      // images에서 round 정보 가져오기
      const storedImagesMeta = sessionStorage.getItem('orthodontic_diary_images_meta');
      let round = 1; // 기본값
      
      if (storedImagesMeta) {
        const parsedImagesMeta = JSON.parse(storedImagesMeta);
        round = parsedImagesMeta.round || 1;
      }
      
      const updatedFormData = {
        ...formData,
        // 환자 정보 업데이트
        patientInfo: allSessionData.patient ? {
          id: allSessionData.patient.patient_id,
          name: allSessionData.patient.child_name || allSessionData.patient.patient_name || "홍길동",
          parentName: allSessionData.patient.parent_name,
          treatmentDate: new Date().toLocaleDateString('ko-KR').replace(/\. /g, '.').replace(/\.$/, '').substring(2),
          round: round  // photos_meta에서 가져온 round 사용
        } : { ...formData.patientInfo, round },  // patient 정보가 없어도 round는 업데이트
        // sessionStorage에서 가져온 데이터로 업데이트
        allPhotos: allSessionData.images?.images || [],
        checkupResult: allSessionData.checkup?.checkupResult || {},
        aiReport: allSessionData.checkup?.aiReport || {},
        treatmentPlan: allSessionData.checkup?.treatmentPlan || [],
        comparisonComment: allSessionData.compare?.comment || formData.comparisonComment,
        comparisons: allSessionData.compare?.comparisons || [],
        selectedPreviousDiaryId: allSessionData.compare?.selectedPreviousDiaryId || null,
        comparedImageTypes: allSessionData.compare?.comparisons?.map(c => c.type) || []
      };
      
      setFormData(updatedFormData);
    }
  }, [allSessionData]);
  
  // Pre-populate costs and memo in edit mode
  useEffect(() => {
    if (isEditMode && !isLoadingExisting && existingPageData?.data) {
      const data = existingPageData.data;
      
      // Pre-populate memo
      if (data.memo !== undefined) {
        setFormData(prev => ({
          ...prev,
          roundMemo: data.memo || ''
        }));
      }
      
      // Pre-populate comparison comments
      if (data.comparison_comments) {
        setOriginalComparisons(data.comparison_comments);
      }
    }
  }, [isEditMode, existingPageData, isLoadingExisting]);
  
  // Pre-populate cost items from cost API
  useEffect(() => {
    if (isEditMode && costsData?.data && pageId) {
      const paymentItems = [];
      const additionalItems = [];
      const originalIds = { payment: [], additional: [] };
      
      // Filter cost items for the current page
      const pageCostItems = costsData.data.filter(item => 
        item.ortho_diary_page_id === parseInt(pageId)
      );
      
      pageCostItems.forEach(item => {
        const costItem = {
          id: item.id,
          name: item.label || '',
          amount: typeof item.amount === 'string' ? parseInt(item.amount) : item.amount,
          originalId: item.id // Keep track of original ID for deletion
        };
        
        if (item.type === 'payment' || item.type === 'prepaid') {
          paymentItems.push(costItem);
          originalIds.payment.push(item.id);
        } else if (item.type === 'additional' || item.type === 'discount' || item.type === 'refund') {
          additionalItems.push(costItem);
          originalIds.additional.push(item.id);
        }
      });
      
      setFormData(prev => ({
        ...prev,
        paymentItems: paymentItems,
        additionalCostItems: additionalItems
      }));
      
      // Store original cost IDs for tracking deletions
      setExistingCostItemIds(originalIds);
    }
  }, [isEditMode, costsData, pageId]);
  
  
  // API mutation for saving orthodontic diary page
  const { mutate: saveOrthodonticDiary } = usePost(
    ['saveOrthodonticDiaryPage'],
    [],
    2, // Retry 2 times on failure
    (responseData) => {
      console.log('Save API Response:', responseData);
      
      // Check if response actually indicates success
      // API interceptor returns {success: boolean, code: string, message: string, data: any}
      if (!responseData || !responseData.success || responseData.code !== '0000') {
        console.error('Save failed with response:', responseData);
        setMsg({
          visible: true,
          title: '오류',
          msg: responseData?.message || '교정일기 저장에 실패했습니다.',
          isSuccess: false
        });
        setIsLoading(false);
        return;
      }
      
      // Additional validation: Check if we got valid response data
      if (!responseData.data) {
        console.error('Save returned no data:', responseData);
        setMsg({
          visible: true,
          title: '오류',
          msg: '저장은 완료되었으나 응답 데이터가 없습니다. 페이지를 새로고침해주세요.',
          isSuccess: false
        });
        setIsLoading(false);
        return;
      }
      
      // Only proceed with success flow if actually successful
      // 성공 시 sessionStorage 및 Zustand store 삭제
      sessionStorage.removeItem('orthodontic_diary_images_meta');
      sessionStorage.removeItem('orthodontic_diary_checkup');
      sessionStorage.removeItem('orthodontic_diary_compare');
      sessionStorage.removeItem('orthodontic_diary_patient');
      sessionStorage.removeItem('orthodontic_diary_edit_mode');
      
      // Zustand 이미지 스토어도 클리어
      clearDiaryImages(diaryId);
      
      setMsg({
        visible: true,
        title: '성공',
        msg: isEditMode ? '교정일기가 성공적으로 수정되었습니다.' : '교정일기가 성공적으로 저장되었습니다.',
        isSuccess: true,
        onOk: () => {
          const patientId = formData.patientInfo?.id || location.state?.patientId || '1';
          navigate(`/main/orthodontic-diary-dashboard/${patientId}`);
        }
      });
      
      // Auto-redirect after 2 seconds
      setTimeout(() => {
        const patientId = formData.patientInfo?.id || location.state?.patientId || '1';
        navigate(`/main/orthodontic-diary-dashboard/${patientId}`);
      }, 2000);
      
      setIsLoading(false);
    },
    (error) => {
      console.error('Save API Error:', error);
      setMsg({
        visible: true,
        title: '오류',
        msg: error?.response?.data?.message || error?.message || '교정일기 저장에 실패했습니다.',
        isSuccess: false
      });
      setIsLoading(false);
    }
  );
  
  // API mutation for updating orthodontic diary page in edit mode
  const { mutate: updateOrthodonticDiary } = usePut(
    ['updateOrthodonticDiaryPage'],
    [],
    2, // Retry 2 times on failure
    (responseData) => {
      console.log('Update API Response:', responseData);
      
      // Check if response actually indicates success
      // API interceptor returns {success: boolean, code: string, message: string, data: any}
      if (!responseData || !responseData.success || responseData.code !== '0000') {
        console.error('Update failed with response:', responseData);
        setMsg({
          visible: true,
          title: '오류',
          msg: responseData?.message || '교정일기 수정에 실패했습니다.',
          isSuccess: false
        });
        setIsLoading(false);
        return;
      }
      
      // Additional validation: Check if we got valid response data
      if (!responseData.data) {
        console.error('Update returned no data:', responseData);
        setMsg({
          visible: true,
          title: '오류',
          msg: '수정은 완료되었으나 응답 데이터가 없습니다. 페이지를 새로고침해주세요.',
          isSuccess: false
        });
        setIsLoading(false);
        return;
      }
      
      // Only proceed with success flow if actually successful
      // Invalidate cached data to force refresh
      queryClient.invalidateQueries(['orthodonticDiaryTimelinePage']);
      queryClient.invalidateQueries(['orthodonticDiaryTimeline']);
      queryClient.invalidateQueries(['orthodonticDiaryView']);
      // 성공 시 sessionStorage 및 Zustand store 삭제
      sessionStorage.removeItem('orthodontic_diary_images_meta');
      sessionStorage.removeItem('orthodontic_diary_checkup');
      sessionStorage.removeItem('orthodontic_diary_compare');
      sessionStorage.removeItem('orthodontic_diary_patient');
      sessionStorage.removeItem('orthodontic_diary_edit_mode');
      
      // Zustand 이미지 스토어도 클리어
      clearDiaryImages(diaryId);
      
      setMsg({
        visible: true,
        title: '성공',
        msg: '교정일기가 성공적으로 수정되었습니다.',
        isSuccess: true,
        onOk: () => {
          const patientId = formData.patientInfo?.id || location.state?.patientId || '1';
          navigate(`/main/orthodontic-diary-dashboard/${patientId}`);
        }
      });
      
      // Auto-redirect after 2 seconds
      setTimeout(() => {
        const patientId = formData.patientInfo?.id || location.state?.patientId || '1';
        navigate(`/main/orthodontic-diary-dashboard/${patientId}`);
      }, 2000);
      
      setIsLoading(false);
    },
    (error) => {
      console.error('Update API Error:', error);
      setMsg({
        visible: true,
        title: '오류',
        msg: error?.response?.data?.message || error?.message || '교정일기 수정에 실패했습니다.',
        isSuccess: false
      });
      setIsLoading(false);
    }
  );
  
  // 저장 핸들러 - S3 업로드 포함
  const handleSave = async () => {
    try {
      setIsLoading(true);
      
      // Get photos from Zustand store (has full data)
      const zustandPhotos = getDiaryImages(diaryId);
      
      // S3 업로드가 필요한 이미지들 처리
      const checkupImageData = {};
      
      // In edit mode, check if we have existing images
      let hasExistingImages = false;
      if (isEditMode && existingPageData?.data?.checkup_images) {
        try {
          const existingImages = JSON.parse(existingPageData.data.checkup_images);
          hasExistingImages = Object.keys(existingImages).length > 0;
        } catch (e) {
          console.error('Failed to parse existing checkup_images:', e);
        }
      }
      
      for (const [type, photo] of Object.entries(zustandPhotos || {})) {
        // 이미 S3에 업로드된 경우 (이전 회차에서 가져온 이미지)
        if (photo.file_id && photo.file_url && !photo.file_url.startsWith('data:')) {
          checkupImageData[type] = { 
            file_id: photo.file_id, 
            file_url: photo.file_url 
          };
        } 
        // 새로 업로드한 이미지 (file 객체가 있는 경우)
        else if (photo.file) {
          try {
            // S3에 업로드
            const fileToUpload = photo.file;
            const fileName = photo.filename || photo.originalFile?.name || photo.file.name || type;
            
            const fileId = await updateDocument(
              fileToUpload,
              fileName,
              'orthodontic',
              (error) => {
                console.error('S3 upload error:', error);
                throw new Error(`Failed to upload ${type} image`);
              }
            );
            
            if (fileId) {
              const s3Url = `https://homeden-files.s3.ap-northeast-2.amazonaws.com/orthodontic/${fileId}`;
              checkupImageData[type] = { 
                file_id: fileId, 
                file_url: s3Url 
              };
            } else {
              throw new Error(`Failed to get file ID for ${type} image`);
            }
          } catch (uploadError) {
            console.error(`Failed to upload ${type} image:`, uploadError);
            // S3 업로드 실패 시 처리
            setMsg({
              visible: true,
              title: '업로드 실패',
              msg: `${type} 이미지 업로드에 실패했습니다. 다시 시도해주세요.`,
              isSuccess: false
            });
            setIsLoading(false);
            return; // 업로드 실패 시 전체 저장 중단
          }
        }
        // base64 데이터만 있는 경우는 건너뛰기 (백엔드에 보내지 않음)
      }
      
      // 모든 이미지가 업로드되었는지 확인 - edit mode에서는 기존 이미지가 있으면 OK
      if (!isEditMode && Object.keys(checkupImageData).length === 0) {
        setMsg({
          visible: true,
          title: '저장 실패',
          msg: '업로드된 이미지가 없습니다.',
          isSuccess: false
        });
        setIsLoading(false);
        return;
      } else if (isEditMode && Object.keys(checkupImageData).length === 0 && !hasExistingImages) {
        // Edit mode but no images at all
        setMsg({
          visible: true,
          title: '저장 실패',
          msg: '업로드된 이미지가 없습니다.',
          isSuccess: false
        });
        setIsLoading(false);
        return;
      }
      
      // Build API payload according to backend schema
      // In edit mode, only include checkup_image if there are new images
      const apiData = {
        ai_report: JSON.stringify(allSessionData.checkup?.aiReport || {}),
        checkup_date: new Date().toISOString().split('T')[0],
        checkup_result: JSON.stringify(allSessionData.checkup?.checkupResult || {}),
        ...(Object.keys(checkupImageData).length > 0 && { checkup_image: JSON.stringify(checkupImageData) }),
        image_comparisons: (allSessionData.compare?.comparisons || []).map(comp => ({
          comment: comp.comment || '',
          drawing_data: JSON.stringify(comp.drawing_data || { lines: [], shapes: [], previous_lines: [], previous_shapes: [] }),
          image_type: comp.type || '',
          reference_page_id: comp.referencePageId ? Number(comp.referencePageId) : null
        })),
        is_visible: !!sendToPatient,
        memo: formData.roundMemo || '',
        ortho_diary_cost_items: [
          ...formData.paymentItems.map(item => ({
            amount: Number(item.amount) || 0,
            label: item.name,
            type: 'payment'
          })),
          ...formData.additionalCostItems.map(item => ({
            amount: Number(item.amount) || 0,
            label: item.name,
            type: 'additional'
          }))
        ]
      };
      
      // Call the API based on mode
      if (isEditMode && allSessionData.compare?.pageId) {
        // Edit mode - build update payload
        // Use pageId from state or sessionStorage
        
        // Process comparisons - determine adds, updates, deletes
        const existingIds = allSessionData.compare?.existingComparisonIds || {};
        const currentComparisons = (allSessionData.compare?.comparisons || []);
        
        // Comparisons to add (new ones without existing ID)
        const addComparisons = [];
        // Comparisons to update (existing ones that were modified)
        const updateComparisons = [];
        // IDs to delete (existing ones that were removed)
        const deleteComparisonIds = [];
        
        // Get original comparisons to check if reference_page_id changed
        const originalComparisons = existingPageData?.data?.comparison_comments || [];
        
        // Check each image type
        const imageTypes = ['maxilla', 'mandible', 'frontal', 'left', 'right', 'xray', 'ceph'];
        imageTypes.forEach(type => {
          const existingId = existingIds[type];
          const currentComparison = currentComparisons.find(c => c.type === type);
          const originalComparison = originalComparisons.find(c => c.image_type === type);
          
          if (existingId && !currentComparison) {
            // Existing comparison was removed
            deleteComparisonIds.push(existingId);
          } else if (existingId && currentComparison) {
            // Check if reference_page_id changed
            const originalReferenceId = originalComparison?.reference_page_id;
            const currentReferenceId = currentComparison.referencePageId ? Number(currentComparison.referencePageId) : null;
            
            if (originalReferenceId !== currentReferenceId && currentReferenceId !== null) {
              // Reference page changed - delete old and add new
              deleteComparisonIds.push(existingId);
              addComparisons.push({
                comment: currentComparison.comment || '',
                image_type: type,
                reference_page_id: currentReferenceId,
                drawing_data: JSON.stringify(currentComparison.drawing_data || { lines: [], shapes: [], previous_lines: [], previous_shapes: [] })
              });
            } else {
              // Only comment was updated
              updateComparisons.push({
                comment_id: existingId,
                comment: currentComparison.comment || '',
                image_type: type,
                drawing_data: JSON.stringify(currentComparison.drawing_data || { lines: [], shapes: [], previous_lines: [], previous_shapes: [] })
              });
            }
          } else if (!existingId && currentComparison) {
            // New comparison added
            addComparisons.push({
              comment: currentComparison.comment || '',
              image_type: type,
              reference_page_id: currentComparison.referencePageId ? Number(currentComparison.referencePageId) : null,
              drawing_data: JSON.stringify(currentComparison.drawing_data || { lines: [], shapes: [], previous_lines: [], previous_shapes: [] })
            });
          }
        });
        
        // Process cost items - track additions and deletions
        const currentPaymentIds = formData.paymentItems
          .filter(item => item.originalId)
          .map(item => item.originalId);
        const currentAdditionalIds = formData.additionalCostItems
          .filter(item => item.originalId)
          .map(item => item.originalId);
        
        // Find deleted items - ensure we only include numeric IDs
        const deletedPaymentIds = existingCostItemIds.payment
          .filter(id => !currentPaymentIds.includes(id))
          .filter(id => typeof id === 'number' || !isNaN(parseInt(id)));
        const deletedAdditionalIds = existingCostItemIds.additional
          .filter(id => !currentAdditionalIds.includes(id))
          .filter(id => typeof id === 'number' || !isNaN(parseInt(id)));
        const deleteCostIds = [...deletedPaymentIds, ...deletedAdditionalIds].map(id => 
          typeof id === 'number' ? id : parseInt(id)
        );
        
        // IMPORTANT: If the backend only provides aggregated amounts (payment_amount, additional_cost)
        // instead of individual cost items, we cannot track deletions. In this case,
        // deleteCostIds will be empty and we can only add new items.
        // The backend will manage the total amounts based on what we add.
        
        // Find new items (items without originalId)
        const newCostItems = [
          ...formData.paymentItems
            .filter(item => !item.originalId)
            .map(item => ({
              amount: Number(item.amount) || 0,
              label: item.name,
              type: 'payment'
            })),
          ...formData.additionalCostItems
            .filter(item => !item.originalId)
            .map(item => ({
              amount: Number(item.amount) || 0,
              label: item.name,
              type: 'additional'
            }))
        ];
        
        const updateData = {
          add_comparison_comments: addComparisons,
          update_comparison_comments: updateComparisons,
          delete_comparison_comment_ids: deleteComparisonIds,
          add_cost_items: newCostItems, // Only add new items
          delete_cost_item_ids: deleteCostIds, // Delete removed items
          is_visible: !!sendToPatient,
          memo: formData.roundMemo || ''
        };
        
        updateOrthodonticDiary({
          url: `/v1/member/ortho-diary/page/${pageId}/timeline`,
          body: updateData
        });
      } else {
        // Create mode - use existing logic
        const apiUrl = `/v1/member/ortho-diary/${diaryId}/page`;
        
        saveOrthodonticDiary({
          url: apiUrl,
          body: apiData
        });
      }
    } catch (error) {
      console.error('Save error:', error);
      setMsg({
        visible: true,
        title: '오류',
        msg: error?.response?.data?.message || error?.message || '교정일기 저장에 실패했습니다.',
        isSuccess: false
      });
      setIsLoading(false);
    }
  };

  
  // 납입금액 추가
  const handleAddPaymentItem = (itemData = null) => {
    const data = itemData || newPaymentItem;
    if (data.name && data.amount) {
      const newItem = {
        id: Date.now(),
        name: data.name,
        amount: typeof data.amount === 'number' ? data.amount : parseInt(data.amount.toString().replace(/,/g, '')) || 0
      };
      setFormData(prev => ({
        ...prev,
        paymentItems: [...prev.paymentItems, newItem]
      }));
      setNewPaymentItem({ name: '', amount: '' });
    }
  };
  
  // 납입금액 삭제
  const handleDeletePaymentItem = (id) => {
    setFormData(prev => ({
      ...prev,
      paymentItems: prev.paymentItems.filter(item => item.id !== id)
    }));
  };
  
  // 추가비용 추가
  const handleAddAdditionalCostItem = () => {
    if (newAdditionalCostItem.name && newAdditionalCostItem.amount) {
      const newItem = {
        id: Date.now(),
        name: newAdditionalCostItem.name,
        amount: typeof newAdditionalCostItem.amount === 'number' ? newAdditionalCostItem.amount : parseInt(newAdditionalCostItem.amount.toString().replace(/,/g, '')) || 0
      };
      setFormData(prev => ({
        ...prev,
        additionalCostItems: [...prev.additionalCostItems, newItem]
      }));
      setNewAdditionalCostItem({ name: '', amount: '' });
    }
  };
  
  // 추가비용 삭제
  const handleDeleteAdditionalCostItem = (id) => {
    setFormData(prev => ({
      ...prev,
      additionalCostItems: prev.additionalCostItems.filter(item => item.id !== id)
    }));
  };
  

  if (isLoading) return <FullLoading />;
  
  return (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={() => setMsg({ visible: false })} />
      
      <Card className='treatment-card' style={{margin: '15px', display: 'flex', flex: 1}}>
        <CardHeader className='p-0'>
          <OrthodonticTopBar 
            diaryData={{ id: diaryId, ...formData, times: formData.patientInfo?.round || 1 }}
            step="summary"
            onSave={handleSave}
            sendToPatient={sendToPatient}
            onSendToPatientChange={setSendToPatient}
          />
        </CardHeader>
        
        <CardBody className='p-0 d-flex flex-column'>
          <div style={{ 
            padding: '20px',
            backgroundColor: '#f8f9fa',
            minHeight: 'calc(100vh - 60px)',
            flex: 1
          }}>

            <div style={{ 
              display: 'grid',
              gridTemplateColumns: '2fr 1fr',
              gap: '20px'
            }}>
              {/* 왼쪽 영역 */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* 비교 사진 섹션 - 비교 데이터가 있을 때만 표시 */}
            {allSessionData.compare?.comparisons && allSessionData.compare.comparisons.length > 0 && (
              <Card style={{ 
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                overflow: 'hidden'
              }}>
                <CardTitle style={{ 
                  padding: '16px 20px',
                  fontSize: '18px',
                  fontWeight: '600',
                  borderBottom: '1px solid #e5e7eb',
                  backgroundColor: '#f9fafb'
                }}>
                  4. 최종 확인 및 저장
                </CardTitle>
                <CardBody style={{ padding: '24px' }}>
                  {allSessionData.compare.comparisons.map((comparison, index) => {
                    // Find the current photo for this comparison from Zustand store
                    const currentPhoto = zustandPhotos?.[comparison.type];
                    
                    if (!currentPhoto) {
                      return null;
                    }
                    
                    return (
                      <ComparisonCard
                        key={comparison.type}
                        comparison={comparison}
                        currentPhoto={currentPhoto}
                        orthoDiaryId={orthoDiaryId}
                        allSessionData={allSessionData}
                        formData={formData}
                        timelineData={timelineData}
                      />
                    );
                  })}
                </CardBody>
              </Card>
            )}

            {/* 나머지 사진 썸네일 갤러리 */}
            <Card style={{ 
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              marginBottom: '20px'
            }}>
              <CardTitle style={{ 
                padding: '16px 20px',
                fontSize: '16px',
                fontWeight: '600',
                borderBottom: '1px solid #e5e7eb',
                backgroundColor: '#f9fafb'
              }}>
                전체 사진 보기
              </CardTitle>
              <CardBody style={{ padding: '20px' }}>
                <div style={{ 
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                  gap: '12px'
                }}>
                  {/* 모든 사진 타입 표시 */}
                  {formData.allImages.map((image) => (
                    <div 
                      key={image.id}
                      style={{ 
                        position: 'relative',
                        aspectRatio: '4/3',
                        backgroundColor: '#f3f4f6',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        border: '2px solid transparent',
                        transition: 'all 0.2s'
                      }}
                      onClick={() => openImageModal(image.typeKey, image.type)}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.05)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      {/* 이미지 */}
                      {(() => {
                        const photo = zustandPhotos?.[image.typeKey];
                        return photo?.url ? (
                          <img 
                            src={photo.url} 
                            alt={image.type}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover'
                            }}
                          />
                        ) : (
                          <div style={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: '#e5e7eb',
                            fontSize: '14px',
                            color: '#6b7280'
                          }}>
                            이미지 없음
                          </div>
                        );
                      })()}
                      
                      {/* 라벨 */}
                      <div style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        backgroundColor: 'rgba(0,0,0,0.7)',
                        color: 'white',
                        padding: '4px 8px',
                        fontSize: '12px',
                        textAlign: 'center'
                      }}>
                        {image.type}
                      </div>
                      
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>

              </div>

              {/* 오른쪽 영역 */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* 납입금액 */}
            <Card style={{ 
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
            }}>
              <CardTitle style={{ 
                padding: '16px 20px',
                fontSize: '16px',
                fontWeight: '600',
                borderBottom: '1px solid #e5e7eb',
                backgroundColor: '#f9fafb',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>납입금액</span>
                {costsDataForMonthly?.data?.expected_monthly_cost && (
                  <Button
                    onClick={() => {
                      const currentDate = new Date();
                      const monthNames = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
                      const currentMonth = monthNames[currentDate.getMonth()];
                      
                      handleAddPaymentItem({
                        name: `${currentMonth} 월비`,
                        amount: costsDataForMonthly.data.expected_monthly_cost.toString()
                      });
                    }}
                    size="small"
                    fillMode="outline"
                    style={{ fontSize: '13px', padding: '4px 12px' }}
                  >
                    예상월비 입력
                  </Button>
                )}
              </CardTitle>
              <CardBody style={{ padding: '20px' }}>
                {/* 입력 필드 */}
                <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
                  <input
                    type="text"
                    placeholder="항목명"
                    value={newPaymentItem.name}
                    onChange={(e) => setNewPaymentItem({ ...newPaymentItem, name: e.target.value })}
                    style={{
                      flex: 1,
                      height: '32px',
                      padding: '0 10px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      fontSize: '13px',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                  <input
                    type="text"
                    placeholder="금액"
                    value={newPaymentItem.amount ? newPaymentItem.amount.toLocaleString() : ''}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9]/g, '');
                      setNewPaymentItem({ ...newPaymentItem, amount: value ? parseInt(value) : '' });
                    }}
                    style={{
                      width: '100px',
                      height: '32px',
                      padding: '0 10px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      fontSize: '13px',
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      textAlign: 'right'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                  <button
                    onClick={() => handleAddPaymentItem()}
                    disabled={!newPaymentItem.name || !newPaymentItem.amount}
                    style={{
                      height: '32px',
                      padding: '0 16px',
                      backgroundColor: '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '13px',
                      fontWeight: '500',
                      cursor: newPaymentItem.name && newPaymentItem.amount ? 'pointer' : 'not-allowed',
                      opacity: newPaymentItem.name && newPaymentItem.amount ? 1 : 0.5,
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      if (newPaymentItem.name && newPaymentItem.amount) {
                        e.target.style.backgroundColor = '#2563eb';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#3b82f6';
                    }}
                  >
                    추가
                  </button>
                </div>
                
                {/* 항목 리스트 */}
                <div style={{ 
                  backgroundColor: '#f3f4f6',
                  borderRadius: '8px',
                  padding: '12px'
                }}>
                  {formData.paymentItems.map((item) => (
                    <div key={item.id} style={{ 
                      display: 'flex',
                      alignItems: 'center',
                      marginBottom: item === formData.paymentItems[formData.paymentItems.length - 1] ? 0 : '8px',
                      backgroundColor: '#ffffff',
                      borderRadius: '6px',
                      padding: '8px 12px',
                      flexWrap: 'wrap',
                      gap: '8px'
                    }}>
                      <span style={{ fontSize: '14px', color: '#374151', flex: '1 1 auto', minWidth: '100px' }}>{item.name}</span>
                      <span style={{ fontSize: '14px', fontWeight: '600', width: '100px', textAlign: 'right', marginRight: '8px', flexShrink: 0 }}>{item.amount.toLocaleString()}원</span>
                      <Button
                        fillMode="flat"
                        themeColor="error"
                        size="small"
                        icon="x"
                        style={{ padding: '4px 8px', flexShrink: 0 }}
                        onClick={() => handleDeletePaymentItem(item.id)}
                      >
                        삭제
                      </Button>
                    </div>
                  ))}
                  {formData.paymentItems.length === 0 && (
                    <div style={{ textAlign: 'center', color: '#9ca3af', fontSize: '14px', padding: '20px' }}>
                      등록된 항목이 없습니다
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>

            {/* 추가비용 */}
            <Card style={{ 
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
            }}>
              <CardTitle style={{ 
                padding: '16px 20px',
                fontSize: '16px',
                fontWeight: '600',
                borderBottom: '1px solid #e5e7eb',
                backgroundColor: '#f9fafb'
              }}>
                추가비용
              </CardTitle>
              <CardBody style={{ padding: '20px' }}>
                {/* 입력 필드 */}
                <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
                  <input
                    type="text"
                    placeholder="항목명"
                    value={newAdditionalCostItem.name}
                    onChange={(e) => setNewAdditionalCostItem({ ...newAdditionalCostItem, name: e.target.value })}
                    style={{
                      flex: 1,
                      height: '32px',
                      padding: '0 10px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      fontSize: '13px',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                  <input
                    type="text"
                    placeholder="금액"
                    value={newAdditionalCostItem.amount ? newAdditionalCostItem.amount.toLocaleString() : ''}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9]/g, '');
                      setNewAdditionalCostItem({ ...newAdditionalCostItem, amount: value ? parseInt(value) : '' });
                    }}
                    style={{
                      width: '100px',
                      height: '32px',
                      padding: '0 10px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      fontSize: '13px',
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      textAlign: 'right'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                  />
                  <button
                    onClick={handleAddAdditionalCostItem}
                    disabled={!newAdditionalCostItem.name || !newAdditionalCostItem.amount}
                    style={{
                      height: '32px',
                      padding: '0 16px',
                      backgroundColor: '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '13px',
                      fontWeight: '500',
                      cursor: newAdditionalCostItem.name && newAdditionalCostItem.amount ? 'pointer' : 'not-allowed',
                      opacity: newAdditionalCostItem.name && newAdditionalCostItem.amount ? 1 : 0.5,
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      if (newAdditionalCostItem.name && newAdditionalCostItem.amount) {
                        e.target.style.backgroundColor = '#2563eb';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#3b82f6';
                    }}
                  >
                    추가
                  </button>
                </div>
                
                {/* 항목 리스트 */}
                <div style={{ 
                  backgroundColor: '#f3f4f6',
                  borderRadius: '8px',
                  padding: '12px'
                }}>
                  {formData.additionalCostItems.map((item) => (
                    <div key={item.id} style={{ 
                      display: 'flex',
                      alignItems: 'center',
                      marginBottom: item === formData.additionalCostItems[formData.additionalCostItems.length - 1] ? 0 : '8px',
                      backgroundColor: '#ffffff',
                      borderRadius: '6px',
                      padding: '8px 12px',
                      flexWrap: 'wrap',
                      gap: '8px'
                    }}>
                      <span style={{ fontSize: '14px', color: '#374151', flex: '1 1 auto', minWidth: '100px' }}>{item.name}</span>
                      <span style={{ fontSize: '14px', fontWeight: '600', width: '100px', textAlign: 'right', marginRight: '8px', flexShrink: 0 }}>{item.amount.toLocaleString()}원</span>
                      <Button
                        fillMode="flat"
                        themeColor="error"
                        size="small"
                        icon="x"
                        style={{ padding: '4px 8px', flexShrink: 0 }}
                        onClick={() => handleDeleteAdditionalCostItem(item.id)}
                      >
                        삭제
                      </Button>
                    </div>
                  ))}
                  {formData.additionalCostItems.length === 0 && (
                    <div style={{ textAlign: 'center', color: '#9ca3af', fontSize: '14px', padding: '20px' }}>
                      등록된 항목이 없습니다
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>

            {/* 회차메모 */}
            <Card style={{ 
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              flex: 1
            }}>
              <CardTitle style={{ 
                padding: '16px 20px',
                fontSize: '16px',
                fontWeight: '600',
                borderBottom: '1px solid #e5e7eb',
                backgroundColor: '#fee2e2'
              }}>
                회차메모
              </CardTitle>
              <CardBody style={{ padding: '20px' }}>
                <TextArea
                  value={formData.roundMemo}
                  onChange={(e) => setFormData({ ...formData, roundMemo: e.target.value })}
                  placeholder="회차에 대한 메모를 입력하세요..."
                  style={{
                    width: '100%',
                    minHeight: '120px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    padding: '12px',
                    fontSize: '14px',
                    lineHeight: '1.6',
                    resize: 'vertical',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                />
              </CardBody>
            </Card>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
      
      
      {/* 추가비용 추가 모달 */}
      {showAdditionalCostModal && (
        <Dialog title="추가비용 추가" onClose={() => setShowAdditionalCostModal(false)} width={400}>
          <div style={{ padding: '20px' }}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
                항목명
              </label>
              <Input
                value={newAdditionalCostItem.name}
                onChange={(e) => setNewAdditionalCostItem({ ...newAdditionalCostItem, name: e.value })}
                placeholder="예: 스케일링"
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
                금액
              </label>
              <Input
                value={newAdditionalCostItem.amount}
                onChange={(e) => {
                  const value = e.value.replace(/[^0-9]/g, '');
                  setNewAdditionalCostItem({ ...newAdditionalCostItem, amount: value });
                }}
                placeholder="금액을 입력하세요"
                style={{ width: '100%' }}
              />
            </div>
          </div>
          <DialogActionsBar>
            <Button onClick={() => {
              setShowAdditionalCostModal(false);
              setNewAdditionalCostItem({ name: '', amount: '' });
            }}>
              취소
            </Button>
            <Button 
              themeColor="primary" 
              onClick={handleAddAdditionalCostItem}
              disabled={!newAdditionalCostItem.name || !newAdditionalCostItem.amount}
            >
              추가
            </Button>
          </DialogActionsBar>
        </Dialog>
      )}
      
      {/* 이미지 모달 */}
      <OrthoImageModal
        isOpen={imageModalState.isOpen}
        onClose={closeImageModal}
        imageType={imageModalState.imageType}
        imageSrc={imageModalState.imageSrc}
        imageAlt={imageModalState.imageAlt}
        checkupData={allSessionData.checkup}
        showAIResults={imageModalState.showAIResults}
      />
      
      {/* 커스텀 스타일 */}
      <style jsx="true">{`
        .treatment-card {
          background-color: white;
          border-radius: 16px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </>
  );
};

