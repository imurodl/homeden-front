import React, { useState } from 'react';
import { Window } from '@progress/kendo-react-dialogs';
import { Button } from '@progress/kendo-react-buttons';
import { TextArea, Input } from '@progress/kendo-react-inputs';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { TabStrip, TabStripTab } from '@progress/kendo-react-layout';

const MessageSendModal = ({ isOpen, onClose, selectedPatients }) => {
  const [selected, setSelected] = useState(0);
  const [messageContent, setMessageContent] = useState('');
  const [messageTitle, setMessageTitle] = useState('');
  const [messageType, setMessageType] = useState('SMS');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  
  const messageTypes = ['SMS', '카카오톡', '이메일'];
  
  const messageTemplates = [
    { id: 1, title: '정기검진 안내', content: '안녕하세요, {환자명}님. 정기 검진 시기가 되었습니다. 예약을 원하시면 연락 주세요.' },
    { id: 2, title: '치료 완료 안내', content: '{환자명}님, 치료가 완료되었습니다. 다음 방문일은 {날짜}입니다.' },
    { id: 3, title: '예약 확인', content: '{환자명}님의 예약이 {날짜} {시간}에 확정되었습니다.' },
    { id: 4, title: '생일 축하', content: '{환자명}님, 생일을 축하드립니다! 건강한 한 해 되세요.' }
  ];
  
  const handleTemplateSelect = (template) => {
    setMessageTitle(template.title);
    setMessageContent(template.content);
  };
  
  const handleGenerateAI = () => {
    setIsGeneratingAI(true);
    // AI 메시지 생성 시뮬레이션
    setTimeout(() => {
      setMessageContent(`안녕하세요, ${selectedPatients[0]?.name || '환자'}님.\n\n오랜만에 인사드립니다. 마지막 방문 이후 건강하게 지내고 계신가요?\n\n정기 검진을 통해 구강 건강을 미리 챙기시는 것이 중요합니다. 편하신 시간에 예약 도와드리겠습니다.\n\n감사합니다.`);
      setIsGeneratingAI(false);
    }, 1500);
  };
  
  const handleSend = () => {
    console.log('메시지 발송:', {
      type: messageType,
      title: messageTitle,
      content: messageContent,
      recipients: selectedPatients
    });
    alert('메시지 발송 기능은 추후 구현 예정입니다.');
    onClose();
  };

  return (
    <Window
      title="메시지 보내기"
      onClose={onClose}
      width={800}
      height={600}
      style={{
        borderRadius: '12px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
      }}
    >
      <div style={{ padding: '24px', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* 헤더 정보 */}
        <div style={{ 
          backgroundColor: '#f3f4f6', 
          borderRadius: '8px', 
          padding: '16px',
          marginBottom: '20px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: '600', color: '#111827' }}>
                선택된 환자: <span style={{ color: '#6366f1' }}>{selectedPatients.length}명</span>
              </h4>
              <p style={{ margin: '4px 0 0', fontSize: '0.875rem', color: '#6b7280' }}>
                {selectedPatients.slice(0, 3).map(p => p.name).join(', ')}
                {selectedPatients.length > 3 && ` 외 ${selectedPatients.length - 3}명`}
              </p>
            </div>
            <div>
              <label style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginRight: '8px' }}>
                발송 방법:
              </label>
              <DropDownList
                data={messageTypes}
                value={messageType}
                onChange={(e) => setMessageType(e.target.value)}
                style={{ width: '150px' }}
              />
            </div>
          </div>
        </div>
        
        {/* 탭 컨텐츠 */}
        <TabStrip 
          selected={selected} 
          onSelect={(e) => setSelected(e.selected)}
          style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
        >
          <TabStripTab title="템플릿 선택">
            <div style={{ padding: '20px' }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(2, 1fr)', 
                gap: '12px',
                marginBottom: '20px' 
              }}>
                {messageTemplates.map(template => (
                  <div
                    key={template.id}
                    onClick={() => handleTemplateSelect(template)}
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#6366f1';
                      e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#e5e7eb';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <h5 style={{ margin: '0 0 8px', fontSize: '0.875rem', fontWeight: '600', color: '#111827' }}>
                      {template.title}
                    </h5>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#6b7280', lineHeight: '1.5' }}>
                      {template.content}
                    </p>
                  </div>
                ))}
              </div>
              
              <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '20px' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '8px' }}>
                  메시지 제목
                </label>
                <Input
                  value={messageTitle}
                  onChange={(e) => setMessageTitle(e.target.value)}
                  placeholder="메시지 제목을 입력하세요"
                  style={{ width: '100%', marginBottom: '16px' }}
                />
                
                <label style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '8px' }}>
                  메시지 내용
                </label>
                <TextArea
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  placeholder="메시지 내용을 입력하세요"
                  rows={8}
                  style={{ width: '100%', resize: 'vertical' }}
                />
              </div>
            </div>
          </TabStripTab>
          
          <TabStripTab title="AI 메시지 생성">
            <div style={{ padding: '20px' }}>
              <div style={{ 
                backgroundColor: '#eff6ff', 
                borderRadius: '8px', 
                padding: '20px',
                marginBottom: '20px',
                textAlign: 'center'
              }}>
                <i className="k-icon k-i-lightbulb" style={{ fontSize: '48px', color: '#3b82f6', marginBottom: '16px', display: 'block' }}></i>
                <h4 style={{ margin: '0 0 8px', fontSize: '1.125rem', fontWeight: '600', color: '#1e40af' }}>
                  AI가 맞춤형 메시지를 생성합니다
                </h4>
                <p style={{ margin: '0 0 16px', fontSize: '0.875rem', color: '#3730a3' }}>
                  환자 정보를 기반으로 최적화된 메시지를 자동으로 생성합니다.
                </p>
                <Button
                  themeColor="primary"
                  onClick={handleGenerateAI}
                  disabled={isGeneratingAI}
                  style={{
                    backgroundColor: '#3b82f6',
                    padding: '10px 24px',
                    fontSize: '0.875rem',
                    fontWeight: '600'
                  }}
                >
                  {isGeneratingAI ? (
                    <>
                      <i className="k-icon k-i-loading" style={{ marginRight: '8px' }}></i>
                      생성 중...
                    </>
                  ) : (
                    <>
                      <i className="k-icon k-i-sparkles" style={{ marginRight: '8px' }}></i>
                      AI 메시지 생성
                    </>
                  )}
                </Button>
              </div>
              
              {messageContent && (
                <div>
                  <label style={{ fontSize: '0.875rem', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '8px' }}>
                    생성된 메시지
                  </label>
                  <TextArea
                    value={messageContent}
                    onChange={(e) => setMessageContent(e.target.value)}
                    rows={10}
                    style={{ width: '100%', resize: 'vertical' }}
                  />
                </div>
              )}
            </div>
          </TabStripTab>
        </TabStrip>
        
        {/* 하단 버튼 */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          borderTop: '1px solid #e5e7eb',
          paddingTop: '20px',
          marginTop: '20px'
        }}>
          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
            <i className="k-icon k-i-info-circle" style={{ marginRight: '6px', color: '#6366f1' }}></i>
            발송 전 메시지 내용을 확인해주세요.
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Button
              onClick={onClose}
              style={{
                backgroundColor: '#ffffff',
                color: '#374151',
                border: '1px solid #e5e7eb',
                padding: '8px 20px'
              }}
            >
              취소
            </Button>
            <Button
              themeColor="primary"
              onClick={handleSend}
              disabled={!messageContent}
              style={{
                backgroundColor: '#6366f1',
                padding: '8px 20px'
              }}
            >
              <i className="k-icon k-i-send" style={{ marginRight: '8px' }}></i>
              메시지 발송
            </Button>
          </div>
        </div>
      </div>
      
      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          
          .k-icon.k-i-loading {
            animation: spin 1s linear infinite;
          }
          
          .k-icon.k-i-sparkles::before {
            content: "✨";
            font-family: inherit;
          }
        `}
      </style>
    </Window>
  );
};

export default MessageSendModal;