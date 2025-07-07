/**
 * OrthodonticDiaryDialog
 *-------------------------------------------------------------------------------------------
 * 교정일기 생성/수정 다이얼로그
 *-------------------------------------------------------------------------------------------
 */
import React, { useState, useEffect } from 'react';
import { Dialog } from '@progress/kendo-react-dialogs';
import {
  Card,
  CardBody,
  CardTitle,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { Input, TextArea } from "@progress/kendo-react-inputs";
import { DropDownList } from '@progress/kendo-react-dropdowns';

import { 
  useSelectHospitalStore,
  convertKoreanPrice,
  useLoginInfoStore
} from 'libs';

const OrthodonticDiaryDialog = ({ isOpen, onClose, mode = 'create', diaryData = null, onSave, isSaving = false }) => {
  const { selectHospital } = useSelectHospitalStore();
  const { loginInfo } = useLoginInfoStore();
  
  // 폼 데이터
  const [formData, setFormData] = useState({
    // 일정관리
    treatmentStartDate: new Date(),
    expectedMonths: 24,
    
    // 비용관리
    estimates: [],
    discounts: [],
    prepaidAmount: 100000,
    
    // 재료관리
    selectedMaterial: null,
    customMaterial: '',
    materialsUsed: [],
    
    // 안내사항
    notice: '',
    
    // 문서첨부
    attachedFiles: [],
    
    // 예상월비
    monthlyPayment: 300000
  });
  
  // 임시 입력값 상태
  const [tempEstimate, setTempEstimate] = useState({ name: '', cost: '' });
  const [tempDiscount, setTempDiscount] = useState({ name: '', cost: '' });
  
  // 수정 모드일 때 데이터 로드
  useEffect(() => {
    if (mode === 'edit' && diaryData) {
      setFormData({
        ...diaryData,
        // 배열 속성들이 undefined나 null인 경우 빈 배열로 초기화
        estimates: diaryData.estimates || [],
        discounts: diaryData.discounts || [],
        materialsUsed: diaryData.materialsUsed || [],
        attachedFiles: diaryData.attachedFiles || [],
        // 문자열 속성들이 undefined나 null인 경우 빈 문자열로 초기화
        notice: diaryData.notice || '',
        // 숫자 속성들이 undefined나 null인 경우 기본값으로 초기화
        monthlyPayment: diaryData.monthlyPayment || 300000,
        prepaidAmount: diaryData.prepaidAmount || 100000
      });
    }
  }, [mode, diaryData]);
  
  // 견적 추가
  const addEstimate = () => {
    if (tempEstimate.name && tempEstimate.cost) {
      const newEstimate = {
        id: Date.now(),
        name: tempEstimate.name,
        cost: parseInt(tempEstimate.cost.replace(/,/g, '')) || 0
      };
      setFormData(prev => ({
        ...prev,
        estimates: [...(prev.estimates || []), newEstimate]
      }));
      setTempEstimate({ name: '', cost: '' });
    }
  };
  
  // 할인 추가
  const addDiscount = () => {
    if (tempDiscount.name && tempDiscount.cost) {
      const newDiscount = {
        id: Date.now(),
        name: tempDiscount.name,
        cost: parseInt(tempDiscount.cost.replace(/,/g, '')) || 0
      };
      setFormData(prev => ({
        ...prev,
        discounts: [...(prev.discounts || []), newDiscount]
      }));
      setTempDiscount({ name: '', cost: '' });
    }
  };
  
  // 저장 핸들러
  const handleSave = async () => {
    try {
      // Validate required fields
      if (!formData.treatmentStartDate) {
        alert('치료 시작일을 선택해주세요.');
        return;
      }
      
      if (!formData.expectedMonths || formData.expectedMonths <= 0) {
        alert('예상 개월 수를 입력해주세요.');
        return;
      }
      
      if (!formData.monthlyPayment || formData.monthlyPayment <= 0) {
        alert('예상월비를 입력해주세요.');
        return;
      }
      
      // Call parent's save handler with form data
      await onSave(formData);
      // Note: Dialog will be closed by parent component on success
    } catch (error) {
      console.error('교정일기 저장 실패:', error);
    }
  };
  
  return (
    <Dialog
      title={mode === 'create' ? '교정일기 신규 등록' : '교정일기 수정'}
      onClose={onClose}
      width={1200}
      height={800}
    >
      <div style={{ 
        padding: '20px',
        height: '100%',
        overflowY: 'auto',
        backgroundColor: '#f8f9fa'
      }}>
        {/* 메인 컨테이너 */}
        <div style={{ 
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '15px',
          height: 'calc(100% - 60px)'
        }}>
          {/* 왼쪽 열 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {/* 일정관리 */}
            <Card style={{ 
              flex: '0 0 auto',
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}>
              <CardTitle style={{ 
                backgroundColor: '#ffffff',
                padding: '12px 16px',
                fontSize: '14px',
                fontWeight: '600',
                borderBottom: '1px solid #f3f4f6'
              }}>
                일정관리
              </CardTitle>
              <CardBody style={{ padding: '16px' }}>
                <div style={{ 
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: '10px',
                  gap: '10px'
                }}>
                  <span style={{ 
                    fontSize: '13px', 
                    color: '#374151',
                    fontWeight: '500',
                    minWidth: '90px'
                  }}>
                    치료 시작일
                  </span>
                  <input
                    type="date"
                    value={formData.treatmentStartDate ? formData.treatmentStartDate.toISOString().split('T')[0] : ''}
                    onChange={(e) => setFormData({ ...formData, treatmentStartDate: new Date(e.target.value) })}
                    style={{
                      flex: 1,
                      height: '32px',
                      padding: '4px 10px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      fontSize: '13px',
                      backgroundColor: '#ffffff',
                      outline: 'none'
                    }}
                  />
                </div>
                
                <div style={{ 
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <span style={{ 
                    fontSize: '13px', 
                    color: '#374151',
                    fontWeight: '500',
                    minWidth: '90px'
                  }}>
                    예상 개월 수
                  </span>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <input
                      type="number"
                      value={formData.expectedMonths}
                      onChange={(e) => setFormData({ ...formData, expectedMonths: parseInt(e.target.value) || 0 })}
                      min="1"
                      max="60"
                      style={{
                        width: '70px',
                        height: '32px',
                        padding: '4px 10px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '6px',
                        fontSize: '13px',
                        backgroundColor: '#ffffff',
                        outline: 'none',
                        textAlign: 'center'
                      }}
                    />
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>개월</span>
                  </div>
                </div>
              </CardBody>
            </Card>
            
            {/* 재료관리 */}
            <Card style={{ 
              flex: '0 0 auto',
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}>
              <CardTitle style={{ 
                backgroundColor: '#ffffff',
                padding: '12px 16px',
                fontSize: '14px',
                fontWeight: '600',
                borderBottom: '1px solid #f3f4f6'
              }}>
                재료관리
              </CardTitle>
              <CardBody style={{ padding: '16px' }}>
                <div style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <DropDownList
                      data={[
                        '세라믹 브라켓',
                        '메탈 브라켓',
                        '투명 교정 장치',
                        '인비절라인',
                        '데이몬 브라켓',
                        '클리피씨 브라켓',
                        '레진 브라켓',
                        '미니 스크류',
                        '리테이너'
                         ]}
                      value={formData.selectedMaterial}
                      onChange={(e) => {
                        if (e.target.value) {
                          const newMaterial = { 
                            id: Date.now(), 
                            name: e.target.value 
                          };
                          setFormData({
                            ...formData,
                            selectedMaterial: null,
                            materialsUsed: [...(formData.materialsUsed || []), newMaterial]
                          });
                        }
                      }}
                      placeholder="재료를 선택하세요"
                      style={{
                        flex: 1,
                        height: '32px',
                        fontSize: '13px'
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <Input
                      placeholder="직접 입력하세요"
                      value={formData.customMaterial || ''}
                      onChange={(e) => setFormData({ ...formData, customMaterial: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && formData.customMaterial?.trim()) {
                          const newMaterial = { 
                            id: Date.now(), 
                            name: formData.customMaterial.trim() 
                          };
                          setFormData({
                            ...formData,
                            customMaterial: '',
                            materialsUsed: [...(formData.materialsUsed || []), newMaterial]
                          });
                        }
                      }}
                      style={{
                        flex: 1,
                        height: '32px',
                        fontSize: '13px'
                      }}
                    />
                    <Button
                      onClick={() => {
                        if (formData.customMaterial?.trim()) {
                          const newMaterial = { 
                            id: Date.now(), 
                            name: formData.customMaterial.trim() 
                          };
                          setFormData({
                            ...formData,
                            customMaterial: '',
                            materialsUsed: [...(formData.materialsUsed || []), newMaterial]
                          });
                        }
                      }}
                      disabled={!formData.customMaterial?.trim()}
                      style={{ 
                        backgroundColor: formData.customMaterial?.trim() ? '#3b82f6' : '#e5e7eb',
                        color: formData.customMaterial?.trim() ? 'white' : '#9ca3af',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: '500',
                        cursor: formData.customMaterial?.trim() ? 'pointer' : 'not-allowed',
                        height: '32px'
                      }}
                    >
                      추가
                    </Button>
                  </div>
                </div>
                
                <div style={{ 
                  display: 'flex', 
                  flexWrap: 'wrap', 
                  gap: '6px',
                  maxHeight: '50px',
                  overflowY: 'auto'
                }}>
                  {formData.materialsUsed && formData.materialsUsed.map((material) => (
                    <div 
                      key={material.id}
                      style={{ 
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        backgroundColor: '#eff6ff',
                        color: '#1e40af',
                        border: '1px solid #dbeafe',
                        borderRadius: '14px',
                        padding: '3px 8px',
                        fontSize: '11px',
                        height: 'fit-content'
                      }}
                    >
                      <span>{material.name}</span>
                      <button
                        onClick={() => {
                          setFormData({
                            ...formData,
                            materialsUsed: (formData.materialsUsed || []).filter(m => m.id !== material.id)
                          });
                        }}
                        style={{ 
                          background: 'none',
                          border: 'none',
                          color: '#1e40af',
                          cursor: 'pointer',
                          padding: '0',
                          fontSize: '14px',
                          lineHeight: '1'
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
            
            {/* 예상월비 */}
            <Card style={{ 
              flex: '0 0 auto',
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}>
              <CardTitle style={{ 
                backgroundColor: '#ffffff',
                padding: '12px 16px',
                fontSize: '14px',
                fontWeight: '600',
                borderBottom: '1px solid #f3f4f6'
              }}>
                예상월비
              </CardTitle>
              <CardBody style={{ padding: '16px' }}>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    value={(formData.monthlyPayment || 0).toLocaleString()}
                    onChange={(e) => {
                      const value = e.target.value.replace(/,/g, '');
                      const numValue = parseInt(value) || 0;
                      setFormData({ ...formData, monthlyPayment: numValue });
                    }}
                    style={{
                      width: '100%',
                      height: '40px',
                      padding: '8px 35px 8px 12px',
                      border: '2px solid #fbbf24',
                      borderRadius: '8px',
                      fontSize: '16px',
                      fontWeight: '600',
                      backgroundColor: '#fffbeb',
                      outline: 'none',
                      textAlign: 'right'
                    }}
                  />
                  <span style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontSize: '13px',
                    fontWeight: '500',
                    color: '#92400e'
                  }}>
                    원
                  </span>
                </div>
                <div style={{ 
                  textAlign: 'center',
                  marginTop: '6px',
                  fontSize: '11px',
                  color: '#9ca3af'
                }}>
                  월 납입 예정 금액
                </div>
              </CardBody>
            </Card>
          </div>
          
          {/* 가운데 열 - 비용관리 */}
          <div>
            <Card style={{ 
              height: '100%',
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <CardTitle style={{ 
                backgroundColor: '#ffffff',
                padding: '12px 16px',
                fontSize: '14px',
                fontWeight: '600',
                borderBottom: '1px solid #f3f4f6'
              }}>
                비용관리
              </CardTitle>
              <CardBody style={{ padding: '16px', flex: 1, overflowY: 'auto' }}>
                {/* 견적비용 */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ 
                    fontSize: '13px', 
                    fontWeight: '500', 
                    marginBottom: '8px',
                    color: '#374151'
                  }}>
                    견적비용
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
                    <input
                      type="text"
                      placeholder="항목명"
                      value={tempEstimate.name}
                      onChange={(e) => setTempEstimate({ ...tempEstimate, name: e.target.value })}
                      style={{
                        flex: 1,
                        height: '30px',
                        padding: '6px 10px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '6px',
                        fontSize: '12px',
                        outline: 'none'
                      }}
                    />
                    <input
                      type="text"
                      placeholder="금액"
                      value={tempEstimate.cost}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^0-9]/g, '');
                        setTempEstimate({ ...tempEstimate, cost: value });
                      }}
                      style={{
                        width: '90px',
                        height: '30px',
                        padding: '6px 10px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '6px',
                        fontSize: '12px',
                        outline: 'none',
                        textAlign: 'right'
                      }}
                    />
                    <Button
                      onClick={addEstimate}
                      style={{ 
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: '500',
                        cursor: 'pointer'
                      }}
                    >
                      추가
                    </Button>
                  </div>
                  <div style={{ maxHeight: '100px', overflowY: 'auto' }}>
                    {formData.estimates && formData.estimates.map((item) => (
                      <div key={item.id} style={{ 
                        display: 'flex',
                        alignItems: 'center',
                        marginBottom: '4px',
                        padding: '8px 10px',
                        backgroundColor: '#f9fafb',
                        borderRadius: '6px',
                        border: '1px solid #e5e7eb',
                        fontSize: '12px'
                      }}>
                        <span style={{ flex: 1, color: '#374151' }}>{item.name}</span>
                        <span style={{ fontWeight: '500', marginRight: '10px' }}>
                          {(item.cost || 0).toLocaleString()}원
                        </span>
                        <button
                          onClick={() => {
                            setFormData({
                              ...formData,
                              estimates: (formData.estimates || []).filter(e => e.id !== item.id)
                            });
                          }}
                          style={{ 
                            backgroundColor: '#ef4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            fontSize: '11px',
                            cursor: 'pointer'
                          }}
                        >
                          삭제
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* 할인비용 */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ 
                    fontSize: '13px', 
                    fontWeight: '500', 
                    marginBottom: '8px',
                    color: '#374151'
                  }}>
                    할인비용
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
                    <input
                      type="text"
                      placeholder="항목명"
                      value={tempDiscount.name}
                      onChange={(e) => setTempDiscount({ ...tempDiscount, name: e.target.value })}
                      style={{
                        flex: 1,
                        height: '30px',
                        padding: '6px 10px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '6px',
                        fontSize: '12px',
                        outline: 'none'
                      }}
                    />
                    <input
                      type="text"
                      placeholder="금액"
                      value={tempDiscount.cost}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^0-9]/g, '');
                        setTempDiscount({ ...tempDiscount, cost: value });
                      }}
                      style={{
                        width: '90px',
                        height: '30px',
                        padding: '6px 10px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '6px',
                        fontSize: '12px',
                        outline: 'none',
                        textAlign: 'right'
                      }}
                    />
                    <Button
                      onClick={addDiscount}
                      style={{ 
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: '500',
                        cursor: 'pointer'
                      }}
                    >
                      추가
                    </Button>
                  </div>
                  <div style={{ maxHeight: '100px', overflowY: 'auto' }}>
                    {formData.discounts && formData.discounts.map((item) => (
                      <div key={item.id} style={{ 
                        display: 'flex',
                        alignItems: 'center',
                        marginBottom: '4px',
                        padding: '8px 10px',
                        backgroundColor: '#f9fafb',
                        borderRadius: '6px',
                        border: '1px solid #e5e7eb',
                        fontSize: '12px'
                      }}>
                        <span style={{ flex: 1, color: '#374151' }}>{item.name}</span>
                        <span style={{ fontWeight: '500', marginRight: '10px' }}>
                          {(item.cost || 0).toLocaleString()}원
                        </span>
                        <button
                          onClick={() => {
                            setFormData({
                              ...formData,
                              discounts: (formData.discounts || []).filter(d => d.id !== item.id)
                            });
                          }}
                          style={{ 
                            backgroundColor: '#ef4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            fontSize: '11px',
                            cursor: 'pointer'
                          }}
                        >
                          삭제
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* 기수납금액 */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ 
                    fontSize: '13px', 
                    fontWeight: '500', 
                    marginBottom: '8px',
                    color: '#374151'
                  }}>
                    기수납금액
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <input
                      type="text"
                      value={(formData.prepaidAmount || 0).toLocaleString()}
                      onChange={(e) => {
                        const value = e.target.value.replace(/,/g, '');
                        const numValue = parseInt(value) || 0;
                        setFormData({ ...formData, prepaidAmount: numValue });
                      }}
                      style={{
                        flex: 1,
                        height: '30px',
                        padding: '6px 10px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '6px',
                        fontSize: '12px',
                        outline: 'none',
                        textAlign: 'right'
                      }}
                    />
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>원</span>
                  </div>
                </div>
                
                {/* 요약 */}
                <div style={{ 
                  backgroundColor: '#f3f4f6',
                  borderRadius: '8px',
                  padding: '12px',
                  marginTop: 'auto'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '11px', color: '#6b7280' }}>견적비용</span>
                    <span style={{ fontSize: '11px', fontWeight: '500' }}>
                      {(formData.estimates || []).reduce((sum, item) => sum + (item.cost || 0), 0).toLocaleString()}원
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '11px', color: '#6b7280' }}>할인비용</span>
                    <span style={{ fontSize: '11px', fontWeight: '500' }}>
                      {(formData.discounts || []).reduce((sum, item) => sum + (item.cost || 0), 0).toLocaleString()}원
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ fontSize: '11px', color: '#6b7280' }}>기수납금액</span>
                    <span style={{ fontSize: '11px', fontWeight: '500' }}>
                      {(formData.prepaidAmount || 0).toLocaleString()}원
                    </span>
                  </div>
                  <div style={{ 
                    borderTop: '1px solid #e5e7eb',
                    paddingTop: '10px',
                    display: 'flex',
                    justifyContent: 'space-between'
                  }}>
                    <span style={{ fontSize: '13px', fontWeight: '600', color: '#111827' }}>총 치료비용</span>
                    <span style={{ fontSize: '13px', fontWeight: '600', color: '#111827' }}>
                      {(
                        (formData.estimates || []).reduce((sum, item) => sum + (item.cost || 0), 0) -
                        (formData.discounts || []).reduce((sum, item) => sum + (item.cost || 0), 0) -
                        (formData.prepaidAmount || 0)
                      ).toLocaleString()}원
                    </span>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
          
          {/* 오른쪽 열 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {/* 안내사항 */}
            <Card style={{ 
              flex: '1',
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}>
              <CardTitle style={{ 
                backgroundColor: '#ffffff',
                padding: '12px 16px',
                fontSize: '14px',
                fontWeight: '600',
                borderBottom: '1px solid #f3f4f6'
              }}>
                안내사항
              </CardTitle>
              <CardBody style={{ padding: '16px' }}>
                <TextArea
                  value={formData.notice}
                  onChange={(e) => setFormData({ ...formData, notice: e.target.value })}
                  placeholder="환자에게 전달할 안내사항을 입력하세요..."
                  style={{
                    width: '100%',
                    minHeight: '140px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                    padding: '10px',
                    fontSize: '13px',
                    lineHeight: '1.5',
                    resize: 'vertical',
                    outline: 'none'
                  }}
                  maxLength={500}
                />
                <div style={{
                  marginTop: '6px',
                  fontSize: '11px',
                  color: '#6b7280',
                  textAlign: 'right'
                }}>
                  {(formData.notice || '').length}/500
                </div>
              </CardBody>
            </Card>
            
            {/* 문서 첨부 */}
            <Card style={{ 
              flex: '1',
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}>
              <CardTitle style={{ 
                backgroundColor: '#ffffff',
                padding: '12px 16px',
                fontSize: '14px',
                fontWeight: '600',
                borderBottom: '1px solid #f3f4f6'
              }}>
                문서 첨부
              </CardTitle>
              <CardBody style={{ padding: '16px' }}>
                <div style={{
                  border: '2px dashed #e5e7eb',
                  borderRadius: '8px',
                  padding: '20px',
                  textAlign: 'center',
                  backgroundColor: '#fafbfc',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#3b82f6';
                  e.currentTarget.style.backgroundColor = '#eff6ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#e5e7eb';
                  e.currentTarget.style.backgroundColor = '#fafbfc';
                }}
                >
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      const newFiles = files.map(file => ({
                        id: Date.now() + Math.random(),
                        name: file.name,
                        size: file.size,
                        file: file
                      }));
                      setFormData({
                        ...formData,
                        attachedFiles: [...(formData.attachedFiles || []), ...newFiles]
                      });
                      e.target.value = '';
                    }}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      opacity: 0,
                      cursor: 'pointer'
                    }}
                  />
                  <div style={{
                    fontSize: '24px',
                    marginBottom: '8px'
                  }}>
                    ☁️
                  </div>
                  <p style={{
                    margin: 0,
                    fontSize: '12px',
                    fontWeight: '500',
                    color: '#374151'
                  }}>
                    파일을 클릭하거나 드래그하세요
                  </p>
                  <p style={{
                    margin: '2px 0 0 0',
                    fontSize: '11px',
                    color: '#6b7280'
                  }}>
                    PDF, JPG, PNG (최대 10MB)
                  </p>
                </div>
                
                {/* 첨부된 파일 리스트 */}
                {(formData.attachedFiles || []).length > 0 && (
                  <div style={{
                    marginTop: '10px',
                    maxHeight: '100px',
                    overflowY: 'auto'
                  }}>
                    {formData.attachedFiles && formData.attachedFiles.map((file) => (
                      <div key={file.id} style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 10px',
                        backgroundColor: '#f9fafb',
                        borderRadius: '6px',
                        border: '1px solid #e5e7eb',
                        fontSize: '11px',
                        marginBottom: '4px'
                      }}>
                        <span style={{ 
                          flex: 1,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          📄 {file.name}
                        </span>
                        <button
                          onClick={() => {
                            setFormData({
                              ...formData,
                              attachedFiles: (formData.attachedFiles || []).filter(f => f.id !== file.id)
                            });
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#ef4444',
                            cursor: 'pointer',
                            fontSize: '14px',
                            padding: '0 4px'
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>
          </div>
        </div>
        
        {/* 하단 버튼 */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          gap: '10px',
          marginTop: '20px'
        }}>
          <Button
            onClick={onClose}
            fillMode="outline"
            themeColor="base"
            style={{ minWidth: '100px' }}
            disabled={isSaving}
          >
            취소
          </Button>
          <Button
            onClick={handleSave}
            themeColor="primary"
            style={{ minWidth: '100px' }}
            disabled={isSaving}
          >
            {isSaving ? '저장 중...' : '저장'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export { OrthodonticDiaryDialog };
export default OrthodonticDiaryDialog;