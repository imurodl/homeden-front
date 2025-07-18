/**
 * OrthodonticDiarySummary
 *-------------------------------------------------------------------------------------------
 * 교정일기 작성 요약/저장 페이지
 * 작성한 교정일기의 전체 내용을 요약하여 보여주고 최종 저장하는 페이지
 *-------------------------------------------------------------------------------------------
 */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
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
import { 
  useSelectHospitalStore,
  FullLoading,
  getFormatDate,
  convertKoreanPrice,
  useLoginInfoStore,
  useOrthodonticDiaryImageStore,
  useGet,
  usePost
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
              <img 
                src={currentPhoto.url} 
                alt={`현재 ${currentPhoto.type}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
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
            <img 
              src={previousPhotoUrl} 
              alt={`과거 ${comparison.type}`}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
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

const OrthodonticDiarySummary = () => {
  const { diaryId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { selectHospital } = useSelectHospitalStore();
  const { loginInfo } = useLoginInfoStore();
  const { getDiaryImages, clearDiaryImages } = useOrthodonticDiaryImageStore();
  
  const [isLoading, setIsLoading] = useState(false);
  const [msg, setMsg] = useState({ visible: false });
  const [sendToPatient, setSendToPatient] = useState(false);
  const [allSessionData, setAllSessionData] = useState({});
  const [previousDiaryPhotos, setPreviousDiaryPhotos] = useState({});
  
  // Get photos from Zustand store
  const zustandPhotos = getDiaryImages(diaryId);
  const [previousDiaryPhotosPerType, setPreviousDiaryPhotosPerType] = useState({});
  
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
    const storedPhotosMeta = sessionStorage.getItem('orthodontic_diary_photos_meta');
    if (storedPhotosMeta) {
      const parsed = JSON.parse(storedPhotosMeta);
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
    const photosData = sessionStorage.getItem('orthodontic_diary_photos_meta');
    const checkupData = sessionStorage.getItem('orthodontic_diary_checkup');
    const compareData = sessionStorage.getItem('orthodontic_diary_compare');
    const patientData = sessionStorage.getItem('orthodontic_diary_patient');
    
    const sessionData = {
      photos: photosData ? JSON.parse(photosData) : null,
      checkup: checkupData ? JSON.parse(checkupData) : null,
      compare: compareData ? JSON.parse(compareData) : null,
      patient: patientData ? JSON.parse(patientData) : null
    };
    
    setAllSessionData(sessionData);
    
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
    if (allSessionData.photos || allSessionData.checkup || allSessionData.compare || allSessionData.patient) {
      // photos_meta에서 round 정보 가져오기
      const storedPhotosMeta = sessionStorage.getItem('orthodontic_diary_photos_meta');
      let round = 1; // 기본값
      
      if (storedPhotosMeta) {
        const parsedPhotosMeta = JSON.parse(storedPhotosMeta);
        round = parsedPhotosMeta.round || 1;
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
        allPhotos: allSessionData.photos?.photos || [],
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
  
  
  // API mutation for saving orthodontic diary page
  const { mutate: saveOrthodonticDiary } = usePost(
    ['saveOrthodonticDiaryPage'],
    [],
    0,
    (responseData) => {
      // 성공 시 sessionStorage 및 Zustand store 삭제
      sessionStorage.removeItem('orthodontic_diary_photos_meta');
      sessionStorage.removeItem('orthodontic_diary_checkup');
      sessionStorage.removeItem('orthodontic_diary_compare');
      sessionStorage.removeItem('orthodontic_diary_patient');
      
      // Zustand 이미지 스토어도 클리어
      clearDiaryImages(diaryId);
      
      setMsg({
        visible: true,
        title: '성공',
        msg: '교정일기가 성공적으로 저장되었습니다.',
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
      setMsg({
        visible: true,
        title: '오류',
        msg: error?.response?.data?.message || error?.message || '교정일기 저장에 실패했습니다.',
        isSuccess: false
      });
      setIsLoading(false);
    }
  );
  
  // 저장 핸들러
  const handleSave = async () => {
    try {
      setIsLoading(true);
      
      // Get photos from Zustand store (has full data including S3 info)
      const zustandPhotos = getDiaryImages(diaryId);
      
      // Build checkup_image from Zustand store data
      const checkupImageData = Object.entries(zustandPhotos || {}).reduce((acc, [type, photo]) => {
        // Check for S3 info first (from hybrid upload), then fallback to direct photo properties
        if (photo.s3Info?.file_id && photo.s3Info?.file_url) {
          acc[type] = { 
            file_id: photo.s3Info.file_id, 
            file_url: photo.s3Info.file_url 
          };
        } else if (photo.file_id && photo.url) {
          acc[type] = { 
            file_id: photo.file_id, 
            file_url: photo.url 
          };
        } else if (photo.file_url && !photo.file_url.startsWith('data:')) {
          // Handle existing S3 URLs that don't have file_id
          acc[type] = { 
            file_id: photo.filename || type, 
            file_url: photo.file_url 
          };
        }
        // Skip base64 data - don't send to backend
        return acc;
      }, {});
      
      // Build API payload according to backend schema
      const apiData = {
        ai_report: JSON.stringify(allSessionData.checkup?.aiReport || {}),
        checkup_date: new Date().toISOString().split('T')[0],
        checkup_image: JSON.stringify(checkupImageData),
        checkup_result: JSON.stringify(allSessionData.checkup?.checkupResult || {}),
        image_comparisons: (allSessionData.compare?.comparisons || []).map(comp => ({
          comment: comp.comment || '',
          drawing_data: JSON.stringify(comp.drawing_data || {}),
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
      // Call the API
      saveOrthodonticDiary({
        url: `/v1/member/ortho-diary/${diaryId}/page`,
        body: apiData
      });
    } catch (error) {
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
  const handleAddPaymentItem = () => {
    if (newPaymentItem.name && newPaymentItem.amount) {
      const newItem = {
        id: Date.now(),
        name: newPaymentItem.name,
        amount: typeof newPaymentItem.amount === 'number' ? newPaymentItem.amount : parseInt(newPaymentItem.amount.toString().replace(/,/g, '')) || 0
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
            {/* 비교 사진 섹션 */}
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
                4. 저장 - 미리보기
              </CardTitle>
              <CardBody style={{ padding: '24px' }}>
                {/* 비교된 사진들만 표시 */}
                {(() => {
                  if (allSessionData.compare?.comparisons && allSessionData.compare.comparisons.length > 0) {
                    return allSessionData.compare.comparisons.map((comparison, index) => {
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
                    });
                  } else {
                    // 비교 데이터가 없는 경우
                    return (
                      <div style={{
                        textAlign: 'center',
                        padding: '40px',
                        color: '#6b7280'
                      }}>
                        <p style={{ fontSize: '16px' }}>비교된 사진이 없습니다.</p>
                      </div>
                    );
                  }
                })()}
              </CardBody>
            </Card>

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
                backgroundColor: '#f9fafb'
              }}>
                납입금액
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
                    onClick={handleAddPaymentItem}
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
      
      {/* 납입금액 추가 모달 */}
      {showPaymentModal && (
        <Dialog title="납입금액 추가" onClose={() => setShowPaymentModal(false)} width={400}>
          <div style={{ padding: '20px' }}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
                항목명
              </label>
              <Input
                value={newPaymentItem.name}
                onChange={(e) => setNewPaymentItem({ ...newPaymentItem, name: e.value })}
                placeholder="예: 1월 월비"
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
                금액
              </label>
              <Input
                value={newPaymentItem.amount}
                onChange={(e) => {
                  const value = e.value.replace(/[^0-9]/g, '');
                  setNewPaymentItem({ ...newPaymentItem, amount: value });
                }}
                placeholder="금액을 입력하세요"
                style={{ width: '100%' }}
              />
            </div>
          </div>
          <DialogActionsBar>
            <Button onClick={() => {
              setShowPaymentModal(false);
              setNewPaymentItem({ name: '', amount: '' });
            }}>
              취소
            </Button>
            <Button 
              themeColor="primary" 
              onClick={handleAddPaymentItem}
              disabled={!newPaymentItem.name || !newPaymentItem.amount}
            >
              추가
            </Button>
          </DialogActionsBar>
        </Dialog>
      )}
      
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

export { OrthodonticDiarySummary };
export default OrthodonticDiarySummary;