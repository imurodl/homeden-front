/**
 * OrthodonticDiaryDashboard
 *-------------------------------------------------------------------------------------------
 * 교정일기 수첩 대시보드 페이지
 * 환자의 교정 진행 상황과 일기 목록을 보여주는 페이지
 *-------------------------------------------------------------------------------------------
 */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  Card,
  CardBody,
  CardTitle,
  CardHeader,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { Dialog } from '@progress/kendo-react-dialogs';
import { ProgressBar } from '@progress/kendo-react-progressbars';
import { Switch } from '@progress/kendo-react-inputs';
import { 
  UserIcon, CalendarIcon, EditIcon, 
  FileAltIcon, MoneyIcon, CheckCircleIcon
} from 'components/icons/Icons';
import { plusIcon } from '@progress/kendo-svg-icons';

import { MessageDialog } from 'components/common/MessageDialog';
import { PageHeader } from 'components/common/PageHeader';
import { OrthodonticDiaryDialog } from 'components/orthodontic/OrthodonticDiaryDialog';
import { 
  useSelectHospitalStore,
  FullLoading,
  getFormatDate,
  convertKoreanPrice,
  useLoginInfoStore,
  useGet,
  usePut,
  updateDocument
} from 'libs';

// 교정일기 상태 정의 (영어 -> 한글 매핑)
const STATUS_DEF = {
  'requested': '신청',
  'draft': '진행',
  'completed': '완료',
  'refund': '환불'
};

// 비용 타입 정의 (영어 -> 한글 매핑)
const COST_TYPE_DEF = {
  'ESTIMATE': '견적',
  'DISCOUNT': '할인',
  'ADDITIONAL': '추가',
  'PAYMENT': '납입',
  'PREPAID': '선납입',
  'REFUND': '환불'
};

