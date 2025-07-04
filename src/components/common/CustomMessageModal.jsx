import React, { useState } from 'react';
import { Button } from '@progress/kendo-react-buttons';
import { Input } from '@progress/kendo-react-inputs';
import { TextArea } from '@progress/kendo-react-inputs';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { DatePicker, TimePicker } from '@progress/kendo-react-dateinputs';
import { Loader } from '@progress/kendo-react-indicators';

const CustomMessageModal = ({
  isOpen,
  onClose,
  patient,
  messageStep,
  setMessageStep,
  messageData,
  handleMessageDataChange,
  generateCustomMessage,
  selectedTemplate,
  setSelectedTemplate,
  messageTemplates,
  generatedMessage,
  setGeneratedMessage
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  
  // 디버깅용 - patient 데이터 확인
  console.log('CustomMessageModal patient data:', patient);
  console.log('Patient answers:', patient?.answers);
  
  if (!isOpen) return null;

  const handleArrayFieldChange = (field, value, checked) => {
    const currentArray = messageData[field] || [];
    const newArray = checked 
      ? [...currentArray, value]
      : currentArray.filter(item => item !== value);
    handleMessageDataChange(field, newArray);
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(75, 85, 99, 0.75)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '24px',
        maxWidth: '56rem',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        margin: '16px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <h2 style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#111827'
          }}>
            🎯 맞춤 메시지 생성 - {patient?.patientName || patient?.name || patient?.userName || patient?.patient_name || '환자'}님
          </h2>
          <button
            onClick={onClose}
            style={{
              color: '#6B7280',
              fontSize: '24px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px'
            }}
            onMouseEnter={(e) => e.target.style.color = '#374151'}
            onMouseLeave={(e) => e.target.style.color = '#6B7280'}
          >
            ✕
          </button>
        </div>

        {/* 진행 단계 표시 */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <StepIndicator step={1} currentStep={messageStep} label="성향 분석" />
            <StepLine active={messageStep >= 2} />
            <StepIndicator step={2} currentStep={messageStep} label="관심사 설정" />
            <StepLine active={messageStep >= 3} />
            <StepIndicator step={3} currentStep={messageStep} label="치료 정보" />
            <StepLine active={messageStep >= 4} />
            <StepIndicator step={4} currentStep={messageStep} label="메시지 생성" />
          </div>
        </div>

        {/* 환자 정보 요약 (모든 단계에서 표시) */}
        {patient && (
          <div style={{
            backgroundColor: '#F9FAFB',
            padding: '16px',
            borderRadius: '8px',
            marginBottom: '24px'
          }}>
            <h3 style={{ fontWeight: '600', marginBottom: '8px', color: '#111827', fontSize: '14px' }}>
              📋 환자 정보 요약
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', fontSize: '13px', color: '#6B7280' }}>
              <div><strong>내원 목적:</strong> {
                (() => {
                  const answer = patient?.answers?.find(a => a.id === 'q11')?.answer;
                  return Array.isArray(answer) ? answer.join(', ') : answer || '정보 없음';
                })()
              }</div>
              <div><strong>불편 부위:</strong> {
                (() => {
                  const answer = patient?.answers?.find(a => a.id === 'q12')?.answer;
                  return Array.isArray(answer) ? answer.join(', ') : answer || '정보 없음';
                })()
              }</div>
              <div><strong>내원 경로:</strong> {
                (() => {
                  const answer = patient?.answers?.find(a => a.id === 'q13')?.answer;
                  return Array.isArray(answer) ? answer.join(', ') : answer || '정보 없음';
                })()
              }</div>
              {(patient.consultResult === 3 && patient.consultMemo) && (
                <div style={{ gridColumn: 'span 2' }}>
                  <strong>미동의 사유:</strong> {patient.consultMemo}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 1단계: 환자 성향 분석 */}
        {messageStep === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#111827' }}>🧠 환자 성향 분석</h3>
            
            {/* AI 모델 선택 */}
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#111827' }}>
                🤖 AI 모델 선택
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { 
                    value: 'claude', 
                    label: 'Claude 4 Sonnet', 
                    desc: '최신 모델, 뛰어난 추론 능력과 자연스러운 한국어 표현',
                    recommended: true 
                  }
                ].map(option => (
                  <label key={option.value} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    padding: '12px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: messageData.ai_model === option.value ? '#F3F4F6' : 'white',
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = messageData.ai_model === option.value ? '#F3F4F6' : 'white'}
                  >
                    <input
                      type="radio"
                      name="ai_model"
                      value={option.value}
                      checked={messageData.ai_model === option.value}
                      onChange={(e) => handleMessageDataChange('ai_model', e.target.value)}
                      style={{ marginTop: '4px', marginRight: '12px' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '500', color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {option.label}
                        {option.recommended && (
                          <span style={{
                            backgroundColor: '#DBEAFE',
                            color: '#1E40AF',
                            fontSize: '11px',
                            padding: '2px 8px',
                            borderRadius: '12px',
                            fontWeight: '500'
                          }}>
                            추천
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '13px', color: '#6B7280', marginTop: '4px' }}>{option.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* 성격 유형 */}
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#111827' }}>
                성격 유형
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { value: 'internal', label: '내향형', desc: '신중하고 차분한 성격, 깊이 있는 설명 선호' },
                  { value: 'external', label: '외향형', desc: '활발하고 사교적인 성격, 친근한 소통 선호' },
                  { value: 'quick_decision', label: '빠른결정형', desc: '즉석에서 결정하는 성격, 간결한 정보 선호' }
                ].map(option => (
                  <label key={option.value} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    padding: '12px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: messageData.personality_type === option.value ? '#F3F4F6' : 'white'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = messageData.personality_type === option.value ? '#F3F4F6' : 'white'}
                  >
                    <input
                      type="radio"
                      name="personality_type"
                      value={option.value}
                      checked={messageData.personality_type === option.value}
                      onChange={(e) => handleMessageDataChange('personality_type', e.target.value)}
                      style={{ marginTop: '4px', marginRight: '12px' }}
                    />
                    <div>
                      <div style={{ fontWeight: '500', color: '#111827' }}>{option.label}</div>
                      <div style={{ fontSize: '13px', color: '#6B7280' }}>{option.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* 정보 선호도 */}
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#111827' }}>
                정보 전달 선호도
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { value: 'simple', label: '간단 설명', desc: '핵심만 간결하게, 요점 위주' },
                  { value: 'detailed', label: '상세 설명', desc: '자세한 정보 제공, 배경 설명 포함' },
                  { value: 'visual', label: '시각 자료', desc: '이미지나 도표 활용한 설명' }
                ].map(option => (
                  <label key={option.value} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    padding: '12px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: messageData.information_preference === option.value ? '#F3F4F6' : 'white'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = messageData.information_preference === option.value ? '#F3F4F6' : 'white'}
                  >
                    <input
                      type="radio"
                      name="information_preference"
                      value={option.value}
                      checked={messageData.information_preference === option.value}
                      onChange={(e) => handleMessageDataChange('information_preference', e.target.value)}
                      style={{ marginTop: '4px', marginRight: '12px' }}
                    />
                    <div>
                      <div style={{ fontWeight: '500', color: '#111827' }}>{option.label}</div>
                      <div style={{ fontSize: '13px', color: '#6B7280' }}>{option.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* 소통 스타일 */}
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#111827' }}>
                선호하는 소통 스타일
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { value: 'formal', label: '공식적', desc: '격식 있는 존댓말, 정중한 표현' },
                  { value: 'friendly', label: '친근함', desc: '따뜻하고 친근한 톤, 편안한 분위기' },
                  { value: 'professional', label: '전문적', desc: '의료진다운 전문성, 신뢰감 있는 톤' }
                ].map(option => (
                  <label key={option.value} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    padding: '12px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: messageData.communication_style === option.value ? '#F3F4F6' : 'white'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = messageData.communication_style === option.value ? '#F3F4F6' : 'white'}
                  >
                    <input
                      type="radio"
                      name="communication_style"
                      value={option.value}
                      checked={messageData.communication_style === option.value}
                      onChange={(e) => handleMessageDataChange('communication_style', e.target.value)}
                      style={{ marginTop: '4px', marginRight: '12px' }}
                    />
                    <div>
                      <div style={{ fontWeight: '500', color: '#111827' }}>{option.label}</div>
                      <div style={{ fontSize: '13px', color: '#6B7280' }}>{option.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2단계: 관심사 및 우려사항 */}
        {messageStep === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#111827' }}>🎯 관심사 및 우려사항 설정</h3>
            
            {/* 우선 관심사 */}
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#111827' }}>
                우선 관심사 (복수 선택 가능)
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                {[
                  { value: '비용 부담', icon: '💰', desc: '치료비, 보험 혜택' },
                  { value: '품질 최우선', icon: '⭐', desc: '최고 품질, 재료' },
                  { value: '서비스 중요', icon: '🤝', desc: '친절함, 편의성' },
                  { value: '심미성 중시', icon: '✨', desc: '자연스러운 결과' },
                  { value: '빠른 치료', icon: '⚡', desc: '신속한 진행' },
                  { value: '안전성 우선', icon: '🛡️', desc: '부작용 최소화' }
                ].map(concern => (
                  <label key={concern.value} style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '12px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: messageData.priority_concerns?.includes(concern.value) ? '#F3F4F6' : 'white'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = messageData.priority_concerns?.includes(concern.value) ? '#F3F4F6' : 'white'}
                  >
                    <input
                      type="checkbox"
                      checked={messageData.priority_concerns?.includes(concern.value)}
                      onChange={(e) => handleArrayFieldChange('priority_concerns', concern.value, e.target.checked)}
                      style={{ marginRight: '12px' }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                      <span style={{ fontSize: '20px', marginRight: '8px' }}>{concern.icon}</span>
                      <div>
                        <div style={{ fontWeight: '500', color: '#111827', fontSize: '14px' }}>{concern.value}</div>
                        <div style={{ fontSize: '12px', color: '#6B7280' }}>{concern.desc}</div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* 불안 요소 */}
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#111827' }}>
                불안 요소 (복수 선택 가능)
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                {[
                  { value: '통증 민감', icon: '😣', desc: '아픔에 예민함' },
                  { value: '치과 공포', icon: '😰', desc: '치과 자체가 무서움' },
                  { value: '마취 걱정', icon: '💉', desc: '마취 부작용 우려' },
                  { value: '출혈 우려', icon: '🩸', desc: '피나는 것 걱정' },
                  { value: '부작용 걱정', icon: '⚠️', desc: '치료 후 문제' },
                  { value: '시간 부족', icon: '⏰', desc: '바쁜 일정' }
                ].map(anxiety => (
                  <label key={anxiety.value} style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '12px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: messageData.anxiety_factors?.includes(anxiety.value) ? '#F3F4F6' : 'white'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = messageData.anxiety_factors?.includes(anxiety.value) ? '#F3F4F6' : 'white'}
                  >
                    <input
                      type="checkbox"
                      checked={messageData.anxiety_factors?.includes(anxiety.value)}
                      onChange={(e) => handleArrayFieldChange('anxiety_factors', anxiety.value, e.target.checked)}
                      style={{ marginRight: '12px' }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                      <span style={{ fontSize: '20px', marginRight: '8px' }}>{anxiety.icon}</span>
                      <div>
                        <div style={{ fontWeight: '500', color: '#111827', fontSize: '14px' }}>{anxiety.value}</div>
                        <div style={{ fontSize: '12px', color: '#6B7280' }}>{anxiety.desc}</div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* 라이프스타일 */}
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#111827' }}>
                라이프스타일 (복수 선택 가능)
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                {[
                  { value: '학생', icon: '🎓', desc: '학업 중심 생활' },
                  { value: '직장인', icon: '💼', desc: '업무 중심 생활' },
                  { value: '주말 야간 선호', icon: '🌙', desc: '평일 어려움' },
                  { value: '해외 일정', icon: '✈️', desc: '출국 예정' },
                  { value: '가족 동반', icon: '👨‍👩‍👧‍👦', desc: '가족과 함께' },
                  { value: '대중교통 이용', icon: '🚇', desc: '교통편 고려' }
                ].map(lifestyle => (
                  <label key={lifestyle.value} style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '12px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: messageData.lifestyle?.includes(lifestyle.value) ? '#F3F4F6' : 'white'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = messageData.lifestyle?.includes(lifestyle.value) ? '#F3F4F6' : 'white'}
                  >
                    <input
                      type="checkbox"
                      checked={messageData.lifestyle?.includes(lifestyle.value)}
                      onChange={(e) => handleArrayFieldChange('lifestyle', lifestyle.value, e.target.checked)}
                      style={{ marginRight: '12px' }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                      <span style={{ fontSize: '20px', marginRight: '8px' }}>{lifestyle.icon}</span>
                      <div>
                        <div style={{ fontWeight: '500', color: '#111827', fontSize: '14px' }}>{lifestyle.value}</div>
                        <div style={{ fontSize: '12px', color: '#6B7280' }}>{lifestyle.desc}</div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3단계: 치료 및 예약 정보 */}
        {messageStep === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#111827' }}>🏥 치료 및 예약 정보</h3>
            
            <div style={{
              backgroundColor: '#FEF3C7',
              border: '1px solid #FCD34D',
              borderRadius: '8px',
              padding: '12px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px'
            }}>
              <span style={{ fontSize: '16px' }}>💡</span>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontWeight: '600', color: '#92400E', marginBottom: '4px', fontSize: '14px' }}>
                  치료 정보 활용 안내
                </h4>
                <p style={{ fontSize: '13px', color: '#78350F', margin: 0 }}>
                  입력하신 치료 정보는 메시지 생성에만 사용되며, 실제 상담 기록에는 저장되지 않습니다. 
                  AI가 이 정보를 바탕으로 환자에게 더 구체적이고 개인화된 메시지를 생성합니다.
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#111827' }}>
                  당일 치료 내용
                </label>
                <select
                  value={messageData.today_treatment || ''}
                  onChange={(e) => handleMessageDataChange('today_treatment', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '14px',
                    backgroundColor: 'white'
                  }}
                >
                  <option value="">선택하세요</option>
                  <option value="인레이">인레이</option>
                  <option value="크라운">크라운</option>
                  <option value="브릿지">브릿지</option>
                  <option value="라미네이트">라미네이트</option>
                  <option value="레진">레진</option>
                  <option value="치경부마모증">치경부마모증</option>
                  <option value="임플란트 수술">임플란트 수술</option>
                  <option value="임플란트 2차수술">임플란트 2차수술</option>
                  <option value="상악동 거상술">상악동 거상술</option>
                  <option value="임플란트 인상채득">임플란트 인상채득</option>
                  <option value="임시치아 장착">임시치아 장착</option>
                  <option value="보철물 장착">보철물 장착</option>
                  <option value="임시틀니 장착">임시틀니 장착</option>
                  <option value="임시틀니 조정">임시틀니 조정</option>
                  <option value="스케일링">스케일링</option>
                  <option value="실밥제거">실밥제거</option>
                  <option value="잇몸치료">잇몸치료</option>
                  <option value="사랑니 발치">사랑니 발치</option>
                  <option value="소독">소독</option>
                  <option value="교합조정">교합조정</option>
                  <option value="check up">check up</option>
                  <option value="구강검진">구강검진</option>
                  <option value="교정상담">교정상담</option>
                  <option value="교정정밀진단">교정정밀진단</option>
                  <option value="교정월진료">교정월진료</option>
                  <option value="교정본딩">교정본딩</option>
                  <option value="교정디본딩">교정디본딩</option>
                  <option value="미백치료">미백치료</option>
                  <option value="기타">기타</option>
                </select>
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#111827' }}>
                  다음 치료 내용
                </label>
                <select
                  value={messageData.next_treatment || ''}
                  onChange={(e) => handleMessageDataChange('next_treatment', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '14px',
                    backgroundColor: 'white'
                  }}
                >
                  <option value="">선택하세요</option>
                  <option value="인레이">인레이</option>
                  <option value="크라운">크라운</option>
                  <option value="브릿지">브릿지</option>
                  <option value="라미네이트">라미네이트</option>
                  <option value="레진">레진</option>
                  <option value="치경부마모증">치경부마모증</option>
                  <option value="임플란트 수술">임플란트 수술</option>
                  <option value="임플란트 2차수술">임플란트 2차수술</option>
                  <option value="상악동 거상술">상악동 거상술</option>
                  <option value="임플란트 인상채득">임플란트 인상채득</option>
                  <option value="임시치아 장착">임시치아 장착</option>
                  <option value="보철물 장착">보철물 장착</option>
                  <option value="임시틀니 장착">임시틀니 장착</option>
                  <option value="임시틀니 조정">임시틀니 조정</option>
                  <option value="스케일링">스케일링</option>
                  <option value="실밥제거">실밥제거</option>
                  <option value="잇몸치료">잇몸치료</option>
                  <option value="사랑니 발치">사랑니 발치</option>
                  <option value="소독">소독</option>
                  <option value="교합조정">교합조정</option>
                  <option value="check up">check up</option>
                  <option value="구강검진">구강검진</option>
                  <option value="교정상담">교정상담</option>
                  <option value="교정정밀진단">교정정밀진단</option>
                  <option value="교정월진료">교정월진료</option>
                  <option value="교정본딩">교정본딩</option>
                  <option value="교정디본딩">교정디본딩</option>
                  <option value="미백치료">미백치료</option>
                  <option value="기타">기타</option>
                </select>
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#111827' }}>
                  예약 날짜
                </label>
                <DatePicker
                  value={messageData.appointment_date ? new Date(messageData.appointment_date) : null}
                  onChange={(e) => handleMessageDataChange('appointment_date', e.value ? e.value.toISOString().split('T')[0] : '')}
                  format="yyyy-MM-dd"
                  style={{ width: '100%' }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#111827' }}>
                  예약 시간
                </label>
                <TimePicker
                  value={messageData.appointment_time ? new Date(`2000-01-01T${messageData.appointment_time}`) : null}
                  onChange={(e) => handleMessageDataChange('appointment_time', e.value ? e.value.toTimeString().slice(0, 5) : '')}
                  format="HH:mm"
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          </div>
        )}

        {/* 4단계: 최종 확인 및 생성 */}
        {messageStep === 4 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#111827' }}>🎯 메시지 생성 준비 완료</h3>
            
            {/* 설정 요약 */}
            <div style={{
              backgroundColor: '#EFF6FF',
              padding: '16px',
              borderRadius: '8px'
            }}>
              <h4 style={{ fontWeight: '600', marginBottom: '12px', color: '#111827' }}>📊 개인화 설정 요약</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', color: '#374151' }}>
                <div><strong>AI 모델:</strong> Claude 4 Sonnet</div>
                <div><strong>성격 유형:</strong> {
                  messageData.personality_type === 'internal' ? '내향형' :
                  messageData.personality_type === 'external' ? '외향형' :
                  messageData.personality_type === 'quick_decision' ? '빠른결정형' : '미선택'
                }</div>
                <div><strong>정보 선호도:</strong> {
                  messageData.information_preference === 'simple' ? '간단 설명' :
                  messageData.information_preference === 'detailed' ? '상세 설명' :
                  messageData.information_preference === 'visual' ? '시각 자료' : '미선택'
                }</div>
                <div><strong>소통 스타일:</strong> {
                  messageData.communication_style === 'formal' ? '공식적' :
                  messageData.communication_style === 'friendly' ? '친근함' :
                  messageData.communication_style === 'professional' ? '전문적' : '미선택'
                }</div>
                <div><strong>관심사:</strong> {messageData.priority_concerns?.join(', ') || '없음'}</div>
                <div><strong>불안 요소:</strong> {messageData.anxiety_factors?.join(', ') || '없음'}</div>
                <div><strong>라이프스타일:</strong> {messageData.lifestyle?.join(', ') || '없음'}</div>
              </div>
            </div>

            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div style={{ marginBottom: '16px' }}>
                <div style={{
                  fontSize: '16px',
                  fontWeight: '500',
                  color: '#111827',
                  marginBottom: '8px'
                }}>
                  🎯 예상 메시지 스타일
                </div>
                <div style={{
                  color: '#6B7280',
                  backgroundColor: '#F9FAFB',
                  padding: '12px',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}>
                  {messageData.communication_style === 'friendly' ? '친근하고 따뜻한' : 
                   messageData.communication_style === 'formal' ? '정중하고 격식 있는' : '전문적이고 신뢰감 있는'} 톤으로{' '}
                  {messageData.priority_concerns?.length > 0 && `${messageData.priority_concerns[0]}을 강조하여`}{' '}
                  {messageData.anxiety_factors?.length > 0 && `${messageData.anxiety_factors[0]}에 대한 안심 메시지를 포함한`} 개인 맞춤 메시지
                </div>
              </div>
              
              <div style={{ marginBottom: '24px' }}>
                <div style={{ fontSize: '13px', color: '#6B7280', marginBottom: '4px' }}>
                  ⏱️ 예상 생성 시간: 30-60초
                </div>
                <div style={{ fontSize: '13px', color: '#6B7280' }}>
                  🤖 Claude AI가 환자님의 성향을 분석하여 최적화된 메시지를 생성합니다
                </div>
              </div>
              
              <button
                onClick={async () => {
                  setIsGenerating(true);
                  try {
                    await generateCustomMessage();
                    // 성공 시 모달 닫기
                    onClose();
                  } catch (error) {
                    console.error('메시지 생성 오류:', error);
                  } finally {
                    setIsGenerating(false);
                  }
                }}
                disabled={isGenerating}
                style={{
                  backgroundColor: isGenerating ? '#9CA3AF' : '#10B981',
                  color: 'white',
                  padding: '16px 32px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: isGenerating ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  fontSize: '16px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  position: 'relative'
                }}
                onMouseEnter={(e) => !isGenerating && (e.target.style.backgroundColor = '#059669')}
                onMouseLeave={(e) => !isGenerating && (e.target.style.backgroundColor = '#10B981')}
              >
                {isGenerating ? (
                  <>
                    <Loader size="small" type="converging-spinner" />
                    <span>메시지 생성 중...</span>
                  </>
                ) : (
                  <>
                    <span style={{ fontSize: '20px' }}>🎯</span>
                    맞춤 메시지 생성하기
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* 하단 버튼 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px' }}>
          <button
            onClick={() => setMessageStep(Math.max(1, messageStep - 1))}
            disabled={messageStep === 1}
            style={{
              padding: '8px 16px',
              color: messageStep === 1 ? '#9CA3AF' : '#4B5563',
              cursor: messageStep === 1 ? 'not-allowed' : 'pointer',
              background: 'none',
              border: 'none',
              fontSize: '14px'
            }}
          >
            ← 이전
          </button>
          
          {messageStep < 4 && (
            <button
              onClick={() => setMessageStep(messageStep + 1)}
              style={{
                backgroundColor: '#3B82F6',
                color: 'white',
                padding: '8px 24px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#2563EB'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#3B82F6'}
            >
              다음 →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// 스텝 인디케이터 컴포넌트
const StepIndicator = ({ step, currentStep, label }) => {
  const isActive = currentStep >= step;
  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <div style={{
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: isActive ? '#3B82F6' : '#E5E7EB',
        color: isActive ? 'white' : '#9CA3AF',
        fontWeight: '500',
        fontSize: '14px'
      }}>
        {step}
      </div>
      <span style={{
        marginLeft: '8px',
        fontSize: '12px',
        fontWeight: '500',
        color: isActive ? '#3B82F6' : '#9CA3AF'
      }}>
        {label}
      </span>
    </div>
  );
};

// 스텝 라인 컴포넌트
const StepLine = ({ active }) => {
  return (
    <div style={{
      flex: 1,
      height: '1px',
      margin: '0 8px',
      backgroundColor: '#E5E7EB',
      position: 'relative'
    }}>
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        height: '100%',
        width: active ? '100%' : '0%',
        backgroundColor: '#3B82F6',
        transition: 'width 0.3s ease'
      }}></div>
    </div>
  );
};

export default CustomMessageModal;