/**
 * OrthodonticDiaryView
 *-------------------------------------------------------------------------------------------
 * 교정일기 상세 보기 페이지
 * 저장된 교정일기의 내용을 읽기 전용으로 표시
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
  const { selectHospital } = useSelectHospitalStore();
  const { loginInfo } = useLoginInfoStore();
  
  const [msg, setMsg] = useState({ visible: false });
  
  // 교정일기 데이터 조회
  const { data: diaryData, isLoading } = useGet(
    `/v1/dentist/orthodontic-diary/${diaryId}`,
    [`getOrthodonticDiary`, diaryId],
    0, true, false
  );

  // 더미 데이터 (실제로는 API 응답으로 받아올 데이터)
  const [viewData, setViewData] = useState({
    patientInfo: {
      id: '1',
      name: "홍길동",
      birthdate: "99.04.01",
      treatmentStartDate: "25.06.10",
      round: 3
    },
    status: '전송완료',
    createdDate: '2025.06.15',
    sentToPatient: true,
    
    // 비교된 이미지들
    comparedImages: [
      {
        type: 'upper_occlusal',
        label: '상악',
        currentImage: '/path/to/current/upper.jpg',
        previousImage: '/path/to/previous/upper.jpg',
        comment: '치아 배열이 많이 개선되었습니다. 특히 전치부의 정렬이 눈에 띄게 좋아졌습니다.'
      },
      {
        type: 'lower_occlusal',
        label: '하악',
        currentImage: '/path/to/current/lower.jpg',
        previousImage: '/path/to/previous/lower.jpg',
        comment: '하악 전치부의 총생이 해소되고 있으며, 치열궁의 형태가 안정화되고 있습니다.'
      }
    ],
    
    // 나머지 이미지들
    otherImages: [
      { type: 'frontal', label: '정면' },
      { type: 'left_buccal', label: '좌측면' },
      { type: 'right_buccal', label: '우측면' },
      { type: 'panoramic', label: 'Panoramic' },
      { type: 'cephalometric', label: 'Cephalometric' }
    ],
    
    // 비용 정보
    paymentItems: [
      { id: 1, name: '6월 월비', amount: 100000 },
      { id: 2, name: '클리피씨 환급', amount: -200000 }
    ],
    additionalCostItems: [
      { id: 3, name: '스케일링', amount: 50000 },
      { id: 4, name: '부가장치', amount: 100000 }
    ],
    
    // 회차 메모
    roundMemo: '이번 회차에서는 상악 전치부의 배열이 크게 개선되었습니다. 환자분의 구강 위생 관리도 매우 양호합니다. 다음 내원시에는 하악 구치부 조정을 진행할 예정입니다.'
  });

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
    const patientId = viewData.patientInfo?.id || '1';
    navigate(`/main/orthodontic-diary-dashboard/${patientId}`);
  };

  if (isLoading) return <FullLoading />;
  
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
                            이전 ({viewData.patientInfo.round - 1}회차)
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
                    <div style={{ 
                      backgroundColor: '#f3f4f6',
                      borderRadius: '8px',
                      padding: '12px'
                    }}>
                      {viewData.paymentItems.length > 0 ? (
                        <>
                          {viewData.paymentItems.map((item) => (
                            <div key={item.id} style={{ 
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              marginBottom: item === viewData.paymentItems[viewData.paymentItems.length - 1] ? 0 : '8px',
                              backgroundColor: '#ffffff',
                              borderRadius: '6px',
                              padding: '8px 12px'
                            }}>
                              <span style={{ fontSize: '14px', color: '#374151' }}>{item.name}</span>
                              <span style={{ 
                                fontSize: '14px', 
                                fontWeight: '600',
                                color: item.amount < 0 ? '#ef4444' : '#374151'
                              }}>
                                {item.amount < 0 ? '-' : ''}{Math.abs(item.amount).toLocaleString()}원
                              </span>
                            </div>
                          ))}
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
                        <div style={{ textAlign: 'center', color: '#9ca3af', fontSize: '14px', padding: '20px' }}>
                          납입 내역이 없습니다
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
                    <div style={{ 
                      backgroundColor: '#f3f4f6',
                      borderRadius: '8px',
                      padding: '12px'
                    }}>
                      {viewData.additionalCostItems.length > 0 ? (
                        <>
                          {viewData.additionalCostItems.map((item) => (
                            <div key={item.id} style={{ 
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              marginBottom: item === viewData.additionalCostItems[viewData.additionalCostItems.length - 1] ? 0 : '8px',
                              backgroundColor: '#ffffff',
                              borderRadius: '6px',
                              padding: '8px 12px'
                            }}>
                              <span style={{ fontSize: '14px', color: '#374151' }}>{item.name}</span>
                              <span style={{ fontSize: '14px', fontWeight: '600' }}>
                                {item.amount.toLocaleString()}원
                              </span>
                            </div>
                          ))}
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
                        <div style={{ textAlign: 'center', color: '#9ca3af', fontSize: '14px', padding: '20px' }}>
                          추가 비용이 없습니다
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