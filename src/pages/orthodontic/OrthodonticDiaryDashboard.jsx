/**
 * OrthodonticDiaryDashboard
 *-------------------------------------------------------------------------------------------
 * 교정일기 수첩 대시보드 페이지
 * 환자의 교정 진행 상황과 일기 목록을 보여주는 페이지
 *-------------------------------------------------------------------------------------------
 */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  CardBody,
  CardTitle,
  CardHeader,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { Dialog } from '@progress/kendo-react-dialogs';
import { ProgressBar } from '@progress/kendo-react-progressbars';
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
  useLoginInfoStore
} from 'libs';

// Mock 데이터
const mockDiaryData = {
  patient_id: 1,
  patient_name: "이름",
  patient_birthday: "1990-05-15",
  child_name: "자녀이름", 
  child_birthday: "2015-03-20",
  parent_name: "홍길동",
  status: "진행",
  treatment_progress: 56,
  start_date: "2025-06-10",
  expected_end_date: "2026-06-10",
  total_months: 24,
  current_month: 1,
  // 비용 정보
  total_price: 4800000,
  advance_payment: 4500000,
  monthly_payment: 500000,
  remaining_price: 500000,
  installment_info: [
    { date: "2025-06-10", amount: 100000, description: "12월 월비" },
    { date: "2025-06-10", amount: 200000, description: "12월 월비" },
    { date: "2025-06-10", amount: 200000, description: "12월 월비" }
  ],
  balance: 30000,
  // 교정일기 목록
  diaries: [
    { 
      id: 7, 
      date: "2025-07-04", 
      type: "정기검진", 
      content: "치아 이동 상태 점검",
      progress: 25, 
      amount: 300000,
      status: "completed"
    },
    { 
      id: 6, 
      date: "2025-07-08", 
      type: "정기검진", 
      content: "교정기 조정",
      progress: 25, 
      amount: 300000,
      paid: 100000,
      status: "partial"
    },
    { 
      id: 5, 
      date: "2025-07-08", 
      type: "정기검진", 
      content: "정기 체크업",
      progress: 25, 
      amount: 300000,
      status: "unpaid"
    },
    { 
      id: 4, 
      date: "2025-07-08", 
      type: "정기검진", 
      content: "브라켓 교체",
      progress: 25, 
      amount: 300000,
      status: "completed"
    },
    { 
      id: 3, 
      date: "2025-07-08", 
      type: "정기검진", 
      content: "정기 점검",
      progress: 25, 
      amount: 300000,
      paid: 100000,
      status: "partial"
    }
  ]
};

