/**
 * OrthodonticDiaryView
 *-------------------------------------------------------------------------------------------
 * 교정일기 전체 보기 페이지
 * 환자의 모든 교정일기를 시간순으로 보여주는 페이지
 *-------------------------------------------------------------------------------------------
 */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardBody,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { ButtonGroup } from '@progress/kendo-react-buttons';
import { DropDownList } from "@progress/kendo-react-dropdowns";
import { TabStrip, TabStripTab } from "@progress/kendo-react-layout";
import { Timeline, TimelineItem } from "@progress/kendo-react-layout";
import { Carousel } from "@progress/kendo-react-scrollview";

import { MessageDialog } from 'components/common/MessageDialog';
import { PageHeader } from 'components/common/PageHeader';
import { 
  FaEye, FaCalendarAlt, FaCamera, FaFileAlt, 
  FaEdit, FaCheckCircle, FaClock, FaUserMd,
  FaTooth, FaFilter, FaUser
} from 'react-icons/fa';
import { SvgIcon } from "@progress/kendo-react-common";
import { downloadIcon } from "@progress/kendo-svg-icons";
import { 
  useGet,
  useSelectHospitalStore,
  useSelectHospitalIdStore,
  FullLoading,
  getFormatDate,
  BadgeSpan
} from 'libs';

// 사진 타입 정의
const PHOTO_TYPES = {
  'upper_occlusal': '상악 교합면',
  'frontal': '정면',
  'right_buccal': '우측',
  'left_buccal': '좌측',
  'lower_occlusal': '하악 교합면',
  'panoramic': 'Panoramic',
  'cephalometric': 'Cephalometric'
};

// 일기 상태별 색상
const getStatusColor = (status) => {
  switch(status) {
    case 0: return { bg: '#e8f5e9', color: '#388e3c' }; // 신청
    case 1: return { bg: '#ffeae5', color: '#c72600' }; // 작성중
    case 2: return { bg: '#e3f2fd', color: '#1976d2' }; // 전송완료
    default: return { bg: '#f5f5f5', color: '#5a5a5a' };
  }
};

