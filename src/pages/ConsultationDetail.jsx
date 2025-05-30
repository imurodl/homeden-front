/**
 * ConsultationDetail
 *-------------------------------------------------------------------------------------------
 * 환자 상담 상세 페이지
 * 환자 정보, 상담 기록 내역, 새 상담 기록 양식을 포함합니다.
 * 
 *-------------------------------------------------------------------------------------------
 */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  CardBody,
  CardTitle,
} from "@progress/kendo-react-layout";
import { 
  Button,
  ButtonGroup,
  FloatingActionButton
} from '@progress/kendo-react-buttons';
import { Grid, GridColumn } from '@progress/kendo-react-grid';
import { 
  Input,
  NumericTextBox,
  Checkbox
} from '@progress/kendo-react-inputs';
import { 
  DropDownList 
} from '@progress/kendo-react-dropdowns';
import { 
  DatePicker,
  TimePicker
} from '@progress/kendo-react-dateinputs';
import { Dialog } from '@progress/kendo-react-dialogs';

import { PageHeader } from 'components/common/PageHeader';
import { 
  useLoginInfoStore, 
  useSelectHospitalStore,
  FullLoading,
  getFormatDate,
  getConsultationHistory,
  getPatientInfo,
  getDentists,
  getConsultants,
  saveConsultation,
  deleteConsultation,
  updateConsultation // apiPut 대신 updateConsultation 사용
} from 'libs';

// 테스트용 더미 데이터 생성 함수
const generateDummyConsultation = (patientId) => {
  return {
    id: 1,
    consultation_date: new Date('2025-05-20'),
    doctor: '임지훈',
    consultant: '임예지',
    result: '전체동의',
    diagnosis_amount: 4960000,
    consultation_amount: 4960000,
    memo: '초진 상담 진행',
    patient_id: patientId
  };
};

const generateDummyPatient = (patientId) => {
  return {
    id: patientId,
    registration_date: new Date('2025-05-21'),
    name: '신예찬',
    id_number: '00040704',
    phone_number: '010-2243-2370',
    gender: '남성',
    birth_date: new Date('2000-04-07'),
    age: 24,
    referral_source: '간판/현수막',
    has_visit: true,
    visit_area: '임플란트',
    has_insurance: true,
    insurance_period: '3년',
    caution: '',
    created_at: new Date('2025-05-21')
  };
};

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
    console.error('날짜 변환 오류:', error);
    return '';
  }
};

// 금액 형식화 함수
const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '';
  return new Intl.NumberFormat('ko-KR').format(amount) + '원';
};

// 스타일 상수 정의
const styles = {
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    border: 'none',
    marginBottom: '24px',
    overflow: 'hidden'
  },
  cardHeader: {
    padding: '24px 28px',
    borderBottom: '1px solid #f3f4f6',
    backgroundColor: '#fafbfc',
    borderRadius: '16px 16px 0 0'
  },
  cardTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#111827',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    letterSpacing: '-0.025em'
  },
  cardBody: {
    padding: '28px'
  },
  section: {
    backgroundColor: '#f9fafb',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '24px',
    border: '1px solid #f3f4f6',
    transition: 'all 0.3s ease',
    '&:hover': {
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
    }
  },
  sectionTitle: {
    fontSize: '1.125rem',
    fontWeight: '700',
    color: '#111827',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    letterSpacing: '-0.025em'
  },
  formLabel: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: '8px',
    letterSpacing: '-0.01em'
  },
  input: {
    width: '100%',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '0.875rem',
    transition: 'all 0.2s ease',
    backgroundColor: '#ffffff',
    height: '42px',
    '&:focus': {
      borderColor: '#6366f1',
      boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)',
      outline: 'none'
    },
    '&:hover': {
      borderColor: '#d1d5db'
    }
  },
  button: {
    primary: {
      backgroundColor: '#6366f1',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      padding: '10px 20px',
      fontSize: '0.875rem',
      fontWeight: '600',
      transition: 'all 0.2s ease',
      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      '&:hover': {
        backgroundColor: '#4f46e5',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
      }
    },
    secondary: {
      backgroundColor: '#ffffff',
      color: '#374151',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      padding: '10px 20px',
      fontSize: '0.875rem',
      fontWeight: '600',
      transition: 'all 0.2s ease',
      '&:hover': {
        backgroundColor: '#f9fafb',
        borderColor: '#d1d5db'
      }
    }
  },
  grid: {
    header: {
      backgroundColor: '#f9fafb',
      color: '#374151',
      fontWeight: '700',
      fontSize: '0.875rem',
      padding: '14px 20px',
      borderBottom: '2px solid #e5e7eb',
      letterSpacing: '-0.01em'
    },
    cell: {
      padding: '14px 20px',
      fontSize: '0.875rem',
      color: '#111827'
    },
    row: {
      transition: 'background-color 0.2s ease',
      borderBottom: '1px solid #f3f4f6',
      '&:hover': {
        backgroundColor: '#f9fafb'
      }
    }
  },
  status: {
    success: {
      backgroundColor: '#d1fae5',
      color: '#065f46',
      padding: '4px 12px',
      borderRadius: '6px',
      fontSize: '0.75rem',
      fontWeight: '600'
    },
    warning: {
      backgroundColor: '#fed7aa',
      color: '#92400e',
      padding: '4px 12px',
      borderRadius: '6px',
      fontSize: '0.75rem',
      fontWeight: '600'
    },
    error: {
      backgroundColor: '#fee2e2',
      color: '#991b1b',
      padding: '4px 12px',
      borderRadius: '6px',
      fontSize: '0.75rem',
      fontWeight: '600'
    }
  },
  actionButton: {
    base: {
      padding: '8px 16px',
      fontSize: '0.875rem',
      fontWeight: '600',
      borderRadius: '8px',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'all 0.2s ease',
      border: 'none',
      cursor: 'pointer'
    },
    edit: {
      backgroundColor: '#e0e7ff',
      color: '#4f46e5',
      '&:hover': {
        backgroundColor: '#c7d2fe',
        transform: 'translateY(-1px)'
      }
    },
    delete: {
      backgroundColor: '#fee2e2',
      color: '#dc2626',
      '&:hover': {
        backgroundColor: '#fecaca',
        transform: 'translateY(-1px)'
      }
    },
    message: {
      backgroundColor: '#d1fae5',
      color: '#059669',
      '&:hover': {
        backgroundColor: '#a7f3d0',
        transform: 'translateY(-1px)'
      }
    }
  },
  contactRecord: {
    container: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      border: '1px solid #e5e7eb',
      padding: '20px',
      marginBottom: '16px',
      transition: 'all 0.3s ease',
      '&:hover': {
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
        borderColor: '#d1d5db'
      }
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px',
      paddingBottom: '16px',
      borderBottom: '1px solid #f3f4f6'
    },
    title: {
      fontSize: '1.125rem',
      fontWeight: '700',
      color: '#111827',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      letterSpacing: '-0.025em'
    },
    toggleButton: {
      color: '#6366f1',
      backgroundColor: 'transparent',
      border: 'none',
      padding: '6px 12px',
      borderRadius: '6px',
      fontSize: '0.875rem',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      '&:hover': {
        backgroundColor: '#ede9fe',
        color: '#4f46e5'
      }
    },
    formGroup: {
      marginBottom: '0',
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    },
    label: {
      fontSize: '0.875rem',
      fontWeight: '600',
      color: '#6b7280',
      marginBottom: '8px',
      display: 'block',
      letterSpacing: '-0.01em'
    },
    input: {
      width: '100%',
      padding: '10px 14px',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      fontSize: '0.875rem',
      transition: 'all 0.2s ease',
      backgroundColor: '#ffffff',
      height: '42px',
      display: 'flex',
      alignItems: 'center',
      '&:focus': {
        borderColor: '#6366f1',
        boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)',
        outline: 'none'
      },
      '&:hover': {
        borderColor: '#d1d5db'
      }
    },
    addButton: {
      backgroundColor: '#ede9fe',
      color: '#6366f1',
      border: 'none',
      padding: '10px 20px',
      borderRadius: '8px',
      fontSize: '0.875rem',
      fontWeight: '600',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      '&:hover': {
        backgroundColor: '#ddd6fe',
        color: '#4f46e5',
        transform: 'translateY(-1px)'
      }
    },
    removeButton: {
      backgroundColor: '#fee2e2',
      color: '#dc2626',
      border: 'none',
      padding: '8px 16px',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      fontSize: '0.875rem',
      fontWeight: '600',
      '&:hover': {
        backgroundColor: '#fecaca',
        transform: 'translateY(-1px)'
      }
    }
  }
};

