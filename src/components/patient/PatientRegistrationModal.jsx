/**
 * PatientRegistrationModal
 *-------------------------------------------------------------------------------------------
 * 구환등록 모달 컴포넌트
 * 구환 환자 정보 입력 및 등록 기능 제공
 *-------------------------------------------------------------------------------------------
 */
import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Card,
  CardBody,
  CardHeader,
} from "@progress/kendo-react-layout";
import { Window } from '@progress/kendo-react-dialogs';
import { Input } from '@progress/kendo-react-inputs';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { Button } from '@progress/kendo-react-buttons';

// 유효성 검사 함수들
const isValidResidentId = (value) => {
  // 형식만 검사하고 항상 유효하다고 간주
  const digits = value.replace(/-/g, '');
  return digits.length === 13; // 13자리면 유효하다고 간주
};

const isValidKoreanPhoneNumber = (phone) => {
  const pattern = /^(010|011|016|017|018|019)-\d{3,4}-\d{4}$/;
  return pattern.test(phone);
};

// 한국 시간 포맷 가져오는 헬퍼 함수
const getCurrentKoreanTime = () => {
  const now = new Date();
  // 한국 시간으로 변환 (UTC+9)
  const koreanTime = new Date(now.getTime() + (9 * 60 * 60 * 1000));
  return koreanTime.toISOString();
};