const OrthodonticDiaryDashboard = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { selectHospital } = useSelectHospitalStore();
  const { loginInfo } = useLoginInfoStore();
  
  const [isLoading, setIsLoading] = useState(false);
  const [msg, setMsg] = useState({ visible: false });
  const [diaryData, setDiaryData] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState('create'); // 'create' or 'edit'
  
  // 데이터 로드
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Mock 데이터 사용
        setDiaryData(mockDiaryData);
      } catch (error) {
        console.error('데이터 로드 실패:', error);
        setMsg({
          visible: true,
          title: '오류',
          message: '데이터를 불러오는데 실패했습니다.',
          type: 'error'
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [patientId]);
  
  // 수첩 생성 핸들러
  const handleCreateDiary = () => {
    setDialogMode('create');
    setIsDialogOpen(true);
  };
  
  // 다이얼로그 저장 핸들러
  const handleSaveDialog = async (formData) => {
    try {
      // API 호출 로직
      console.log('교정일기 저장:', formData);
      
      // 성공 메시지
      setMsg({
        visible: true,
        title: '성공',
        message: dialogMode === 'create' ? '교정일기 수첩이 생성되었습니다.' : '교정일기 수첩이 수정되었습니다.',
        type: 'success'
      });
      
      // 데이터 다시 로드
      const fetchData = async () => {
        setIsLoading(true);
        try {
          // Mock 데이터 사용
          setDiaryData(mockDiaryData);
        } catch (error) {
          console.error('데이터 로드 실패:', error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchData();
    } catch (error) {
      console.error('교정일기 저장 실패:', error);
      setMsg({
        visible: true,
        title: '오류',
        message: '교정일기 저장에 실패했습니다.',
        type: 'error'
      });
    }
  };
  
  // 일기 작성 핸들러
  const handleCreateEntry = () => {
    // Mock 데이터에서 환자 정보 저장
    const patientInfo = {
      patient_id: mockDiaryData.patient_id,
      patient_name: mockDiaryData.patient_name || mockDiaryData.parent_name || "홍길동",
      patient_phone: "010-0000-0000",
      child_name: mockDiaryData.child_name,
      parent_name: mockDiaryData.parent_name || "홍길동"
    };
    sessionStorage.setItem('orthodontic_diary_patient', JSON.stringify(patientInfo));
    
    navigate(`/main/orthodontic-diary-upload/${patientId}`);
  };
  
  // 일기 보기 핸들러
  const handleViewEntry = (diaryId) => {
    navigate(`/main/orthodontic-diary-view/${diaryId}`);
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
        />
      )}
      
      <Card className="card-container" style={{ width: '100%', maxWidth: '1400px', margin: '0 auto' }}>
        <PageHeader hospitalName={selectHospital?.name} pageTitle="교정일기 수첩" />
        
        <CardBody style={{ padding: '24px' }}>
          {/* 목록으로 버튼 */}
          <Button
            onClick={() => navigate('/main/orthodontic-diary')}
            fillMode="outline"
            themeColor="base"
            icon="arrow-left"
            style={{ 
              marginBottom: '20px',
              border: '1px solid #e5e7eb',
              backgroundColor: '#f9fafb',
              color: '#374151'
            }}
          >
            목록으로
          </Button>
          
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
                      생년월일: {getFormatDate(diaryData.patient_birthday || "1990-01-01", "yyyy.MM.dd")}
                    </p>
                  </div>
                  
                  {/* 구분선 */}
                  <div style={{ 
                    width: '1px', 
                    backgroundColor: '#e5e7eb',
                    margin: '0 20px'
                  }} />
                  
                  {/* 자녀 정보 */}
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
                      생년월일: {getFormatDate(diaryData.child_birthday || "2010-01-01", "yyyy.MM.dd")}
                    </p>
                  </div>
                  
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
                        {getFormatDate(diaryData.start_date, "yy.MM.dd")}
                      </div>
                      <div style={{ 
                        fontSize: '24px', 
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px'
                      }}>
                        {diaryData.treatment_progress}%
                        <span style={{ fontSize: '16px', fontWeight: '600' }}>
                          {getFormatDate("2025-06-10", "yy.MM.dd")}
                        </span>
                      </div>
                      <div style={{ 
                        fontSize: '20px', 
                        fontWeight: '700'
                      }}>
                        {diaryData.total_months}개월 +30일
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
                      <div style={{ fontSize: '14px', fontWeight: '500' }}>
                        치료 시작일
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: '500' }}>
                        치료종료 예상일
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
                        <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                          <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                            회차
                          </th>
                          <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                            날짜/구분
                          </th>
                          <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                            추가비용
                          </th>
                          <th style={{ padding: '12px 20px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                            환자 전송 여부
                          </th>
                          <th style={{ padding: '12px 20px', textAlign: 'center', fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                            
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {diaryData.diaries.map((diary) => (
                          <tr key={diary.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                            <td style={{ padding: '16px 20px', fontSize: '14px', color: '#374151' }}>
                              {diary.id}회차<br/>
                              <span style={{ fontSize: '12px', color: '#6b7280' }}>({diary.progress}%)</span>
                            </td>
                            <td style={{ padding: '16px 20px' }}>
                              <div style={{ fontSize: '14px', color: '#374151' }}>
                                {getFormatDate(diary.date, "yyyy.MM.dd")}
                              </div>
                              <div style={{ fontSize: '12px', color: '#6b7280' }}>{diary.type}</div>
                            </td>
                            <td style={{ padding: '16px 20px', fontSize: '14px', color: '#374151' }}>
                              {convertKoreanPrice(diary.amount)}
                              {diary.paid && (
                                <div style={{ fontSize: '12px', color: '#6b7280' }}>
                                  납부: {convertKoreanPrice(diary.paid)}
                                </div>
                              )}
                            </td>
                            <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                              {diary.status === 'completed' && (
                                <span style={{ fontSize: '20px' }}>⭕</span>
                              )}
                              {diary.status === 'partial' && (
                                <span style={{ fontSize: '20px' }}>❌</span>
                              )}
                              {diary.status === 'unpaid' && (
                                <span style={{ fontSize: '20px' }}>⭕</span>
                              )}
                            </td>
                            <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                              <Button
                                onClick={() => handleViewEntry(diary.id)}
                                fillMode="flat"
                                themeColor="primary"
                                size="small"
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
                    <div style={{ 
                      backgroundColor: '#f9fafb', 
                      padding: '12px', 
                      borderRadius: '8px',
                      marginBottom: '12px'
                    }}>
                      <div style={{ fontSize: '13px', fontWeight: '600', color: '#6b7280', marginBottom: '8px' }}>
                        견적비용
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                        <span style={{ color: '#374151' }}>인비절라인</span>
                        <span style={{ fontWeight: '600' }}>{convertKoreanPrice(4500000)}</span>
                      </div>
                    </div>
                    
                    {/* 할인비용 */}
                    <div style={{ 
                      backgroundColor: '#fef3c7', 
                      padding: '12px', 
                      borderRadius: '8px',
                      marginBottom: '12px'
                    }}>
                      <div style={{ fontSize: '13px', fontWeight: '600', color: '#92400e', marginBottom: '8px' }}>
                        할인비용
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                        <span style={{ color: '#78350f' }}>11월 이벤트</span>
                        <span style={{ fontWeight: '600', color: '#dc2626' }}>-{convertKoreanPrice(500000)}</span>
                      </div>
                    </div>
                    
                    {/* 추가비용 */}
                    <div style={{ 
                      backgroundColor: '#fee2e2', 
                      padding: '12px', 
                      borderRadius: '8px'
                    }}>
                      <div style={{ fontSize: '13px', fontWeight: '600', color: '#991b1b', marginBottom: '8px' }}>
                        추가비용
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px' }}>
                        <span style={{ color: '#7f1d1d' }}>
                          <span style={{ fontSize: '12px', color: '#9ca3af' }}>25.07.01</span> 클리피씨
                        </span>
                        <span style={{ fontWeight: '600' }}>{convertKoreanPrice(200000)}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                        <span style={{ color: '#7f1d1d' }}>
                          <span style={{ fontSize: '12px', color: '#9ca3af' }}>25.07.24</span> 스케일링
                        </span>
                        <span style={{ fontWeight: '600' }}>{convertKoreanPrice(100000)}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* 납입 금액 */}
                  <div style={{ marginBottom: '20px' }}>
                    <div style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: '#111827' }}>
                      납입 금액
                      <span style={{ float: 'right', color: '#059669', fontSize: '18px' }}>
                        {convertKoreanPrice(500000)}
                      </span>
                    </div>
                    <div style={{ backgroundColor: '#f0fdf4', padding: '12px', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px' }}>
                        <span style={{ color: '#064e3b' }}>
                          <span style={{ fontSize: '12px', color: '#6b7280' }}>25.06.10</span> 12월 월비
                        </span>
                        <span style={{ fontWeight: '600' }}>{convertKoreanPrice(100000)}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px' }}>
                        <span style={{ color: '#064e3b' }}>
                          <span style={{ fontSize: '12px', color: '#6b7280' }}>25.06.10</span> 12월 월비
                        </span>
                        <span style={{ fontWeight: '600' }}>{convertKoreanPrice(200000)}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                        <span style={{ color: '#064e3b' }}>
                          <span style={{ fontSize: '12px', color: '#6b7280' }}>25.06.10</span> 12월 월비
                        </span>
                        <span style={{ fontWeight: '600' }}>{convertKoreanPrice(200000)}</span>
                      </div>
                    </div>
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
                        {convertKoreanPrice(4300000)}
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
                        {convertKoreanPrice(30000)}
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