/**
 * ConsultationHistoryTable
 * 상담 기록 내역을 표시하는 테이블 컴포넌트
 * 상담 목록을 카드 형태로 표시하며 각 상담에 대한 수정, 삭제, 메시지 관리 기능 제공
 */
import React from 'react';
import { Card, CardBody } from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { SvgIcon } from '@progress/kendo-react-common';
import { userIcon } from '@progress/kendo-svg-icons';
import { ClipboardListIcon } from 'components/icons/Icons';
import { styles } from 'styles/consultationDetail.styles';

// 날짜 형식화 함수
const formatDate = (date) => {
  if (!date) return '';
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return '';
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(dateObj);
  } catch (error) {
    return '';
  }
};

// 금액 형식화 함수
const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '0원';
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW'
  }).format(amount);
};

const ConsultationHistoryTable = ({ 
  consultations, 
  patient,
  onEdit,
  onDelete,
  onCreateMessage,
  onViewMessage,
  onAddNew
}) => {
  return (
    <Card style={styles.card}>
      <div style={styles.cardHeader}>
        <div className="d-flex justify-content-between align-items-center">
          <h3 style={styles.cardTitle}>
            <ClipboardListIcon size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> 상담 기록 내역
          </h3>
          <Button
            themeColor="primary"
            icon="plus"
            onClick={onAddNew}
            style={{
              padding: '8px 16px',
              fontSize: '0.875rem',
              fontWeight: '600'
            }}
          >
            새 상담 추가
          </Button>
        </div>
      </div>
      <CardBody style={{ padding: '12px' }}>
        {consultations.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '32px 16px',
            backgroundColor: '#fafafa',
            borderRadius: '6px'
          }}>
            <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>아직 상담 기록이 없습니다</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {consultations.map((consultation) => {
              // 환자 나이 계산
              const patientAge = patient?.birthday ? 
                new Date().getFullYear() - new Date(patient.birthday).getFullYear() : 0;
              const isChild = patientAge < 13;
              const isElderly = patientAge >= 65;
              
              // 성별과 나이에 따른 아이콘 및 색상 결정
              let profileIcon = 'k-i-user';
              let profileColor = '#3b82f6';
              
              if (patient?.gender === 1) { // 남성
                if (isChild) {
                  profileIcon = 'k-i-user'; // 아이는 기본 아이콘 사용
                  profileColor = '#60a5fa'; // 밝은 파란색
                } else if (isElderly) {
                  profileIcon = 'k-i-user-male'; // 노인 남성
                  profileColor = '#6b7280'; // 회색
                } else {
                  profileIcon = 'k-i-user-male'; // 성인 남성
                  profileColor = '#3b82f6'; // 파란색
                }
              } else { // 여성
                if (isChild) {
                  profileIcon = 'k-i-user'; // 아이는 기본 아이콘 사용
                  profileColor = '#f472b6'; // 밝은 분홍색
                } else if (isElderly) {
                  profileIcon = 'k-i-user-female'; // 노인 여성
                  profileColor = '#9ca3af'; // 연한 회색
                } else {
                  profileIcon = 'k-i-user-female'; // 성인 여성
                  profileColor = '#ec4899'; // 분홍색
                }
              }
              
              // 상담 결과에 따른 색상 결정
              const consultResultText = consultation.consultResult === 1 ? '전체동의' :
                                      consultation.consultResult === 2 ? '부분동의' : '미동의';
              const borderColor = consultation.consultResult === 1 ? '#10b981' :
                                consultation.consultResult === 2 ? '#f59e0b' : '#ef4444';
              
              return (
                <Card 
                  key={consultation.id} 
                  style={{ 
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                    borderLeft: `4px solid ${borderColor}`,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <CardBody style={{ padding: '20px' }}>
                    <div style={{ 
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '20px',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%'
                    }}>
                      {/* 상담 기본 정보 */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '0 0 auto', minWidth: '250px' }}>
                        <div style={{ 
                          width: '48px', 
                          height: '48px', 
                          backgroundColor: patient?.gender === 1 ? '#3b82f6' : '#ec4899',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          position: 'relative'
                        }}>
                          <SvgIcon 
                            icon={userIcon} 
                            size="large" 
                            style={{ color: '#ffffff' }}
                          />
                          {isChild && (
                            <span style={{
                              position: 'absolute',
                              bottom: '-2px',
                              right: '-2px',
                              fontSize: '10px',
                              backgroundColor: '#fbbf24',
                              color: '#78350f',
                              borderRadius: '50%',
                              width: '16px',
                              height: '16px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 'bold',
                              border: '2px solid white'
                            }}>
                              {patientAge}
                            </span>
                          )}
                        </div>
                        <div style={{ flex: '1' }}>
                          <h3 style={{ 
                            fontSize: '18px', 
                            fontWeight: '600',
                            color: '#111827',
                            marginBottom: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '8px'
                          }}>
                            <span>{formatDate(consultation.created)}</span>
                            <span style={{ 
                              padding: '4px 12px',
                              borderRadius: '6px',
                              fontSize: '12px',
                              fontWeight: '600',
                              backgroundColor: 
                                consultation.consultResult === 1 ? '#d1fae5' :
                                consultation.consultResult === 2 ? '#fed7aa' : '#fee2e2',
                              color: 
                                consultation.consultResult === 1 ? '#065f46' :
                                consultation.consultResult === 2 ? '#92400e' : '#991b1b'
                            }}>
                              {consultResultText}
                            </span>
                          </h3>
                        </div>
                      </div>

                      {/* 진단원장 */}
                      <div style={{ flex: '0 0 auto', minWidth: '120px' }}>
                        <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>진단원장</p>
                        <p style={{ fontSize: '14px', color: '#374151', fontWeight: '600' }}>
                          {consultation.diagnosisDentistName || '-'}
                        </p>
                      </div>

                      {/* 상담사 */}
                      <div style={{ flex: '0 0 auto', minWidth: '100px' }}>
                        <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>상담사</p>
                        <p style={{ fontSize: '14px', color: '#374151' }}>
                          {consultation.consultantName || '-'}
                        </p>
                      </div>

                      {/* 진단금액 */}
                      <div style={{ flex: '0 0 auto', minWidth: '120px' }}>
                        <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>진단금액</p>
                        <p style={{ fontSize: '14px', color: '#374151', fontWeight: '600' }}>
                          {formatCurrency(consultation.diagnosisAmount)}
                        </p>
                      </div>

                      {/* 동의금액 */}
                      <div style={{ flex: '0 0 auto', minWidth: '120px' }}>
                        <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>동의금액</p>
                        <p style={{ fontSize: '14px', color: consultation.agreedAmount > 0 ? '#10b981' : '#6b7280', fontWeight: '600' }}>
                          {formatCurrency(consultation.agreedAmount)}
                        </p>
                      </div>

                      {/* 액션 버튼들 */}
                      <div style={{ flex: '0 0 auto', display: 'flex', gap: '8px' }}>
                        <Button 
                          size="small"
                          look="flat"
                          themeColor="info"
                          style={{
                            padding: '6px 12px',
                            fontSize: '0.75rem'
                          }}
                          onClick={() => onEdit(consultation.id)}
                        >
                          수정
                        </Button>
                        <Button 
                          size="small"
                          look="flat"
                          themeColor="error"
                          style={{
                            padding: '6px 12px',
                            fontSize: '0.75rem'
                          }}
                          onClick={() => onDelete(consultation.id)}
                        >
                          삭제
                        </Button>
                        {/* 메시지 존재 여부에 따라 조건부 버튼 표시 */}
                        {(consultation.nextVisitMessage || consultation.happyCallMessage) ? (
                          // 메시지가 있으면 "메시지 보기"와 "재생성" 버튼 표시
                          <>
                            <Button 
                              size="small"
                              look="flat"
                              themeColor="primary"
                              style={{
                                padding: '6px 12px',
                                fontSize: '0.75rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '4px'
                              }}
                              onClick={() => onViewMessage(consultation.id)}
                            >
                              메시지 보기
                            </Button>
                            <Button 
                              size="small"
                              look="flat"
                              themeColor="warning"
                              icon="refresh"
                              style={{
                                padding: '6px 12px',
                                fontSize: '0.75rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '4px'
                              }}
                              onClick={() => onCreateMessage(consultation.id)}
                              title="메시지 재생성"
                            >
                              재생성
                            </Button>
                          </>
                        ) : (
                          // 메시지가 없으면 "맞춤 메시지 생성" 버튼만 표시
                          <Button 
                            size="small"
                            look="flat"
                            themeColor="success"
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.75rem',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px'
                            }}
                            onClick={() => onCreateMessage(consultation.id)}
                          >
                            맞춤 메시지 생성
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    {/* 상담 메모 및 발송 내역 섹션 */}
                    {(consultation.consultMemo || consultation.happyCallSendStatus || consultation.nextVisitSendStatus) && (
                      <div style={{ marginTop: '16px', display: 'flex', gap: '16px' }}>
                        {/* 상담 메모 - 왼쪽 50% */}
                        <div style={{ flex: '1' }}>
                          <div style={{ 
                            padding: '12px',
                            backgroundColor: '#f9fafb',
                            borderRadius: '6px',
                            height: '100%'
                          }}>
                            <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>상담 메모</p>
                            <p style={{ fontSize: '14px', color: '#374151', margin: 0 }}>
                              {consultation.consultMemo || '메모 없음'}
                            </p>
                          </div>
                        </div>
                        
                        {/* 발송 내역 - 오른쪽 50% */}
                        <div style={{ flex: '1' }}>
                          <div style={{ 
                            padding: '12px',
                            backgroundColor: '#f0f9ff',
                            borderRadius: '6px',
                            height: '100%'
                          }}>
                            <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>메시지 발송 내역</p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {/* 상담 후 메시지 */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                {consultation.happyCallSendStatus === 'sent' ? (
                                  <>
                                    <i className="k-icon k-i-check-circle" style={{ color: '#22c55e', fontSize: '14px' }}></i>
                                    <span style={{ fontSize: '13px', color: '#374151' }}>상담 후 메시지</span>
                                    <span style={{ fontSize: '12px', color: '#22c55e', marginLeft: 'auto' }}>
                                      전송 완료 ({new Date(consultation.happyCallSentAt).toLocaleDateString('ko-KR')})
                                    </span>
                                  </>
                                ) : consultation.happyCallMessage ? (
                                  <>
                                    <i className="k-icon k-i-warning-circle" style={{ color: '#f59e0b', fontSize: '14px' }}></i>
                                    <span style={{ fontSize: '13px', color: '#374151' }}>상담 후 메시지</span>
                                    <span style={{ fontSize: '12px', color: '#f59e0b', marginLeft: 'auto' }}>
                                      미발송
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <i className="k-icon k-i-info-circle" style={{ color: '#6b7280', fontSize: '14px' }}></i>
                                    <span style={{ fontSize: '13px', color: '#374151' }}>상담 후 메시지</span>
                                    <span style={{ fontSize: '12px', color: '#6b7280', marginLeft: 'auto' }}>
                                      메시지를 생성해주세요
                                    </span>
                                  </>
                                )}
                              </div>
                              {/* 다음 방문 안내 */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                {consultation.nextVisitSendStatus === 'sent' ? (
                                  <>
                                    <i className="k-icon k-i-check-circle" style={{ color: '#22c55e', fontSize: '14px' }}></i>
                                    <span style={{ fontSize: '13px', color: '#374151' }}>다음 방문 안내</span>
                                    <span style={{ fontSize: '12px', color: '#22c55e', marginLeft: 'auto' }}>
                                      전송 완료 ({new Date(consultation.nextVisitSentAt).toLocaleDateString('ko-KR')})
                                    </span>
                                  </>
                                ) : consultation.nextVisitMessage ? (
                                  <>
                                    <i className="k-icon k-i-warning-circle" style={{ color: '#f59e0b', fontSize: '14px' }}></i>
                                    <span style={{ fontSize: '13px', color: '#374151' }}>다음 방문 안내</span>
                                    <span style={{ fontSize: '12px', color: '#f59e0b', marginLeft: 'auto' }}>
                                      미발송
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <i className="k-icon k-i-info-circle" style={{ color: '#6b7280', fontSize: '14px' }}></i>
                                    <span style={{ fontSize: '13px', color: '#374151' }}>다음 방문 안내</span>
                                    <span style={{ fontSize: '12px', color: '#6b7280', marginLeft: 'auto' }}>
                                      메시지를 생성해주세요
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardBody>
                </Card>
              );
            })}
          </div>
        )}
      </CardBody>
    </Card>
  );
};

export default ConsultationHistoryTable;