export const ConsultationDetail = () => {
  const { questionnaireAnswerId } = useParams();
  const navigate = useNavigate();
  const { selectHospital } = useSelectHospitalStore();
  const { loginInfo } = useLoginInfoStore();

  // 상태 관리
  const [isLoading, setIsLoading] = useState(true);
  const [patient, setPatient] = useState(null);
  const [consultations, setConsultations] = useState([]);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedConsultationId, setSelectedConsultationId] = useState(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingConsultation, setEditingConsultation] = useState(null);
  const [expandedSection, setExpandedSection] = useState({
    contactHistory: true
  });
  const [contactCount, setContactCount] = useState(1); // 표시할 연락 기록 수 (기본값: 1차 연락만)

  // 새 상담 기록 폼 상태
  const [newConsultation, setNewConsultation] = useState({
    consultation_date: new Date(),
    is_new_patient: true,
    doctor: '',
    consultant: '',
    result: '전체동의',
    diagnosis_amount: 0,
    consultation_amount: 0,
    treatment_plan: '',
    disagreement_reason: '',
    first_contact_date: null,
    first_contact_method: '전화',
    first_contact_memo: '',
    second_contact_date: null,
    second_contact_method: '전화',
    second_contact_memo: '',
    third_contact_date: null,
    third_contact_method: '전화',
    third_contact_memo: '',
    memo: ''
  });

  const [dentists, setDentists] = useState([]);
  const [consultants, setConsultants] = useState([]);
  const [formData, setFormData] = useState({
    patientType: { text: '신환', value: true }, // 초기값을 신환으로 설정
    diagnosisDentistId: '',
    consultantId: '',
    consultDate: new Date().toISOString(),
    consultResult: 1,
    diagnosisAmount: 0,
    agreedAmount: 0,
    treatmentPlan: '',
    consultMemo: '',
    firstContactDate: '',
    firstContactMethod: '',
    firstContactMemo: '',
    secondContactDate: '',
    secondContactMethod: '',
    secondContactMemo: '',
    thirdContactDate: '',
    thirdContactMethod: '',
    thirdContactMemo: ''
  });

  // 선택 옵션 목록
  const contactMethodOptions = [
    { text: '전화', value: '전화' },
    { text: 'SMS', value: 'SMS' },
    { text: '이메일', value: '이메일' },
    { text: '방문', value: '방문' },
    { text: '기태', value: '기타' }
  ];
  
  const consultationResultOptions = [
    { text: '전체동의', value: 1 },
    { text: '부분동의', value: 2 },
    { text: '미동의', value: 3 }
  ];
  
  const patientTypeOptions = [
    { text: '신환', value: true },
    { text: '구환', value: false }
  ];
  
  // 의사 및 상담자 목록 (실제로는 API에서 가져와야 함)
  const doctorOptions = ['김의사', '이의사', '박의사', '임지훈'];
  const consultantOptions = ['김상담', '이상담', '박상담', '임예지'];

  // 데이터 로드
  useEffect(() => {
    const fetchData = async () => {
      if (!selectHospital?.id) return;
      
      setIsLoading(true);
      try {
        // 환자 정보 가져오기
        const patientResult = await getPatientInfo(questionnaireAnswerId, selectHospital.id);
        if (patientResult?.success && patientResult?.data) {
          setPatient(patientResult.data);
        }

        // 상담 기록 가져오기
        const consultationResult = await getConsultationHistory(questionnaireAnswerId);
        if (consultationResult?.success && consultationResult?.data) {
          setConsultations(consultationResult.data);
        }

        const [dentistsData, consultantsData] = await Promise.all([
          getDentists(selectHospital.id),
          getConsultants(selectHospital.id)
        ]);
        
        // 데이터가 배열인지 확인하고 설정
        setDentists(Array.isArray(dentistsData?.data) ? dentistsData.data : []);
        setConsultants(Array.isArray(consultantsData?.data) ? consultantsData.data : []);
      } catch (error) {
        console.error('데이터 조회 실패:', error);
        setDentists([]);
        setConsultants([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [questionnaireAnswerId, selectHospital?.id]);

  // 폼 입력 핸들러
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // 드롭다운 핸들러
  const handleDropDownChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 날짜 핸들러
  const handleDateChange = (field, value) => {
    setNewConsultation(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 체크박스 핸들러
  const handleCheckboxChange = (field, value) => {
    setNewConsultation(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 숫자 입력 핸들러
  const handleNumericChange = (field, value) => {
    setNewConsultation(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 섹션 토글 핸들러
  const toggleSection = (section) => {
    setExpandedSection(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // 상담 기록 저장 핸들러
  const handleSaveConsultation = () => {
    // 실제 구현에서는 API 호출로 대체
    console.log('상담 기록 저장:', newConsultation);
    
    const newConsultationRecord = {
      id: consultations.length + 1,
      consultation_date: newConsultation.consultation_date,
      doctor: newConsultation.doctor,
      consultant: newConsultation.consultant,
      result: newConsultation.result,
      diagnosis_amount: newConsultation.diagnosis_amount,
      consultation_amount: newConsultation.consultation_amount,
      memo: newConsultation.memo || '',
      patient_id: questionnaireAnswerId
    };
    
    setConsultations(prev => [newConsultationRecord, ...prev]);
    
    // 폼 초기화
    setNewConsultation({
      consultation_date: new Date(),
      is_new_patient: true,
      doctor: '',
      consultant: '',
      result: '전체동의',
      diagnosis_amount: 0,
      consultation_amount: 0,
      treatment_plan: '',
      disagreement_reason: '',
      first_contact_date: null,
      first_contact_method: '전화',
      first_contact_memo: '',
      second_contact_date: null,
      second_contact_method: '전화',
      second_contact_memo: '',
      third_contact_date: null,
      third_contact_method: '전화',
      third_contact_memo: '',
      memo: ''
    });
  };

  // 상담 기록 삭제 핸들러
  const handleDeleteConsultation = async () => {
    try {
      await deleteConsultation(selectedConsultationId);
      setIsDeleteDialogOpen(false);
      setSelectedConsultationId(null);
      window.location.reload(); // 페이지 새로고침
    } catch (error) {
      alert('상담 내역 삭제에 실패했습니다.');
      console.error('상담 내역 삭제 실패:', error);
    }
  };

  // 상담 기록 수정 핸들러
  const handleEditConsultation = (id) => {
    const consultationToEdit = consultations.find(c => c.id === id);
    if (consultationToEdit) {
      setEditingConsultation(consultationToEdit);
      setFormData({
        ...formData,
        consultDate: consultationToEdit.created ? new Date(consultationToEdit.created) : new Date(),
        consultResult: { value: consultationToEdit.consultResult, text: consultationToEdit.consultResult === 1 ? '전체동의' : consultationToEdit.consultResult === 2 ? '부분동의' : '미동의' },
        consultantId: { value: consultationToEdit.consultantId, text: consultationToEdit.consultantName },
        diagnosisDentistId: { value: consultationToEdit.diagnosisDentistId, text: consultationToEdit.diagnosisDentistName },
        diagnosisAmount: consultationToEdit.diagnosisAmount,
        agreedAmount: consultationToEdit.agreedAmount,
        treatmentPlan: consultationToEdit.treatmentPlan,
        consultMemo: consultationToEdit.consultMemo,
        patientType: { text: consultationToEdit.patientType === 1 ? '신환' : '구환', value: consultationToEdit.patientType === 1 },
        firstContactDate: consultationToEdit.firstContactDate ? new Date(consultationToEdit.firstContactDate) : null,
        firstContactMethod: { value: consultationToEdit.firstContactMethod, text: consultationToEdit.firstContactMethod },
        firstContactMemo: consultationToEdit.firstContactMemo,
        secondContactDate: consultationToEdit.secondContactDate ? new Date(consultationToEdit.secondContactDate) : null,
        secondContactMethod: { value: consultationToEdit.secondContactMethod, text: consultationToEdit.secondContactMethod },
        secondContactMemo: consultationToEdit.secondContactMemo,
        thirdContactDate: consultationToEdit.thirdContactDate ? new Date(consultationToEdit.thirdContactDate) : null,
        thirdContactMethod: { value: consultationToEdit.thirdContactMethod, text: consultationToEdit.thirdContactMethod },
        thirdContactMemo: consultationToEdit.thirdContactMemo
      });
      setIsEditDialogOpen(true);
    }
  };

  // 수정된 상담 기록 저장 핸들러
  const handleUpdateConsultation = async () => {
    try {
      const updateData = {
        id: editingConsultation.id,
        questionnaireAnswerId: parseInt(questionnaireAnswerId),
        consultDate: formData.consultDate?.toISOString(),
        consultResult: formData.consultResult?.value,
        consultantId: formData.consultantId?.value,
        diagnosisDentistId: formData.diagnosisDentistId?.value,
        patientType: formData.patientType?.value ? 1 : 2, // 신환: 1, 구환: 2
        diagnosisAmount: formData.diagnosisAmount,
        agreedAmount: formData.agreedAmount,
        treatmentPlan: formData.treatmentPlan,
        consultMemo: formData.consultMemo,
        firstContactDate: formData.firstContactDate?.toISOString(),
        firstContactMethod: formData.firstContactMethod?.value,
        firstContactMemo: formData.firstContactMemo,
        secondContactDate: formData.secondContactDate?.toISOString(),
        secondContactMethod: formData.secondContactMethod?.value,
        secondContactMemo: formData.secondContactMemo,
        thirdContactDate: formData.thirdContactDate?.toISOString(),
        thirdContactMethod: formData.thirdContactMethod?.value,
        thirdContactMemo: formData.thirdContactMemo
      };

      const response = await updateConsultation(editingConsultation.id, updateData);
      
      if (response?.success) {
        setIsEditDialogOpen(false);
        setEditingConsultation(null);
        alert('상담 기록이 수정되었습니다.');
        window.location.reload();
      } else {
        throw new Error(response?.message || '상담 기록 수정에 실패했습니다.');
      }
    } catch (error) {
      console.error('Error updating consultation:', error);
      alert(error.message || '상담 기록 수정에 실패했습니다.');
    }
  };

  // 메시지 생성 핸들러
  const handleCreateMessage = (id) => {
    const consultation = consultations.find(c => c.id === id);
    if (consultation) {
      // 실제 구현에서는 메시지 생성 폼을 열거나 API 호출
      console.log('메시지 생성:', consultation);
      // 예시: 메시지 생성 성공 알림
      alert(`환자 ${patient?.name}님에게 메시지가 생성되었습니다.`);
    }
  };

  // 연락 기록 추가 핸들러
  const handleAddContact = () => {
    if (contactCount < 3) {
      setContactCount(prev => prev + 1);
    }
  };
  
  // 연락 기록 저장 핸들러
  const handleSaveContacts = () => {
    // 실제 구현에서는 API 호출로 대체
    console.log('연락 기록 저장:', {
      first_contact_date: newConsultation.first_contact_date,
      first_contact_method: newConsultation.first_contact_method,
      first_contact_memo: newConsultation.first_contact_memo,
      second_contact_date: contactCount >= 2 ? newConsultation.second_contact_date : null,
      second_contact_method: contactCount >= 2 ? newConsultation.second_contact_method : null,
      second_contact_memo: contactCount >= 2 ? newConsultation.second_contact_memo : null,
      third_contact_date: contactCount >= 3 ? newConsultation.third_contact_date : null,
      third_contact_method: contactCount >= 3 ? newConsultation.third_contact_method : null,
      third_contact_memo: contactCount >= 3 ? newConsultation.third_contact_memo : null,
    });
    
    // 필요시 성공 메시지 표시
    alert('연락 기록이 저장되었습니다.');
  };

  // 연락 기록 삭제 핸들러
  const handleRemoveContact = (index) => {
    // 1차, 2차, 3차 중 어떤 연락을 삭제할지 결정
    if (index === 0) {
      // 1차 연락 삭제 시, 2차를 1차로, 3차를 2차로 이동
      setNewConsultation(prev => ({
        ...prev,
        first_contact_date: prev.second_contact_date,
        first_contact_method: prev.second_contact_method,
        first_contact_memo: prev.second_contact_memo,
        second_contact_date: prev.third_contact_date,
        second_contact_method: prev.third_contact_method,
        second_contact_memo: prev.third_contact_memo,
        third_contact_date: null,
        third_contact_method: '전화',
        third_contact_memo: '',
      }));
      // 연락 수 감소 (단, 최소 1개 유지)
      if (contactCount > 1) {
        setContactCount(prev => prev - 1);
      } else {
        // 1차 연락이 유일한 경우, 초기화만 진행
        setNewConsultation(prev => ({
          ...prev,
          first_contact_date: null,
          first_contact_method: '전화',
          first_contact_memo: '',
        }));
      }
    } else if (index === 1) {
      // 2차 연락 삭제 시, 3차를 2차로 이동
      setNewConsultation(prev => ({
        ...prev,
        second_contact_date: prev.third_contact_date,
        second_contact_method: prev.third_contact_method,
        second_contact_memo: prev.third_contact_memo,
        third_contact_date: null,
        third_contact_method: '전화',
        third_contact_memo: '',
      }));
      setContactCount(prev => prev - 1);
    } else if (index === 2) {
      // 3차 연락 삭제
      setNewConsultation(prev => ({
        ...prev,
        third_contact_date: null,
        third_contact_method: '전화',
        third_contact_memo: '',
      }));
      setContactCount(prev => prev - 1);
    }
  };

  const handleSave = async () => {
    try {
      // 저장 직전에 데이터 변환
      const saveData = {
        questionnaireAnswerId: parseInt(questionnaireAnswerId),
        consultDate: formData.consultDate || new Date().toISOString(),
        consultResult: formData.consultResult?.value,
        consultantId: formData.consultantId?.value,
        diagnosisDentistId: formData.diagnosisDentistId?.value,
        patientType: newConsultation.is_new_patient ? 1 : 2,  // 신환: 1, 구환: 2
        diagnosisAmount: formData.diagnosisAmount,
        agreedAmount: formData.agreedAmount,
        treatmentPlan: formData.treatmentPlan,
        consultMemo: formData.consultMemo,
        // 연락 기록 데이터를 개별 필드로 전송
        firstContactDate: formData.firstContactDate,
        firstContactMethod: formData.firstContactMethod?.value,
        firstContactMemo: formData.firstContactMemo,
        secondContactDate: formData.secondContactDate,
        secondContactMethod: formData.secondContactMethod?.value,
        secondContactMemo: formData.secondContactMemo,
        thirdContactDate: formData.thirdContactDate,
        thirdContactMethod: formData.thirdContactMethod?.value,
        thirdContactMemo: formData.thirdContactMemo
      };

      await saveConsultation(saveData);
      alert('상담 기록이 저장되었습니다.');
      window.location.reload();  // 페이지 새로고침
    } catch (error) {
      console.error('Error saving consultation:', error);
      alert('상담 기록 저장에 실패했습니다.');
    }
  };

  if (isLoading) {
    return <FullLoading />;
  }

  return (
    <Card className="card-container" style={styles.card}>
      <PageHeader 
        hospitalName={selectHospital?.name} 
        pageTitle={`환자 상담 - ${patient?.name}`} 
      />
      
      <CardBody style={styles.cardBody}>
        {/* 상담 기록 내역 섹션 */}
        <Card style={styles.card}>
          <CardTitle style={styles.cardHeader}>
            <div className="d-flex justify-content-between align-items-center">
              <h3 style={styles.cardTitle}>
                <i className="k-icon k-i-table" style={{ color: '#6366f1' }}></i>
                상담 기록 내역
              </h3>
            </div>
          </CardTitle>
          <CardBody style={styles.cardBody}>
            <Grid
              data={consultations}
              style={{ 
                minHeight: '200px',
                border: 'none',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
              }}
              rowHeight={52}
              headerClassName="k-grid-header"
              rowClassName={(e) => {
                return e.dataItem.result === '전체동의' ? 'consultation-full-agree' :
                       e.dataItem.result === '부분동의' ? 'consultation-partial-agree' :
                       'consultation-disagree';
              }}
              noRecords={() => (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '40px 20px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '12px',
                  gap: '16px'
                }}>
                  <div style={{
                    width: '64px',
                    height: '64px',
                    backgroundColor: '#e5e7eb',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <i className="k-icon k-i-table" style={{ fontSize: '32px', color: '#9ca3af' }}></i>
                  </div>
                  <div style={{
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    color: '#374151',
                    textAlign: 'center'
                  }}>
                    아직 상담 기록이 없습니다
                  </div>
                  <div style={{
                    fontSize: '0.875rem',
                    color: '#6b7280',
                    textAlign: 'center',
                    maxWidth: '400px',
                    lineHeight: '1.5'
                  }}>
                    하단의 '새 상담 기록' 섹션에서 첫 상담을 등록해보세요.
                  </div>
                </div>
              )}
            >
              <GridColumn 
                field="created" 
                title="상담일자" 
                width="150px"
                headerClassName="grid-header-cell"
                className="grid-cell" 
                cell={({ dataItem }) => (
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center',
                      fontSize: '0.95rem',
                      fontWeight: '500',
                      color: '#374151'
                    }}>
                      <i className="k-icon k-i-calendar" style={{ marginRight: '8px', color: '#6366f1', fontSize: '16px' }}></i>
                      {formatDate(dataItem.created)}
                    </div>
                  </td>
                )}
              />
              <GridColumn field="diagnosisDentistName" title="진단원장" width="130px" 
                headerClassName="grid-header-cell"
                className="grid-cell" 
                cell={({ dataItem }) => (
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <i className="k-icon k-i-user" style={{ marginRight: '8px', color: '#374151', fontSize: '16px' }}></i>
                      {dataItem.diagnosisDentistName}
                    </div>
                  </td>
                )}
              />
              <GridColumn field="consultantName" title="상담자" width="130px" 
                headerClassName="grid-header-cell"
                className="grid-cell" 
                cell={({ dataItem }) => (
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <i className="k-icon k-i-user-female" style={{ marginRight: '8px', color: '#8b5cf6', fontSize: '16px' }}></i>
                      {dataItem.consultantName}
                    </div>
                  </td>
                )}
              />
              <GridColumn field="consultResult" title="상담결과" width="130px" 
                headerClassName="grid-header-cell"
                className="grid-cell" 
                cell={({ dataItem }) => (
                  <td style={{ padding: '14px 20px' }}>
                    <span style={{ 
                      padding: '6px 12px', 
                      borderRadius: '20px', 
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      color: 'white',
                      backgroundColor: 
                        dataItem.consultResult === 1 ? '#10b981' : 
                        dataItem.consultResult === 2 ? '#f59e0b' : '#ef4444'
                    }}>
                      <i className={`k-icon ${
                        dataItem.consultResult === 1 ? 'k-i-check-circle' : 
                        dataItem.consultResult === 2 ? 'k-i-warning-circle' : 'k-i-close-circle'
                      }`} style={{ fontSize: '14px' }}></i>
                      {dataItem.consultResult === 1 ? '전체동의' : 
                       dataItem.consultResult === 2 ? '부분동의' : '미동의'}
                    </span>
                  </td>
                )}
              />
              <GridColumn 
                field="diagnosisAmount" 
                title="진단금액" 
                width="150px"
                headerClassName="grid-header-cell"
                className="grid-cell text-end" 
                cell={({ dataItem }) => (
                  <td style={{ textAlign: 'right', fontWeight: '600', padding: '14px 20px' }}>
                    {formatCurrency(dataItem.diagnosisAmount)}
                  </td>
                )}
              />
              <GridColumn 
                field="agreedAmount" 
                title="상담금액" 
                width="150px"
                headerClassName="grid-header-cell"
                className="grid-cell text-end" 
                cell={({ dataItem }) => (
                  <td style={{ textAlign: 'right', fontWeight: '600', color: '#6366f1', padding: '14px 20px' }}>
                    {formatCurrency(dataItem.agreedAmount)}
                  </td>
                )}
              />
              <GridColumn field="consultMemo" title="상담메모" width="300px" 
                headerClassName="grid-header-cell"
                className="grid-cell" 
                cell={({ dataItem }) => (
                  <td style={{ padding: '14px 20px' }}>
                    {dataItem.consultMemo ? (
                      <div style={{ 
                        maxHeight: '40px', 
                        overflow: 'hidden', 
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        lineHeight: '1.3',
                        fontSize: '0.95rem'
                      }}>
                        {dataItem.consultMemo}
                      </div>
                    ) : (
                      <span style={{ color: '#bbb', fontStyle: 'italic' }}>메모 없음</span>
                    )}
                  </td>
                )}
              />
              <GridColumn 
                title="액션" 
                width="280px" 
                headerClassName="grid-header-cell"
                className="grid-cell" 
                cell={({ dataItem }) => (
                  <td>
                    <div className="d-flex flex-wrap gap-2">
                      <Button 
                        icon="edit" 
                        size="small"
                        look="flat"
                        themeColor="info"
                        style={{
                          ...styles.actionButton.base,
                          ...styles.actionButton.edit
                        }}
                        onClick={() => handleEditConsultation(dataItem.id)}
                      >
                        수정
                      </Button>
                      <Button 
                        icon="delete" 
                        size="small"
                        look="flat"
                        themeColor="error"
                        style={{
                          ...styles.actionButton.base,
                          ...styles.actionButton.delete
                        }}
                        onClick={() => {
                          setSelectedConsultationId(dataItem.id);
                          setIsDeleteDialogOpen(true);
                        }}
                      >
                        삭제
                      </Button>
                      <Button 
                        icon="comment" 
                        size="small"
                        look="flat"
                        themeColor="success"
                        style={{
                          ...styles.actionButton.base,
                          ...styles.actionButton.message
                        }}
                        onClick={() => handleCreateMessage(dataItem.id)}
                      >
                        메시지
                      </Button>
                    </div>
                  </td>
                )}
              />
            </Grid>
          </CardBody>
        </Card>

        {/* 환자 정보 섹션 */}
        <Card style={styles.card}>
          <CardTitle style={styles.cardHeader}>
            <div className="d-flex justify-content-between align-items-center">
              <h3 style={styles.cardTitle}>
                <i className="k-icon k-i-user" style={{ color: '#4f46e5' }}></i>
                환자 정보
              </h3>
            </div>
          </CardTitle>
          <CardBody style={styles.cardBody}>
            {/* 핵심 정보 섹션 - 이름, 성별, 나이, 전화번호 */}
            <div className="row py-2 mb-3" style={{ backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', padding: '10px', borderLeft: '3px solid #3498db' }}>
              <div className="col-md-3">
                <div className="mb-1">
                  <label className="form-label" style={{ fontSize: '0.85rem', color: '#6c757d', fontWeight: '600', marginBottom: '2px' }}>이름</label>
                  <div style={{ fontSize: '1.1rem', color: '#2c3e50', fontWeight: 'bold' }}>{patient?.name || '-'}</div>
                </div>
              </div>
              <div className="col-md-2">
                <div className="mb-1">
                  <label className="form-label" style={{ fontSize: '0.85rem', color: '#6c757d', fontWeight: '600', marginBottom: '2px' }}>성별</label>
                  <div style={{ fontSize: '1.05rem', color: '#2c3e50' }}>
                    {patient?.gender === 1 ? 
                      <span style={{ color: '#3498db' }}><i className="k-icon k-i-user-male"></i> 남성</span> : 
                      <span style={{ color: '#e83e8c' }}><i className="k-icon k-i-user-female"></i> 여성</span>}
                  </div>
                </div>
              </div>
              <div className="col-md-2">
                <div className="mb-1">
                  <label className="form-label" style={{ fontSize: '0.85rem', color: '#6c757d', fontWeight: '600', marginBottom: '2px' }}>나이</label>
                  <div style={{ fontSize: '1.05rem', color: '#2c3e50' }}>
                    {patient?.birthday ? 
                      new Date().getFullYear() - new Date(patient.birthday).getFullYear() + '세' : 
                      '-'}
                  </div>
                </div>
              </div>
              <div className="col-md-5">
                <div className="mb-1">
                  <label className="form-label" style={{ fontSize: '0.85rem', color: '#6c757d', fontWeight: '600', marginBottom: '2px' }}>전화번호</label>
                  <div style={{ fontSize: '1.05rem', color: '#2c3e50' }}>
                    <i className="k-icon k-i-phone" style={{ marginRight: '5px', color: '#27ae60' }}></i>
                    {patient?.phoneNumber || '-'}
                  </div>
                </div>
              </div>
            </div>
            
            {/* 기본 정보 섹션 */}
            <div className="row gy-2 mb-3" style={{ backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', padding: '10px', borderLeft: '3px solid #f39c12' }}>
              <div className="col-md-3">
                <div className="mb-1">
                  <label className="form-label" style={{ fontSize: '0.85rem', color: '#6c757d', fontWeight: '600', marginBottom: '2px' }}>생년월일</label>
                  <div style={{ fontSize: '1rem', color: '#2c3e50' }}>
                    <i className="k-icon k-i-calendar" style={{ marginRight: '5px', color: '#f39c12' }}></i>
                    {formatDate(new Date(patient?.birthday)) || '-'}
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="mb-1">
                  <label className="form-label" style={{ fontSize: '0.85rem', color: '#6c757d', fontWeight: '600', marginBottom: '2px' }}>등록일</label>
                  <div style={{ fontSize: '1rem', color: '#2c3e50' }}>
                    {formatDate(new Date(patient?.created)) || '-'}
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="mb-1">
                  <label className="form-label" style={{ fontSize: '0.85rem', color: '#6c757d', fontWeight: '600', marginBottom: '2px' }}>내원경로</label>
                  <div style={{ fontSize: '1rem', color: '#2c3e50' }}>
                    {patient?.answers?.find(a => a.id === 'q13')?.answer || '-'}
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="mb-1">
                  <label className="form-label" style={{ fontSize: '0.85rem', color: '#6c757d', fontWeight: '600', marginBottom: '2px' }}>내원목적</label>
                  <div style={{ fontSize: '1rem', color: '#2c3e50' }}>
                    {patient?.answers?.find(a => a.id === 'q11')?.answer || '-'}
                  </div>
                </div>
              </div>
            </div>
            
            {/* 추가 정보 섹션 */}
            <div className="row gy-2" style={{ backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', padding: '10px', borderLeft: '3px solid #9b59b6' }}>
              <div className="col-md-3">
                <div className="mb-1">
                  <label className="form-label" style={{ fontSize: '0.85rem', color: '#6c757d', fontWeight: '600', marginBottom: '2px' }}>보험유무</label>
                  <div style={{ fontSize: '1rem', color: '#2c3e50' }}>
                    {patient?.answers?.find(a => a.id === 'q6')?.answer === '가입했어요' ? 
                      <span style={{ color: '#27ae60' }}><i className="k-icon k-i-check-circle"></i> 가입{patient?.answers?.find(a => a.id === 'q7')?.answer ? `(${patient.answers.find(a => a.id === 'q7').answer})` : ''}</span> : 
                      <span style={{ color: '#e74c3c' }}><i className="k-icon k-i-close-circle"></i> 미가입</span>}
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="mb-1">
                  <label className="form-label" style={{ fontSize: '0.85rem', color: '#6c757d', fontWeight: '600', marginBottom: '2px', display: 'flex', alignItems: 'center' }}>
                    <span>주의사항</span>
                    {patient?.answers?.find(a => a.id === 'q19')?.answer?.includes('해당사항 없음') === false && 
                     <span style={{ marginLeft: '5px', padding: '1px 6px', backgroundColor: '#e74c3c', color: 'white', borderRadius: '10px', fontSize: '0.7rem' }}>중요</span>}
                  </label>
                  <div style={{ fontSize: '1rem', color: patient?.answers?.find(a => a.id === 'q19')?.answer?.includes('해당사항 없음') === false ? '#e74c3c' : '#2c3e50', fontWeight: patient?.answers?.find(a => a.id === 'q19')?.answer?.includes('해당사항 없음') === false ? 'bold' : 'normal' }}>
                    {patient?.answers?.find(a => a.id === 'q19')?.answer || '없음'}
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="mb-1">
                  <label className="form-label" style={{ fontSize: '0.85rem', color: '#6c757d', fontWeight: '600', marginBottom: '2px' }}>메모</label>
                  <div style={{ fontSize: '1rem', color: '#2c3e50', backgroundColor: patient?.answers?.find(a => a.id === 'q27')?.answer ? '#f8f4e3' : 'transparent', padding: patient?.answers?.find(a => a.id === 'q27')?.answer ? '5px 8px' : '0', borderRadius: '4px' }}>
                    {patient?.answers?.find(a => a.id === 'q27')?.answer || '없음'}
                  </div>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* 새 상담 기록 섹션 */}
        <Card style={styles.card}>
          <CardTitle style={styles.cardHeader}>
            <div className="d-flex justify-content-between align-items-center">
              <h3 style={styles.cardTitle}>
                <i className="k-icon k-i-plus-circle" style={{ color: '#6366f1' }}></i>
                새 상담 기록
              </h3>
            </div>
          </CardTitle>
          <CardBody style={styles.cardBody}>
            {/* 기본 정보 섹션 */}
            <div className="p-3 mb-4" style={styles.section}>
              <h5 style={styles.sectionTitle}>
                <i className="k-icon k-i-info-circle" style={{ color: '#6366f1' }}></i>
                기본 정보
              </h5>
              <div className="row mb-4">
                <div className="col-md-4">
                  <div className="mb-3">
                    <label className="form-label" style={styles.formLabel}>상담 일자</label>
                    <DatePicker
                      value={newConsultation.consultation_date}
                      onChange={(e) => handleDateChange('consultation_date', e.value)}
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
                <i className="k-icon k-i-dollar" style={{ color: '#6366f1' }}></i>
                상담 결과 및 금액
              </h5>
              <div className="row mb-4">
                <div className="col-md-4">
                  <div className="mb-3">
                    <label className="form-label" style={styles.formLabel}>상담결과</label>
                    <DropDownList
                      data={consultationResultOptions}
                      textField="text"
                      dataItemKey="value"
                      value={formData.consultResult}
                      onChange={(e) => handleInputChange({ target: { name: 'consultResult', value: e.target.value } })}
                      style={{
                        ...styles.input,
                        backgroundColor: 
                          formData.consultResult?.value === 1 ? styles.status.success.backgroundColor : 
                          formData.consultResult?.value === 2 ? styles.status.warning.backgroundColor : 
                          formData.consultResult?.value === 3 ? styles.status.error.backgroundColor : '#ffffff',
                        borderColor: 
                          formData.consultResult?.value === 1 ? '#10b981' : 
                          formData.consultResult?.value === 2 ? '#f59e0b' : 
                          formData.consultResult?.value === 3 ? '#ef4444' : '#e5e7eb'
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
                <i className="k-icon k-i-note" style={{ color: '#6366f1' }}></i>
                상세 정보 및 메모
              </h5>
              <div className="row mb-4">
                <div className="col-md-6">
                  <label className="form-label" style={styles.formLabel}>치료 계획 및 상세 사항</label>
                  <Input
                    name="treatmentPlan"
                    value={formData.treatmentPlan}
                    onChange={handleInputChange}
                    multiline={true}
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
                        <i className="k-icon k-i-warning" style={{ marginRight: '6px' }}></i>
                        비동의 사유
                      </span>
                    ) : '상담 메모'}
                  </label>
                  <Input
                    name="consultMemo"
                    value={formData.consultMemo}
                    onChange={handleInputChange}
                    multiline={true}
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
                  <i className="k-icon k-i-phone" style={{ color: '#6366f1' }}></i>
                  연락 기록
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
      </CardBody>

      {/* 삭제 확인 다이얼로그 */}
      {isDeleteDialogOpen && (
        <Dialog 
          title="상담 기록 삭제" 
          onClose={() => setIsDeleteDialogOpen(false)}
          style={{
            borderRadius: '16px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }}
        >
          <div style={{ padding: '24px' }}>
            <p style={{ fontSize: '1rem', color: '#374151', marginBottom: '24px', lineHeight: '1.6' }}>
              <i className="k-icon k-i-warning" style={{ color: '#ef4444', marginRight: '8px', fontSize: '20px' }}></i>
              이 상담 기록을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
            </p>
            <div className="k-dialog-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <Button 
                onClick={() => setIsDeleteDialogOpen(false)}
                style={styles.button.secondary}
              >
                취소
              </Button>
              <Button 
                themeColor="primary" 
                onClick={handleDeleteConsultation}
                style={{
                  ...styles.button.primary,
                  backgroundColor: '#ef4444',
                  '&:hover': {
                    backgroundColor: '#dc2626'
                  }
                }}
              >
                삭제
              </Button>
            </div>
          </div>
        </Dialog>
      )}

      {/* 수정 다이얼로그 */}
      {isEditDialogOpen && (
        <Dialog 
          title="상담 기록 수정" 
          onClose={() => setIsEditDialogOpen(false)}
          style={{
            borderRadius: '16px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }}
        >
          <div style={{ padding: '24px' }}>
            {/* 기본 정보 섹션 */}
            <div className="mb-4">
              <h6 style={{...styles.sectionTitle, fontSize: '1rem', marginBottom: '16px'}}>
                <i className="k-icon k-i-info-circle" style={{ color: '#6366f1' }}></i>
                기본 정보
              </h6>
              <div className="row mb-3">
                <div className="col-md-4">
                  <label className="form-label" style={styles.formLabel}>상담 일자</label>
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
            <div className="mb-4">
              <h6 style={{...styles.sectionTitle, fontSize: '1rem', marginBottom: '16px'}}>
                <i className="k-icon k-i-dollar" style={{ color: '#6366f1' }}></i>
                상담 결과 및 금액
              </h6>
              <div className="row mb-3">
                <div className="col-md-4">
                  <label className="form-label" style={styles.formLabel}>상담결과</label>
                  <DropDownList
                    data={consultationResultOptions}
                    textField="text"
                    dataItemKey="value"
                    value={formData.consultResult}
                    onChange={(e) => handleInputChange({ target: { name: 'consultResult', value: e.target.value } })}
                    style={{ width: '100%' }}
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
            <div className="mb-4">
              <h6 style={{...styles.sectionTitle, fontSize: '1rem', marginBottom: '16px'}}>
                <i className="k-icon k-i-note" style={{ color: '#6366f1' }}></i>
                상세 정보 및 메모
              </h6>
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label" style={styles.formLabel}>치료 계획 및 상세 사항</label>
                  <Input
                    name="treatmentPlan"
                    value={formData.treatmentPlan}
                    onChange={handleInputChange}
                    multiline={true}
                    rows={3}
                    style={{
                      ...styles.input,
                      minHeight: '80px',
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
                        <i className="k-icon k-i-warning" style={{ marginRight: '6px' }}></i>
                        비동의 사유
                      </span>
                    ) : '상담 메모'}
                  </label>
                  <Input
                    name="consultMemo"
                    value={formData.consultMemo}
                    onChange={handleInputChange}
                    multiline={true}
                    rows={3}
                    style={{
                      ...styles.input,
                      minHeight: '80px',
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
            <div className="mb-4">
              <h6 style={{...styles.sectionTitle, fontSize: '1rem', marginBottom: '16px'}}>
                <i className="k-icon k-i-phone" style={{ color: '#6366f1' }}></i>
                연락 기록
              </h6>
              <div className="row mb-2 align-items-end">
                <div className="col-md-4">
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
                <div className="col-md-4">
                  <label className="form-label" style={styles.formLabel}>1차 연락방법</label>
                  <DropDownList
                    data={contactMethodOptions}
                    textField="text"
                    dataItemKey="value"
                    value={formData.firstContactMethod}
                    onChange={(e) => handleInputChange({ target: { name: 'firstContactMethod', value: e.target.value } })}
                    style={{
                      ...styles.input,
                      minHeight: '42px'
                    }}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label" style={styles.formLabel}>1차 메모</label>
                  <Input
                    name="firstContactMemo"
                    value={formData.firstContactMemo}
                    onChange={handleInputChange}
                    style={{
                      ...styles.input,
                      minHeight: '42px'
                    }}
                  />
                </div>
              </div>

              <div className="row mb-2 align-items-end">
                <div className="col-md-4">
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
                <div className="col-md-4">
                  <label className="form-label" style={styles.formLabel}>2차 연락방법</label>
                  <DropDownList
                    data={contactMethodOptions}
                    textField="text"
                    dataItemKey="value"
                    value={formData.secondContactMethod}
                    onChange={(e) => handleInputChange({ target: { name: 'secondContactMethod', value: e.target.value } })}
                    style={{
                      ...styles.input,
                      minHeight: '42px'
                    }}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label" style={styles.formLabel}>2차 메모</label>
                  <Input
                    name="secondContactMemo"
                    value={formData.secondContactMemo}
                    onChange={handleInputChange}
                    style={{
                      ...styles.input,
                      minHeight: '42px'
                    }}
                  />
                </div>
              </div>

              <div className="row align-items-end">
                <div className="col-md-4">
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
                <div className="col-md-4">
                  <label className="form-label" style={styles.formLabel}>3차 연락방법</label>
                  <DropDownList
                    data={contactMethodOptions}
                    textField="text"
                    dataItemKey="value"
                    value={formData.thirdContactMethod}
                    onChange={(e) => handleInputChange({ target: { name: 'thirdContactMethod', value: e.target.value } })}
                    style={{
                      ...styles.input,
                      minHeight: '42px'
                    }}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label" style={styles.formLabel}>3차 메모</label>
                  <Input
                    name="thirdContactMemo"
                    value={formData.thirdContactMemo}
                    onChange={handleInputChange}
                    style={{
                      ...styles.input,
                      minHeight: '42px'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="k-dialog-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', padding: '24px', borderTop: '1px solid #f3f4f6' }}>
            <Button 
              onClick={() => setIsEditDialogOpen(false)}
              style={styles.button.secondary}
            >
              취소
            </Button>
            <Button 
              themeColor="primary" 
              onClick={handleUpdateConsultation}
              style={styles.button.primary}
            >
              저장
            </Button>
          </div>
        </Dialog>
      )}
    </Card>
  );
};

export default ConsultationDetail; 