export const PatientRegistrationModal = ({
  isOpen,
  onClose,
  onSave
}) => {
  // 윈도우 크기 상태
  const [windowSize, setWindowSize] = useState({
    width: 1000,
    height: 850
  });

  // 환자 정보 상태
  const [inputData, setInputData] = useState({
    name: '',
    resident_id: '', // 챠트번호로 사용
    phone: '',
    gender: '',
    referral_source: '',
    chart_number: '',
    // 새로운 필드
    visit_purpose: '',
    birth_date: '',
    first_visit_date: '',
    recent_visit_date: '',
    doctor_in_charge: '',
    is_vip: '', // VIP 텍스트로 변경
    medical_conditions: '' // 전신질환 텍스트로 변경
  });
  
  // 유효성 검사 오류 상태
  const [validationErrors, setValidationErrors] = useState({});
  
  // 엑셀 업로드 상태
  const [excelUploadStatus, setExcelUploadStatus] = useState(null);
  const [excelUploadErrors, setExcelUploadErrors] = useState([]);
  
  // 모달 초기화 함수
  const resetModal = () => {
    setInputData({
      name: '',
      resident_id: '',
      phone: '',
      gender: '',
      referral_source: '',
      chart_number: '',
      visit_purpose: '',
      birth_date: '',
      first_visit_date: '',
      recent_visit_date: '',
      doctor_in_charge: '',
      is_vip: '',
      medical_conditions: ''
    });
    setValidationErrors({});
    setExcelUploadStatus(null);
    setExcelUploadErrors([]);
  };
  
  // 모달 닫기 처리
  const handleCloseModal = () => {
    resetModal();
    onClose();
  };
  
  // 입력값 변경 처리 함수
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // 체크박스 처리
    if (type === 'checkbox') {
      setInputData(prev => ({
        ...prev,
        [name]: checked
      }));
      return;
    }
    
    // 주민등록번호 처리 및 성별 추론
    if (name === 'resident_id') {
      let formattedValue = value.replace(/[^0-9-]/g, '');
      if (formattedValue.length > 6 && !formattedValue.includes('-')) {
        formattedValue = `${formattedValue.slice(0, 6)}-${formattedValue.slice(6, 13)}`;
      }
      
      // 성별 추론 (주민번호 뒷자리 첫번째 숫자로)
      let gender = '';
      const genderDigit = formattedValue.length >= 8 ? formattedValue.charAt(7) : '';
      if (['1', '3', '5', '7', '9'].includes(genderDigit)) {
        gender = '남';
      } else if (['2', '4', '6', '8', '0'].includes(genderDigit)) {
        gender = '여';
      }
      
      setInputData(prev => ({
        ...prev,
        resident_id: formattedValue,
        gender: gender || prev.gender
      }));
      
      // 유효성 검사
      if (formattedValue.length === 14) {
        if (!isValidResidentId(formattedValue)) {
          setValidationErrors(prev => ({
            ...prev,
            resident_id: '유효하지 않은 주민등록번호입니다'
          }));
        } else {
          setValidationErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors.resident_id;
            return newErrors;
          });
        }
      } else {
        setValidationErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.resident_id;
          return newErrors;
        });
      }
      
      return;
    }
    
    // 전화번호 자동 하이픈 처리
    else if (name === 'phone') {
      let digits = value.replace(/[^0-9]/g, '');
      let formattedValue = '';
      
      if (digits.length <= 3) {
        formattedValue = digits;
      } else if (digits.length <= 7) {
        formattedValue = `${digits.slice(0, 3)}-${digits.slice(3)}`;
      } else {
        formattedValue = `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7, 11)}`;
      }
      
      setInputData(prev => ({
        ...prev,
        phone: formattedValue
      }));
      
      // 유효성 검사
      if (formattedValue && !isValidKoreanPhoneNumber(formattedValue)) {
        setValidationErrors(prev => ({
          ...prev,
          phone: '유효하지 않은 전화번호입니다. 예) 010-1234-5678'
        }));
      } else {
        setValidationErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.phone;
          return newErrors;
        });
      }
      
      return;
    }
    
    // 일반 필드 처리 (드롭다운 포함)
    else {
      setInputData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // 날짜 변경 처리 함수
  const handleDateChange = (name, value) => {
    setInputData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // 기존 환자 조회 함수 (임시 모의 구현)
  const fetchPatientByChartNumber = async () => {
    try {
      if (!inputData.chart_number) {
        alert('챠트번호를 입력하세요');
        return;
      }

      // TODO: 실제 백엔드 연동 시 구현
      // 임시로 더미 데이터 반환
      const dummyPatient = {
        name: '홍길동',
        gender: '남',
        referral_source: '인터넷 검색',
        mobile_number: '010-1234-5678',
      };
      
      // 조회된 데이터로 입력 폼 업데이트
      setInputData(prev => ({
        ...prev,
        name: dummyPatient.name || '',
        gender: dummyPatient.gender || '',
        referral_source: dummyPatient.referral_source || '',
        phone: dummyPatient.mobile_number || '',
        // 주민번호 필드에 챠트번호 설정
        resident_id: inputData.chart_number
      }));
      
      alert(`${dummyPatient.name} 환자의 데이터를 불러왔습니다 (임시 데이터)`);
    } catch (error) {
      console.error('구환 데이터 조회 중 오류 발생:', error);
      alert('구환 데이터 조회 실패');
    }
  };
  
  // 환자 데이터 추가 처리 (임시 모의 구현)
  const handleAddPatient = async () => {
    try {
      // 유효성 검사
      const errors = {};
      
      if (inputData.resident_id && inputData.resident_id.length === 14) {
        if (!isValidResidentId(inputData.resident_id)) {
          errors.resident_id = '유효하지 않은 주민등록번호입니다';
        }
      }
      
      if (inputData.phone && !isValidKoreanPhoneNumber(inputData.phone)) {
        errors.phone = '유효하지 않은 전화번호입니다. 예) 010-1234-5678';
      }
      
      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);
        return;
      }
      
      // 실제 구현 시 주민번호 중복 체크 필요
      console.log('구환 데이터 추가 시도 중...');
      
      // 구환 데이터 - 필수 필드만 포함
      const koreanTime = getCurrentKoreanTime();
      console.log('한국 시간으로 설정된 시간:', koreanTime);
      
      const patientData = {
        id: Date.now(), // 임시 ID
        name: inputData.name || `구환 ${Math.floor(Math.random() * 1000)}`,
        created_at: koreanTime,
        at_clinic: true,
        consent: true,
        resident_id: inputData.resident_id || `T${Math.floor(Math.random() * 10000000).toString().padStart(7, '0')}`,
        gender: inputData.gender || '남',
        phone: inputData.phone || '',
        address: '',
        has_private_insurance: false,
        private_insurance_period: '',
        insurance_company: '',
        emergency_contact_name: '',
        emergency_contact_relation: '',
        emergency_contact_phone: '',
        visit_reason: '',
        treatment_area: '',
        referral_source: inputData.referral_source || '',
        referrer_name: '',
        referrer_phone: '',
        referrer_birth_year: '',
        last_visit: '',
        medications: '',
        other_medication: '',
        medical_conditions: '',
        other_condition: '',
        allergies: '',
        other_allergy: '',
        pregnancy_status: '',
        pregnancy_week: '',
        smoking_status: '',
        smoking_amount: '',
        dental_fears: '',
        additional_info: '',
        submitted_at: koreanTime
      };

      console.log('추가할 데이터:', patientData);
      
      // TODO: 백엔드 API 연동 코드로 변경 필요
      // 임시로 성공했다고 가정
      setTimeout(() => {
        console.log('데이터 추가 성공 (임시):', patientData);
        alert('구환 데이터가 추가되었습니다! (임시 기능)');
        onSave(patientData);
        handleCloseModal();
      }, 500);
    } catch (error) {
      console.error('구환 데이터 추가 중 오류 발생:', error);
      alert('구환 데이터 추가 실패');
    }
  };
  
  // 엑셀 파일 업로드 처리 (임시 구현)
  const handleExcelUpload = async (e) => {
    const file = e.target.files?.[0];
    setExcelUploadStatus(null);
    setExcelUploadErrors([]);
    
    if (!file) return;
    
    try {
      setExcelUploadStatus({ success: false, message: '엑셀 파일 파싱 중...' });
      
      // 임시 구현 - 실제로는 파일을 처리하지 않음
      setTimeout(() => {
        setExcelUploadStatus({ success: true, message: '엑셀 데이터가 성공적으로 저장되었습니다. (임시 기능)' });
      }, 1500);
    } catch (err) {
      setExcelUploadStatus({ success: false, message: '엑셀 업로드 실패: ' + (err.message || '알 수 없는 오류') });
    }
  };
  
  // 엑셀 템플릿 다운로드 (임시 구현)
  const downloadExcelTemplate = () => {
    alert('엑셀 템플릿 다운로드 기능이 구현되어야 합니다. (향후 추가 예정)');
  };
  
  // 모달이 닫혀있을 때는 아무것도 렌더링하지 않음
  if (!isOpen) return null;
  
  return (
    <>
      {isOpen && (
        <Window 
          className='modern-window'
          draggable={true}
          title="구환 등록" 
          onClose={handleCloseModal} 
          width={windowSize.width}
          height={windowSize.height}
          resizable={true}
          minWidth={800}
          minHeight={700}
          onResize={(e) => {
            setWindowSize({
              width: e.target.width,
              height: e.target.height
            });
          }}
        >
          <div className="modal-content-wrapper">
            {/* 구환 등록 카드 */}
            <Card className='modern-card w-100 h-100 border-0'>	
              <CardHeader className="modern-card-header p-3" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#f8f9fa',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                  borderRadius: '0',
                  height: '64px'
                }}
              >
                <div className="header-title-container">
                  <h4 className="section-title">구환 데이터 입력</h4>
                  <div className="header-divider"></div>
                  <div className="header-subtitle">환자 정보를 입력하거나 엑셀로 업로드할 수 있습니다</div>
                </div>
              </CardHeader>

              <CardBody className='p-3 card-body-scrollable'> 
                <div className="mb-4 d-flex justify-content-end">
                  <div className="chart-search-container">
                    <Input
                      type="text"
                      name="chart_number"
                      value={inputData.chart_number}
                      onChange={handleInputChange}
                      placeholder="챠트번호 입력"
                      style={{ width: '200px' }}
                    />
                    <Button
                      themeColor="success"
                      fillMode="solid"
                      onClick={fetchPatientByChartNumber}
                      className="ml-2"
                    >
                      구환 데이터 조회
                    </Button>
                  </div>
                </div>

                <div className="form-grid">
                  {/* 첫째 행: 이름, 챠트번호, 성별, 생년월일 */}
                  <div className="form-group">
                    <label className="form-label">이름 <span className="required-mark">*</span></label>
                    <Input
                      type="text"
                      name="name"
                      value={inputData.name}
                      onChange={handleInputChange}
                      placeholder="이름을 입력하세요"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">챠트번호</label>
                    <Input
                      type="text"
                      name="resident_id"
                      value={inputData.resident_id}
                      onChange={handleInputChange}
                      placeholder="챠트번호를 입력하세요"
                      maxLength={14}
                      validityStyles={validationErrors.resident_id ? false : true}
                      valid={!validationErrors.resident_id}
                    />
                    {validationErrors.resident_id && (
                      <div className="error-message">{validationErrors.resident_id}</div>
                    )}
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">성별</label>
                    <DropDownList
                      name="gender"
                      value={inputData.gender}
                      onChange={(e) => handleInputChange({
                        target: {
                          name: 'gender',
                          value: e.target.value
                        }
                      })}
                      data={['남', '여']}
                      defaultItem="성별 선택"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">생년월일</label>
                    <Input
                      type="date"
                      name="birth_date"
                      value={inputData.birth_date}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  {/* 둘째 행: 전화번호, 내원경로, 내원목적, 전신질환 */}
                  <div className="form-group">
                    <label className="form-label">전화번호 <span className="required-mark">*</span></label>
                    <Input
                      type="text"
                      name="phone"
                      value={inputData.phone}
                      onChange={handleInputChange}
                      placeholder="전화번호를 입력하세요 (예: 010-1234-5678)"
                      maxLength={13}
                      validityStyles={validationErrors.phone ? false : true}
                      valid={!validationErrors.phone}
                    />
                    {validationErrors.phone && (
                      <div className="error-message">{validationErrors.phone}</div>
                    )}
                    <div className="form-hint">하이픈(-)은 자동으로 입력됩니다</div>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">내원경로</label>
                    <DropDownList
                      name="referral_source"
                      value={inputData.referral_source}
                      onChange={(e) => handleInputChange({
                        target: {
                          name: 'referral_source',
                          value: e.target.value
                        }
                      })}
                      data={['인터넷 검색', 'SNS', '지인 소개', '가까운 위치', '간판/현수막', '광고', '기타']}
                      defaultItem="내원경로 선택"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">내원목적</label>
                    <DropDownList
                      name="visit_purpose"
                      value={inputData.visit_purpose}
                      onChange={(e) => handleInputChange({
                        target: {
                          name: 'visit_purpose',
                          value: e.target.value
                        }
                      })}
                      data={['일반검진', '치통', '충치치료', '임플란트 상담', '교정상담', '미백', '기타']}
                      defaultItem="내원목적 선택"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">전신질환</label>
                    <Input
                      type="text"
                      name="medical_conditions"
                      value={inputData.medical_conditions}
                      onChange={handleInputChange}
                      placeholder="전신질환 입력"
                    />
                  </div>
                  
                  {/* 셋째 행: 최초내원일, 최근내원일, 담당의, VIP */}
                  <div className="form-group">
                    <label className="form-label">최초내원일</label>
                    <Input
                      type="date"
                      name="first_visit_date"
                      value={inputData.first_visit_date}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">최근내원일</label>
                    <Input
                      type="date"
                      name="recent_visit_date"
                      value={inputData.recent_visit_date}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">담당의</label>
                    <DropDownList
                      name="doctor_in_charge"
                      value={inputData.doctor_in_charge}
                      onChange={(e) => handleInputChange({
                        target: {
                          name: 'doctor_in_charge',
                          value: e.target.value
                        }
                      })}
                      data={['김의사', '이의사', '박의사', '정의사', '최의사']}
                      defaultItem="담당의 선택"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">VIP</label>
                    <Input
                      type="text"
                      name="is_vip"
                      value={inputData.is_vip}
                      onChange={handleInputChange}
                      placeholder="VIP 정보 입력"
                    />
                  </div>
                </div>
                
                <div className="section-divider">
                  <span>데이터 업로드</span>
                </div>
                
                <div className="excel-section">
                  <h5 className="excel-title">구환 CRM을 위한 데이터 엑셀 업로드</h5>
                  <div className="excel-warning">파일을 선택하면 즉시 업로드 및 저장이 진행됩니다. 신중히 선택해 주세요.</div>
                  
                  <div className="excel-upload-container">
                    <input
                      type="file"
                      accept=".xlsx, .xls"
                      onChange={handleExcelUpload}
                      className="excel-file-input"
                    />
                    <div className="excel-template-link">
                      엑셀 템플릿은 <button type="button" className="template-download-btn" onClick={downloadExcelTemplate}>여기서 다운로드</button>할 수 있습니다.
                    </div>
                  </div>

                  {excelUploadStatus && (
                    <div className={`excel-status ${excelUploadStatus.success ? 'success' : 'error'}`}>
                      {excelUploadStatus.message}
                    </div>
                  )}
                  
                  {excelUploadErrors.length > 0 && (
                    <ul className="excel-errors">
                      {excelUploadErrors.map((err, i) => <li key={i}>{err}</li>)} 
                    </ul>
                  )}
                </div>
              </CardBody>
            </Card>

            <div className="modal-footer">
              <Button 
                onClick={handleCloseModal}
                themeColor="light"
                fillMode="solid"
                className="mr-2"
              >
                취소
              </Button>
              <Button 
                onClick={handleAddPatient}
                themeColor="primary"
                fillMode="solid"
                disabled={Object.keys(validationErrors).length > 0}
              >
                등록하기
              </Button>
            </div>
          </div>
        </Window>
      )}

      <style>
        {`
          .modern-window {
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);

            > .k-window-titlebar {
              background-color: #2c3e50;
              color: white;
              font-weight: 500;
              font-family: 'Pretendard', sans-serif;
              padding: 12px 20px;
              letter-spacing: 0.5px;
            }
            
            > .k-window-content {
              padding: 16px;
              background-color: #f8f9fa;
              overflow: hidden;
            }
          }
          
          .modal-content-wrapper {
            display: flex;
            flex-direction: column;
            height: calc(100% - 16px);
            overflow: hidden;
          }

          .modern-card {
            border-radius: 8px;
            overflow: hidden;
            border: 1px solid #e9ecef;
            box-shadow: 0 3px 10px rgba(0, 0, 0, 0.04);
            flex: 1;
            display: flex;
            flex-direction: column;
          }
          
          .modern-card-header {
            background-color: #f8f9fa;
            border-bottom: 1px solid #e9ecef;
            flex-shrink: 0;
          }
          
          .card-body-scrollable {
            overflow-y: auto;
            flex: 1;
            padding-right: 16px !important;
          }

          .header-title-container {
            display: flex;
            align-items: center;
            height: 100%;
          }
          
          .section-title {
            margin: 0;
            font-size: 18px;
            font-weight: 600;
            color: #2c3e50;
            letter-spacing: 0.5px;
            font-family: 'Pretendard', sans-serif;
          }
          
          .header-divider {
            width: 1px;
            height: 24px;
            background-color: #ddd;
            margin: 0 12px;
          }
          
          .header-subtitle {
            color: #666;
            font-size: 14px;
            font-weight: 400;
          }

          .form-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 16px;
            margin-bottom: 24px;
          }
          
          .form-group {
            margin-bottom: 0;
          }
          
          .form-group.full-width {
            grid-column: 1 / -1;
          }
          
          .form-label {
            display: block;
            font-weight: 500;
            margin-bottom: 6px;
            color: #2c3e50;
            font-size: 13px;
          }
          
          .required-mark {
            color: #e74c3c;
            font-weight: bold;
          }
          
          .form-hint {
            margin-top: 2px;
            font-size: 11px;
            color: #6c757d;
          }
          
          .error-message {
            color: #dc3545;
            font-size: 11px;
            margin-top: 2px;
          }
          
          .chart-search-container {
            display: flex;
            align-items: center;
            margin-bottom: 16px;
          }
          
          .checkbox-container {
            display: flex;
            align-items: center;
            margin-top: 8px;
          }
          
          .custom-checkbox {
            margin-right: 8px;
            transform: scale(1.2);
          }
          
          .checkbox-label {
            font-size: 13px;
            cursor: pointer;
          }
          
          .section-divider {
            display: flex;
            align-items: center;
            margin: 24px 0 20px;
            color: #495057;
            font-weight: 600;
            font-size: 14px;
          }
          
          .section-divider:before,
          .section-divider:after {
            content: "";
            flex: 1;
            height: 1px;
            background-color: #dee2e6;
          }
          
          .section-divider:before {
            margin-right: 12px;
          }
          
          .section-divider:after {
            margin-left: 12px;
          }
          
          .excel-section {
            padding-top: 16px;
            margin-bottom: 16px;
          }
          
          .excel-title {
            font-size: 15px;
            font-weight: 600;
            margin-bottom: 8px;
            color: #2c3e50;
          }
          
          .excel-warning {
            color: #f59f00;
            font-size: 12px;
            margin-bottom: 12px;
          }
          
          .excel-upload-container {
            margin-bottom: 12px;
          }
          
          .excel-file-input {
            padding: 8px;
            border: 1px solid #ced4da;
            border-radius: 4px;
            background-color: white;
            width: 100%;
            margin-bottom: 8px;
          }
          
          .excel-template-link {
            font-size: 12px;
            color: #6c757d;
          }
          
          .template-download-btn {
            color: #007bff;
            text-decoration: underline;
            background: none;
            border: none;
            padding: 0;
            cursor: pointer;
          }
          
          .excel-status {
            padding: 8px 12px;
            border-radius: 4px;
            font-size: 13px;
            margin-top: 8px;
          }
          
          .excel-status.success {
            background-color: #d4edda;
            color: #155724;
          }
          
          .excel-status.error {
            background-color: #f8d7da;
            color: #721c24;
          }
          
          .excel-errors {
            list-style-type: disc;
            padding-left: 24px;
            color: #dc3545;
            font-size: 12px;
            margin-top: 8px;
          }
          
          .modal-footer {
            display: flex;
            justify-content: flex-end;
            padding: 16px;
            border-top: 1px solid #e9ecef;
            background-color: #f8f9fa;
            margin-top: 0;
            flex-shrink: 0;
          }
          
          @media (max-width: 1200px) {
            .form-grid {
              grid-template-columns: repeat(3, 1fr);
            }
          }
          
          @media (max-width: 992px) {
            .modern-window {
              width: 95vw !important;
              height: 90vh !important;
            }
            
            .form-grid {
              grid-template-columns: repeat(2, 1fr);
            }
          }
          
          @media (max-width: 576px) {
            .form-grid {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>
    </>
  );
};

PatientRegistrationModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired
};

export default PatientRegistrationModal; 