// 일기 카드 컴포넌트
const DiaryCard = ({ diary, onView, onCompare }) => {
  const statusColor = getStatusColor(diary.checkup_status);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  // 일기의 모든 이미지 추출
  const diaryImages = React.useMemo(() => {
    const images = [];
    
    // checkup_image에서 이미지 추출
    if (diary.checkup_image) {
      const checkupImages = typeof diary.checkup_image === 'string' 
        ? JSON.parse(diary.checkup_image) : diary.checkup_image;
      
      Object.entries(checkupImages).forEach(([key, value]) => {
        if (value && (value.file_url || value.url)) {
          images.push({
            type: key,
            url: value.file_url || value.url,
            label: PHOTO_TYPES[key] || key
          });
        }
      });
    }
    
    return images;
  }, [diary]);

  return (
    <Card className="diary-card" style={{ marginBottom: '20px', overflow: 'hidden' }}>
      <CardHeader style={{ backgroundColor: '#f9fafb', padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: statusColor.bg,
              color: statusColor.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '600',
              fontSize: '18px'
            }}>
              {diary.id}
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>
                {getFormatDate(diary.created, "yyyy년 MM월 dd일")}
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
                <BadgeSpan colorStyle={statusColor} text={diary.status_name || '상태없음'} />
                {diary.dentist_name && (
                  <span style={{ fontSize: '13px', color: '#6b7280' }}>
                    <FaUserMd size={12} style={{ marginRight: '4px' }} />
                    {diary.dentist_name}
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button
              onClick={() => onView(diary)}
              size="small"
              themeColor="info"
              fillMode="outline"
            >
              <FaEye size={14} style={{ marginRight: '4px' }} />
              상세보기
            </Button>
            {diary.checkup_status === 2 && (
              <Button
                onClick={() => onCompare(diary)}
                size="small"
                themeColor="primary"
              >
                비교분석
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardBody style={{ padding: '16px' }}>
        {/* 이미지 캐러셀 */}
        {diaryImages.length > 0 && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ 
              backgroundColor: '#f9fafb', 
              borderRadius: '8px', 
              padding: '12px',
              minHeight: '200px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {diaryImages[selectedImageIndex] && (
                <img
                  src={diaryImages[selectedImageIndex].url}
                  alt={diaryImages[selectedImageIndex].label}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '300px',
                    objectFit: 'contain',
                    borderRadius: '4px'
                  }}
                />
              )}
            </div>
            
            {/* 이미지 썸네일 */}
            <div style={{ 
              display: 'flex', 
              gap: '8px', 
              marginTop: '12px',
              overflowX: 'auto',
              padding: '4px'
            }}>
              {diaryImages.map((img, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: selectedImageIndex === index ? '2px solid #3b82f6' : '1px solid #e5e7eb',
                    flexShrink: 0
                  }}
                >
                  <img
                    src={img.url}
                    alt={img.label}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* 검진 정보 */}
        <div style={{ 
          backgroundColor: '#f9fafb', 
          borderRadius: '8px', 
          padding: '12px',
          marginTop: '12px'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <span style={{ fontSize: '13px', color: '#6b7280' }}>AI 검출 결과</span>
              <p style={{ margin: '4px 0 0 0', fontSize: '15px', fontWeight: '500' }}>
                {diary.ai_detection_count || 0}개 발견
              </p>
            </div>
            <div>
              <span style={{ fontSize: '13px', color: '#6b7280' }}>의사 검진</span>
              <p style={{ margin: '4px 0 0 0', fontSize: '15px', fontWeight: '500' }}>
                {diary.checkup_status === 2 ? '완료' : '미완료'}
              </p>
            </div>
          </div>
          
          {diary.doctor_comment && (
            <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #e5e7eb' }}>
              <span style={{ fontSize: '13px', color: '#6b7280' }}>의사 소견</span>
              <p style={{ 
                margin: '4px 0 0 0', 
                fontSize: '14px',
                lineHeight: '1.5',
                color: '#374151'
              }}>
                {diary.doctor_comment}
              </p>
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
};

export const OrthodonticDiaryView = () => {
  const { diaryId } = useParams(); // 환자 ID로 사용
  const navigate = useNavigate();
  const { selectHospital } = useSelectHospitalStore();
  const { selectHospitalId } = useSelectHospitalIdStore();
  const [msg, setMsg] = useState({ visible: false });
  
  // 상태 관리
  const [selectedTab, setSelectedTab] = useState(0);
  const [viewMode, setViewMode] = useState('card'); // 'card' | 'timeline'
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc'); // 'desc' | 'asc'
  
  // 환자 정보 조회
  const { data: patientData, isLoading: isPatientLoading } = useGet(
    `/v1/dentist/patient/${diaryId}`,
    [`getPatientInfo`, diaryId],
    0,
    true,
    false
  );
  
  // 해당 환자의 모든 교정일기 조회 (임시로 스마트 검진 API 사용)
  const { data: diariesData, isLoading: isDiariesLoading } = useGet(
    `/v1/dentist/checkup3-report/report-list-summary1/${selectHospitalId}`,
    [`getOrthodonticDiaries`, selectHospitalId],
    0,
    true,
    false
  );
  
  // 환자의 교정일기만 필터링
  const patientDiaries = React.useMemo(() => {
    if (!diariesData?.data || !diariesData.success) return [];
    
    return diariesData.data
      .filter(diary => diary.patient_id === parseInt(diaryId))
      .map(diary => ({
        ...diary,
        status_name: diary.checkup_status === 0 ? '신청' :
                     diary.checkup_status === 1 ? '작성중' : 
                     diary.checkup_status === 2 ? '전송완료' : '알수없음'
      }))
      .sort((a, b) => {
        const dateA = new Date(a.created);
        const dateB = new Date(b.created);
        return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
      });
  }, [diariesData, diaryId, sortOrder]);
  
  // 필터링된 일기 목록
  const filteredDiaries = React.useMemo(() => {
    let filtered = [...patientDiaries];
    
    // 상태 필터
    if (filterStatus !== 'all') {
      filtered = filtered.filter(diary => diary.checkup_status === parseInt(filterStatus));
    }
    
    
    return filtered;
  }, [patientDiaries, filterStatus]);
  
  // 통계 정보
  const statistics = React.useMemo(() => {
    return {
      total: patientDiaries.length,
      completed: patientDiaries.filter(d => d.checkup_status === 2).length,
      inProgress: patientDiaries.filter(d => d.checkup_status === 1).length,
      requested: patientDiaries.filter(d => d.checkup_status === 0).length,
      firstDate: patientDiaries.length > 0 ? patientDiaries[patientDiaries.length - 1].created : null,
      lastDate: patientDiaries.length > 0 ? patientDiaries[0].created : null
    };
  }, [patientDiaries]);
  
  // 상세보기
  const handleViewDiary = (diary) => {
    // 개별 일기 상세 페이지로 이동 (새로운 페이지 필요시 생성)
    navigate(`/main/orthodontic-diary-detail/${diary.id}`);
  };
  
  // 비교분석
  const handleCompareDiary = (diary) => {
    navigate(`/main/orthodontic-diary-compare/${diary.id}`);
  };
  
  if (isPatientLoading || isDiariesLoading) {
    return <FullLoading />;
  }
  
  return (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={() => setMsg({ visible: false })} />
      
      <Card className="card-container" style={{ width: '100%', margin: '15px' }}>
        <PageHeader 
          hospitalName={selectHospital?.name} 
          pageTitle="교정일기 전체보기"
          showBackButton={true}
          onBackClick={() => navigate(-1)}
        />
        
        <CardBody style={{ padding: '20px' }}>
          {/* 환자 정보 카드 - 간소화된 디자인 */}
          <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
            {/* 왼쪽: 환자 기본 정보 */}
            <Card style={{ 
              flex: '1',
              border: 'none',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderRadius: '8px',
              overflow: 'hidden'
            }}>
              <CardBody style={{ padding: 0 }}>
                <div style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: '#e0e7ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <FaUser size={20} color="#4f46e5" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '700', lineHeight: '1.2' }}>
                        {patientData?.data?.name || '환자명'}
                      </h3>
                      <div style={{ display: 'flex', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
                        <span style={{ 
                          fontSize: '13px', 
                          color: '#4b5563',
                          padding: '2px 8px',
                          backgroundColor: '#f3f4f6',
                          borderRadius: '4px'
                        }}>
                          {patientData?.data?.phone || '-'}
                        </span>
                        <span style={{ 
                          fontSize: '13px', 
                          color: '#4b5563',
                          padding: '2px 8px',
                          backgroundColor: '#f3f4f6',
                          borderRadius: '4px'
                        }}>
                          {patientData?.data?.chart_number || '-'}
                        </span>
                      </div>
                      <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: '#6b7280', display: 'flex', alignItems: 'center' }}>
                        <FaCalendarAlt size={11} style={{ marginRight: '6px' }} />
                        교정 시작: <strong style={{ marginLeft: '4px', color: '#374151' }}>{getFormatDate(patientData?.data?.orthodontic_start_date, 'yyyy-MM-dd') || '-'}</strong>
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* 하단 통계 */}
                <div style={{ 
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1fr',
                  borderTop: '1px solid #f3f4f6'
                }}>
                  <div style={{ 
                    padding: '12px',
                    textAlign: 'center',
                    borderRight: '1px solid #f3f4f6'
                  }}>
                    <p style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#3b82f6' }}>
                      {statistics.total}
                    </p>
                    <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: '#6b7280' }}>전체</p>
                  </div>
                  <div style={{ 
                    padding: '12px',
                    textAlign: 'center',
                    borderRight: '1px solid #f3f4f6'
                  }}>
                    <p style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#10b981' }}>
                      {statistics.completed}
                    </p>
                    <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: '#6b7280' }}>완료</p>
                  </div>
                  <div style={{ 
                    padding: '12px',
                    textAlign: 'center'
                  }}>
                    <p style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#f59e0b' }}>
                      {statistics.inProgress}
                    </p>
                    <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: '#6b7280' }}>진행중</p>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* 오른쪽: 치료 진행 상황 및 정보 카드들 */}
            <div style={{ flex: '1.5', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* 상단: 치료 진행 상황 */}
              <Card style={{ 
                border: 'none',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                borderRadius: '8px',
                overflow: 'hidden'
              }}>
                <CardBody style={{ padding: '16px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FaTooth size={18} color="#9333ea" />
                      <span style={{ fontSize: '16px', fontWeight: '600' }}>치료 진행 상황</span>
                    </div>
                    <div style={{ display: 'flex', gap: '20px', alignItems: 'baseline' }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                          <span style={{ fontSize: '24px', fontWeight: '700', color: '#9333ea' }}>
                            {statistics.total}
                          </span>
                          <span style={{ fontSize: '12px', color: '#6b7280' }}>주</span>
                        </div>
                        <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: '#9ca3af' }}>경과</p>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                          <span style={{ fontSize: '24px', fontWeight: '700', color: '#6b7280' }}>
                            24
                          </span>
                          <span style={{ fontSize: '12px', color: '#6b7280' }}>개월</span>
                        </div>
                        <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: '#9ca3af' }}>예상기간</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* 프로그레스 바 - 두께 증가 */}
                  <div style={{ 
                    height: '10px', 
                    backgroundColor: '#f3f4f6', 
                    borderRadius: '5px',
                    overflow: 'hidden'
                  }}>
                    <div style={{ 
                      width: `${Math.min((statistics.total / 24) * 100, 100)}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #9333ea 0%, #c084fc 100%)',
                      borderRadius: '5px',
                      transition: 'width 0.3s ease'
                    }} />
                  </div>
                </CardBody>
              </Card>
              
              {/* 하단: 3개의 독립적인 카드 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                {/* 현재 단계 카드 */}
                <Card style={{ 
                  border: 'none',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  backgroundColor: '#fef3c7'
                }}>
                  <CardBody style={{ padding: '16px', textAlign: 'center' }}>
                    <p style={{ margin: 0, fontSize: '12px', color: '#92400e', marginBottom: '4px' }}>현재 단계</p>
                    <p style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#92400e' }}>초기 배열</p>
                  </CardBody>
                </Card>
                
                {/* 다음 예약 카드 */}
                <Card style={{ 
                  border: 'none',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  backgroundColor: '#dcfce7'
                }}>
                  <CardBody style={{ padding: '16px', textAlign: 'center' }}>
                    <p style={{ margin: 0, fontSize: '12px', color: '#166534', marginBottom: '4px' }}>다음 예약</p>
                    <p style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#166534' }}>
                      {getFormatDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'M월 d일')}
                    </p>
                  </CardBody>
                </Card>
                
                {/* 총 기록 카드 */}
                <Card style={{ 
                  border: 'none',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  backgroundColor: '#e0e7ff'
                }}>
                  <CardBody style={{ padding: '16px', textAlign: 'center' }}>
                    <p style={{ margin: 0, fontSize: '12px', color: '#3730a3', marginBottom: '4px' }}>총 기록</p>
                    <p style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#3730a3' }}>{statistics.total}개</p>
                  </CardBody>
                </Card>
              </div>
            </div>
          </div>
          
          {/* 필터 및 보기 옵션 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              {/* 상태 필터 버튼 그룹 */}
              <ButtonGroup>
                <Button
                  togglable={true}
                  selected={filterStatus === 'all'}
                  onClick={() => setFilterStatus('all')}
                  size="small"
                >
                  전체
                </Button>
                <Button
                  togglable={true}
                  selected={filterStatus === '0'}
                  onClick={() => setFilterStatus('0')}
                  size="small"
                >
                  신청
                </Button>
                <Button
                  togglable={true}
                  selected={filterStatus === '1'}
                  onClick={() => setFilterStatus('1')}
                  size="small"
                >
                  작성중
                </Button>
                <Button
                  togglable={true}
                  selected={filterStatus === '2'}
                  onClick={() => setFilterStatus('2')}
                  size="small"
                >
                  완료
                </Button>
              </ButtonGroup>
              
              {/* 정렬 옵션 */}
              <ButtonGroup>
                <Button
                  togglable={true}
                  selected={sortOrder === 'desc'}
                  onClick={() => setSortOrder('desc')}
                  size="small"
                >
                  최신순
                </Button>
                <Button
                  togglable={true}
                  selected={sortOrder === 'asc'}
                  onClick={() => setSortOrder('asc')}
                  size="small"
                >
                  오래된순
                </Button>
              </ButtonGroup>
            </div>
            
            {/* 보기 모드 전환 */}
            <ButtonGroup>
              <Button
                togglable={true}
                selected={viewMode === 'card'}
                onClick={() => setViewMode('card')}
                size="small"
              >
                <FaCamera size={14} style={{ marginRight: '4px' }} />
                카드뷰
              </Button>
              <Button
                togglable={true}
                selected={viewMode === 'timeline'}
                onClick={() => setViewMode('timeline')}
                size="small"
              >
                <FaClock size={14} style={{ marginRight: '4px' }} />
                타임라인
              </Button>
            </ButtonGroup>
          </div>
          
          {/* 일기 목록 */}
          <div style={{ minHeight: '400px' }}>
            {filteredDiaries.length === 0 ? (
              <Card style={{ textAlign: 'center', padding: '60px' }}>
                <FaCamera size={48} style={{ color: '#9ca3af', marginBottom: '16px' }} />
                <h3 style={{ color: '#6b7280', marginBottom: '8px' }}>교정일기가 없습니다</h3>
                <p style={{ color: '#9ca3af' }}>선택한 조건에 맞는 교정일기가 없습니다.</p>
              </Card>
            ) : viewMode === 'card' ? (
              // 카드 뷰
              <div>
                {filteredDiaries.map(diary => (
                  <DiaryCard
                    key={diary.id}
                    diary={diary}
                    onView={handleViewDiary}
                    onCompare={handleCompareDiary}
                  />
                ))}
              </div>
            ) : (
              // 타임라인 뷰
              <div style={{ paddingLeft: '20px' }}>
                {filteredDiaries.map((diary, index) => (
                  <div key={diary.id} style={{ display: 'flex', marginBottom: '32px' }}>
                    <div style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center',
                      marginRight: '20px'
                    }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: getStatusColor(diary.checkup_status).bg,
                        color: getStatusColor(diary.checkup_status).color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: '600',
                        fontSize: '14px'
                      }}>
                        {diary.id}
                      </div>
                      {index < filteredDiaries.length - 1 && (
                        <div style={{
                          width: '2px',
                          flex: 1,
                          backgroundColor: '#e5e7eb',
                          marginTop: '8px'
                        }} />
                      )}
                    </div>
                    
                    <Card style={{ flex: 1, marginBottom: 0 }}>
                      <CardBody style={{ padding: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                          <div>
                            <h4 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>
                              {getFormatDate(diary.created, "yyyy년 MM월 dd일")}
                            </h4>
                            <p style={{ margin: '4px 0', fontSize: '14px', color: '#6b7280' }}>
                              {diary.dentist_name && `담당의: ${diary.dentist_name}`}
                            </p>
                            {diary.doctor_comment && (
                              <p style={{ 
                                margin: '8px 0 0 0', 
                                fontSize: '14px',
                                color: '#374151'
                              }}>
                                {diary.doctor_comment}
                              </p>
                            )}
                          </div>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <Button
                              onClick={() => handleViewDiary(diary)}
                              size="small"
                              fillMode="outline"
                            >
                              상세보기
                            </Button>
                            {diary.checkup_status === 2 && (
                              <Button
                                onClick={() => handleCompareDiary(diary)}
                                size="small"
                                themeColor="primary"
                              >
                                비교분석
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardBody>
                    </Card>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* 액션 버튼 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '32px',
            paddingTop: '24px',
            borderTop: '1px solid #e5e7eb'
          }}>
            <Button
              onClick={() => navigate('/main/orthodontic-diary')}
              fillMode="outline"
              size="large"
            >
              목록으로
            </Button>
            
            <div style={{ display: 'flex', gap: '12px' }}>
              <Button
                onClick={() => {/* 전체 다운로드 기능 */}}
                fillMode="outline"
                themeColor="info"
                size="large"
              >
                <SvgIcon icon={downloadIcon} size="small" style={{ marginRight: '8px' }} />
                전체 다운로드
              </Button>
              <Button
                onClick={() => navigate(`/main/orthodontic-diary-upload/${diaryId}`)}
                themeColor="primary"
                size="large"
              >
                <FaCamera size={16} style={{ marginRight: '8px' }} />
                새 일기 작성
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>
      
      {/* 커스텀 스타일 */}
      <style jsx="true">{`
        .diary-card {
          transition: all 0.2s ease;
          border: 1px solid #e5e7eb;
        }
        
        .diary-card:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          transform: translateY(-2px);
        }
        
        .k-button-group .k-button.k-state-selected {
          background-color: #3b82f6;
          color: white;
        }
        
        .k-dateinput-wrap {
          border-radius: 6px;
        }
        
        .k-dropdown {
          border-radius: 6px;
        }
        
        /* 스크롤바 스타일 */
        .diary-card ::-webkit-scrollbar {
          height: 6px;
        }
        
        .diary-card ::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 3px;
        }
        
        .diary-card ::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        
        .diary-card ::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </>
  );
};