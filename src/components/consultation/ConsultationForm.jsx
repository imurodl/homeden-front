/**
 * ConsultationForm
 * 새로운 상담 기록을 입력하는 폼 컴포넌트
 * 기본 정보, 상담 결과, 치료 계획, 연락 기록 등을 입력할 수 있음
 */
import React from 'react';
import { Card, CardBody, CardTitle } from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { Input, TextArea, NumericTextBox } from '@progress/kendo-react-inputs';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { DatePicker } from '@progress/kendo-react-dateinputs';
import {
  InfoIcon, MoneyIcon, FileSignatureIcon, PhoneIcon, WarningIcon
} from 'components/icons/Icons';
import { styles } from 'styles/consultationDetail.styles';

const ConsultationForm = ({
  formData,
  handleInputChange,
  handleDateChange,
  handleDropDownChange,
  handleAddContact,
  handleRemoveContact,
  handleSave,
  toggleSection,
  expandedSection,
  contactCount,
  dentists = [],
  consultants = [],
  patientTypeOptions,
  consultationResultOptions,
  contactMethodOptions
}) => {
  return (
    <Card style={styles.card}>
      <CardTitle style={styles.cardHeader}>
        <div className="d-flex justify-content-between align-items-center">
          <h3 style={styles.cardTitle}>
            ➕ 새 상담 기록
          </h3>
        </div>
      </CardTitle>
      <CardBody style={styles.cardBody}>
        {/* 기본 정보 섹션 */}
        <div className="p-3 mb-4" style={styles.section}>
          <h5 style={styles.sectionTitle}>
            <InfoIcon size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> 기본 정보
          </h5>
          <div className="row mb-4 align-items-end">
            <div className="col-md-4">
              <div className="mb-3">
                <label className="form-label" style={styles.formLabel}>상담일자</label>
                <DatePicker
                  value={formData.consultDate}
                  onChange={(e) => handleDateChange('consultDate', e.value)}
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
                  onChange={(e) => handleDropDownChange('diagnosisDentistId', e.target.value)}
                  style={styles.input}
                  placeholder="선택하세요"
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
                  placeholder="선택하세요"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 상담 결과 및 금액 섹션 */}
        <div className="p-3 mb-4" style={styles.section}>
          <h5 style={styles.sectionTitle}>
            <MoneyIcon size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> 상담 결과 및 금액
          </h5>
          <div className="row mb-4 align-items-end">
            <div className="col-md-4">
              <div className="mb-3">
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
            </div>
            <div className="col-md-4">
              <div className="mb-3">
                <label className="form-label" style={styles.formLabel}>진단 금액</label>
                <NumericTextBox
                  value={formData.diagnosisAmount}
                  onChange={(e) => handleInputChange({ target: { name: 'diagnosisAmount', value: e.target.value } })}
                  format="n0"
                  style={styles.input}
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="mb-3">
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
        </div>

        {/* 메모 및 상세 정보 섹션 */}
        <div className="p-3 mb-4" style={styles.section}>
          <h5 style={styles.sectionTitle}>
            <FileSignatureIcon size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> 상세 정보 및 메모
          </h5>
          <div className="row mb-4">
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
                  <span style={{ color: styles.status.error.color, display: 'flex', alignItems: 'center' }}>
                    <WarningIcon size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> 비동의 사유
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
                  backgroundColor: formData.consultResult?.value === 3 ? styles.status.error.backgroundColor : 'white'
                }}
                placeholder={formData.consultResult?.value === 3 ? "비동의 사유를 입력하세요" : "상담 내용에 대한 메모를 입력하세요"}
              />
            </div>
          </div>
        </div>

        {/* 연락 기록 섹션 */}
        <div className="mb-4 mt-4" style={styles.section}>
          <div style={styles.contactRecord.header}>
            <h5 style={styles.contactRecord.title}>
              <PhoneIcon size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> 연락 기록
            </h5>
            <Button 
              look="flat"
              onClick={() => toggleSection('contactHistory')}
              style={styles.contactRecord.toggleButton}
            >
              {expandedSection.contactHistory ? '접기 ▲' : '펼치기 ▼'}
            </Button>
          </div>
          
          {expandedSection.contactHistory && (
            <div className="mb-3">
              <div className="row mb-3">
                {/* 1차 연락 */}
                <div className="col-md-12">
                  <div style={styles.contactRecord.container}>
                    <div className="row align-items-end">
                      <div className="col-md-3">
                        <div style={styles.contactRecord.formGroup}>
                          <label style={styles.contactRecord.label}>1차 연락일</label>
                          <DatePicker
                            value={formData.firstContactDate}
                            onChange={(e) => handleInputChange({ target: { name: 'firstContactDate', value: e.value } })}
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
                      <div className="col-md-3">
                        <div style={styles.contactRecord.formGroup}>
                          <label style={styles.contactRecord.label}>1차 연락방법</label>
                          <DropDownList
                            data={contactMethodOptions}
                            textField="text"
                            dataItemKey="value"
                            value={formData.firstContactMethod}
                            onChange={(e) => handleInputChange({ target: { name: 'firstContactMethod', value: e.target.value } })}
                            style={{
                              ...styles.contactRecord.input,
                              minHeight: '42px'
                            }}
                            className="k-dropdown"
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div style={styles.contactRecord.formGroup}>
                          <label style={styles.contactRecord.label}>메모</label>
                          <Input
                            name="firstContactMemo"
                            value={formData.firstContactMemo}
                            onChange={handleInputChange}
                            style={{
                              ...styles.contactRecord.input,
                              minHeight: '42px',
                              display: 'block'
                            }}
                            placeholder="연락 내용을 간략히 입력하세요"
                            className="k-textbox"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* 2차 연락 */}
                {contactCount >= 2 && (
                  <div className="col-md-12">
                    <div style={styles.contactRecord.container}>
                      <div className="row align-items-end">
                        <div className="col-md-3">
                          <div style={styles.contactRecord.formGroup}>
                            <label style={styles.contactRecord.label}>2차 연락일</label>
                            <DatePicker
                              value={formData.secondContactDate}
                              onChange={(e) => handleInputChange({ target: { name: 'secondContactDate', value: e.value } })}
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
                        <div className="col-md-3">
                          <div style={styles.contactRecord.formGroup}>
                            <label style={styles.contactRecord.label}>2차 연락방법</label>
                            <DropDownList
                              data={contactMethodOptions}
                              textField="text"
                              dataItemKey="value"
                              value={formData.secondContactMethod}
                              onChange={(e) => handleInputChange({ target: { name: 'secondContactMethod', value: e.target.value } })}
                              style={{
                                ...styles.contactRecord.input,
                                minHeight: '42px'
                              }}
                              className="k-dropdown"
                            />
                          </div>
                        </div>
                        <div className="col-md-5">
                          <div style={styles.contactRecord.formGroup}>
                            <label style={styles.contactRecord.label}>메모</label>
                            <Input
                              name="secondContactMemo"
                              value={formData.secondContactMemo}
                              onChange={handleInputChange}
                              style={{
                                ...styles.contactRecord.input,
                                minHeight: '42px',
                                display: 'block'
                              }}
                              placeholder="연락 내용을 간략히 입력하세요"
                              className="k-textbox"
                            />
                          </div>
                        </div>
                        <div className="col-md-1 d-flex align-items-center justify-content-end" style={{ paddingBottom: '0' }}>
                          <Button
                            icon="trash"
                            look="flat"
                            size="small"
                            onClick={() => handleRemoveContact(1)}
                            style={{
                              ...styles.contactRecord.removeButton,
                              marginBottom: '0'
                            }}
                            title="2차 연락 삭제"
                          >
                            삭제
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* 3차 연락 */}
                {contactCount >= 3 && (
                  <div className="col-md-12">
                    <div style={styles.contactRecord.container}>
                      <div className="row align-items-end">
                        <div className="col-md-3">
                          <div style={styles.contactRecord.formGroup}>
                            <label style={styles.contactRecord.label}>3차 연락일</label>
                            <DatePicker
                              value={formData.thirdContactDate}
                              onChange={(e) => handleInputChange({ target: { name: 'thirdContactDate', value: e.value } })}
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
                        <div className="col-md-3">
                          <div style={styles.contactRecord.formGroup}>
                            <label style={styles.contactRecord.label}>3차 연락방법</label>
                            <DropDownList
                              data={contactMethodOptions}
                              textField="text"
                              dataItemKey="value"
                              value={formData.thirdContactMethod}
                              onChange={(e) => handleInputChange({ target: { name: 'thirdContactMethod', value: e.target.value } })}
                              style={{
                                ...styles.contactRecord.input,
                                minHeight: '42px'
                              }}
                              className="k-dropdown"
                            />
                          </div>
                        </div>
                        <div className="col-md-5">
                          <div style={styles.contactRecord.formGroup}>
                            <label style={styles.contactRecord.label}>메모</label>
                            <Input
                              name="thirdContactMemo"
                              value={formData.thirdContactMemo}
                              onChange={handleInputChange}
                              style={{
                                ...styles.contactRecord.input,
                                minHeight: '42px',
                                display: 'block'
                              }}
                              placeholder="연락 내용을 간략히 입력하세요"
                              className="k-textbox"
                            />
                          </div>
                        </div>
                        <div className="col-md-1 d-flex align-items-center justify-content-end" style={{ paddingBottom: '0' }}>
                          <Button
                            icon="trash"
                            look="flat"
                            size="small"
                            onClick={() => handleRemoveContact(2)}
                            style={{
                              ...styles.contactRecord.removeButton,
                              marginBottom: '0'
                            }}
                            title="3차 연락 삭제"
                          >
                            삭제
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* 연락 추가 버튼 */}
              <div className="d-flex justify-content-start mt-3">
                {contactCount < 3 && (
                  <Button
                    look="outline"
                    icon="plus"
                    onClick={handleAddContact}
                    style={styles.contactRecord.addButton}
                  >
                    연락 추가
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 상담 기록 저장 버튼 */}
        <div className="d-flex justify-content-end mt-4">
          <Button
            themeColor="primary"
            icon="save"
            onClick={handleSave}
            style={{
              ...styles.button.primary,
              padding: '12px 24px',
              fontSize: '0.875rem'
            }}
          >
            상담 기록 저장
          </Button>
        </div>
      </CardBody>
    </Card>
  );
};

export default ConsultationForm;