const OrthodonticDiaryDashboard = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { selectHospital } = useSelectHospitalStore();
  const { loginInfo } = useLoginInfoStore();
  const queryClient = useQueryClient();
  
  const [msg, setMsg] = useState({ visible: false });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState('create'); // 'create' or 'edit'
  
  // API calls for orthodontic diary details
  const { data: summaryData, isLoading: summaryLoading } = useGet(
    patientId ? `/v1/member/ortho-diary/detail/${patientId}/summary` : null,
    ['orthodonticDiarySummary', patientId],
    0,
    !!patientId,
    false
  );
  
  const { data: costsData, isLoading: costsLoading } = useGet(
    patientId ? `/v1/member/ortho-diary/detail/${patientId}/costs` : null,
    ['orthodonticDiaryCosts', patientId],
    0,
    !!patientId,
    false
  );
  
  const { data: timelineData, isLoading: timelineLoading } = useGet(
    patientId ? `/v1/member/ortho-diary/detail/${patientId}/timeline` : null,
    ['orthodonticDiaryTimeline', patientId],
    0,
    !!patientId,
    false
  );
  
  // Update mutation
  const { mutate: updateOrthodonticDiary, isLoading: isSaving } = usePut(
    ['updateOrthodonticDiaryBasicInfo'],
    [],
    0,
    (response) => {
      if (response?.code === '0000') {
        setMsg({
          visible: true,
          title: '성공',
          msg: '교정일기가 성공적으로 수정되었습니다.'
        });
        setIsDialogOpen(false);
        // Refetch data
        queryClient.invalidateQueries(['orthodonticDiarySummary', patientId]);
        queryClient.invalidateQueries(['orthodonticDiaryCosts', patientId]);
        queryClient.invalidateQueries(['orthodonticDiaryBasicInfo', patientId]);
      } else {
        setMsg({
          visible: true,
          title: '오류',
          msg: response?.message || '교정일기 수정에 실패했습니다.'
        });
      }
    },
    (error) => {
      setMsg({
        visible: true,
        title: '오류',
        msg: '교정일기 수정에 실패했습니다.'
      });
    }
  );
  
  // 공개여부 수정 mutation
  const { mutate: updateVisibility, isLoading: isUpdatingVisibility } = usePut(
    ['updateOrthoDiaryVisibility'],
    [],
    0,
    (response) => {
      if (response?.code === '0000') {
        // 성공 시 타임라인 데이터 갱신
        queryClient.invalidateQueries(['orthodonticDiaryTimeline', patientId]);
      } else {
        setMsg({
          visible: true,
          title: '오류',
          msg: '공개 설정 변경에 실패했습니다.'
        });
      }
    },
    (error) => {
      setMsg({
        visible: true,
        title: '오류',
        msg: '공개 설정 변경에 실패했습니다.'
      });
    }
  );

  // Combine all loading states
  const isLoading = summaryLoading || costsLoading || timelineLoading;
  
  // Transform and combine API data
  const diaryData = React.useMemo(() => {
    // Log any API errors but continue if we have partial data
    if (summaryData && !summaryData.success) {
      console.error('Summary API 오류:', summaryData);
    }
    if (costsData && !costsData.success) {
      console.error('Costs API 오류:', costsData);
    }
    if (timelineData && !timelineData.success) {
      console.error('Timeline API 오류:', timelineData);
    }
    
    // Wait for at least costs data to be available
    if (!costsData) {
      return null;
    }
    
    // If costs API failed, we can't show anything meaningful
    if (!costsData?.success) {
      return null;
    }
    
    const summary = summaryData?.data;
    const costs = costsData?.data;
    const timeline = timelineData?.data;
    
    // Allow partial data - show what we have even if summary fails
    if (!costs) {
      return null;
    }
    
    // Calculate treatment progress
    let treatmentProgress = 0;
    if (summary?.start_date && summary?.treatment_duration_months) {
      const startDate = new Date(summary.start_date);
      const today = new Date();
      const totalDays = summary.treatment_duration_months * 30;
      const elapsedDays = Math.floor((today - startDate) / (1000 * 60 * 60 * 24));
      
      // If start date is in the future, progress is 0
      if (elapsedDays < 0) {
        treatmentProgress = 0;
      } else {
        treatmentProgress = Math.min(Math.round((elapsedDays / totalDays) * 100), 100);
      }
    }
    
    // Group cost items by type
    const costItemsByType = {
      estimate: [],
      discount: [],
      additional: [],
      payment: [],
      prepaid: []
    };
    
    costs.cost_items?.forEach(item => {
      const type = item.type?.toLowerCase();
      if (costItemsByType[type]) {
        costItemsByType[type].push(item);
      }
    });
    
    // Transform timeline data to diary entries
    const diaries = timeline?.map((entry, index) => ({
      id: entry.page_id,
      date: entry.checkup_date,
      type: '정기검진',
      content: '',
      progress: treatmentProgress,
      amount: entry.additional_cost || 0,
      paid: entry.payment_amount || 0,
      is_visible: entry.is_visible,
      status: entry.payment_amount >= entry.additional_cost ? 'completed' : 
              entry.payment_amount > 0 ? 'partial' : 'unpaid'
    })) || [];
    
    return {
      // Patient info from summary (with fallbacks)
      patient_id: patientId,
      patient_name: summary?.patient_name || '환자명',
      patient_birthday: summary?.patient_birthday || '',
      child_name: summary?.child_name || '',
      child_birthday: summary?.child_birthday || '',
      status: STATUS_DEF[summary?.status] || summary?.status || '진행',
      
      // Treatment progress
      treatment_progress: treatmentProgress,
      start_date: summary?.start_date || '',
      expected_end_date: summary?.expected_finish_date || '',
      total_months: summary?.treatment_duration_months || 24,
      
      // Cost info
      total_price: costs.total_cost || 0,
      monthly_payment: costs.expected_monthly_cost || 0,
      remaining_price: costs.remaining_cost || 0,
      paid_amount: costs.paid_amount || 0,
      
      // Grouped cost items
      costItemsByType,
      
      // Diary entries
      diaries: diaries // Show newest first
    };
  }, [summaryData, costsData, timelineData, patientId]);
  
  // 수첩 생성 핸들러
  const handleCreateDiary = () => {
    setDialogMode('create');
    setIsDialogOpen(true);
  };
  
  // 다이얼로그 저장 핸들러
  const handleSaveDialog = async (formData) => {
    try {
      if (dialogMode === 'edit') {
        // Upload files to S3 first
        const filesData = [];
        for (const fileItem of formData.attachedFiles || []) {
          if (fileItem.file && !fileItem.file_id) {
            // New file, need to upload
            try {
              const fileId = await updateDocument(
                fileItem.file, 
                fileItem.name, 
                "public/orthodontic/documents",
                (error) => {
                  console.error('File upload error:', error);
                }
              );
              
              if (fileId) {
                filesData.push({
                  title: fileItem.name.replace(/\.[^/.]+$/, ""),
                  file: {
                    file_id: fileId,
                    filename: fileItem.name
                  }
                });
              }
            } catch (error) {
              console.error('Failed to upload file:', fileItem.name, error);
            }
          } else if (fileItem.file_id) {
            // Existing file
            filesData.push({
              title: fileItem.title || fileItem.name.replace(/\.[^/.]+$/, ""),
              file: {
                file_id: fileItem.file_id,
                filename: fileItem.filename || fileItem.name
              }
            });
          }
        }
        
        // Prepare add cost items
        const addCostItems = [];
        
        // New estimates
        formData.estimates?.forEach(item => {
          if (!item.id || typeof item.id === 'number' && item.id > 1000000000000) {
            // Only add if no ID or if ID is a timestamp (newly created)
            addCostItems.push({
              label: item.name,
              amount: item.cost,
              type: "estimate"
            });
          }
        });
        
        // New discounts
        formData.discounts?.forEach(item => {
          if (!item.id || typeof item.id === 'number' && item.id > 1000000000000) {
            // Only add if no ID or if ID is a timestamp (newly created)
            addCostItems.push({
              label: item.name,
              amount: item.cost,
              type: "discount"
            });
          }
        });
        
        // Handle prepaid amount changes
        if (formData.originalPrepaidInfo) {
          // Check if prepaid amount has changed
          if (formData.prepaidAmount !== formData.originalPrepaidInfo.amount) {
            // Delete old prepaid if it has an ID
            if (formData.originalPrepaidInfo.id) {
              formData.deletedCostItemIds.push(formData.originalPrepaidInfo.id);
            }
            // Add new prepaid if amount > 0
            if (formData.prepaidAmount > 0) {
              addCostItems.push({
                label: "기수납금액",
                amount: formData.prepaidAmount,
                type: "prepaid"
              });
            }
          }
        } else if (formData.prepaidAmount > 0) {
          // No original prepaid, add new one if amount > 0
          addCostItems.push({
            label: "기수납금액",
            amount: formData.prepaidAmount,
            type: "prepaid"
          });
        }
        
        // Prepare request data
        const requestData = {
          start_date: formData.treatmentStartDate ? 
            new Date(formData.treatmentStartDate).toISOString().split('T')[0] : 
            new Date().toISOString().split('T')[0],
          treatment_duration_months: formData.expectedMonths || 24,
          expected_price_per_month: formData.monthlyPayment || 0,
          precautions: formData.notice || "",
          warranty: filesData.length > 0 ? JSON.stringify(filesData) : "",
          add_cost_items: addCostItems,
          delete_cost_item_ids: formData.deletedCostItemIds || [],
          // Only send truly new items (not re-added ones)
          add_treatment_item_codes: (formData.materialsUsed || [])
            .filter(material => {
              // Include only if it's completely new (not in original list and not re-added)
              return material.code && !material.isReAdded && !formData.originalTreatmentCodes?.includes(material.code);
            })
            .map(material => material.code), // Send code as the ID value
          delete_treatment_item_codes: formData.deletedTreatmentIds || [] // Send deleted item codes
        };
        
        
        // Call update API
        updateOrthodonticDiary({
          url: `/v1/member/ortho-diary/${patientId}/basic-info`,
          body: requestData
        });
      }
    } catch (error) {
      console.error('교정일기 저장 실패:', error);
      setMsg({
        visible: true,
        title: '오류',
        msg: '교정일기 저장에 실패했습니다.'
      });
    }
  };
  
  // 일기 작성 핸들러
  const handleCreateEntry = () => {
    // Use real data from API
    if (diaryData) {
      // Calculate next round number
      const currentRound = diaryData.diaries?.length || 0;
      const nextRound = currentRound + 1;
      
      // Format dates to ensure they work with getFormatDate
      const formatDateForStorage = (dateStr) => {
        if (!dateStr) return null;
        // If date already has T, just ensure it has the right format
        if (dateStr.includes('T')) {
          return dateStr.split('T')[0] + 'T00:00:00.000+09:00';
        }
        // If it's just YYYY-MM-DD, add time and timezone
        return dateStr + 'T00:00:00.000+09:00';
      };
      
      const patientInfo = {
        patient_id: diaryData.patient_id,
        patient_name: diaryData.patient_name,
        patient_phone: "010-0000-0000",
        child_name: diaryData.child_name,
        parent_name: diaryData.patient_name,
        patient_birthdate: formatDateForStorage(diaryData.patient_birthday || diaryData.child_birthday) || "1999-04-01T00:00:00.000+09:00",
        orthodontic_start_date: formatDateForStorage(diaryData.start_date) || "2025-06-10T00:00:00.000+09:00",
        times: nextRound  // 회차 정보
      };
      sessionStorage.setItem('orthodontic_diary_patient', JSON.stringify(patientInfo));
    }
    
    navigate(`/main/orthodontic-diary-upload/${patientId}`);
  };
  
  // 일기 보기 핸들러
  const handleViewEntry = (diary, index) => {
    // Get previous diary ID if exists
    const diaries = diaryData?.diaries || [];
    const previousDiary = diaries[index + 1]; // Next item in array is previous diary
    
    navigate(`/main/orthodontic-diary-view/${diary.id}`, {
      state: {
        orthoDiaryId: patientId, // Pass the actual ortho_diary_id
        previousDiaryId: previousDiary?.id || null
      }
    });
  };
  
  // 공개여부 변경 핸들러
  const handleVisibilityChange = (pageId, currentVisibility) => {
    updateVisibility({
      url: `/v1/member/ortho-diary/page/${pageId}/visibility`,
      body: {
        is_visible: !currentVisibility
      }
    });
  };
  
  if (isLoading) return <FullLoading />;
  
  // 수첩이 없는 경우
  if (!diaryData) {
    return (
      <>
        <MessageDialog msg={msg} setMsg={setMsg} onOk={() => setMsg({ visible: false })} />
        
        {/* 교정일기 다이얼로그 */}
        {isDialogOpen && (
          <OrthodonticDiaryDialog
            isOpen={isDialogOpen}
            onClose={() => setIsDialogOpen(false)}
            mode={dialogMode}
            diaryData={null}
            onSave={handleSaveDialog}
          />
        )}
        
        <Card className="card-container" style={{ width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
          <PageHeader hospitalName={selectHospital?.name} pageTitle="교정일기 수첩" />
          
          <CardBody style={{ padding: '24px' }}>
            {/* 환자 인적사항 */}
            <Card style={{ 
              marginBottom: '32px', 
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              backgroundColor: '#f8f9fa'
            }}>
              <CardTitle style={{ 
                padding: '16px 20px',
                fontSize: '16px',
                fontWeight: '600',
                borderBottom: '1px solid #e5e7eb',
                backgroundColor: '#ffffff'
              }}>
                환자 정보
              </CardTitle>
              <CardBody>
                <div style={{ display: 'flex', gap: '40px', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>환자명</p>
                    <p style={{ fontSize: '18px', fontWeight: '600', color: '#111827' }}>-</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>생년월일</p>
                    <p style={{ fontSize: '18px', fontWeight: '600', color: '#111827' }}>-</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>자녀명</p>
                    <p style={{ fontSize: '18px', fontWeight: '600', color: '#111827' }}>-</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>자녀 생년월일</p>
                    <p style={{ fontSize: '18px', fontWeight: '600', color: '#111827' }}>-</p>
                  </div>
                </div>
              </CardBody>
            </Card>
            
            {/* 수첩 생성 안내 */}
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center',
              minHeight: '400px',
              textAlign: 'center',
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              border: '2px dashed #e5e7eb',
              padding: '40px'
            }}>
              <div style={{ marginBottom: '24px' }}>
                <FileAltIcon size={56} color="#9ca3af" />
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '12px', color: '#374151' }}>
                아직 생성된 교정일기 수첩이 없습니다
              </h2>
              <p style={{ fontSize: '15px', color: '#6b7280', marginBottom: '24px', lineHeight: '1.6' }}>
                교정일기 수첩을 생성하여 환자의 교정 진행 상황을 기록해보세요.<br/>
                일정, 비용, 재료 등을 관리할 수 있습니다.
              </p>
              <Button
                onClick={handleCreateDiary}
                themeColor="primary"
                size="large"
                style={{ 
                  padding: '12px 28px',
                  fontSize: '15px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                수첩 생성하기
              </Button>
            </div>
          </CardBody>
        </Card>
      </>
    );
  }
  
  // 수첩이 있는 경우
  return (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={() => setMsg({ visible: false })} />
      
      {/* 교정일기 다이얼로그 */}
      {isDialogOpen && (
        <OrthodonticDiaryDialog
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          mode={dialogMode}
          diaryData={diaryData}
          onSave={handleSaveDialog}
          isSaving={isSaving}
        />
      )}
      
      <Card className="card-container" style={{ width: '100%', maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <PageHeader hospitalName={selectHospital?.name} pageTitle="교정일기 수첩" />
          <Button
            onClick={() => navigate('/main/orthodontic-diary')}
            fillMode="outline" 
            themeColor="base"
            icon="arrow-left"
            style={{ 
              marginRight: '24px',
              border: '1px solid #e5e7eb',
              backgroundColor: '#ffffff',
              color: '#374151',
              fontSize: '14px',
              padding: '8px 16px'
            }}
          >
            목록으로
          </Button>
        </div>
        
        <CardBody style={{ padding: '24px' }}>
          
          {/* 환자 정보 및 상태 - 전체 너비 */}
          <Card style={{ marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <CardBody>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: '40px' }}>
                  {/* 환자 정보 */}
                  <div>
                    <h3 style={{ 
                      fontSize: '20px', 
                      fontWeight: '700', 
                      marginBottom: '8px',
                      color: '#111827'
                    }}>
                      {diaryData.patient_name}
                    </h3>
                    <p style={{ 
                      fontSize: '14px', 
                      color: '#6b7280',
                      marginBottom: '4px'
                    }}>
                      생년월일: {diaryData.patient_birthday ? diaryData.patient_birthday.split('T')[0].replace(/-/g, '.') : '-'}
                    </p>
                  </div>
                  
                  {/* 자녀 정보 - Only show if child data exists */}
                  {diaryData.child_name && diaryData.child_birthday && (
                    <>
                      {/* 구분선 */}
                      <div style={{ 
                        width: '1px', 
                        backgroundColor: '#e5e7eb',
                        margin: '0 20px'
                      }} />
                      
                      <div>
                        <h3 style={{ 
                          fontSize: '20px', 
                          fontWeight: '700', 
                          marginBottom: '8px',
                          color: '#111827'
                        }}>
                          {diaryData.child_name}
                        </h3>
                        <p style={{ 
                          fontSize: '14px', 
                          color: '#6b7280',
                          marginBottom: '4px'
                        }}>
                          생년월일: {diaryData.child_birthday.split('T')[0].replace(/-/g, '.')}
                        </p>
                      </div>
                    </>
                  )}
                  
                  {/* 상태 */}
                  <div style={{ marginLeft: '40px' }}>
                    <span style={{ 
                      backgroundColor: diaryData.status === '진행' ? '#dbeafe' : '#e5e7eb',
                      color: diaryData.status === '진행' ? '#1e40af' : '#374151',
                      padding: '6px 16px',
                      borderRadius: '20px',
                      fontSize: '14px',
                      fontWeight: '600',
                      display: 'inline-block',
                      marginTop: '8px'
                    }}>
                      {diaryData.status}
                    </span>
                  </div>
                </div>
                
                {/* 수정 버튼 */}
                <Button
                  onClick={() => {
                    setDialogMode('edit');
                    setIsDialogOpen(true);
                  }}
                  fillMode="outline"
                  themeColor="info"
                  style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <EditIcon size={16} /> 수정 및 추가
                </Button>
              </div>
            </CardBody>
          </Card>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '24px' }}>
            {/* 왼쪽 영역 */}
            <div>
              
              {/* 치료 진행 상황 */}
              <Card style={{ marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <CardTitle style={{ 
                  padding: '16px 20px',
                  fontSize: '18px',
                  fontWeight: '600',
                  borderBottom: '1px solid #e5e7eb'
                }}>
                  치료진행상황
                </CardTitle>
                <CardBody>
                  <div style={{ position: 'relative' }}>
                    {/* 상단 정보 */}
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '16px'
                    }}>
                      <div style={{ fontSize: '16px', fontWeight: '600' }}>
                        {diaryData.start_date ? 
                          diaryData.start_date.slice(2).replace(/-/g, '.') : 
                          '시작일'}
                      </div>
                      <div style={{ 
                        fontSize: '24px', 
                        fontWeight: '700'
                      }}>
                        {diaryData.treatment_progress}%
                      </div>
                      <div style={{ 
                        fontSize: '20px', 
                        fontWeight: '700'
                      }}>
                        {diaryData.total_months}개월
                      </div>
                    </div>
                    
                    {/* 진행바 */}
                    <div style={{ position: 'relative' }}>
                      <div style={{ 
                        width: '100%',
                        height: '24px',
                        backgroundColor: '#e5e7eb',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        position: 'relative'
                      }}>
                        <div style={{
                          width: `${diaryData.treatment_progress}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)',
                          position: 'relative',
                          borderRadius: '12px',
                          boxShadow: '0 2px 4px rgba(59, 130, 246, 0.3)'
                        }}>
                          <div style={{
                            position: 'absolute',
                            right: '-6px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '12px',
                            height: '12px',
                            backgroundColor: '#1e40af',
                            borderRadius: '50%',
                            border: '3px solid white',
                            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
                          }} />
                        </div>
                      </div>
                    </div>
                    
                    {/* 하단 라벨 */}
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      marginTop: '8px'
                    }}>
                      <div style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>
                        치료 시작일
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>
                        치료종료 예상일
                        <span style={{ marginLeft: '8px', color: '#374151' }}>
                          {diaryData.expected_end_date ? 
                            diaryData.expected_end_date.slice(2).replace(/-/g, '.') : 
                            '-'}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
              
              {/* 교정일기 목록 */}
              <Card style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <CardTitle style={{ 
                  padding: '16px 20px',
                  fontSize: '18px',
                  fontWeight: '600',
                  borderBottom: '1px solid #e5e7eb'
                }}>
                  교정일기
                </CardTitle>
                <CardBody style={{ padding: 0 }}>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                          <th style={{ 
                            padding: '16px 24px', 
                            textAlign: 'center', 
                            fontSize: '14px', 
                            fontWeight: '600', 
                            color: '#111827',
                            letterSpacing: '-0.01em'
                          }}>
                            회차
                          </th>
                          <th style={{ 
                            padding: '16px 24px', 
                            textAlign: 'right', 
                            fontSize: '14px', 
                            fontWeight: '600', 
                            color: '#111827',
                            letterSpacing: '-0.01em'
                          }}>
                            납입금액
                          </th>
                          <th style={{ 
                            padding: '16px 24px', 
                            textAlign: 'right', 
                            fontSize: '14px', 
                            fontWeight: '600', 
                            color: '#111827',
                            letterSpacing: '-0.01em'
                          }}>
                            추가비용
                          </th>
                          <th style={{ 
                            padding: '16px 24px', 
                            textAlign: 'center', 
                            fontSize: '14px', 
                            fontWeight: '600', 
                            color: '#111827',
                            letterSpacing: '-0.01em'
                          }}>
                            환자전송여부
                          </th>
                          <th style={{ 
                            padding: '16px 24px', 
                            textAlign: 'center', 
                            fontSize: '14px', 
                            fontWeight: '600', 
                            color: '#111827',
                            letterSpacing: '-0.01em'
                          }}>
                            보러가기
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {diaryData.diaries.map((diary, index) => (
                          <tr key={diary.id} style={{ 
                            borderBottom: '1px solid #e5e7eb',
                            transition: 'background-color 0.2s',
                            cursor: 'pointer'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                            <td style={{ 
                              padding: '20px 24px', 
                              textAlign: 'center',
                              borderRight: '1px solid #f3f4f6'
                            }}>
                              <div style={{ 
                                fontSize: '16px', 
                                fontWeight: '700', 
                                color: '#111827',
                                marginBottom: '4px'
                              }}>
                                {diaryData.diaries.length - index}회차
                              </div>
                              <div style={{ 
                                fontSize: '13px', 
                                color: '#6b7280',
                                fontWeight: '500'
                              }}>
                                ({diary.date ? diary.date.slice(2).replace(/-/g, '.') : '-'})
                              </div>
                            </td>
                            <td style={{ 
                              padding: '20px 24px', 
                              textAlign: 'right',
                              borderRight: '1px solid #f3f4f6'
                            }}>
                              <div style={{ 
                                fontSize: '15px', 
                                fontWeight: '600', 
                                color: diary.paid > 0 ? '#059669' : '#9ca3af'
                              }}>
                                {diary.paid > 0 ? convertKoreanPrice(diary.paid) : '-'}
                              </div>
                            </td>
                            <td style={{ 
                              padding: '20px 24px', 
                              textAlign: 'right',
                              borderRight: '1px solid #f3f4f6'
                            }}>
                              <div style={{ 
                                fontSize: '15px', 
                                fontWeight: '600', 
                                color: diary.amount > 0 ? '#dc2626' : '#9ca3af'
                              }}>
                                {diary.amount > 0 ? convertKoreanPrice(diary.amount) : '-'}
                              </div>
                            </td>
                            <td style={{ 
                              padding: '20px 24px', 
                              textAlign: 'center',
                              borderRight: '1px solid #f3f4f6'
                            }}>
                              <Switch
                                checked={diary.is_visible}
                                onChange={() => handleVisibilityChange(diary.id, diary.is_visible)}
                                disabled={isUpdatingVisibility}
                                onLabel="공개"
                                offLabel="비공개"
                              />
                            </td>
                            <td style={{ padding: '20px 24px', textAlign: 'center' }}>
                              <Button
                                onClick={() => handleViewEntry(diary, index)}
                                themeColor="primary"
                                size="small"
                                style={{
                                  padding: '6px 16px',
                                  fontSize: '13px',
                                  fontWeight: '600',
                                  borderRadius: '6px',
                                  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
                                }}
                              >
                                보러가기
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  {/* 새 일기 작성하기 버튼 */}
                  <div style={{ padding: '20px', borderTop: '1px solid #e5e7eb' }}>
                    <Button
                      onClick={handleCreateEntry}
                      themeColor="primary"
                      size="large"
                      style={{ 
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '12px'
                      }}
                      icon="plus"
                    >
                      새 일기 작성하기
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </div>
            
            {/* 오른쪽 비용 섹션 */}
            <div>
              <Card style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <CardTitle style={{ 
                  padding: '16px 20px',
                  fontSize: '18px',
                  fontWeight: '600',
                  borderBottom: '1px solid #e5e7eb',
                  backgroundColor: '#fef2f2'
                }}>
                  비용
                </CardTitle>
                <CardBody style={{ padding: '20px' }}>
                  {/* 총 치료비용 */}
                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: '#111827' }}>
                      총 치료비용
                      <span style={{ float: 'right', color: '#dc2626', fontSize: '18px' }}>
                        {convertKoreanPrice(diaryData.total_price)}
                      </span>
                    </div>
                    
                    {/* 견적비용 */}
                    {diaryData.costItemsByType.estimate.length > 0 && (
                      <div style={{ 
                        backgroundColor: '#f9fafb', 
                        padding: '12px', 
                        borderRadius: '8px',
                        marginBottom: '12px'
                      }}>
                        <div style={{ fontSize: '15px', fontWeight: '700', color: '#111827', marginBottom: '10px' }}>
                          견적비용
                        </div>
                        {diaryData.costItemsByType.estimate.map((item, index) => (
                          <div key={index} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: index < diaryData.costItemsByType.estimate.length - 1 ? '6px' : 0 }}>
                            <span style={{ color: '#374151' }}>{item.label}</span>
                            <span style={{ fontWeight: '600' }}>{convertKoreanPrice(item.amount)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* 할인비용 */}
                    {diaryData.costItemsByType.discount.length > 0 && (
                      <div style={{ 
                        backgroundColor: '#fef3c7', 
                        padding: '12px', 
                        borderRadius: '8px',
                        marginBottom: '12px'
                      }}>
                        <div style={{ fontSize: '15px', fontWeight: '700', color: '#d97706', marginBottom: '10px' }}>
                          할인비용
                        </div>
                        {diaryData.costItemsByType.discount.map((item, index) => (
                          <div key={index} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: index < diaryData.costItemsByType.discount.length - 1 ? '6px' : 0 }}>
                            <span style={{ color: '#78350f' }}>{item.label}</span>
                            <span style={{ fontWeight: '600', color: '#dc2626' }}>-{convertKoreanPrice(item.amount)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* 추가비용 */}
                    {diaryData.costItemsByType.additional.length > 0 && (
                      <div style={{ 
                        backgroundColor: '#fee2e2', 
                        padding: '12px', 
                        borderRadius: '8px'
                      }}>
                        <div style={{ fontSize: '15px', fontWeight: '700', color: '#dc2626', marginBottom: '10px' }}>
                          추가비용
                        </div>
                        {diaryData.costItemsByType.additional.map((item, index) => (
                          <div key={index} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: index < diaryData.costItemsByType.additional.length - 1 ? '6px' : 0 }}>
                            <span style={{ color: '#7f1d1d' }}>
                              {item.created_at && item.created_at !== '1970-01-01' && (
                                <span style={{ fontSize: '12px', color: '#9ca3af', marginRight: '8px' }}>
                                  {item.created_at.split(' ')[0].replace(/-/g, '.').substring(2)}
                                </span>
                              )}
                              {item.label}
                            </span>
                            <span style={{ fontWeight: '600' }}>{convertKoreanPrice(item.amount)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {/* 납입 금액 */}
                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: '#111827' }}>
                      납입 금액
                      <span style={{ float: 'right', color: '#059669', fontSize: '18px' }}>
                        {convertKoreanPrice(diaryData.paid_amount)}
                      </span>
                    </div>
                    {(diaryData.costItemsByType.payment.length > 0 || diaryData.costItemsByType.prepaid.length > 0) && (
                      <div style={{ backgroundColor: '#f0fdf4', padding: '12px', borderRadius: '8px' }}>
                        {diaryData.costItemsByType.payment.map((item, index) => (
                          <div key={`payment-${index}`} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px' }}>
                            <span style={{ color: '#064e3b' }}>
                              {item.created_at && item.created_at !== '1970-01-01' && (
                                <span style={{ fontSize: '12px', color: '#6b7280', marginRight: '8px' }}>
                                  {item.created_at.split(' ')[0].replace(/-/g, '.').substring(2)}
                                </span>
                              )}
                              {item.label}
                            </span>
                            <span style={{ fontWeight: '600' }}>{convertKoreanPrice(item.amount)}</span>
                          </div>
                        ))}
                        {diaryData.costItemsByType.prepaid.map((item, index) => (
                          <div key={`prepaid-${index}`} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: index < diaryData.costItemsByType.prepaid.length - 1 ? '6px' : 0 }}>
                            <span style={{ color: '#064e3b' }}>
                              {item.created_at && (
                                <span style={{ fontSize: '12px', color: '#6b7280' }}>
                                  {item.created_at.split(' ')[0].replace(/-/g, '.').substring(2)} {/* Convert 2025-07-07 to 25.07.07 */}
                                </span>
                              )} {item.label}
                            </span>
                            <span style={{ fontWeight: '600' }}>{convertKoreanPrice(item.amount)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {/* 남은 금액 */}
                  <div style={{ 
                    backgroundColor: '#f3f4f6', 
                    padding: '16px', 
                    borderRadius: '8px',
                    marginBottom: '12px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '16px', fontWeight: '700', color: '#111827' }}>
                        남은 금액
                      </span>
                      <span style={{ fontSize: '20px', fontWeight: '700', color: '#dc2626' }}>
                        {convertKoreanPrice(diaryData.remaining_price)}
                      </span>
                    </div>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      marginTop: '8px',
                      paddingTop: '8px',
                      borderTop: '1px solid #e5e7eb'
                    }}>
                      <span style={{ fontSize: '14px', color: '#6b7280' }}>예상월비</span>
                      <span style={{ fontSize: '16px', fontWeight: '600', color: '#374151' }}>
                        {convertKoreanPrice(diaryData.monthly_payment)}
                      </span>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>
        </CardBody>
      </Card>
    </>
  );
};

export { OrthodonticDiaryDashboard };
export default OrthodonticDiaryDashboard;