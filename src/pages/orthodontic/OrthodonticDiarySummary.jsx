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
import { TextArea, Input } from "@progress/kendo-react-inputs";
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
  useOrthodonticDiaryImageStore
} from 'libs';

const OrthodonticDiarySummary = () => {
  const { diaryId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { selectHospital } = useSelectHospitalStore();
  const { loginInfo } = useLoginInfoStore();
  
  const [isLoading, setIsLoading] = useState(false);
  const [msg, setMsg] = useState({ visible: false });
  const [sendToPatient, setSendToPatient] = useState(false);
  const [allSessionData, setAllSessionData] = useState({});
  
  // sessionStorage에서 모든 데이터 불러오기
  useEffect(() => {
    const photosData = sessionStorage.getItem('orthodontic_diary_photos_meta');
    const checkupData = sessionStorage.getItem('orthodontic_diary_checkup');
    const compareData = sessionStorage.getItem('orthodontic_diary_compare');
    
    const sessionData = {
      photos: photosData ? JSON.parse(photosData) : null,
      checkup: checkupData ? JSON.parse(checkupData) : null,
      compare: compareData ? JSON.parse(compareData) : null
    };
    
    setAllSessionData(sessionData);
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
      { id: 4, type: '좌측면', typeKey: 'left_buccal' },
      { id: 5, type: '우측면', typeKey: 'right_buccal' },
      { id: 6, type: 'Panoramic', typeKey: 'panoramic' },
      { id: 7, type: 'Cephalometric', typeKey: 'cephalometric' }
    ],
    
    // 비용 정보
    paymentItems: [
      { id: 1, name: '12월비', amount: 100000 },
      { id: 2, name: '클리피씨 환급', amount: 200000 }
    ],
    additionalCostItems: [
      { id: 3, name: '클리피씨', amount: 100000 },
      { id: 4, name: '스케일링', amount: 200000 }
    ],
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
      setFormData(prev => ({
        ...prev,
        // 환자 정보 업데이트
        patientInfo: allSessionData.patient ? {
          id: allSessionData.patient.patient_id,
          name: allSessionData.patient.child_name || allSessionData.patient.patient_name || "홍길동",
          parentName: allSessionData.patient.parent_name,
          treatmentDate: new Date().toLocaleDateString('ko-KR').replace(/\. /g, '.').replace(/\.$/, '').substring(2),
          round: prev.patientInfo.round
        } : prev.patientInfo,
        // sessionStorage에서 가져온 데이터로 업데이트
        allPhotos: allSessionData.photos?.photos || [],
        checkupResult: allSessionData.checkup?.checkupResult || {},
        aiReport: allSessionData.checkup?.aiReport || {},
        treatmentPlan: allSessionData.checkup?.treatmentPlan || [],
        comparisonComment: allSessionData.compare?.comment || prev.comparisonComment,
        comparisons: allSessionData.compare?.comparisons || [],
        selectedPreviousDiaryId: allSessionData.compare?.selectedPreviousDiaryId || null,
        comparedImageTypes: allSessionData.compare?.comparisons?.map(c => c.type) || []
      }));
    }
  }, [allSessionData]);
  
  // 저장 핸들러
  const handleSave = async () => {
    try {
      setIsLoading(true);
      
      // 모든 데이터 통합
      const finalData = {
        diaryId,
        patientInfo: formData.patientInfo,
        photos: allSessionData.photos?.photos || [],
        checkupResult: allSessionData.checkup?.checkupResult || {},
        aiReport: allSessionData.checkup?.aiReport || {},
        treatmentPlan: allSessionData.checkup?.treatmentPlan || [],
        comparisonData: {
          comment: allSessionData.compare?.comment || '',
          comparisons: allSessionData.compare?.comparisons || [],
          selectedPreviousDiaryId: allSessionData.compare?.selectedPreviousDiaryId || null
        },
        paymentItems: formData.paymentItems,
        additionalCostItems: formData.additionalCostItems,
        roundMemo: formData.roundMemo,
        sendToPatient,
        createdAt: new Date().toISOString()
      };
      
      // API 호출 로직 (임시)
      console.log('교정일기 최종 저장 데이터:', finalData);
      
      // 성공 시 sessionStorage 삭제
      sessionStorage.removeItem('orthodontic_diary_photos_meta');
      sessionStorage.removeItem('orthodontic_diary_checkup');
      sessionStorage.removeItem('orthodontic_diary_compare');
      sessionStorage.removeItem('orthodontic_diary_patient');
      
      // 성공 메시지
      setMsg({
        visible: true,
        title: '성공',
        message: '교정일기가 성공적으로 저장되었습니다.',
        type: 'success',
        onOk: () => {
          // 환자 ID를 가져와서 대시보드로 이동
          const patientId = formData.patientInfo?.id || location.state?.patientId || '1';
          navigate(`/main/orthodontic-diary-dashboard/${patientId}`);
        }
      });
    } catch (error) {
      console.error('교정일기 저장 실패:', error);
      setMsg({
        visible: true,
        title: '오류',
        message: '교정일기 저장에 실패했습니다.',
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  
  // 납입금액 추가
  const handleAddPaymentItem = () => {
    if (newPaymentItem.name && newPaymentItem.amount) {
      const newItem = {
        id: Date.now(),
        name: newPaymentItem.name,
        amount: parseInt(newPaymentItem.amount.replace(/,/g, '')) || 0
      };
      setFormData(prev => ({
        ...prev,
        paymentItems: [...prev.paymentItems, newItem]
      }));
      setNewPaymentItem({ name: '', amount: '' });
      setShowPaymentModal(false);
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
        amount: parseInt(newAdditionalCostItem.amount.replace(/,/g, '')) || 0
      };
      setFormData(prev => ({
        ...prev,
        additionalCostItems: [...prev.additionalCostItems, newItem]
      }));
      setNewAdditionalCostItem({ name: '', amount: '' });
      setShowAdditionalCostModal(false);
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
            diaryData={formData}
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
                {/* 비교된 사진들을 동적으로 표시 */}
                {formData.comparedImageTypes.length > 0 ? (
                  formData.comparedImageTypes.map((imageType, index) => (
                    <div key={imageType} style={{ marginBottom: '24px' }}>
                      <h3 style={{ 
                        fontSize: '16px',
                        fontWeight: '600',
                        marginBottom: '16px',
                        color: '#111827'
                      }}>
                        {formData.allImages.find(img => img.typeKey === imageType)?.type || imageType}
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
                        color: '#6b7280',
                        textAlign: 'center'
                      }}>
                        현재
                      </div>
                      <div style={{ 
                        aspectRatio: '4/3',
                        backgroundColor: '#fef3c7',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '14px',
                        color: '#78350f',
                        border: '1px solid #fde68a'
                      }}>
                        이미지<br/>(4:3)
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
                        과거
                      </div>
                      <div style={{ 
                        aspectRatio: '4/3',
                        backgroundColor: '#fef3c7',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '14px',
                        color: '#78350f',
                        border: '1px solid #fde68a'
                      }}>
                        이미지<br/>(4:3)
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
                      {formData.comparisonComment || '코멘트 텍스트가 여기에 표시됩니다.'}
                    </p>
                  </div>
                    </div>
                  ))
                ) : (
                  // 비교된 사진이 없는 경우 기본 표시
                  <div style={{ marginBottom: '24px' }}>
                    <h3 style={{ 
                      fontSize: '16px',
                      fontWeight: '600',
                      marginBottom: '16px',
                      color: '#111827'
                    }}>
                      상악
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
                          color: '#6b7280',
                          textAlign: 'center'
                        }}>
                          현재
                        </div>
                        <div style={{ 
                          aspectRatio: '4/3',
                          backgroundColor: '#fef3c7',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '14px',
                          color: '#78350f',
                          border: '1px solid #fde68a'
                        }}>
                          이미지<br/>(4:3)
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
                          과거
                        </div>
                        <div style={{ 
                          aspectRatio: '4/3',
                          backgroundColor: '#fef3c7',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '14px',
                          color: '#78350f',
                          border: '1px solid #fde68a'
                        }}>
                          이미지<br/>(4:3)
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
                        {formData.comparisonComment || '코멘트 텍스트가 여기에 표시됩니다.'}
                      </p>
                    </div>
                  </div>
                )}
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
                  {/* 비교되지 않은 사진들만 표시 */}
                  {formData.allImages
                    .filter(image => !formData.comparedImageTypes.includes(image.typeKey))
                    .map((image) => (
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
                      {/* 이미지 placeholder */}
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
                        이미지
                      </div>
                      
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
                
                {/* 안내 메시지 */}
                {formData.comparedImageTypes.length > 0 && (
                  <div style={{
                    marginTop: '16px',
                    padding: '12px',
                    backgroundColor: '#fef3c7',
                    borderRadius: '8px',
                    fontSize: '13px',
                    color: '#92400e',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <span style={{ fontSize: '16px' }}>📸</span>
                    비교 분석에 사용된 {formData.comparedImageTypes.map(type => 
                      formData.allImages.find(img => img.typeKey === type)?.type
                    ).filter(Boolean).join(', ')} 사진은 상단에 표시됩니다.
                  </div>
                )}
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
                {/* 헤더 */}
                <div style={{ 
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: '12px',
                  paddingBottom: '8px',
                  borderBottom: '1px solid #e5e7eb',
                  flexWrap: 'wrap',
                  gap: '8px'
                }}>
                  <span style={{ 
                    fontSize: '13px',
                    fontWeight: '600',
                    color: '#6b7280',
                    flex: '1 1 auto',
                    minWidth: '80px'
                  }}>
                    항목명
                  </span>
                  <span style={{ 
                    fontSize: '13px',
                    fontWeight: '600',
                    color: '#6b7280',
                    width: '100px',
                    textAlign: 'right',
                    marginRight: '16px',
                    flexShrink: 0
                  }}>
                    금액
                  </span>
                  <Button
                    fillMode="flat"
                    themeColor="primary"
                    size="small"
                    icon="plus"
                    style={{ padding: '4px 12px', flexShrink: 0 }}
                    onClick={() => setShowPaymentModal(true)}
                  >
                    수납추가
                  </Button>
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
                {/* 헤더 */}
                <div style={{ 
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: '12px',
                  paddingBottom: '8px',
                  borderBottom: '1px solid #e5e7eb',
                  flexWrap: 'wrap',
                  gap: '8px'
                }}>
                  <span style={{ 
                    fontSize: '13px',
                    fontWeight: '600',
                    color: '#6b7280',
                    flex: '1 1 auto',
                    minWidth: '80px'
                  }}>
                    항목명
                  </span>
                  <span style={{ 
                    fontSize: '13px',
                    fontWeight: '600',
                    color: '#6b7280',
                    width: '100px',
                    textAlign: 'right',
                    marginRight: '16px',
                    flexShrink: 0
                  }}>
                    금액
                  </span>
                  <Button
                    fillMode="flat"
                    themeColor="primary"
                    size="small"
                    icon="plus"
                    style={{ padding: '4px 12px', flexShrink: 0 }}
                    onClick={() => setShowAdditionalCostModal(true)}
                  >
                    추가비용
                  </Button>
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