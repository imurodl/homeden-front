/**
 * ViewMessageModal
 * 생성된 맞춤 메시지를 표시하고 편집할 수 있는 모달 컴포넌트
 * 상담 후 메시지와 다음 방문 안내 메시지를 관리
 */
import React from 'react';
import { Dialog } from '@progress/kendo-react-dialogs';
import { Button } from '@progress/kendo-react-buttons';

const ViewMessageModal = ({
  isOpen,
  onClose,
  patient,
  consultation,
  editingMessages,
  handleEditMessage,
  handleSaveMessage,
  handleSendMessage
}) => {
  if (!isOpen) return null;

  return (
    <Dialog 
      title={
        <div style={{
          display: 'flex',
          alignItems: 'center',
          fontSize: '1.25rem',
          fontWeight: '700',
          color: '#111827'
        }}>
          {patient?.name}님을 위한 맞춤 메시지
        </div>
      }
      onClose={onClose}
      width={1000}
      height={800}
    >
      <div style={{ 
        padding: '24px', 
        backgroundColor: '#fafbfc'
      }}>
        <div style={{ maxWidth: '840px', margin: '0 auto' }}>
          {/* 상담 메시지 섹션 */}
          <div style={{ marginBottom: '32px' }}>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '24px',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px'
              }}>
                <h4 style={{
                  color: '#374151',
                  fontWeight: '700',
                  fontSize: '1.125rem',
                  margin: 0,
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  <i className="k-icon k-i-comment" style={{ marginRight: '8px', color: '#6366f1' }}></i>
                  상담 후 메시지
                </h4>
              </div>
              
              {/* 전송 이력 표시 */}
              {consultation?.happyCallSendStatus && (
                <div style={{
                  marginBottom: '16px',
                  padding: '12px 16px',
                  backgroundColor: consultation.happyCallSendStatus === 'sent' ? '#f0fdf4' : '#f3f4f6',
                  borderRadius: '8px',
                  border: '1px solid ' + (consultation.happyCallSendStatus === 'sent' ? '#bbf7d0' : '#e5e7eb'),
                  fontSize: '0.875rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {consultation.happyCallSendStatus === 'sent' ? (
                      <>
                        <i className="k-icon k-i-check-circle" style={{ color: '#22c55e' }}></i>
                        <span style={{ color: '#15803d', fontWeight: '600' }}>전송 완료</span>
                      </>
                    ) : (
                      <>
                        <i className="k-icon k-i-circle" style={{ color: '#9ca3af' }}></i>
                        <span style={{ color: '#6b7280', fontWeight: '600' }}>미전송</span>
                      </>
                    )}
                  </div>
                  {consultation.happyCallSentAt && (
                    <div style={{ marginTop: '8px', color: '#6b7280', paddingLeft: '24px' }}>
                      <div>전송 시간: {new Date(consultation.happyCallSentAt).toLocaleString('ko-KR')}</div>
                      {consultation.happyCallRecipientPhone && (
                        <div>수신 번호: {consultation.happyCallRecipientPhone}</div>
                      )}
                    </div>
                  )}
                </div>
              )}
              
              <div style={{ marginBottom: '20px' }}>
                <textarea
                  value={editingMessages.consultMessage}
                  onChange={(e) => handleEditMessage('consultMessage', e.target.value)}
                  rows={10}
                  style={{
                    width: '100%',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    padding: '12px 16px',
                    fontSize: '0.875rem',
                    backgroundColor: '#ffffff',
                    resize: 'vertical',
                    lineHeight: '1.6',
                    minHeight: '200px',
                    fontFamily: 'inherit',
                    outline: 'none',
                    transition: 'border-color 0.2s ease',
                    boxSizing: 'border-box',
                    whiteSpace: 'pre-wrap'
                  }}
                  placeholder="상담 후 전송할 메시지를 입력하세요"
                  onFocus={(e) => {
                    e.target.style.borderColor = '#6366f1';
                    e.target.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e5e7eb';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
              
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <Button
                  icon="save"
                  onClick={() => handleSaveMessage('consultMessage')}
                  style={{
                    backgroundColor: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '10px 20px',
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    transition: 'all 0.2s ease'
                  }}
                >
                  수정 저장
                </Button>
                <Button
                  icon="mail"
                  onClick={() => handleSendMessage('consultMessage')}
                  style={{
                    backgroundColor: '#6366f1',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '10px 20px',
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    transition: 'all 0.2s ease'
                  }}
                >
                  메시지 전송
                </Button>
              </div>
            </div>
          </div>

          {/* 다음 방문 메시지 섹션 */}
          <div>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '24px',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px'
              }}>
                <h4 style={{
                  color: '#374151',
                  fontWeight: '700',
                  fontSize: '1.125rem',
                  margin: 0,
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  <i className="k-icon k-i-calendar" style={{ marginRight: '8px', color: '#f59e0b' }}></i>
                  다음 방문 안내 메시지
                </h4>
              </div>
              
              {/* 전송 이력 표시 */}
              {consultation?.nextVisitSendStatus && (
                <div style={{
                  marginBottom: '16px',
                  padding: '12px 16px',
                  backgroundColor: consultation.nextVisitSendStatus === 'sent' ? '#fef3c7' : '#f3f4f6',
                  borderRadius: '8px',
                  border: '1px solid ' + (consultation.nextVisitSendStatus === 'sent' ? '#fde68a' : '#e5e7eb'),
                  fontSize: '0.875rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {consultation.nextVisitSendStatus === 'sent' ? (
                      <>
                        <i className="k-icon k-i-check-circle" style={{ color: '#f59e0b' }}></i>
                        <span style={{ color: '#d97706', fontWeight: '600' }}>전송 완료</span>
                      </>
                    ) : (
                      <>
                        <i className="k-icon k-i-circle" style={{ color: '#9ca3af' }}></i>
                        <span style={{ color: '#6b7280', fontWeight: '600' }}>미전송</span>
                      </>
                    )}
                  </div>
                  {consultation.nextVisitSentAt && (
                    <div style={{ marginTop: '8px', color: '#6b7280', paddingLeft: '24px' }}>
                      <div>전송 시간: {new Date(consultation.nextVisitSentAt).toLocaleString('ko-KR')}</div>
                      {consultation.nextVisitRecipientPhone && (
                        <div>수신 번호: {consultation.nextVisitRecipientPhone}</div>
                      )}
                    </div>
                  )}
                </div>
              )}
              
              <div style={{ marginBottom: '20px' }}>
                <textarea
                  value={editingMessages.nextVisitMessage}
                  onChange={(e) => handleEditMessage('nextVisitMessage', e.target.value)}
                  rows={10}
                  style={{
                    width: '100%',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    padding: '12px 16px',
                    fontSize: '0.875rem',
                    backgroundColor: '#ffffff',
                    resize: 'vertical',
                    lineHeight: '1.6',
                    minHeight: '200px',
                    fontFamily: 'inherit',
                    outline: 'none',
                    transition: 'border-color 0.2s ease',
                    boxSizing: 'border-box',
                    whiteSpace: 'pre-wrap'
                  }}
                  placeholder="다음 방문 안내 메시지를 입력하세요"
                  onFocus={(e) => {
                    e.target.style.borderColor = '#f59e0b';
                    e.target.style.boxShadow = '0 0 0 3px rgba(245, 158, 11, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e5e7eb';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
              
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <Button
                  icon="save"
                  onClick={() => handleSaveMessage('nextVisitMessage')}
                  style={{
                    backgroundColor: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '10px 20px',
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    transition: 'all 0.2s ease'
                  }}
                >
                  수정 저장
                </Button>
                <Button
                  icon="mail"
                  onClick={() => handleSendMessage('nextVisitMessage')}
                  style={{
                    backgroundColor: '#f59e0b',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '10px 20px',
                    fontSize: '0.875rem',
                    fontWeight: '600',
                    transition: 'all 0.2s ease'
                  }}
                >
                  메시지 전송
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* 모달 하단 버튼 */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px', 
        borderTop: '1px solid #e5e7eb',
        backgroundColor: '#ffffff'
      }}>
        <Button 
          onClick={onClose}
          style={{
            backgroundColor: '#f3f4f6',
            color: '#374151',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '10px 24px',
            fontSize: '0.875rem',
            fontWeight: '600',
            transition: 'all 0.2s ease'
          }}
        >
          닫기
        </Button>
      </div>
    </Dialog>
  );
};

export default ViewMessageModal;