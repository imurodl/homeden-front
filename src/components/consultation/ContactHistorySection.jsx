/**
 * ContactHistorySection
 * 연락 기록 섹션 컴포넌트
 * 1차, 2차, 3차 연락 기록을 관리하고 표시
 */
import React from 'react';
import { Button } from '@progress/kendo-react-buttons';
import { Input } from '@progress/kendo-react-inputs';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { DatePicker } from '@progress/kendo-react-dateinputs';
import { PhoneIcon } from 'components/icons/Icons';
import { styles } from 'styles/consultationDetail.styles';

const ContactHistorySection = ({
  formData,
  handleInputChange,
  contactCount,
  handleAddContact,
  handleRemoveContact,
  contactMethodOptions,
  expanded = false,
  onToggle
}) => {
  return (
    <div className="mb-4" style={{ position: 'relative', zIndex: 1 }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <h6 style={{
          fontSize: '1rem', 
          fontWeight: '600',
          color: '#374151',
          margin: 0,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <PhoneIcon size={18} style={{ color: '#8b5cf6' }} /> 
          <span style={{ color: '#8b5cf6' }}>연락 기록</span>
        </h6>
        <Button 
          look="flat"
          onClick={onToggle}
          style={{
            color: '#6b7280',
            backgroundColor: 'transparent',
            border: 'none',
            padding: '4px 8px',
            fontSize: '0.875rem',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          {expanded ? '접기 ▲' : '펼치기 ▼'}
        </Button>
      </div>
      
      {expanded && (
        <div className="mb-3">
          <div className="row mb-3">
            {/* 1차 연락 */}
            <div className="col-md-12">
              <div style={{ marginBottom: '16px' }}>
                <div className="row align-items-end">
                  <div className="col-md-3">
                    <div style={{ marginBottom: '0' }}>
                      <label className="form-label" style={styles.formLabel}>1차 연락일</label>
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
                    <div style={{ marginBottom: '0' }}>
                      <label className="form-label" style={styles.formLabel}>1차 연락방법</label>
                      <DropDownList
                        data={contactMethodOptions}
                        textField="text"
                        dataItemKey="value"
                        value={formData.firstContactMethod}
                        onChange={(e) => handleInputChange({ target: { name: 'firstContactMethod', value: e.target.value } })}
                        style={styles.input}
                        className="k-dropdown"
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div style={{ marginBottom: '0' }}>
                      <label className="form-label" style={styles.formLabel}>메모</label>
                      <Input
                        name="firstContactMemo"
                        value={formData.firstContactMemo}
                        onChange={handleInputChange}
                        style={styles.input}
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
                <div style={{ marginBottom: '16px' }}>
                  <div className="row align-items-end">
                    <div className="col-md-3">
                      <div style={{ marginBottom: '0' }}>
                        <label className="form-label" style={styles.formLabel}>2차 연락일</label>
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
                      <div style={{ marginBottom: '0' }}>
                        <label className="form-label" style={styles.formLabel}>2차 연락방법</label>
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
                      <div style={{ marginBottom: '0' }}>
                        <label className="form-label" style={styles.formLabel}>메모</label>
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
                          backgroundColor: 'transparent',
                          color: '#ef4444',
                          border: 'none',
                          padding: '6px 8px',
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          cursor: 'pointer',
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
                <div style={{ marginBottom: '16px' }}>
                  <div className="row align-items-end">
                    <div className="col-md-3">
                      <div style={{ marginBottom: '0' }}>
                        <label className="form-label" style={styles.formLabel}>3차 연락일</label>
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
                      <div style={{ marginBottom: '0' }}>
                        <label className="form-label" style={styles.formLabel}>3차 연락방법</label>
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
                      <div style={{ marginBottom: '0' }}>
                        <label className="form-label" style={styles.formLabel}>메모</label>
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
                          backgroundColor: 'transparent',
                          color: '#ef4444',
                          border: 'none',
                          padding: '6px 8px',
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          cursor: 'pointer',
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
                style={{
                  backgroundColor: '#f3f4f6',
                  color: '#6b7280',
                  border: '1px solid #e5e7eb',
                  padding: '8px 16px',
                  borderRadius: '6px',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                연락 추가
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactHistorySection;