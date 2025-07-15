/**
 * OrthodonticDiaryView
 *-------------------------------------------------------------------------------------------
 * 교정일기 상세 보기 페이지
 * 저장된 교정일기의 내용을 읽기 전용으로 표시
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
import { Chip } from '@progress/kendo-react-buttons';
import { 
  UserIcon, CalendarIcon, EditIcon, 
  FileAltIcon, MoneyIcon, CheckCircleIcon,
  arrowLeftIcon, printIcon, downloadIcon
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
  const { diaryId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { selectHospital } = useSelectHospitalStore();
  const { loginInfo } = useLoginInfoStore();
  
  const [msg, setMsg] = useState({ visible: false });
  
  // Get data from navigation state (passed from dashboard)
  const navigationData = location.state || {};
  const { 
    patientId, 
    patientName, 
    patientBirthdate, 
    round, 
    previousDiaryId 
  } = navigationData;
  
  // API calls
  // 1. Summary API - for patient info and status
  const { data: summaryData, isLoading: summaryLoading } = useGet(
    diaryId ? `/v1/member/ortho-diary/detail/${diaryId}/summary` : null,
    ['orthodonticDiarySummary', diaryId],
    0,
    !!diaryId,
    false
  );
  
  // 2. Basic Info API - for treatment details
  const { data: basicInfoData, isLoading: basicInfoLoading } = useGet(
    diaryId ? `/v1/member/ortho-diary/${diaryId}/basic-info` : null,
    ['orthodonticDiaryBasicInfo', diaryId],
    0,
    !!diaryId,
    false
  );
  
  // 3. Fetch all image types - we need to call hooks at top level
  // Maxilla
  const { data: currentMaxillaData, isLoading: currentMaxillaLoading } = useGet(
    diaryId ? `/v1/member/ortho-diary/${diaryId}/images?type=maxilla` : null,
    ['orthodonticDiaryImages', diaryId, 'maxilla'],
    0,
    !!diaryId,
    false
  );
  
  // Mandible
  const { data: currentMandibleData, isLoading: currentMandibleLoading } = useGet(
    diaryId ? `/v1/member/ortho-diary/${diaryId}/images?type=mandible` : null,
    ['orthodonticDiaryImages', diaryId, 'mandible'],
    0,
    !!diaryId,
    false
  );
  
  // Frontal
  const { data: currentFrontalData, isLoading: currentFrontalLoading } = useGet(
    diaryId ? `/v1/member/ortho-diary/${diaryId}/images?type=frontal` : null,
    ['orthodonticDiaryImages', diaryId, 'frontal'],
    0,
    !!diaryId,
    false
  );
  
  // Left Buccal
  const { data: currentLeftBuccalData, isLoading: currentLeftBuccalLoading } = useGet(
    diaryId ? `/v1/member/ortho-diary/${diaryId}/images?type=left_buccal` : null,
    ['orthodonticDiaryImages', diaryId, 'left_buccal'],
    0,
    !!diaryId,
    false
  );
  
  // Right Buccal
  const { data: currentRightBuccalData, isLoading: currentRightBuccalLoading } = useGet(
    diaryId ? `/v1/member/ortho-diary/${diaryId}/images?type=right_buccal` : null,
    ['orthodonticDiaryImages', diaryId, 'right_buccal'],
    0,
    !!diaryId,
    false
  );
  
  // Panoramic
  const { data: currentPanoramicData, isLoading: currentPanoramicLoading } = useGet(
    diaryId ? `/v1/member/ortho-diary/${diaryId}/images?type=panoramic` : null,
    ['orthodonticDiaryImages', diaryId, 'panoramic'],
    0,
    !!diaryId,
    false
  );
  
  // Cephalometric
  const { data: currentCephalometricData, isLoading: currentCephalometricLoading } = useGet(
    diaryId ? `/v1/member/ortho-diary/${diaryId}/images?type=cephalometric` : null,
    ['orthodonticDiaryImages', diaryId, 'cephalometric'],
    0,
    !!diaryId,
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
  
  // 5. Timeline API - for costs per checkup
  const { data: timelineData, isLoading: timelineLoading } = useGet(
    diaryId ? `/v1/member/ortho-diary/detail/${diaryId}/timeline` : null,
    ['orthodonticDiaryTimeline', diaryId],
    0,
    !!diaryId,
    false
  );
  
  const currentImagesLoading = currentMaxillaLoading || currentMandibleLoading || 
                               currentFrontalLoading || currentLeftBuccalLoading || 
                               currentRightBuccalLoading || currentPanoramicLoading || 
                               currentCephalometricLoading;
  
  const previousImagesLoading = previousMaxillaLoading || previousMandibleLoading;
  
  const isLoading = summaryLoading || basicInfoLoading || currentImagesLoading || 
                    previousImagesLoading || timelineLoading;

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
  
  useEffect(() => {
    // Process API data when available - process even if some APIs fail
    const hasSummaryData = summaryData && (summaryData.success || summaryData.code === '0000');
    const hasBasicInfoData = basicInfoData && (basicInfoData.success || basicInfoData.code === '0000');
    
    // Process if we have at least one of the main APIs
    if (!isLoading && (hasSummaryData || hasBasicInfoData)) {
      
      const summary = hasSummaryData ? (summaryData?.data || {}) : {};
      const basicInfo = hasBasicInfoData ? (basicInfoData?.data || {}) : {};
      
      // Combine all current images
      const currentImages = [];
      const imageDataSources = [
        { type: 'maxilla', data: currentMaxillaData },
        { type: 'mandible', data: currentMandibleData },
        { type: 'frontal', data: currentFrontalData },
        { type: 'left_buccal', data: currentLeftBuccalData },
        { type: 'right_buccal', data: currentRightBuccalData },
        { type: 'panoramic', data: currentPanoramicData },
        { type: 'cephalometric', data: currentCephalometricData }
      ];
      
      imageDataSources.forEach(({ type, data }) => {
        if (data && (data.success || data.code === '0000') && data.data && data.data.length > 0) {
          currentImages.push(...data.data);
        }
      });
      
      // Combine previous images
      const previousImages = [];
      if (previousMaxillaData && (previousMaxillaData.success || previousMaxillaData.code === '0000') && previousMaxillaData.data) {
        previousImages.push(...previousMaxillaData.data);
      }
      if (previousMandibleData && (previousMandibleData.success || previousMandibleData.code === '0000') && previousMandibleData.data) {
        previousImages.push(...previousMandibleData.data);
      }
      
      // Process images by type - directly use API responses instead of combining
      const currentImagesByType = {
        maxilla: currentMaxillaData?.data?.[0] || null,
        mandible: currentMandibleData?.data?.[0] || null,
        frontal: currentFrontalData?.data?.[0] || null,
        left_buccal: currentLeftBuccalData?.data?.[0] || null,
        right_buccal: currentRightBuccalData?.data?.[0] || null,
        panoramic: currentPanoramicData?.data?.[0] || null,
        cephalometric: currentCephalometricData?.data?.[0] || null
      };
      
      const previousImagesByType = {
        maxilla: previousMaxillaData?.data?.[0] || null,
        mandible: previousMandibleData?.data?.[0] || null
      };
      
      // Build compared images (상악, 하악) - always show both
      const comparedImages = [
        {
          type: 'maxilla',
          label: '상악',
          currentImage: currentImagesByType.maxilla?.image_url || null,
          previousImage: previousImagesByType.maxilla?.image_url || null,
          comment: '' // Comments to be handled later
        },
        {
          type: 'mandible',
          label: '하악',
          currentImage: currentImagesByType.mandible?.image_url || null,
          previousImage: previousImagesByType.mandible?.image_url || null,
          comment: '' // Comments to be handled later
        }
      ];
      
      // Build other images - always show all 5 types
      const otherImageTypes = ['frontal', 'left_buccal', 'right_buccal', 'panoramic', 'cephalometric'];
      const otherImages = otherImageTypes.map(type => ({
        type,
        label: {
          'frontal': '정면',
          'left_buccal': '좌측면',
          'right_buccal': '우측면',
          'panoramic': 'Panoramic',
          'cephalometric': 'Cephalometric'
        }[type],
        url: currentImagesByType[type]?.image_url || null
      }));
      
      // Process cost items
      const costItems = basicInfo.cost_items || [];
      
      // Map cost items based on actual types from API
      // Payment items include: ESTIMATE, DISCOUNT, PREPAID, PAYMENT (uppercase from API)
      const paymentItems = costItems
        .filter(item => item.type === 'ESTIMATE' || item.type === 'DISCOUNT' || item.type === 'PREPAID' || item.type === 'PAYMENT')
        .map((item, index) => ({
          id: item.cost_item_id || index,
          name: item.label || item.type,
          amount: item.amount || 0,
          type: item.type.toLowerCase() // Convert to lowercase for display logic
        }));
      
      // Additional cost items
      const additionalCostItems = costItems
        .filter(item => item.type === 'ADDITIONAL')
        .map((item, index) => ({
          id: item.cost_item_id || index,
          name: item.label || item.type,
          amount: item.amount || 0,
          type: item.type.toLowerCase() // Convert to lowercase for display logic
        }));
      
      // Build final viewData
      const processedData = {
        patientInfo: {
          id: patientId || summary.patient_id || diaryId,
          name: patientName || summary.patient_name || summary.child_name || '환자',
          birthdate: formatBirthdate(patientBirthdate || summary.patient_birthday || summary.child_birthday || ''),
          treatmentStartDate: formatDate(summary.start_date || basicInfo.start_date || ''),
          round: round || 1
        },
        status: summary.status === 'completed' ? '전송완료' : '작성중',
        createdDate: formatDate(currentImages[0]?.checkup_date || new Date().toISOString().split('T')[0]),
        sentToPatient: summary.status === 'completed',
        
        // Images
        comparedImages,
        otherImages,
        
        // Cost info
        paymentItems,
        additionalCostItems,
        
        // Treatment info
        treatmentItems: basicInfo.treatment_items || [],
        treatmentDurationMonths: summary.treatment_duration_months || basicInfo.treatment_duration_months || 0,
        expectedPricePerMonth: basicInfo.expected_price_per_month || 0,
        
        // Memo
        roundMemo: basicInfo.precautions || ''
      };
      
      setViewData(processedData);
    }
  }, [isLoading, summaryData, basicInfoData, 
      currentMaxillaData, currentMandibleData, currentFrontalData, 
      currentLeftBuccalData, currentRightBuccalData, currentPanoramicData, 
      currentCephalometricData, previousMaxillaData, previousMandibleData,
      timelineData, diaryId, patientId, patientName, patientBirthdate, round]);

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
    const pid = viewData?.patientInfo?.id || patientId || '1';
    navigate(`/main/orthodontic-diary-dashboard/${pid}`);
  };
  
  if (isLoading) {
    return <FullLoading />;
  }
  
  if (!viewData) {
    return <FullLoading />; // Show loading while processing data
  }
  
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
                {viewData.comparedImages.map((comparison, index) => (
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
                      {viewData.otherImages.map((image) => (
                        <div 
                          key={image.type}
                          style={{ 
                            position: 'relative',
                            aspectRatio: '4/3',
                            backgroundColor: '#f3f4f6',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            border: '2px solid #e5e7eb'
                          }}
                        >
                          {image.url ? (
                            <img 
                              src={image.url}
                              alt={image.label}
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
                            {image.label}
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
                    {viewData.paymentItems.length > 0 ? (
                      <>
                        {/* Group items by type like dashboard does */}
                        {viewData.paymentItems.filter(item => item.type === 'estimate' || item.type === 'payment' || item.type === 'prepaid').length > 0 && (
                          <div style={{ 
                            backgroundColor: '#f0fdf4',
                            borderRadius: '8px',
                            padding: '12px',
                            marginBottom: '12px'
                          }}>
                            {viewData.paymentItems
                              .filter(item => item.type === 'estimate' || item.type === 'payment' || item.type === 'prepaid')
                              .map((item, index) => (
                                <div key={item.id} style={{ 
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  marginBottom: index === viewData.paymentItems.filter(i => i.type === 'estimate' || i.type === 'payment' || i.type === 'prepaid').length - 1 ? 0 : '8px'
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
                        
                        {/* Discount items */}
                        {viewData.paymentItems.filter(item => item.type === 'discount').length > 0 && (
                          <div style={{ 
                            backgroundColor: '#fef3c7',
                            borderRadius: '8px',
                            padding: '12px',
                            marginBottom: '12px'
                          }}>
                            {viewData.paymentItems
                              .filter(item => item.type === 'discount')
                              .map((item, index) => (
                                <div key={item.id} style={{ 
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  marginBottom: index === viewData.paymentItems.filter(i => i.type === 'discount').length - 1 ? 0 : '8px'
                                }}>
                                  <span style={{ fontSize: '14px', color: '#78350f' }}>{item.name}</span>
                                  <span style={{ fontSize: '14px', fontWeight: '600', color: '#dc2626' }}>
                                    -{Math.abs(item.amount).toLocaleString()}원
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