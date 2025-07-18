/**
 * OrthodonticDiaryView
 *-------------------------------------------------------------------------------------------
 * 교정일기 상세 보기 페이지
 * 저장된 교정일기의 내용을 읽기 전용으로 표시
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
import { Chip } from '@progress/kendo-react-buttons';
import { 
  UserIcon, CalendarIcon, EditIcon, 
  FileAltIcon, MoneyIcon, CheckCircleIcon,
  arrowLeftIcon, printIcon, downloadIcon, pencilIcon
} from '@progress/kendo-svg-icons';
import { SvgIcon } from '@progress/kendo-react-common';

import { MessageDialog } from 'components/common/MessageDialog';
import { 
  useSelectHospitalStore,
  FullLoading,
  getFormatDate,
  convertKoreanPrice,
  useLoginInfoStore,
  useGet
} from 'libs';

const OrthodonticDiaryView = () => {
  const { diaryId: pageId } = useParams(); // This is actually the pageId
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { selectHospital } = useSelectHospitalStore();
  const { loginInfo } = useLoginInfoStore();
  
  // Get data from navigation state (passed from dashboard)
  const navigationData = location.state || {};
  const { 
    orthoDiaryId: navigationOrthoDiaryId, // The actual ortho_diary_id from navigation
    previousDiaryId 
  } = navigationData;
  
  const [msg, setMsg] = useState({ visible: false });
  // Initialize orthoDiaryId from navigation state immediately
  const [orthoDiaryId, setOrthoDiaryId] = useState(navigationOrthoDiaryId || null);
  const [apiError, setApiError] = useState(null);
  
  // Clean up cache and refresh when pageId changes
  useEffect(() => {
    // Invalidate queries when pageId changes to force fresh data
    queryClient.invalidateQueries(['orthodonticDiarySummary']);
    queryClient.invalidateQueries(['orthodonticDiaryTimeline']);
    queryClient.invalidateQueries(['orthodonticDiaryImages']);
    
    return () => {
      // Also invalidate on unmount
      queryClient.invalidateQueries(['orthodonticDiarySummary']);
      queryClient.invalidateQueries(['orthodonticDiaryTimeline']);
      queryClient.invalidateQueries(['orthodonticDiaryImages']);
    };
  }, [queryClient, pageId]);
  
  // API calls
  // 1. Summary API - for patient info and status
  // IMPORTANT: Summary API should use orthoDiaryId, not pageId!
  const { data: summaryData, isLoading: summaryLoading, refetch: refetchSummary } = useGet(
    orthoDiaryId ? `/v1/member/ortho-diary/detail/${orthoDiaryId}/summary` : null,
    ['orthodonticDiarySummary', orthoDiaryId],
    0,
    !!orthoDiaryId,
    false
  );
  
  // 2. Basic Info API - REMOVED: Using summary API instead for all basic info
  
  // 3. Fetch all image types - we need to call hooks at top level
  // Maxilla
  const { data: currentMaxillaData, isLoading: currentMaxillaLoading } = useGet(
    pageId ? `/v1/member/ortho-diary/${pageId}/images?type=maxilla` : null,
    ['orthodonticDiaryImages', pageId, 'maxilla'],
    0,
    !!pageId,
    false
  );
  
  // Mandible
  const { data: currentMandibleData, isLoading: currentMandibleLoading } = useGet(
    pageId ? `/v1/member/ortho-diary/${pageId}/images?type=mandible` : null,
    ['orthodonticDiaryImages', pageId, 'mandible'],
    0,
    !!pageId,
    false
  );
  
  // Frontal
  const { data: currentFrontalData, isLoading: currentFrontalLoading } = useGet(
    pageId ? `/v1/member/ortho-diary/${pageId}/images?type=frontal` : null,
    ['orthodonticDiaryImages', pageId, 'frontal'],
    0,
    !!pageId,
    false
  );
  
  // Left Buccal
  const { data: currentLeftData, isLoading: currentLeftLoading } = useGet(
    pageId ? `/v1/member/ortho-diary/${pageId}/images?type=left` : null,
    ['orthodonticDiaryImages', pageId, 'left'],
    0,
    !!pageId,
    false
  );
  
  // Right Buccal
  const { data: currentRightData, isLoading: currentRightLoading } = useGet(
    pageId ? `/v1/member/ortho-diary/${pageId}/images?type=right` : null,
    ['orthodonticDiaryImages', pageId, 'right'],
    0,
    !!pageId,
    false
  );
  
  // Panoramic
  const { data: currentXrayData, isLoading: currentXrayLoading } = useGet(
    pageId ? `/v1/member/ortho-diary/${pageId}/images?type=xray` : null,
    ['orthodonticDiaryImages', pageId, 'xray'],
    0,
    !!pageId,
    false
  );
  
  // Cephalometric
  const { data: currentCephalometricData, isLoading: currentCephalometricLoading } = useGet(
    pageId ? `/v1/member/ortho-diary/${pageId}/images?type=ceph` : null,
    ['orthodonticDiaryImages', pageId, 'ceph'],
    0,
    !!pageId,
    false
  );
  
  // Previous images - for now just maxilla and mandible for comparison
  const { data: previousMaxillaData, isLoading: previousMaxillaLoading } = useGet(
    previousDiaryId ? `/v1/member/ortho-diary/${previousDiaryId}/images?type=maxilla` : null,
    ['orthodonticDiaryImages', previousDiaryId, 'maxilla'],
    0,
    !!previousDiaryId,
    false
  );
  
  const { data: previousMandibleData, isLoading: previousMandibleLoading } = useGet(
    previousDiaryId ? `/v1/member/ortho-diary/${previousDiaryId}/images?type=mandible` : null,
    ['orthodonticDiaryImages', previousDiaryId, 'mandible'],
    0,
    !!previousDiaryId,
    false
  );
  
  // 5. Timeline API - for costs per checkup and page-specific data
  // Try with orthoDiaryId if available, otherwise wait for it
  const { data: timelineData, isLoading: timelineLoading } = useGet(
    pageId && orthoDiaryId ? `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline/${pageId}` : null,
    ['orthodonticDiaryTimeline', orthoDiaryId || 'pending', pageId],
    0,
    !!pageId && !!orthoDiaryId,
    false
  );
  
  // 6. Full Timeline API - to get the position of this page in the overall timeline for round calculation
  const { data: fullTimelineData, isLoading: fullTimelineLoading } = useGet(
    orthoDiaryId ? `/v1/member/ortho-diary/detail/${orthoDiaryId}/timeline` : null,
    ['orthodonticDiaryFullTimeline', orthoDiaryId || 'pending'],
    0,
    !!orthoDiaryId,
    false
  );
  
  const currentImagesLoading = currentMaxillaLoading || currentMandibleLoading || 
                               currentFrontalLoading || currentLeftLoading || 
                               currentRightLoading || currentXrayLoading || 
                               currentCephalometricLoading;
  
  const previousImagesLoading = previousDiaryId ? (previousMaxillaLoading || previousMandibleLoading) : false;
  
  // Loading state includes checking if we're waiting for orthoDiaryId
  const isLoading = !orthoDiaryId || summaryLoading || timelineLoading || fullTimelineLoading;

  // Helper functions for date formatting
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    // Convert 2025-07-15 to 25.07.15
    return dateStr.slice(2).replace(/-/g, '.');
  };
  
  const formatBirthdate = (dateStr) => {
    if (!dateStr) return '';
    // Convert 1999-04-01 to 99.04.01
    return dateStr.slice(2).replace(/-/g, '.');
  };

  // Process data from APIs
  const [viewData, setViewData] = useState(null);
  
  // Try to extract orthoDiaryId from URL path if summary API contains it
  const extractOrthoDiaryIdFromPath = () => {
    // The summary API path might contain the orthoDiaryId
    // Example: /v1/member/ortho-diary/detail/12345/summary
    if (summaryData?.config?.url) {
      const match = summaryData.config.url.match(/\/detail\/(\d+)\/summary/);
      if (match && match[1]) {
        return match[1];
      }
    }
    return null;
  };
  
  // Extract orthoDiaryId from summary data if not provided in navigation
  useEffect(() => {
    console.log('orthoDiaryId extraction debug:', {
      navigationOrthoDiaryId,
      summaryData: summaryData?.data,
      summarySuccess: summaryData?.success || summaryData?.code === '0000'
    });
    
    // Priority 1: Use navigation state if available
    if (navigationOrthoDiaryId) {
      console.log('Setting orthoDiaryId from navigation:', navigationOrthoDiaryId);
      setOrthoDiaryId(navigationOrthoDiaryId);
      return;
    }
    
    // Priority 2: Extract from summary data
    if (summaryData) {
      // Check for API errors
      if (!summaryData.success && summaryData.code !== '0000') {
        setApiError('교정일기 정보를 불러오는데 실패했습니다.');
        return;
      }
      
      if (summaryData.success || summaryData.code === '0000') {
        // Try multiple sources for orthoDiaryId
        const summaryOrthoDiaryId = summaryData.data?.ortho_diary_id || 
                                    summaryData.data?.orthodontic_diary_id ||
                                    summaryData.data?.patient_id || 
                                    summaryData.data?.id ||
                                    extractOrthoDiaryIdFromPath();
        if (summaryOrthoDiaryId) {
          console.log('Setting orthoDiaryId from summary:', summaryOrthoDiaryId);
          setOrthoDiaryId(summaryOrthoDiaryId);
        } else {
          console.error('Could not find orthoDiaryId in summary data:', summaryData.data);
        }
      }
    }
  }, [summaryData, navigationOrthoDiaryId]);
  
  useEffect(() => {
    const hasSummaryData = summaryData && (summaryData.success || summaryData.code === '0000');
    const hasTimelineData = timelineData && (timelineData.success || timelineData.code === '0000');
    const hasFullTimelineData = fullTimelineData && (fullTimelineData.success || fullTimelineData.code === '0000');

    console.log('Data processing debug:', {
      isLoading,
      hasSummaryData,
      hasTimelineData,
      hasFullTimelineData,
      orthoDiaryId,
      pageId,
      summaryData: summaryData?.data,
      timelineData: timelineData?.data,
      fullTimelineData: fullTimelineData?.data,
      timelineKeys: timelineData?.data ? Object.keys(timelineData.data) : []
    });

    // Log summary API response to understand structure
    if (hasSummaryData && summaryData.data) {
      console.log('Summary API response structure:', {
        summaryData: summaryData.data,
        keys: Object.keys(summaryData.data || {}),
        orthoDiaryId,
        pageId
      });
    }

    // Process data if we have at least summary data (timeline is optional)
    if (!isLoading && hasSummaryData) {
      const summary = summaryData.data || {};
      const timeline = hasTimelineData ? (timelineData.data || {}) : {};

      // Calculate round number based on pageId position in full timeline
      let calculatedRound = 1;
      
      if (hasFullTimelineData && fullTimelineData.data) {
        const fullTimeline = Array.isArray(fullTimelineData.data) ? fullTimelineData.data : [];
        
        // Find the position of current pageId in the full timeline
        const pageIndex = fullTimeline.findIndex(entry => String(entry.page_id) === String(pageId));
        if (pageIndex !== -1) {
          // Calculate round as (total entries - index) since newest entries are first
          calculatedRound = fullTimeline.length - pageIndex;
        }
      } else {
        // Fallback to timeline data if available
        if (timeline.round) {
          calculatedRound = timeline.round;
        } else if (timeline.times) {
          calculatedRound = timeline.times;
        } else if (summary.round) {
          calculatedRound = summary.round;
        } else if (summary.times) {
          calculatedRound = summary.times;
        }
      }
      
      console.log('Round number debug:', {
        timelineRound: timeline.round,
        timelineTimes: timeline.times,
        summaryRound: summary.round,
        summaryTimes: summary.times,
        pageId,
        fullTimeline: fullTimelineData?.data,
        calculatedRound
      });

      // Patient info from summary
      const patientInfo = {
        id: summary.ortho_diary_id || summary.patient_id || orthoDiaryId,
        name: summary.patient_name || summary.child_name || '환자',
        birthdate: formatBirthdate(summary.patient_birthday || summary.child_birthday || ''),
        treatmentStartDate: formatDate(summary.start_date || ''),
        round: calculatedRound
      };

      // Images from timeline API (checkup_image from our new format)
      let checkupImages = {};
      
      try {
        // First try the new format (checkup_image) from our hybrid upload system
        if (timeline.checkup_image) {
          const parsedImages = JSON.parse(timeline.checkup_image);
          
          // Convert from {type: {file_id: X, file_url: Y}} to {type: Y} format for display
          checkupImages = Object.entries(parsedImages).reduce((acc, [type, imageData]) => {
            if (imageData && imageData.file_url) {
              acc[type] = imageData.file_url;
            }
            return acc;
          }, {});
        }
        // Handle both old and new formats in checkup_images field
        else if (timeline.checkup_images) {
          const parsedImages = JSON.parse(timeline.checkup_images);
          
          // Check if it's the new format (objects with file_id and file_url)
          const firstImage = Object.values(parsedImages).find(img => img !== null);
          if (firstImage && typeof firstImage === 'object' && firstImage.file_url) {
            // New format: convert from {type: {file_id: X, file_url: Y}} to {type: Y}
            checkupImages = Object.entries(parsedImages).reduce((acc, [type, imageData]) => {
              if (imageData && imageData.file_url) {
                acc[type] = imageData.file_url;
              }
              return acc;
            }, {});
          } else {
            // Old format: use directly
            checkupImages = parsedImages;
          }
        }
      } catch (e) {
        console.warn('Failed to parse checkup_image/checkup_images:', e);
        checkupImages = {};
      }
      
      // Process comparison comments
      let comparisonComments = [];
      if (timeline.comparison_comments && Array.isArray(timeline.comparison_comments)) {
        comparisonComments = timeline.comparison_comments;
      } else if (timeline.comparison_comments && typeof timeline.comparison_comments === 'string') {
        // Try to parse if it's a JSON string
        try {
          const parsed = JSON.parse(timeline.comparison_comments);
          if (Array.isArray(parsed)) {
            comparisonComments = parsed;
          }
        } catch (e) {
          console.warn('Failed to parse comparison_comments string:', e);
        }
      } else {
        // Fallback: Create comparison comments from image data
        const createComparisonFromImages = (label, currentData, previousData) => {
          if (currentData?.data?.url || previousData?.data?.url) {
            return {
              label,
              currentImage: currentData?.data?.url || null,
              previousImage: previousData?.data?.url || null,
              comment: timeline[`${label.toLowerCase()}_comment`] || ''
            };
          }
          return null;
        };
        
        const maxillaComparison = createComparisonFromImages('상악', currentMaxillaData, previousMaxillaData);
        const mandibleComparison = createComparisonFromImages('하악', currentMandibleData, previousMandibleData);
        
        if (maxillaComparison) comparisonComments.push(maxillaComparison);
        if (mandibleComparison) comparisonComments.push(mandibleComparison);
      }

      // Cost info
      const paymentItems = [];
      const additionalCostItems = [];
      if (timeline.payment_amount) {
        paymentItems.push({
          id: 'payment',
          name: '납입금액',
          amount: timeline.payment_amount,
          type: 'payment'
        });
      }
      if (timeline.additional_cost) {
        additionalCostItems.push({
          id: 'additional',
          name: '추가비용',
          amount: timeline.additional_cost,
          type: 'additional'
        });
      }

      // Build viewData
      setViewData({
        patientInfo,
        status: summary.status === 'completed' ? '전송완료' : '작성중',
        createdDate: formatDate(timeline.checkup_date || ''),
        sentToPatient: summary.status === 'completed',
        checkupImages,
        comparisonComments,
        paymentItems,
        additionalCostItems,
        roundMemo: timeline.memo || ''
      });
    }
  }, [isLoading, summaryData, timelineData, fullTimelineData, pageId, currentMaxillaData, currentMandibleData, 
      previousMaxillaData, previousMandibleData, orthoDiaryId]);

  // 인쇄 핸들러
  const handlePrint = () => {
    window.print();
  };

  // PDF 다운로드 핸들러
  const handleDownload = () => {
    // PDF 다운로드 로직
    console.log('PDF 다운로드');
  };

  // 목록으로 돌아가기
  const handleGoBack = () => {
    const pid = orthoDiaryId || viewData?.patientInfo?.id || '1';
    navigate(`/main/orthodontic-diary-dashboard/${pid}`);
  };
  
  // Log current state for debugging
  console.log('Current state:', {
    isLoading,
    apiError,
    viewData,
    orthoDiaryId,
    pageId,
    hasSummaryData: !!summaryData?.data,
    hasTimelineData: !!timelineData?.data
  });
  
  if (isLoading) {
    return <FullLoading />;
  }
  
  if (apiError) {
    return (
      <Card className='treatment-card' style={{margin: '15px', padding: '40px', textAlign: 'center'}}>
        <CardBody>
          <div style={{ color: '#ef4444', fontSize: '16px', marginBottom: '20px' }}>
            {apiError}
          </div>
          <Button onClick={handleGoBack} themeColor="primary">
            목록으로 돌아가기
          </Button>
        </CardBody>
      </Card>
    );
  }
  
  // Show error if we don't have required data after loading
  if (!isLoading && !viewData && summaryData && !summaryLoading) {
    console.error('No viewData after loading complete:', {
      summaryData: summaryData?.data,
      timelineData: timelineData?.data
    });
    return (
      <Card className='treatment-card' style={{margin: '15px', padding: '40px', textAlign: 'center'}}>
        <CardBody>
          <div style={{ color: '#ef4444', fontSize: '16px', marginBottom: '20px' }}>
            데이터를 처리하는 중 오류가 발생했습니다.
          </div>
          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '20px' }}>
            orthoDiaryId: {orthoDiaryId || 'Not found'}<br/>
            pageId: {pageId}
          </div>
          <Button onClick={handleGoBack} themeColor="primary">
            목록으로 돌아가기
          </Button>
        </CardBody>
      </Card>
    );
  }
  
  if (!viewData) {
    console.log('Waiting for viewData to be processed...');
    return <FullLoading />; // Show loading while processing data
  }
  
  console.log('Rendering with viewData:', viewData);
  
  // Add image type labels mapping
  const IMAGE_TYPE_LABELS = {
    maxilla: '상악',
    mandible: '하악',
    frontal: '정면',
    left: '좌측면',
    right: '우측면',
    xray: 'X-ray',
    ceph: 'Ceph'
  };
  
  return (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={() => setMsg({ visible: false })} />
      
      <Card className='treatment-card' style={{margin: '15px', display: 'flex', flex: 1}}>
        <CardHeader className='p-0'>
          {/* 상단 헤더 */}
          <div style={{
            backgroundColor: '#ffffff',
            borderBottom: '1px solid #e5e7eb',
            padding: '16px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            {/* 왼쪽: 환자 정보 및 상태 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <Button
                onClick={handleGoBack}
                fillMode="flat"
                size="small"
                style={{ padding: '6px' }}
              >
                <SvgIcon icon={arrowLeftIcon} size="medium" />
              </Button>
              
              {/* 회차 표시 */}
              <div style={{ 
                backgroundColor: '#ec4899',
                color: 'white',
                padding: '4px 12px',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: '600'
              }}>
                {viewData.patientInfo.round}회차
              </div>

              {/* 환자 정보 */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '16px', fontWeight: '500', color: '#374151' }}>
                  {viewData.patientInfo.name}
                </span>
                <span style={{ fontSize: '14px', color: '#6b7280' }}>
                  {viewData.patientInfo.birthdate}
                </span>
              </div>

              <div style={{ width: '1px', height: '24px', backgroundColor: '#e5e7eb' }}></div>

              {/* 상태 및 날짜 */}
              <Chip 
                text={viewData.status}
                type="success"
                rounded="medium"
                size="small"
              />
              
              <span style={{ fontSize: '14px', color: '#6b7280' }}>
                작성일: {viewData.createdDate}
              </span>
              
              {viewData.sentToPatient && (
                <Chip 
                  text="환자 전송됨"
                  type="info"
                  rounded="medium"
                  size="small"
                />
              )}
            </div>

            {/* 오른쪽: 액션 버튼 */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <Button
                onClick={handlePrint}
                fillMode="outline"
                className="action-button"
              >
                <SvgIcon icon={printIcon} size="small" />
                <span style={{ marginLeft: '6px' }}>인쇄</span>
              </Button>
              <Button
                onClick={handleDownload}
                themeColor="primary"
                className="action-button"
              >
                <SvgIcon icon={downloadIcon} size="small" />
                <span style={{ marginLeft: '6px' }}>PDF 다운로드</span>
              </Button>
              <Button
                onClick={() => {
                  // Navigate to compare page with necessary state
                  navigate(`/main/orthodontic-diary-compare/${pageId}`, {
                    state: {
                      orthoDiaryId: orthoDiaryId,
                      patientId: viewData?.patientInfo?.id || orthoDiaryId,
                      patientName: viewData?.patientInfo?.name,
                      round: viewData?.patientInfo?.round,
                      previousDiaryId: previousDiaryId
                    }
                  });
                }}
                themeColor="primary"
                fillMode="outline"
                className="action-button"
              >
                <SvgIcon icon={pencilIcon} size="small" />
                <span style={{ marginLeft: '6px' }}>수정하기</span>
              </Button>
            </div>
          </div>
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
                {viewData.comparisonComments.map((comparison, index) => (
                  <Card key={index} style={{ 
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
                      {comparison.label} 비교
                    </CardTitle>
                    <CardBody style={{ padding: '24px' }}>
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
                            color: '#6b7280',
                            textAlign: 'center'
                          }}>
                            현재 ({viewData.patientInfo.round}회차)
                          </div>
                          {comparison.currentImage ? (
                            <img 
                              src={comparison.currentImage}
                              alt={`${comparison.label} 현재`}
                              style={{ 
                                width: '100%',
                                aspectRatio: '4/3',
                                objectFit: 'cover',
                                borderRadius: '8px',
                                border: '1px solid #e5e7eb'
                              }}
                            />
                          ) : (
                            <div style={{ 
                              aspectRatio: '4/3',
                              backgroundColor: '#f3f4f6',
                              borderRadius: '8px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '14px',
                              color: '#6b7280',
                              border: '1px solid #e5e7eb'
                            }}>
                              이미지 없음
                            </div>
                          )}
                        </div>
                        <div>
                          <div style={{ 
                            fontSize: '14px',
                            fontWeight: '500',
                            marginBottom: '8px',
                            color: '#6b7280',
                            textAlign: 'center'
                          }}>
                            이전 ({viewData.patientInfo.round - 1}회차)
                          </div>
                          {comparison.previousImage ? (
                            <img 
                              src={comparison.previousImage}
                              alt={`${comparison.label} 이전`}
                              style={{ 
                                width: '100%',
                                aspectRatio: '4/3',
                                objectFit: 'cover',
                                borderRadius: '8px',
                                border: '1px solid #e5e7eb'
                              }}
                            />
                          ) : (
                            <div style={{ 
                              aspectRatio: '4/3',
                              backgroundColor: '#f3f4f6',
                              borderRadius: '8px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '14px',
                              color: '#6b7280',
                              border: '1px solid #e5e7eb'
                            }}>
                              이전 회차 없음
                            </div>
                          )}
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
                          {comparison.comment}
                        </p>
                      </div>
                    </CardBody>
                  </Card>
                ))}

                {/* 나머지 사진 섹션 */}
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
                    기타 촬영 사진
                  </CardTitle>
                  <CardBody style={{ padding: '20px' }}>
                    <div style={{ 
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                      gap: '16px'
                    }}>
                      {Object.entries(IMAGE_TYPE_LABELS).map(([type, label]) => {
                        const image = viewData.checkupImages?.[type];
                        return (
                        <div 
                          key={type}
                          style={{ 
                            position: 'relative',
                            aspectRatio: '4/3',
                            backgroundColor: '#f3f4f6',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            border: '2px solid #e5e7eb',
                            marginBottom: '16px'
                          }}
                        >
                          {image ? (
                            <img 
                              src={image}
                              alt={IMAGE_TYPE_LABELS[type] || type}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover'
                              }}
                              onError={(e) => {
                                console.error(`Image failed to load: ${type} - ${image}`, e);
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
                          )}
                          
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
                            {label}
                          </div>
                        </div>
                        );
                      })}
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
                    {viewData.paymentItems.length > 0 ? (
                      <>
                        {/* Group items by type like dashboard does */}
                        {viewData.paymentItems.filter(item => item.type === 'payment').length > 0 && (
                          <div style={{ 
                            backgroundColor: '#f0fdf4',
                            borderRadius: '8px',
                            padding: '12px',
                            marginBottom: '12px'
                          }}>
                            {viewData.paymentItems
                              .filter(item => item.type === 'payment')
                              .map((item, index) => (
                                <div key={item.id} style={{ 
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  marginBottom: index === viewData.paymentItems.filter(i => i.type === 'payment').length - 1 ? 0 : '8px'
                                }}>
                                  <span style={{ fontSize: '14px', color: '#064e3b' }}>{item.name}</span>
                                  <span style={{ fontSize: '14px', fontWeight: '600' }}>
                                    {item.amount.toLocaleString()}원
                                  </span>
                                </div>
                              ))
                            }
                          </div>
                        )}
                        
                        <div style={{
                          marginTop: '12px',
                          paddingTop: '12px',
                          borderTop: '1px solid #e5e7eb',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}>
                          <span style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                            합계
                          </span>
                          <span style={{ fontSize: '16px', fontWeight: '700', color: '#3b82f6' }}>
                            {viewData.paymentItems.reduce((sum, item) => sum + item.amount, 0).toLocaleString()}원
                          </span>
                        </div>
                      </>
                    ) : (
                      <div style={{ 
                        backgroundColor: '#f3f4f6',
                        borderRadius: '8px',
                        padding: '20px',
                        textAlign: 'center',
                        color: '#9ca3af',
                        fontSize: '14px'
                      }}>
                        납입 내역이 없습니다
                      </div>
                    )}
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
                    {viewData.additionalCostItems.length > 0 ? (
                      <>
                        <div style={{ 
                          backgroundColor: '#fee2e2',
                          borderRadius: '8px',
                          padding: '12px'
                        }}>
                          {viewData.additionalCostItems.map((item, index) => (
                            <div key={item.id} style={{ 
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              marginBottom: index === viewData.additionalCostItems.length - 1 ? 0 : '8px'
                            }}>
                              <span style={{ fontSize: '14px', color: '#7f1d1d' }}>{item.name}</span>
                              <span style={{ fontSize: '14px', fontWeight: '600' }}>
                                {item.amount.toLocaleString()}원
                              </span>
                            </div>
                          ))}
                        </div>
                        <div style={{
                          marginTop: '12px',
                          paddingTop: '12px',
                          borderTop: '1px solid #e5e7eb',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}>
                          <span style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                            합계
                          </span>
                          <span style={{ fontSize: '16px', fontWeight: '700', color: '#f59e0b' }}>
                            {viewData.additionalCostItems.reduce((sum, item) => sum + item.amount, 0).toLocaleString()}원
                          </span>
                        </div>
                      </>
                    ) : (
                      <div style={{ 
                        backgroundColor: '#f3f4f6',
                        borderRadius: '8px',
                        padding: '20px',
                        textAlign: 'center',
                        color: '#9ca3af',
                        fontSize: '14px'
                      }}>
                        추가 비용이 없습니다
                      </div>
                    )}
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
                    <div style={{
                      backgroundColor: '#fef2f2',
                      borderRadius: '8px',
                      padding: '16px',
                      minHeight: '120px'
                    }}>
                      <p style={{
                        margin: 0,
                        fontSize: '14px',
                        color: '#374151',
                        lineHeight: '1.6',
                        whiteSpace: 'pre-wrap'
                      }}>
                        {viewData.roundMemo || '메모가 없습니다.'}
                      </p>
                    </div>
                  </CardBody>
                </Card>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
      
      {/* 커스텀 스타일 */}
      <style jsx="true">{`
        .treatment-card {
          background-color: white;
          border-radius: 16px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        
        .action-button {
          display: flex;
          align-items: center;
          padding: 8px 16px;
          font-size: 14px;
          font-weight: 500;
          border-radius: 8px;
          transition: all 0.2s ease;
        }
        
        .action-button:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        
        @media print {
          .action-button,
          button {
            display: none !important;
          }
          
          .treatment-card {
            margin: 0 !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </>
  );
};

export { OrthodonticDiaryView };
export default OrthodonticDiaryView;