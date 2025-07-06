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
import { useSelectHospitalStore } from 'libs';
import { apiPost } from 'libs/apis/api';
import axios from 'axios';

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
  onSave,
  showExcelUpload = true,  // 기본값 true
  showIndividualForm = true // 기본값 true
}) => {
  const { selectHospital } = useSelectHospitalStore();

  // 윈도우 크기 상태
  const [windowSize, setWindowSize] = useState({
    width: 1000,
    height: 850
  });

  // 환자 정보 상태 - API 스키마에 맞게 수정
  const [inputData, setInputData] = useState({
    name: '',
    chartNumber: '',
    mobileNumber: '',
    gender: '',
    referralSource: '',
    patientType1: '',
    patientType2: '',
    birthday: '',
    firstVisitDate: '',
    lastVisitDate: '',
    age: '',
    address: '',
    guardianName: '',
    guardianPhone: '',
    insuranceType: false,
    autoRecall: false,
    nextAppointment: '',
    patientTags: '',
    memo: '',
    privacyConsent: true,
    smsConsent: true,
    zipcode: '',
    contentSearch: '',
    customerTendency: ''
  });
  
  // 유효성 검사 오류 상태
  const [validationErrors, setValidationErrors] = useState({});
  
  // 엑셀 업로드 상태
  const [selectedExcelFile, setSelectedExcelFile] = useState(null);
  const [excelUploadStatus, setExcelUploadStatus] = useState(null);
  const [excelUploadErrors, setExcelUploadErrors] = useState([]);
  
  // 개별 환자 등록 로딩 상태
  const [isRegisteringPatient, setIsRegisteringPatient] = useState(false);
  
  // 엑셀 일괄 등록 로딩 상태
  const [isBulkUploading, setIsBulkUploading] = useState(false);
  
  // 개별 환자 등록 처리
  const handleRegisterIndividualPatient = async () => {
    try {
      setIsRegisteringPatient(true);
      
      // 유효성 검사
      const errors = {};
      
      if (!inputData.name) {
        errors.name = '이름은 필수 입력 항목입니다';
      }
      
      if (!inputData.mobileNumber) {
        errors.mobileNumber = '전화번호는 필수 입력 항목입니다';
      } else if (!isValidKoreanPhoneNumber(inputData.mobileNumber)) {
        errors.mobileNumber = '유효하지 않은 전화번호입니다. 예) 010-1234-5678';
      }
      
      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);
        return;
      }
      
      // API 요청 데이터 준비
      const requestData = {
        name: inputData.name,
        chartNumber: inputData.chartNumber || null,
        phoneNumber: inputData.mobileNumber ? inputData.mobileNumber.replace(/-/g, '') : '',
        gender: inputData.gender === '남' ? 1 : inputData.gender === '여' ? 2 : null,
        referralSource: inputData.referralSource || null,
        visitPurpose: inputData.patientType1 || null,
        systemicDisease: inputData.memo || null,
        birthday: inputData.birthday || null,
      };

      console.log('=== 전화번호 디버깅 ===');
      console.log('원본 전화번호 (inputData.mobileNumber):', inputData.mobileNumber);
      console.log('하이픈 제거 후 전화번호:', inputData.mobileNumber ? inputData.mobileNumber.replace(/-/g, '') : '');
      console.log('최종 requestData.mobileNumber:', requestData.mobileNumber);
      console.log('=== 개별 환자 등록 요청 데이터 ===');
      console.log(JSON.stringify(requestData, null, 2));
      
      // API 호출
      const result = await apiPost({
        url: `/v1/member/questionnaire/hospital/${selectHospital.id}/patient`,
        body: requestData
      });
      
      console.log('개별 환자 등록 응답:', result);
      
      if (result?.success) {
        alert('환자 등록이 완료되었습니다.');
        onSave(result.data);
        handleCloseModal();
      } else {
        alert('환자 등록에 실패했습니다: ' + (result?.message || '알 수 없는 오류'));
      }
      
    } catch (error) {
      console.error('개별 환자 등록 중 오류 발생:', error);
      alert('환자 등록 실패: ' + (error.message || '네트워크 오류'));
    } finally {
      setIsRegisteringPatient(false);
    }
  };
  
  // 엑셀 파일 선택 처리
  const handleExcelFileSelect = (e) => {
    const file = e.target.files?.[0];
    setSelectedExcelFile(file);
    setExcelUploadStatus(null);
    setExcelUploadErrors([]);
    
    if (file) {
      console.log('엑셀 파일 선택됨:', file.name);
    }
  };

  // 엑셀 일괄 등록 처리
  const handleBulkUploadPatients = async () => {
    if (!selectedExcelFile) {
      alert('업로드할 엑셀 파일을 선택하세요.');
      return;
    }

    try {
      setIsBulkUploading(true);
      
      const formData = new FormData();
      formData.append('file', selectedExcelFile);

      console.log('엑셀 일괄 등록 시작:', selectedExcelFile.name);
      console.log('엑셀 파일 정보:', {
        name: selectedExcelFile.name,
        type: selectedExcelFile.type,
        size: selectedExcelFile.size,
        lastModified: new Date(selectedExcelFile.lastModified).toISOString()
      });
      
      // 엑셀 업로드를 위한 axios 설정
      const token = localStorage.getItem('HOMEDEN_ACCESS_TOKEN');
      const response = await axios.post(
        `${process.env.REACT_APP_BACK_END_API_URL}/common/v1/member/patient-crm/hospital/${selectHospital.id}/bulk-upload`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      
      const result = response.data;
      console.log('엑셀 일괄 등록 응답:', result);
      
      if (result?.code === "0000") {
        setExcelUploadStatus({ success: true, message: '엑셀 데이터가 성공적으로 등록되었습니다.' });
        onSave(result.data);
        // 파일 선택 초기화
        setSelectedExcelFile(null);
        if (document.querySelector('.excel-file-input')) {
          document.querySelector('.excel-file-input').value = '';
        }
      } else {
        setExcelUploadStatus({ success: false, message: '엑셀 등록에 실패했습니다: ' + (result?.message || '알 수 없는 오류') });
      }
      
    } catch (error) {
      console.error('엑셀 일괄 등록 중 오류 발생:', error);
      setExcelUploadStatus({ success: false, message: '엑셀 등록에 실패했습니다: ' + (error.message || '네트워크 오류') });
    } finally {
      setIsBulkUploading(false);
    }
  };
  
  // 엑셀 템플릿 다운로드
  const downloadExcelTemplate = () => {
    alert('엑셀 템플릿 다운로드 기능이 구현되어야 합니다. (향후 추가 예정)');
  };
  
  // 모달 초기화 함수
  const resetModal = () => {
    setInputData({
      name: '',
      chartNumber: '',
      mobileNumber: '',
      gender: '',
      referralSource: '',
      patientType1: '',
      patientType2: '',
      birthday: '',
      firstVisitDate: '',
      lastVisitDate: '',
      age: '',
      address: '',
      guardianName: '',
      guardianPhone: '',
      insuranceType: false,
      autoRecall: false,
      nextAppointment: '',
      patientTags: '',
      memo: '',
      privacyConsent: true,
      smsConsent: true,
      zipcode: '',
      contentSearch: '',
      customerTendency: ''
    });
    setValidationErrors({});
    setSelectedExcelFile(null);
    setExcelUploadStatus(null);
    setExcelUploadErrors([]);
    if (document.querySelector('.excel-file-input')) {
      document.querySelector('.excel-file-input').value = '';
    }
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
    
    // 전화번호 자동 하이픈 처리
    if (name === 'mobileNumber' || name === 'guardianPhone') {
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
        [name]: formattedValue
      }));
      
      // 유효성 검사
      if (formattedValue && !isValidKoreanPhoneNumber(formattedValue)) {
        setValidationErrors(prev => ({
          ...prev,
          [name]: '유효하지 않은 전화번호입니다. 예) 010-1234-5678'
        }));
      } else {
        setValidationErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[name];
          return newErrors;
        });
      }
      
      return;
    }

    // 나이 필드 - 숫자만 입력 허용
    if (name === 'age') {
      const numericValue = value.replace(/[^0-9]/g, '');
      setInputData(prev => ({
        ...prev,
        age: numericValue ? parseInt(numericValue) : ''
      }));
      return;
    }
    
    // 일반 필드 처리 (드롭다운 포함)
    setInputData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // 기존 환자 조회 함수
  const fetchPatientByChartNumber = async () => {
    try {
      if (!inputData.chartNumber) {
        alert('차트번호를 입력하세요');
        return;
      }

      // TODO: 실제 백엔드 연동 시 구현
      alert('기존 환자 조회 기능은 향후 구현 예정입니다.');
    } catch (error) {
      console.error('기존 환자 조회 중 오류 발생:', error);
      alert('기존 환자 조회 실패');
    }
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
                {/* 입력 폼 전체 영역 */}
                {showIndividualForm && (
                  <>
                    <div className="mb-4 d-flex justify-content-end">
                      <div className="chart-search-container">
                        <Input
                          type="text"
                          name="chartNumber"
                          value={inputData.chartNumber}
                          onChange={handleInputChange}
                          placeholder="차트번호 입력"
                          style={{ width: '200px' }}
                        />
                        <Button
                          themeColor="success"
                          fillMode="solid"
                          onClick={fetchPatientByChartNumber}
                          className="ml-2"
                        >
                          기존 환자 조회
                        </Button>
                      </div>
                    </div>

                    <div className="form-grid">
                      {/* 첫째 행: 이름, 차트번호, 성별, 생년월일 */}
                      <div className="form-group">
                        <label className="form-label">이름 <span className="required-mark">*</span></label>
                        <Input
                          type="text"
                          name="name"
                          value={inputData.name}
                          onChange={handleInputChange}
                          placeholder="이름을 입력하세요"
                          validityStyles={validationErrors.name ? false : true}
                          valid={!validationErrors.name}
                        />
                        {validationErrors.name && (
                          <div className="error-message">{validationErrors.name}</div>
                        )}
                      </div>
                      
                      <div className="form-group">
                        <label className="form-label">차트번호</label>
                        <Input
                          type="text"
                          name="chartNumber"
                          value={inputData.chartNumber}
                          onChange={handleInputChange}
                          placeholder="차트번호를 입력하세요"
                        />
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
                          name="birthday"
                          value={inputData.birthday}
                          onChange={handleInputChange}
                        />
                      </div>
                      
                      {/* 둘째 행: 전화번호, 내원경로, 내원목적, 전신질환 */}
                      <div className="form-group">
                        <label className="form-label">전화번호 <span className="required-mark">*</span></label>
                        <Input
                          type="text"
                          name="mobileNumber"
                          value={inputData.mobileNumber}
                          onChange={handleInputChange}
                          placeholder="전화번호를 입력하세요 (예: 010-1234-5678)"
                          maxLength={13}
                          validityStyles={validationErrors.mobileNumber ? false : true}
                          valid={!validationErrors.mobileNumber}
                        />
                        {validationErrors.mobileNumber && (
                          <div className="error-message">{validationErrors.mobileNumber}</div>
                        )}
                        <div className="form-hint">하이픈(-)은 자동으로 입력됩니다</div>
                      </div>
                      
                      <div className="form-group">
                        <label className="form-label">내원경로</label>
                        <DropDownList
                          name="referralSource"
                          value={inputData.referralSource}
                          onChange={(e) => handleInputChange({
                            target: {
                              name: 'referralSource',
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
                          name="patientType1"
                          value={inputData.patientType1}
                          onChange={(e) => handleInputChange({
                            target: {
                              name: 'patientType1',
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
                          name="memo"
                          value={inputData.memo}
                          onChange={handleInputChange}
                          placeholder="전신질환 입력"
                        />
                      </div>
                      
                    </div>

                    {/* 개별 등록 버튼 */}
                    <div className="individual-register-section">
                      <Button 
                        onClick={handleRegisterIndividualPatient}
                        themeColor="primary"
                        fillMode="solid"
                        disabled={Object.keys(validationErrors).length > 0 || isRegisteringPatient}
                        style={{ width: '200px', height: '40px' }}
                      >
                        {isRegisteringPatient ? '등록 중...' : '개별 환자 등록'}
                      </Button>
                    </div>
                  </>
                )}
                
                {showExcelUpload && (
                  <>
                    <div className="section-divider">
                      <span>엑셀 일괄 등록</span>
                    </div>
                    
                    <div className="excel-section">
                      <h5 className="excel-title">구환 CRM을 위한 데이터 엑셀 업로드</h5>
                      <div className="excel-warning">파일을 선택한 후 '엑셀 일괄 등록' 버튼을 클릭하세요.</div>
                      
                      <div className="excel-upload-container">
                        <input
                          type="file"
                          accept=".xlsx, .xls"
                          onChange={handleExcelFileSelect}
                          className="excel-file-input"
                        />
                        {selectedExcelFile && (
                          <div className="selected-file-info">
                            선택된 파일: {selectedExcelFile.name}
                          </div>
                        )}
                        <div className="excel-template-link">
                          엑셀 템플릿은 <button type="button" className="template-download-btn" onClick={downloadExcelTemplate}>여기서 다운로드</button>할 수 있습니다.
                        </div>
                      </div>

                      {/* 엑셀 일괄 등록 버튼 */}
                      <div className="excel-register-section">
                        <Button 
                          onClick={handleBulkUploadPatients}
                          themeColor="success"
                          fillMode="solid"
                          disabled={!selectedExcelFile || isBulkUploading}
                          style={{ width: '200px', height: '40px' }}
                        >
                          {isBulkUploading ? '업로드 중...' : '엑셀 일괄 등록'}
                        </Button>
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
                  </>
                )}
              </CardBody>
            </Card>

            <div className="modal-footer">
              <Button 
                onClick={handleCloseModal}
                themeColor="light"
                fillMode="solid"
                className="mr-2"
              >
                닫기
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

          .individual-register-section {
            display: flex;
            justify-content: center;
            margin-bottom: 24px;
            padding: 16px;
            background-color: #f8f9fa;
            border-radius: 8px;
            border: 1px solid #e9ecef;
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

          .selected-file-info {
            color: #28a745;
            font-size: 12px;
            margin-bottom: 8px;
            font-weight: 500;
          }
          
          .excel-template-link {
            font-size: 12px;
            color: #6c757d;
            margin-bottom: 12px;
          }
          
          .template-download-btn {
            color: #007bff;
            text-decoration: underline;
            background: none;
            border: none;
            padding: 0;
            cursor: pointer;
          }

          .excel-register-section {
            display: flex;
            justify-content: center;
            margin-bottom: 16px;
            padding: 16px;
            background-color: #f8f9fa;
            border-radius: 8px;
            border: 1px solid #e9ecef;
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
  onSave: PropTypes.func.isRequired,
  showExcelUpload: PropTypes.bool,
  showIndividualForm: PropTypes.bool
};

export default PatientRegistrationModal;