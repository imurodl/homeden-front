/**
 * EditConsultationDialog
 * 상담 기록 수정을 위한 다이얼로그 컴포넌트
 * 기본 정보, 상담 결과, 치료 계획, 연락 기록 등을 수정할 수 있음
 */
import React, { useState } from 'react';
import { Dialog } from '@progress/kendo-react-dialogs';
import { Button } from '@progress/kendo-react-buttons';
import { Input, TextArea, NumericTextBox } from '@progress/kendo-react-inputs';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { DatePicker } from '@progress/kendo-react-dateinputs';
import ContactHistorySection from './ContactHistorySection';
import {
  InfoIcon, MoneyIcon, FileSignatureIcon, PhoneIcon, EditIcon, SaveIcon, WarningIcon
} from 'components/icons/Icons';
import { styles } from 'styles/consultationDetail.styles';

const EditConsultationDialog = ({
  isOpen,
  onClose,
  formData,
  handleInputChange,
  handleUpdateConsultation,
  dentists = [],
  consultants = [],
  patientTypeOptions,
  consultationResultOptions,
  contactMethodOptions
}) => {
  const [contactExpanded, setContactExpanded] = useState(false);
  const [contactCount, setContactCount] = useState(3); // 수정 시는 모든 연락 필드 표시
  
  const handleAddContact = () => {
    if (contactCount < 3) {
      setContactCount(prev => prev + 1);
    }
  };
  
  const handleRemoveContact = (index) => {
    if (contactCount > 1) {
      setContactCount(prev => prev - 1);
    }
  };
  
  if (!isOpen) return null;

  return (
    <Dialog 
      title={
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '1.25rem',
          fontWeight: '700',
          color: '#111827'
        }}>
          <EditIcon size={24} style={{ color: '#6366f1' }} />
          상담 기록 수정
        </div>
      }
      onClose={onClose}
      height={800}
      width={1200}
    >
      <div style={{ 
        padding: '0',
        backgroundColor: '#ffffff',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative'
      }}>
        {/* 스크롤 가능한 컨텐츠 영역 */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '32px',
          position: 'relative'
        }}>
          
          {/* 기본 정보 섹션 */}
          <div className="mb-4" style={{ position: 'relative', zIndex: 1 }}>
            <h6 style={{
              fontSize: '1rem', 
              fontWeight: '600',
              color: '#374151',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <InfoIcon size={18} style={{ color: '#3b82f6' }} /> 
              <span style={{ color: '#3b82f6' }}>기본 정보</span>
            </h6>
            <div className="row mb-3">
              <div className="col-md-4">
                <label className="form-label" style={styles.formLabel}>상담 일자</label>
                <div style={{
                  position: 'relative'
                }}>
                  <DatePicker
                    value={formData.consultDate}
                    onChange={(e) => handleInputChange({ target: { name: 'consultDate', value: e.value } })}
                    format="yyyy. MM. dd."
                    style={{
                      width: '100%',
                      height: '42px',
                      padding: '8px 12px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      backgroundColor: '#ffffff',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>
              <div className="col-md-2">
                <div className="mb-3">
                  <label className="form-label" style={styles.formLabel}>신환/구환</label>
                  <DropDownList
                    data={patientTypeOptions}
                    textField="text"
                    dataItemKey="value"
                    value={formData.patientType}
                    onChange={(e) => handleInputChange({ target: { name: 'patientType', value: e.target.value } })}
                    style={styles.input}
                  />
                </div>
              </div>
              <div className="col-md-3">
                <div className="mb-3">
                  <label className="form-label" style={styles.formLabel}>진단원장</label>
                  <DropDownList
                    data={Array.isArray(dentists) ? dentists.map(d => ({ text: d.name, value: d.member_id })) : []}
                    textField="text"
                    dataItemKey="value"
                    value={formData.diagnosisDentistId}
                    onChange={(e) => handleInputChange({ target: { name: 'diagnosisDentistId', value: e.target.value } })}
                    style={styles.input}
                  />
                </div>
              </div>
              <div className="col-md-3">
                <div className="mb-3">
                  <label className="form-label" style={styles.formLabel}>상담자</label>
                  <DropDownList
                    data={Array.isArray(consultants) ? consultants.map(c => ({ text: c.name, value: c.member_id })) : []}
                    textField="text"
                    dataItemKey="value"
                    value={formData.consultantId}
                    onChange={(e) => handleInputChange({ target: { name: 'consultantId', value: e.target.value } })}
                    style={styles.input}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 상담 결과 및 금액 섹션 */}
          <div className="mb-4" style={{ position: 'relative', zIndex: 1 }}>
            <h6 style={{
              fontSize: '1rem', 
              fontWeight: '600',
              color: '#374151',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <MoneyIcon size={18} style={{ color: '#10b981' }} /> 
              <span style={{ color: '#10b981' }}>상담 결과 및 금액</span>
            </h6>
            <div className="row mb-3">
              <div className="col-md-4">
                <label className="form-label" style={styles.formLabel}>상담결과</label>
                <Input
                  value={formData.consultResult?.text || '전체동의'}
                  readOnly={true}
                  style={{
                    ...styles.input,
                    backgroundColor: 
                      formData.consultResult?.value === 1 ? styles.status.success.backgroundColor : 
                      formData.consultResult?.value === 2 ? styles.status.warning.backgroundColor : 
                      formData.consultResult?.value === 3 ? styles.status.error.backgroundColor : '#ffffff',
                    borderColor: 
                      formData.consultResult?.value === 1 ? '#10b981' : 
                      formData.consultResult?.value === 2 ? '#f59e0b' : 
                      formData.consultResult?.value === 3 ? '#ef4444' : '#e5e7eb',
                    color: 
                      formData.consultResult?.value === 1 ? '#065f46' : 
                      formData.consultResult?.value === 2 ? '#92400e' : 
                      formData.consultResult?.value === 3 ? '#991b1b' : '#374151',
                    fontWeight: '600',
                    cursor: 'not-allowed'
                  }}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label" style={styles.formLabel}>진단 금액</label>
                <NumericTextBox
                  value={formData.diagnosisAmount}
                  onChange={(e) => handleInputChange({ target: { name: 'diagnosisAmount', value: e.target.value } })}
                  format="n0"
                  style={styles.input}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label" style={styles.formLabel}>상담 동의금액</label>
                <NumericTextBox
                  value={formData.agreedAmount}
                  onChange={(e) => handleInputChange({ target: { name: 'agreedAmount', value: e.target.value } })}
                  format="n0"
                  style={{
                    ...styles.input,
                    color: '#6366f1',
                    fontWeight: '600'
                  }}
                />
              </div>
            </div>
          </div>

          {/* 상세 정보 및 메모 섹션 */}
          <div className="mb-4" style={{ position: 'relative', zIndex: 1 }}>
            <h6 style={{
              fontSize: '1rem', 
              fontWeight: '600',
              color: '#374151',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <FileSignatureIcon size={18} style={{ color: '#f59e0b' }} /> 
              <span style={{ color: '#f59e0b' }}>상세 정보 및 메모</span>
            </h6>
            <div className="row mb-3">
              <div className="col-md-6">
                <label className="form-label" style={styles.formLabel}>치료 계획 및 상세 사항</label>
                <TextArea
                  name="treatmentPlan"
                  value={formData.treatmentPlan}
                  onChange={handleInputChange}
                  rows={3}
                  style={{
                    ...styles.input,
                    minHeight: '100px',
                    padding: '12px 14px',
                    resize: 'vertical'
                  }}
                  placeholder="치료 계획이나 상세 내용을 입력하세요"
                />
              </div>
              
              <div className="col-md-6">
                <label className="form-label" style={styles.formLabel}>
                  {formData.consultResult?.value === 3 ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <WarningIcon size={14} style={{ marginRight: '4px' }} /> 비동의 사유
                    </span>
                  ) : '상담 메모'}
                </label>
                <TextArea
                  name="consultMemo"
                  value={formData.consultMemo}
                  onChange={handleInputChange}
                  rows={3}
                  style={{
                    ...styles.input,
                    minHeight: '100px',
                    padding: '12px 14px',
                    resize: 'vertical',
                    backgroundColor: formData.consultResult?.value === 3 ? '#fef2f2' : '#ffffff'
                  }}
                  placeholder={formData.consultResult?.value === 3 ? "비동의 사유를 입력하세요" : "상담 내용에 대한 메모를 입력하세요"}
                />
              </div>
            </div>
          </div>

          {/* 연락 기록 섹션 */}
          <ContactHistorySection
            formData={formData}
            handleInputChange={handleInputChange}
            contactCount={contactCount}
            handleAddContact={handleAddContact}
            handleRemoveContact={handleRemoveContact}
            contactMethodOptions={contactMethodOptions}
            expanded={contactExpanded}
            onToggle={() => setContactExpanded(!contactExpanded)}
          />
        </div>
        
        {/* 하단 고정 액션 버튼 영역 */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          gap: '12px', 
          padding: '20px 32px', 
          backgroundColor: '#ffffff',
          borderTop: '1px solid #f3f4f6'
        }}>
          <Button 
            onClick={onClose}
            style={{
              ...styles.button.secondary,
              padding: '10px 24px',
              borderRadius: '10px',
              fontSize: '0.875rem',
              fontWeight: '500',
              boxShadow: 'none',
              transition: 'all 0.2s ease'
            }}
          >
            취소
          </Button>
          <Button 
            themeColor="primary" 
            onClick={handleUpdateConsultation}
            style={{
              ...styles.button.primary,
              backgroundColor: '#6366f1',
              border: 'none',
              padding: '10px 32px',
              borderRadius: '10px',
              fontSize: '0.875rem',
              fontWeight: '600',
              boxShadow: 'none',
              transition: 'all 0.2s ease'
            }}
          >
            <SaveIcon size={16} style={{ marginRight: '6px' }} />
            저장
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export default EditConsultationDialog;