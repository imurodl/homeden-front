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
 import { 
   Input,
   TextArea,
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
 import { SvgIcon } from '@progress/kendo-react-common';
 import { userIcon, userSettingsIcon } from '@progress/kendo-svg-icons';
 import {
  InfoIcon, CalendarIcon, WalkingIcon, BullseyeIcon, ShieldIcon,
  HeartIcon, PillsIcon, SyringeIcon, WarningIcon, ClipboardListIcon,
  MoneyIcon, FileSignatureIcon, PhoneIcon, EditIcon, SaveIcon
} from 'components/icons/Icons';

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
 
 const ConsultationDetail = () => {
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
 
   // 맞춤 메시지 생성 모달 상태
   const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
   const [messageStep, setMessageStep] = useState(1);
   const [messageData, setMessageData] = useState({
     // 1단계: 환자 성향 분석
     personality: '',
     infoPreference: '',
     communicationStyle: '',
     // 2단계: 관심사 및 우려사항
     interests: [],
     anxieties: [],
     lifestyle: [],
     // 3단계: 치료 및 예약 정보
     todayTreatment: '',
     nextTreatment: '',
     appointmentDate: null,
     appointmentTime: null
   });
   const [selectedPatientForMessage, setSelectedPatientForMessage] = useState(null);

   // 생성된 메시지 보기 모달 상태
   const [isViewMessageModalOpen, setIsViewMessageModalOpen] = useState(false);
   const [selectedMessages, setSelectedMessages] = useState({
     consultMessage: '',
     nextVisitMessage: ''
   });
   const [editingMessages, setEditingMessages] = useState({
     consultMessage: '',
     nextVisitMessage: ''
   });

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
       setSelectedPatientForMessage(consultation);
       setIsMessageModalOpen(true);
       setMessageStep(1);
       // 메시지 데이터 초기화
       setMessageData({
         personality: '',
         infoPreference: '',
         communicationStyle: '',
         interests: [],
         anxieties: [],
         lifestyle: [],
         todayTreatment: '',
         nextTreatment: '',
         appointmentDate: null,
         appointmentTime: null
       });
     }
   };
 
   // 메시지 모달 핸들러들
   const handleMessageNext = () => {
     if (messageStep < 4) {
       setMessageStep(messageStep + 1);
     }
   };

   const handleMessagePrev = () => {
     if (messageStep > 1) {
       setMessageStep(messageStep - 1);
     }
   };

   const handleMessageDataChange = (field, value) => {
     setMessageData(prev => ({
       ...prev,
       [field]: value
     }));
   };

   const handleArrayFieldChange = (field, value, isChecked) => {
     setMessageData(prev => ({
       ...prev,
       [field]: isChecked 
         ? [...prev[field], value]
         : prev[field].filter(item => item !== value)
     }));
   };

   const handleGenerateMessage = async () => {
     try {
       setIsLoading(true);
       
       // 모달 데이터를 API 요청 형식으로 변환
       const requestData = {
         anxietyFactors: messageData.anxieties || [],
         appointmentDate: messageData.appointmentDate ? 
           messageData.appointmentDate.toISOString().split('T')[0] : null, // yyyy-MM-dd 형식
         appointmentTime: messageData.appointmentTime ? 
           messageData.appointmentTime.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : null, // HH:mm 형식
         communicationStyle: messageData.communicationStyle || '',
         informationPreference: messageData.infoPreference || '',
         lifestyle: messageData.lifestyle || [],
         nextTreatment: messageData.nextTreatment || '',
         personalityType: messageData.personality || '',
         priorityConcerns: messageData.interests || [],
         todayTreatment: messageData.todayTreatment || ''
       };

       console.log('맞춤 메시지 생성 요청 데이터:', requestData);
       
       // 상담 기록의 ID 사용 (숫자형)
       const consultationId = selectedPatientForMessage?.id;
       if (!consultationId) {
         throw new Error('상담 기록 정보를 찾을 수 없습니다.');
       }

       console.log('사용할 consultationId:', consultationId);

       // API 호출
       const response = await fetch(`${process.env.REACT_APP_BACK_END_API_URL}/common/v1/member/consultant/${consultationId}/messages/both`, {
         method: 'POST',
         headers: {
           'Content-Type': 'application/json',
           'Authorization': `Bearer ${localStorage.getItem('HOMEDEN_ACCESS_TOKEN')}`
         },
         body: JSON.stringify(requestData)
       });

       const result = await response.json();
       console.log('맞춤 메시지 생성 응답:', result);

       if (result.code === '0000' && result.data) {
         const { happyCallMessage, nextVisitMessage } = result.data;
         
         // 생성 성공 여부 확인
         if (happyCallMessage?.success || nextVisitMessage?.success) {
           // 생성된 메시지를 상담 기록에 업데이트
           const updateData = {};
           
           if (happyCallMessage?.success && happyCallMessage.generatedMessage) {
             updateData.happyCallMessage = happyCallMessage.generatedMessage;
           }
           
           if (nextVisitMessage?.success && nextVisitMessage.generatedMessage) {
             updateData.nextVisitMessage = nextVisitMessage.generatedMessage;
           }

           // 상담 기록 업데이트 API 호출 (기존 updateConsultation 함수 사용)
           if (Object.keys(updateData).length > 0) {
             await updateConsultation(selectedPatientForMessage.id, {
               ...selectedPatientForMessage,
               ...updateData
             });
           }

           alert(`맞춤 메시지가 성공적으로 생성되었습니다!
           
생성된 메시지:
${happyCallMessage?.success ? '✅ 상담 후 메시지' : '❌ 상담 후 메시지 생성 실패'}
${nextVisitMessage?.success ? '✅ 다음 방문 안내 메시지' : '❌ 다음 방문 안내 메시지 생성 실패'}

${happyCallMessage?.errorMessage || nextVisitMessage?.errorMessage ? 
  '\n오류 메시지: ' + (happyCallMessage?.errorMessage || nextVisitMessage?.errorMessage) : ''}`);
           
           setIsMessageModalOpen(false);
           
           // 상담 기록 목록 다시 불러오기 (버튼 상태 업데이트를 위해)
           const consultationResult = await getConsultationHistory(questionnaireAnswerId);
           if (consultationResult?.success && consultationResult?.data) {
             setConsultations(consultationResult.data);
           }
         } else {
           throw new Error(happyCallMessage?.errorMessage || nextVisitMessage?.errorMessage || '메시지 생성에 실패했습니다.');
         }
       } else {
         throw new Error(result.message || '메시지 생성 API 호출에 실패했습니다.');
       }
     } catch (error) {
       console.error('메시지 생성 실패:', error);
       alert('메시지 생성에 실패했습니다: ' + error.message);
     } finally {
       setIsLoading(false);
     }
   };

   const closeMessageModal = () => {
     setIsMessageModalOpen(false);
     setMessageStep(1);
   };

   // 생성된 메시지 보기 핸들러들
   const handleViewMessage = (id) => {
     // 해당 상담의 생성된 메시지를 가져옴
     const consultation = consultations.find(c => c.id === id);
     if (consultation) {
       const messages = {
         consultMessage: consultation.happyCallMessage || '',
         nextVisitMessage: consultation.nextVisitMessage || ''
       };
       
       setSelectedMessages(messages);
       setEditingMessages(messages);
       setSelectedPatientForMessage(consultation); // 상담 정보도 저장
       setIsViewMessageModalOpen(true);
     }
   };

   const handleCloseViewMessage = () => {
     setIsViewMessageModalOpen(false);
     setSelectedMessages({ consultMessage: '', nextVisitMessage: '' });
     setEditingMessages({ consultMessage: '', nextVisitMessage: '' });
   };

   const handleEditMessage = (type, value) => {
     setEditingMessages(prev => ({
       ...prev,
       [type]: value
     }));
   };

   const handleSaveMessage = async (type) => {
     try {
       // 상담 기록의 ID 사용 (숫자형)
       const consultationId = selectedPatientForMessage?.id;
       if (!consultationId) {
         throw new Error('상담 기록 정보를 찾을 수 없습니다.');
       }

       const messageText = editingMessages[type];
       if (!messageText) {
         alert('저장할 메시지 내용이 없습니다.');
         return;
       }

       let apiUrl, requestBody;
       
       if (type === 'consultMessage') {
         // 상담 후 메시지 수정
         apiUrl = `${process.env.REACT_APP_BACK_END_API_URL}/common/v1/member/consultant/${consultationId}/messages/happycall`;
         requestBody = { happyCallMessage: messageText };
       } else if (type === 'nextVisitMessage') {
         // 다음 방문 안내 메시지 수정
         apiUrl = `${process.env.REACT_APP_BACK_END_API_URL}/common/v1/member/consultant/${consultationId}/messages/next`;
         requestBody = { nextVisitMessage: messageText };
       } else {
         throw new Error('알 수 없는 메시지 타입입니다.');
       }

       console.log(`${type} 메시지 수정 요청:`, { apiUrl, requestBody });

       const response = await fetch(apiUrl, {
         method: 'PUT',
         headers: {
           'Content-Type': 'application/json',
           'Authorization': `Bearer ${localStorage.getItem('HOMEDEN_ACCESS_TOKEN')}`
         },
         body: JSON.stringify(requestBody)
       });

       const result = await response.json();
       console.log(`${type} 메시지 수정 응답:`, result);

       if (result.code === '0000') {
         setSelectedMessages(prev => ({
           ...prev,
           [type]: editingMessages[type]
         }));
         
         alert(`${type === 'consultMessage' ? '상담 후' : '다음 방문 안내'} 메시지가 저장되었습니다.`);
         
         // 상담 기록 목록 다시 불러오기
         const consultationResult = await getConsultationHistory(questionnaireAnswerId);
         if (consultationResult?.success && consultationResult?.data) {
           setConsultations(consultationResult.data);
         }
       } else {
         throw new Error(result.message || '메시지 저장에 실패했습니다.');
       }
     } catch (error) {
       console.error('메시지 저장 실패:', error);
       alert('메시지 저장에 실패했습니다: ' + error.message);
     }
   };

   const handleSendMessage = async (type) => {
     try {
       // 상담 기록의 ID 사용 (숫자형)
       const consultationId = selectedPatientForMessage?.id;
       if (!consultationId) {
         throw new Error('상담 기록 정보를 찾을 수 없습니다.');
       }

       const messageText = editingMessages[type];
       if (!messageText) {
         alert('전송할 메시지 내용이 없습니다.');
         return;
       }

       let apiUrl;
       
       if (type === 'consultMessage') {
         // 상담 후 메시지 전송
         apiUrl = `${process.env.REACT_APP_BACK_END_API_URL}/common/v1/member/consultant/${consultationId}/messages/happycall/send`;
       } else if (type === 'nextVisitMessage') {
         // 다음 방문 안내 메시지 전송
         apiUrl = `${process.env.REACT_APP_BACK_END_API_URL}/common/v1/member/consultant/${consultationId}/messages/next/send`;
       } else {
         throw new Error('알 수 없는 메시지 타입입니다.');
       }

       console.log(`${type} 메시지 전송 요청:`, { apiUrl });

       const response = await fetch(apiUrl, {
         method: 'POST',
         headers: {
           'Content-Type': 'application/json',
           'Authorization': `Bearer ${localStorage.getItem('HOMEDEN_ACCESS_TOKEN')}`
         }
       });

       const result = await response.json();
       console.log(`${type} 메시지 전송 응답:`, result);

       if (result.code === '0000') {
         alert(`${type === 'consultMessage' ? '상담 후' : '다음 방문 안내'} 메시지가 전송되었습니다.`);
         
         // 상담 기록 목록 다시 불러오기 (전송 상태 업데이트를 위해)
         const consultationResult = await getConsultationHistory(questionnaireAnswerId);
         if (consultationResult?.success && consultationResult?.data) {
           setConsultations(consultationResult.data);
           
           // 현재 보고 있는 상담 정보도 업데이트
           const updatedConsultation = consultationResult.data.find(c => c.id === consultationId);
           if (updatedConsultation) {
             setSelectedPatientForMessage(updatedConsultation);
           }
         }
       } else {
         throw new Error(result.message || '메시지 전송에 실패했습니다.');
       }
     } catch (error) {
       console.error('메시지 전송 실패:', error);
       alert('메시지 전송에 실패했습니다: ' + error.message);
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
 
   // CSS 애니메이션 추가
   useEffect(() => {
     const style = document.createElement('style');
     style.textContent = `
       @keyframes fadeIn {
         from {
           opacity: 0;
           transform: translateY(20px);
         }
         to {
           opacity: 1;
           transform: translateY(0);
         }
       }
       
       .message-modal-step {
         animation: fadeIn 0.3s ease-in-out;
       }
       
       .hover-lift:hover {
         transform: translateY(-2px);
         transition: all 0.2s ease;
       }
       
       .pulse {
         animation: pulse 2s infinite;
       }
       
       @keyframes pulse {
         0% {
           box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.4);
         }
         70% {
           box-shadow: 0 0 0 10px rgba(102, 126, 234, 0);
         }
         100% {
           box-shadow: 0 0 0 0 rgba(102, 126, 234, 0);
         }
       }
       
       /* Kendo Dialog 기본 스타일 제거 */
       .k-dialog {
         border: none !important;
         outline: none !important;
         box-shadow: none !important;
       }
       
       .k-dialog .k-dialog-content {
         border: none !important;
         outline: none !important;
         padding: 0 !important;
       }
       
       .k-dialog .k-dialog-titlebar {
         display: none !important;
       }
     `;
     document.head.appendChild(style);
     
     return () => {
       document.head.removeChild(style);
     };
   }, []);
 
   if (isLoading) {
     return <FullLoading />;
   }
 
   return (
     <>
       <Card className="card-container" style={{ width: '100%' }}>
         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 16px' }}>
           <PageHeader hospitalName={selectHospital?.name} pageTitle="환자 상담 상세" />
           <Button
             themeColor="primary"
             onClick={() => navigate('/main/consultReceive')}
             style={{ marginRight: '16px' }}
           >
             목록으로 돌아가기
           </Button>
         </div>
         <CardBody style={{ width: '100%', backgroundColor: '#f9fafb', padding: '12px' }}>
           {/* 환자 정보 카드 - 모던한 디자인 */}
           <Card style={{ 
             background: '#ffffff',
             marginBottom: '12px',
             boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
             borderRadius: '12px',
             border: '1px solid #e5e7eb',
             overflow: 'hidden'
           }}>
             <div style={{
               background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
               padding: '16px',
               color: 'white'
             }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                 <div style={{ 
                   width: '56px', 
                   height: '56px',
                   background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.1) 100%)',
                   borderRadius: '16px',
                   display: 'flex',
                   alignItems: 'center',
                   justifyContent: 'center',
                   boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                 }}>
                   <SvgIcon icon={userIcon} size="xlarge" style={{ color: '#ffffff' }} />
                 </div>
                 <div style={{ flex: 1 }}>
                   <h2 style={{ fontSize: '22px', fontWeight: '700', margin: 0, marginBottom: '4px' }}>
                     {patient?.name || '-'}
                   </h2>
                   <p style={{ fontSize: '14px', opacity: 0.9, margin: 0 }}>
                     {patient?.birthday ? new Date().getFullYear() - new Date(patient.birthday).getFullYear() : '-'}세 • {patient?.gender === 1 ? '남성' : '여성'} • {patient?.phoneNumber || '-'}
                   </p>
                 </div>
               </div>
             </div>
             <CardBody style={{ padding: '16px' }}>
               
               {/* 기본 정보 그리드 */}
               <div style={{ marginBottom: '16px' }}>
                 <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '12px', display: 'flex', alignItems: 'center' }}>
                   <InfoIcon size={16} style={{ marginRight: '6px' }} />
                   기본 정보
                 </h4>
                 <div style={{ 
                   display: 'grid', 
                   gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                   gap: '16px'
                 }}>
                   <div style={{ 
                     backgroundColor: '#f3f4f6',
                     borderRadius: '8px',
                     padding: '12px',
                     border: '1px solid #e5e7eb'
                   }}>
                     <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px', fontWeight: '500' }}>
                       <CalendarIcon size={14} style={{ marginRight: '4px' }} />
                       등록일
                     </p>
                     <p style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                       {patient?.created ? formatDate(patient.created) : '-'}
                     </p>
                   </div>
                   <div style={{ 
                     backgroundColor: '#fef3c7',
                     borderRadius: '8px',
                     padding: '12px',
                     border: '1px solid #fde68a'
                   }}>
                     <p style={{ fontSize: '12px', color: '#92400e', marginBottom: '4px', fontWeight: '500' }}>
                       <WalkingIcon size={14} style={{ marginRight: '4px' }} />
                       내원경로
                     </p>
                     <p style={{ fontSize: '14px', fontWeight: '600', color: '#78350f' }}>
                       {patient?.answers?.find(a => a.id === 'q13')?.answer || '-'}
                     </p>
                   </div>
                   <div style={{ 
                     backgroundColor: '#dbeafe',
                     borderRadius: '8px',
                     padding: '12px',
                     border: '1px solid #93c5fd'
                   }}>
                     <p style={{ fontSize: '12px', color: '#1e3a8a', marginBottom: '4px', fontWeight: '500' }}>
                       <BullseyeIcon size={14} style={{ marginRight: '4px' }} />
                       내원목적
                     </p>
                     <p style={{ fontSize: '14px', fontWeight: '600', color: '#1e40af' }}>
                       {patient?.answers?.find(a => a.id === 'q11')?.answer || '-'}
                     </p>
                   </div>
                   <div style={{ 
                     backgroundColor: patient?.answers?.find(a => a.id === 'q6')?.answer === '가입했어요' ? '#d1fae5' : '#fee2e2',
                     borderRadius: '8px',
                     padding: '12px',
                     border: `1px solid ${patient?.answers?.find(a => a.id === 'q6')?.answer === '가입했어요' ? '#6ee7b7' : '#fca5a5'}`
                   }}>
                     <p style={{ fontSize: '12px', color: patient?.answers?.find(a => a.id === 'q6')?.answer === '가입했어요' ? '#065f46' : '#991b1b', marginBottom: '4px', fontWeight: '500' }}>
                       <ShieldIcon size={14} style={{ marginRight: '4px' }} />
                       보험
                     </p>
                     <p style={{ fontSize: '14px', fontWeight: '600', color: patient?.answers?.find(a => a.id === 'q6')?.answer === '가입했어요' ? '#047857' : '#dc2626' }}>
                       {patient?.answers?.find(a => a.id === 'q6')?.answer === '가입했어요' ? '가입' : '미가입'}
                       {patient?.answers?.find(a => a.id === 'q7')?.answer && ` (${patient.answers.find(a => a.id === 'q7').answer})`}
                     </p>
                   </div>
                 </div>
               </div>
               
               {/* 의료 정보 */}
               <div>
                 <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '12px', display: 'flex', alignItems: 'center' }}>
                   <HeartIcon size={16} style={{ marginRight: '6px' }} />
                   의료 정보
                 </h4>
                 <div style={{ 
                   display: 'grid',
                   gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                   gap: '12px'
                 }}>
                   <div style={{ 
                     backgroundColor: '#fef2f2',
                     borderRadius: '8px',
                     padding: '12px',
                     border: '1px solid #fecaca',
                     position: 'relative',
                     overflow: 'hidden'
                   }}>
                     <div style={{
                       position: 'absolute',
                       top: '-20px',
                       right: '-20px',
                       width: '60px',
                       height: '60px',
                       borderRadius: '50%',
                       background: 'rgba(239, 68, 68, 0.1)'
                     }}></div>
                     <p style={{ fontSize: '12px', color: '#7f1d1d', marginBottom: '4px', fontWeight: '500', display: 'flex', alignItems: 'center', position: 'relative' }}>
                       <PillsIcon size={14} style={{ marginRight: '4px' }} />
                       전신질환
                     </p>
                     <p style={{ fontSize: '13px', fontWeight: '600', color: '#991b1b', position: 'relative' }}>
                       {patient?.answers?.find(a => a.id === 'q19')?.answer?.[0] || '특이사항 없음'}
                     </p>
                   </div>
                   <div style={{ 
                     backgroundColor: '#f0fdf4',
                     borderRadius: '8px',
                     padding: '12px',
                     border: '1px solid #bbf7d0',
                     position: 'relative',
                     overflow: 'hidden'
                   }}>
                     <div style={{
                       position: 'absolute',
                       top: '-20px',
                       right: '-20px',
                       width: '60px',
                       height: '60px',
                       borderRadius: '50%',
                       background: 'rgba(34, 197, 94, 0.1)'
                     }}></div>
                     <p style={{ fontSize: '12px', color: '#14532d', marginBottom: '4px', fontWeight: '500', display: 'flex', alignItems: 'center', position: 'relative' }}>
                       <SyringeIcon size={14} style={{ marginRight: '4px' }} />
                       복용약물
                     </p>
                     <p style={{ fontSize: '13px', fontWeight: '600', color: '#166534', position: 'relative' }}>
                       {patient?.answers?.find(a => a.id === 'q18')?.answer?.[0] || '복용약물 없음'}
                     </p>
                   </div>
                   <div style={{ 
                     backgroundColor: '#fff7ed',
                     borderRadius: '8px',
                     padding: '12px',
                     border: '1px solid #fed7aa',
                     position: 'relative',
                     overflow: 'hidden'
                   }}>
                     <div style={{
                       position: 'absolute',
                       top: '-20px',
                       right: '-20px',
                       width: '60px',
                       height: '60px',
                       borderRadius: '50%',
                       background: 'rgba(251, 146, 60, 0.1)'
                     }}></div>
                     <p style={{ fontSize: '12px', color: '#7c2d12', marginBottom: '4px', fontWeight: '500', display: 'flex', alignItems: 'center', position: 'relative' }}>
                       <WarningIcon size={14} style={{ marginRight: '4px' }} />
                       알레르기
                     </p>
                     <p style={{ fontSize: '13px', fontWeight: '600', color: '#9a3412', position: 'relative' }}>
                       {patient?.answers?.find(a => a.id === 'q20')?.answer?.[0] || '없음'}
                     </p>
                   </div>
                 </div>
               </div>
             </CardBody>
           </Card>
 
           {/* 상담 기록 내역 섹션 */}
           <Card style={styles.card}>
             <div style={styles.cardHeader}>
               <div className="d-flex justify-content-between align-items-center">
                 <h3 style={styles.cardTitle}>
                   <ClipboardListIcon size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> 상담 기록 내역
                 </h3>
               </div>
             </div>
             <CardBody style={{ padding: '12px' }}>
               {consultations.length === 0 ? (
                 <div style={{
                   textAlign: 'center',
                   padding: '32px 16px',
                   backgroundColor: '#fafafa',
                   borderRadius: '6px'
                 }}>
                   <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>아직 상담 기록이 없습니다</p>
                 </div>
               ) : (
                 <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                   {consultations.map((consultation) => {
                     // 환자 나이 계산
                     const patientAge = patient?.birthday ? 
                       new Date().getFullYear() - new Date(patient.birthday).getFullYear() : 0;
                     const isChild = patientAge < 13;
                     const isElderly = patientAge >= 65;
                     
                     // 성별과 나이에 따른 아이콘 및 색상 결정
                     let profileIcon = 'k-i-user';
                     let profileColor = '#3b82f6';
                     
                     if (patient?.gender === 1) { // 남성
                       if (isChild) {
                         profileIcon = 'k-i-user'; // 아이는 기본 아이콘 사용
                         profileColor = '#60a5fa'; // 밝은 파란색
                       } else if (isElderly) {
                         profileIcon = 'k-i-user-male'; // 노인 남성
                         profileColor = '#6b7280'; // 회색
                       } else {
                         profileIcon = 'k-i-user-male'; // 성인 남성
                         profileColor = '#3b82f6'; // 파란색
                       }
                     } else { // 여성
                       if (isChild) {
                         profileIcon = 'k-i-user'; // 아이는 기본 아이콘 사용
                         profileColor = '#f472b6'; // 밝은 분홍색
                       } else if (isElderly) {
                         profileIcon = 'k-i-user-female'; // 노인 여성
                         profileColor = '#9ca3af'; // 연한 회색
                       } else {
                         profileIcon = 'k-i-user-female'; // 성인 여성
                         profileColor = '#ec4899'; // 분홍색
                       }
                     }
                     
                     // 상담 결과에 따른 색상 결정
                     const consultResultText = consultation.consultResult === 1 ? '전체동의' :
                                             consultation.consultResult === 2 ? '부분동의' : '미동의';
                     const borderColor = consultation.consultResult === 1 ? '#10b981' :
                                       consultation.consultResult === 2 ? '#f59e0b' : '#ef4444';
                     
                     return (
                       <Card 
                         key={consultation.id} 
                         style={{ 
                           transition: 'all 0.2s ease',
                           cursor: 'pointer',
                           borderLeft: `4px solid ${borderColor}`,
                           boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                           backgroundColor: '#ffffff'
                         }}
                       >
                         <CardBody style={{ padding: '20px' }}>
                           <div style={{ 
                             display: 'flex',
                             flexWrap: 'wrap',
                             gap: '20px',
                             alignItems: 'center',
                             justifyContent: 'space-between',
                             width: '100%'
                           }}>
                             {/* 상담 기본 정보 */}
                             <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '0 0 auto', minWidth: '250px' }}>
                               <div style={{ 
                                 width: '48px', 
                                 height: '48px', 
                                 backgroundColor: patient?.gender === 1 ? '#3b82f6' : '#ec4899',
                                 borderRadius: '50%',
                                 display: 'flex',
                                 alignItems: 'center',
                                 justifyContent: 'center',
                                 flexShrink: 0,
                                 position: 'relative'
                               }}>
                                 <SvgIcon 
                                   icon={userIcon} 
                                   size="large" 
                                   style={{ color: '#ffffff' }}
                                 />
                                 {isChild && (
                                   <span style={{
                                     position: 'absolute',
                                     bottom: '-2px',
                                     right: '-2px',
                                     fontSize: '10px',
                                     backgroundColor: '#fbbf24',
                                     color: '#78350f',
                                     borderRadius: '50%',
                                     width: '16px',
                                     height: '16px',
                                     display: 'flex',
                                     alignItems: 'center',
                                     justifyContent: 'center',
                                     fontWeight: 'bold',
                                     border: '2px solid white'
                                   }}>
                                     {patientAge}
                                   </span>
                                 )}
                               </div>
                               <div style={{ flex: '1' }}>
                                 <h3 style={{ 
                                   fontSize: '18px', 
                                   fontWeight: '600',
                                   color: '#111827',
                                   marginBottom: '4px',
                                   display: 'flex',
                                   alignItems: 'center',
                                   flexWrap: 'wrap',
                                   gap: '8px'
                                 }}>
                                   <span>{formatDate(consultation.created)}</span>
                                   <span style={{ 
                                     padding: '4px 12px',
                                     borderRadius: '6px',
                                     fontSize: '12px',
                                     fontWeight: '600',
                                     backgroundColor: 
                                       consultation.consultResult === 1 ? '#d1fae5' :
                                       consultation.consultResult === 2 ? '#fed7aa' : '#fee2e2',
                                     color: 
                                       consultation.consultResult === 1 ? '#065f46' :
                                       consultation.consultResult === 2 ? '#92400e' : '#991b1b'
                                   }}>
                                     {consultResultText}
                                   </span>
                                 </h3>
                               </div>
                             </div>
 
                             {/* 진단원장 */}
                             <div style={{ flex: '0 0 auto', minWidth: '120px' }}>
                               <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>진단원장</p>
                               <p style={{ fontSize: '14px', color: '#374151', fontWeight: '600' }}>
                                 {consultation.diagnosisDentistName || '-'}
                               </p>
                             </div>
 
                             {/* 상담사 */}
                             <div style={{ flex: '0 0 auto', minWidth: '100px' }}>
                               <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>상담사</p>
                               <p style={{ fontSize: '14px', color: '#374151' }}>
                                 {consultation.consultantName || '-'}
                               </p>
                             </div>
 
                             {/* 진단금액 */}
                             <div style={{ flex: '0 0 auto', minWidth: '120px' }}>
                               <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>진단금액</p>
                               <p style={{ fontSize: '14px', color: '#374151', fontWeight: '600' }}>
                                 {formatCurrency(consultation.diagnosisAmount)}
                               </p>
                             </div>
 
                             {/* 동의금액 */}
                             <div style={{ flex: '0 0 auto', minWidth: '120px' }}>
                               <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>동의금액</p>
                               <p style={{ fontSize: '14px', color: consultation.agreedAmount > 0 ? '#10b981' : '#6b7280', fontWeight: '600' }}>
                                 {formatCurrency(consultation.agreedAmount)}
                               </p>
                             </div>
 
                             {/* 액션 버튼들 */}
                             <div style={{ flex: '0 0 auto', display: 'flex', gap: '8px' }}>
                               <Button 
                                 icon="edit" 
                                 size="small"
                                 look="flat"
                                 themeColor="info"
                                 style={{
                                   padding: '6px 12px',
                                   fontSize: '0.75rem'
                                 }}
                                 onClick={() => handleEditConsultation(consultation.id)}
                               >
                                 수정
                               </Button>
                               <Button 
                                 icon="delete" 
                                 size="small"
                                 look="flat"
                                 themeColor="error"
                                 style={{
                                   padding: '6px 12px',
                                   fontSize: '0.75rem'
                                 }}
                                 onClick={() => {
                                   setSelectedConsultationId(consultation.id);
                                   setIsDeleteDialogOpen(true);
                                 }}
                               >
                                 삭제
                               </Button>
                               {/* 메시지 존재 여부에 따라 조건부 버튼 표시 */}
                               {(consultation.nextVisitMessage || consultation.happyCallMessage) ? (
                                 // 메시지가 있으면 "생성된 메시지 보기" 버튼만 표시
                                 <Button 
                                   icon="email" 
                                   size="small"
                                   look="flat"
                                   themeColor="primary"
                                   style={{
                                     padding: '6px 12px',
                                     fontSize: '0.75rem'
                                   }}
                                   onClick={() => handleViewMessage(consultation.id)}
                                 >
                                   메시지 보기
                                 </Button>
                               ) : (
                                 // 메시지가 없으면 "맞춤 메시지 생성" 버튼만 표시
                                 <Button 
                                   icon="comment" 
                                   size="small"
                                   look="flat"
                                   themeColor="success"
                                   style={{
                                     padding: '6px 12px',
                                     fontSize: '0.75rem'
                                   }}
                                   onClick={() => handleCreateMessage(consultation.id)}
                                 >
                                   맞춤 메시지 생성
                                 </Button>
                               )}
                             </div>
                           </div>
                           
                           {/* 상담 메모 */}
                           {consultation.consultMemo && (
                             <div style={{ 
                               marginTop: '16px',
                               padding: '12px',
                               backgroundColor: '#f9fafb',
                               borderRadius: '6px'
                             }}>
                               <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>상담 메모</p>
                               <p style={{ fontSize: '14px', color: '#374151', margin: 0 }}>
                                 {consultation.consultMemo}
                               </p>
                             </div>
                           )}
                         </CardBody>
                       </Card>
                     );
                   })}
                 </div>
               )}
             </CardBody>
           </Card>
 
         {/* 새 상담 기록 섹션 */}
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
                 <MoneyIcon size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> 상담 결과 및 금액
               </h5>
               <div className="row mb-4 align-items-end">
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
               <WarningIcon size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> 이 상담 기록을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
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
           title={
             <div style={{
               display: 'flex',
               alignItems: 'center',
               gap: '12px',
               fontSize: '1.125rem',
               fontWeight: '600',
               color: '#1f2937'
             }}>
               <div style={{
                 width: '40px',
                 height: '40px',
                 borderRadius: '12px',
                 background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                 display: 'flex',
                 alignItems: 'center',
                 justifyContent: 'center',
                 fontSize: '20px',
                 boxShadow: '0 4px 12px rgba(99, 102, 241, 0.25)'
               }}>
                 <EditIcon size={16} />
               </div>
               상담 기록 수정
             </div>
           }
           onClose={() => setIsEditDialogOpen(false)}
           style={{
             borderRadius: '20px',
             boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
             border: 'none',
             overflow: 'hidden'
           }}
           height={800}
           width={1200}
         >
           <div style={{ 
             padding: '0',
             background: 'linear-gradient(to bottom, #f9fafb, #ffffff)',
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
               {/* 배경 장식 */}
               <div style={{
                 position: 'absolute',
                 top: '-100px',
                 right: '-100px',
                 width: '300px',
                 height: '300px',
                 borderRadius: '50%',
                 background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%)',
                 zIndex: 0
               }}></div>
               
               {/* 기본 정보 섹션 */}
             <div className="mb-4" style={{ position: 'relative', zIndex: 1 }}>
               <div style={{
                 display: 'flex',
                 alignItems: 'center',
                 gap: '8px',
                 marginBottom: '20px',
                 padding: '12px 16px',
                 background: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)',
                 borderRadius: '12px',
                 border: '1px solid rgba(139, 92, 246, 0.2)'
               }}>
                 <InfoIcon size={18} />
                 <h6 style={{
                   fontSize: '1rem', 
                   fontWeight: '600',
                   color: '#6b21a8',
                   margin: 0
                 }}>
                   기본 정보
                 </h6>
               </div>
               <div className="row mb-3">
                 <div className="col-md-4">
                   <label className="form-label" style={{
                     ...styles.formLabel,
                     fontWeight: '600',
                     color: '#6b21a8',
                     fontSize: '0.813rem',
                     textTransform: 'uppercase',
                     letterSpacing: '0.5px',
                     marginBottom: '8px'
                   }}>상담 일자</label>
                   <div style={{
                     position: 'relative'
                   }}>
                     <DatePicker
                       value={formData.consultDate}
                       onChange={(e) => handleInputChange({ target: { name: 'consultDate', value: e.value } })}
                       format="yyyy. MM. dd."
                       style={{
                         width: '100%',
                         height: '44px',
                         padding: '10px 14px',
                         border: '2px solid #e9d5ff',
                         borderRadius: '12px',
                         fontSize: '0.875rem',
                         backgroundColor: '#faf5ff',
                         boxSizing: 'border-box',
                         transition: 'all 0.2s ease',
                         fontWeight: '500'
                       }}
                     />
                     <div style={{
                       position: 'absolute',
                       right: '14px',
                       top: '50%',
                       transform: 'translateY(-50%)',
                       pointerEvents: 'none',
                       fontSize: '18px'
                     }}></div>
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
               <div style={{
                 display: 'flex',
                 alignItems: 'center',
                 gap: '8px',
                 marginBottom: '20px',
                 padding: '12px 16px',
                 background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                 borderRadius: '12px',
                 border: '1px solid rgba(251, 191, 36, 0.3)'
               }}>
                 <MoneyIcon size={18} />
                 <h6 style={{
                   fontSize: '1rem', 
                   fontWeight: '600',
                   color: '#92400e',
                   margin: 0
                 }}>
                   상담 결과 및 금액
                 </h6>
               </div>
               <div className="row mb-3">
                 <div className="col-md-4">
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
               <div style={{
                 display: 'flex',
                 alignItems: 'center',
                 gap: '8px',
                 marginBottom: '20px',
                 padding: '12px 16px',
                 background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                 borderRadius: '12px',
                 border: '1px solid rgba(59, 130, 246, 0.3)'
               }}>
                 <FileSignatureIcon size={18} />
                 <h6 style={{
                   fontSize: '1rem', 
                   fontWeight: '600',
                   color: '#1e3a8a',
                   margin: 0
                 }}>
                   상세 정보 및 메모
                 </h6>
               </div>
               <div className="row mb-3">
                 <div className="col-md-6">
                   <label className="form-label" style={{
                     ...styles.formLabel,
                     fontWeight: '600',
                     color: '#1e3a8a',
                     fontSize: '0.813rem',
                     textTransform: 'uppercase',
                     letterSpacing: '0.5px',
                     marginBottom: '8px'
                   }}>치료 계획 및 상세 사항</label>
                   <div style={{
                     position: 'relative',
                     background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
                     borderRadius: '12px',
                     padding: '2px'
                   }}>
                     <TextArea
                       name="treatmentPlan"
                       value={formData.treatmentPlan}
                       onChange={handleInputChange}
                       rows={3}
                       style={{
                         ...styles.input,
                         minHeight: '100px',
                         padding: '14px 16px',
                         resize: 'vertical',
                         border: 'none',
                         borderRadius: '10px',
                         backgroundColor: '#ffffff',
                         transition: 'all 0.2s ease',
                         fontSize: '0.875rem',
                         lineHeight: '1.6',
                         fontWeight: '400',
                         boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.05)'
                       }}
                       placeholder="치료 계획이나 상세 내용을 입력하세요"
                     />
                   </div>
                 </div>
                 
                 <div className="col-md-6">
                   <label className="form-label" style={{
                     ...styles.formLabel,
                     fontWeight: '600',
                     color: formData.consultResult?.value === 3 ? '#991b1b' : '#1e3a8a',
                     fontSize: '0.813rem',
                     textTransform: 'uppercase',
                     letterSpacing: '0.5px',
                     marginBottom: '8px'
                   }}>
                     {formData.consultResult?.value === 3 ? (
                       <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                         <WarningIcon size={14} style={{ marginRight: '4px' }} /> 비동의 사유
                       </span>
                     ) : '상담 메모'}
                   </label>
                   <div style={{
                     position: 'relative',
                     background: formData.consultResult?.value === 3 
                       ? 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)' 
                       : 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
                     borderRadius: '12px',
                     padding: '2px'
                   }}>
                     <TextArea
                       name="consultMemo"
                       value={formData.consultMemo}
                       onChange={handleInputChange}
                       rows={3}
                       style={{
                         ...styles.input,
                         minHeight: '100px',
                         padding: '14px 16px',
                         resize: 'vertical',
                         border: 'none',
                         borderRadius: '10px',
                         backgroundColor: '#ffffff',
                         transition: 'all 0.2s ease',
                         fontSize: '0.875rem',
                         lineHeight: '1.6',
                         fontWeight: '400',
                         boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.05)'
                       }}
                       placeholder={formData.consultResult?.value === 3 ? "비동의 사유를 입력하세요" : "상담 내용에 대한 메모를 입력하세요"}
                     />
                   </div>
                 </div>
               </div>
             </div>
 
             {/* 연락 기록 섹션 */}
             <div className="mb-4" style={{ position: 'relative', zIndex: 1 }}>
               <div style={{
                 display: 'flex',
                 alignItems: 'center',
                 gap: '8px',
                 marginBottom: '20px',
                 padding: '12px 16px',
                 background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
                 borderRadius: '12px',
                 border: '1px solid rgba(16, 185, 129, 0.3)'
               }}>
                 <PhoneIcon size={18} />
                 <h6 style={{
                   fontSize: '1rem', 
                   fontWeight: '600',
                   color: '#065f46',
                   margin: 0
                 }}>
                   연락 기록
                 </h6>
               </div>
               <div className="row mb-2 align-items-end">
                 <div className="col-md-4">
                   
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
             
             {/* 하단 고정 액션 버튼 영역 */}
             <div style={{ 
               display: 'flex', 
               justifyContent: 'flex-end', 
               gap: '12px', 
               padding: '20px 32px', 
               background: 'linear-gradient(to right, #ffffff, #f9fafb)',
               borderTop: '2px solid rgba(229, 231, 235, 0.5)',
               boxShadow: '0 -4px 6px -1px rgba(0, 0, 0, 0.05)'
             }}>
             <Button 
               onClick={() => setIsEditDialogOpen(false)}
               style={{
                 ...styles.button.secondary,
                 padding: '10px 24px',
                 borderRadius: '10px',
                 fontSize: '0.875rem',
                 fontWeight: '500',
                 boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                 transition: 'all 0.2s ease',
                 '&:hover': {
                   transform: 'translateY(-1px)',
                   boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                 }
               }}
             >
               취소
             </Button>
             <Button 
               themeColor="primary" 
               onClick={handleUpdateConsultation}
               style={{
                 ...styles.button.primary,
                 background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                 border: 'none',
                 padding: '10px 32px',
                 borderRadius: '10px',
                 fontSize: '0.875rem',
                 fontWeight: '600',
                 boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
                 transition: 'all 0.2s ease',
                 '&:hover': {
                   transform: 'translateY(-1px)',
                   boxShadow: '0 6px 20px rgba(99, 102, 241, 0.4)'
                 }
               }}
             >
               <SaveIcon size={16} style={{ marginRight: '6px' }} />
               저장
             </Button>
             </div>
           </div>
         </Dialog>
       )}

        {/* 맞춤 메시지 생성 모달 */}
        {isMessageModalOpen && (
          <Dialog 
            title=""
            onClose={closeMessageModal}
            style={{
              width: '950px',
              height: '750px',
              maxHeight: '95vh',
              borderRadius: '20px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: 'none',
              outline: 'none',
              overflow: 'hidden',
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 1000,
              boxSizing: 'border-box'
            }}
          >
            {/* 모달 헤더 */}
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              padding: '32px',
              color: 'white',
              textAlign: 'center',
              position: 'relative'
            }}>
              {/* 닫기 버튼 */}
              <button
                onClick={closeMessageModal}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  width: '32px',
                  height: '32px',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  border: 'none',
                  borderRadius: '50%',
                  color: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  zIndex: 1001,
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
                  e.target.style.transform = 'scale(1.1)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                  e.target.style.transform = 'scale(1)';
                }}
              >
                ×
              </button>
              
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '16px'
                }}>
                  <i className="k-icon k-i-comment" style={{ fontSize: '28px', color: 'white' }}></i>
                </div>
                <div>
                  <h3 style={{
                    margin: 0,
                    fontSize: '1.5rem',
                    fontWeight: '700'
                  }}>맞춤 메시지 생성</h3>
                  <p style={{
                    margin: '4px 0 0 0',
                    fontSize: '1rem',
                    opacity: 0.9
                  }}>{patient?.name}님을 위한 개인화된 메시지</p>
                </div>
              </div>
              
              {/* 프로그레스 바 */}
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '12px',
                marginTop: '24px'
              }}>
                {[1, 2, 3, 4].map((step) => (
                  <React.Fragment key={step}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: messageStep >= step ? 'white' : 'rgba(255, 255, 255, 0.3)',
                      color: messageStep >= step ? '#667eea' : 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '600',
                      fontSize: '1rem',
                      transition: 'all 0.3s ease'
                    }}>
                      {step}
                    </div>
                    {step < 4 && (
                      <div style={{
                        width: '40px',
                        height: '3px',
                        backgroundColor: messageStep > step ? 'white' : 'rgba(255, 255, 255, 0.3)',
                        borderRadius: '2px',
                        transition: 'all 0.3s ease'
                      }}></div>
                    )}
                  </React.Fragment>
                ))}
              </div>
              
              {/* 단계 제목 */}
              <div style={{ marginTop: '16px', fontSize: '1.1rem', fontWeight: '500' }}>
                {messageStep === 1 && '환자 성향 분석'}
                {messageStep === 2 && '관심사 및 우려사항'}
                {messageStep === 3 && '치료 및 예약 정보'}
                {messageStep === 4 && '최종 확인 및 생성'}
              </div>
            </div>

            <div style={{ 
              padding: '40px', 
              backgroundColor: '#fafbfc', 
              height: '470px', 
              overflowY: 'auto',
              width: '870px',
              margin: '0 auto'
            }}>
              {/* 1단계: 환자 성향 분석 */}
              {messageStep === 1 && (
                <div className="message-modal-step">
                  <div className="mb-5" style={{ width: '100%', maxWidth: '790px', margin: '0 auto' }}>
                    <h4 style={{ color: '#1f2937', marginBottom: '24px', fontWeight: '600' }}>
                      <i className="k-icon k-i-user" style={{ marginRight: '8px', color: '#6366f1' }}></i>
                      환자 성향 분석
                    </h4>
                    
                    <div style={{ marginBottom: '32px' }}>
                      <div style={{ marginBottom: '32px' }}>
                        <h5 style={{ 
                          color: '#1f2937', 
                          marginBottom: '20px',
                          fontWeight: '700',
                          fontSize: '1.1rem',
                          display: 'flex',
                          alignItems: 'center'
                        }}>
                          <div style={{
                            width: '6px',
                            height: '24px',
                            backgroundColor: '#6366f1',
                            borderRadius: '3px',
                            marginRight: '12px'
                          }}></div>
                          성격 유형
                        </h5>
                        <div style={{ 
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '12px'
                        }}>
                          {[
                            { 
                              value: '내향형', 
                              icon: 'user', 
                              color: '#8b5cf6',
                              description: '신중하고 차분한 성격, 깊이 있는 설명 선호'
                            },
                            { 
                              value: '외향형', 
                              icon: 'users', 
                              color: '#f59e0b',
                              description: '활발하고 사교적인 성격, 친근한 소통 선호'
                            },
                            { 
                              value: '빠른결정형', 
                              icon: 'clock', 
                              color: '#10b981',
                              description: '즉석에서 결정하는 성격, 간결한 정보 선호'
                            }
                          ].map(({ value, icon, color, description }) => (
                            <label key={value} style={{
                              display: 'flex',
                              alignItems: 'center',
                              padding: '16px 20px',
                              backgroundColor: 'white',
                              border: messageData.personality === value ? `2px solid ${color}` : '2px solid #e5e7eb',
                              borderRadius: '12px',
                              cursor: 'pointer',
                              transition: 'all 0.3s ease',
                              boxShadow: messageData.personality === value 
                                ? `0 4px 12px ${color}20` 
                                : '0 2px 8px rgba(0, 0, 0, 0.04)',
                              transform: messageData.personality === value ? 'translateY(-1px)' : 'none',
                              position: 'relative',
                              overflow: 'hidden'
                            }}
                            onMouseEnter={(e) => {
                              if (messageData.personality !== value) {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.1)';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (messageData.personality !== value) {
                                e.target.style.transform = 'none';
                                e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                              }
                            }}
                            >
                              {messageData.personality === value && (
                                <div style={{
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  bottom: 0,
                                  width: '4px',
                                  background: `linear-gradient(180deg, ${color}, ${color}99)`,
                                  borderRadius: '12px 0 0 12px'
                                }}></div>
                              )}
                              <input
                                type="radio"
                                name="personality"
                                value={value}
                                checked={messageData.personality === value}
                                onChange={(e) => handleMessageDataChange('personality', e.target.value)}
                                style={{ display: 'none' }}
                              />
                              <div style={{
                                width: '40px',
                                height: '40px',
                                backgroundColor: messageData.personality === value ? color : '#f3f4f6',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginRight: '16px',
                                transition: 'all 0.3s ease',
                                flexShrink: 0
                              }}>
                                <i className={`k-icon k-i-${icon}`} style={{ 
                                  fontSize: '20px', 
                                  color: messageData.personality === value ? 'white' : '#9ca3af'
                                }}></i>
                              </div>
                              <div style={{ flex: 1 }}>
                                <div style={{
                                  color: messageData.personality === value ? color : '#374151',
                                  fontWeight: messageData.personality === value ? '700' : '600',
                                  fontSize: '1rem',
                                  marginBottom: '4px',
                                  transition: 'all 0.3s ease'
                                }}>
                                  {value}
                                </div>
                                <div style={{
                                  color: '#6b7280',
                                  fontSize: '0.875rem',
                                  lineHeight: '1.4'
                                }}>
                                  {description}
                                </div>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div style={{ marginBottom: '32px' }}>
                      <h5 style={{ 
                        color: '#1f2937', 
                        marginBottom: '20px',
                        fontWeight: '700',
                        fontSize: '1.1rem',
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        <div style={{
                          width: '6px',
                          height: '24px',
                          backgroundColor: '#f59e0b',
                          borderRadius: '3px',
                          marginRight: '12px'
                        }}></div>
                        정보 전달 선호도
                      </h5>
                      <div style={{ 
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px'
                      }}>
                        {[
                          { 
                            value: '간단 설명', 
                            icon: 'check-circle', 
                            color: '#10b981',
                            description: '핵심만 간결하게, 요점 위주'
                          },
                          { 
                            value: '상세 설명', 
                            icon: 'file-text', 
                            color: '#6366f1',
                            description: '자세한 정보 제공, 배경 설명 포함'
                          },
                          { 
                            value: '시각 자료', 
                            icon: 'image', 
                            color: '#f59e0b',
                            description: '이미지나 도표 활용한 설명'
                          }
                        ].map(({ value, icon, color, description }) => (
                          <label key={value} style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '16px 20px',
                            backgroundColor: 'white',
                            border: messageData.infoPreference === value ? `2px solid ${color}` : '2px solid #e5e7eb',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            boxShadow: messageData.infoPreference === value 
                              ? `0 4px 12px ${color}20` 
                              : '0 2px 8px rgba(0, 0, 0, 0.04)',
                            transform: messageData.infoPreference === value ? 'translateY(-1px)' : 'none',
                            position: 'relative',
                            overflow: 'hidden'
                          }}
                          onMouseEnter={(e) => {
                            if (messageData.infoPreference !== value) {
                              e.target.style.transform = 'translateY(-2px)';
                              e.target.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.1)';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (messageData.infoPreference !== value) {
                              e.target.style.transform = 'none';
                              e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                            }
                          }}
                          >
                            {messageData.infoPreference === value && (
                              <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                bottom: 0,
                                width: '4px',
                                background: `linear-gradient(180deg, ${color}, ${color}99)`,
                                borderRadius: '12px 0 0 12px'
                              }}></div>
                            )}
                            <input
                              type="radio"
                              name="infoPreference"
                              value={value}
                              checked={messageData.infoPreference === value}
                              onChange={(e) => handleMessageDataChange('infoPreference', e.target.value)}
                              style={{ display: 'none' }}
                            />
                            <div style={{
                              width: '40px',
                              height: '40px',
                              backgroundColor: messageData.infoPreference === value ? color : '#f3f4f6',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              marginRight: '16px',
                              transition: 'all 0.3s ease',
                              flexShrink: 0
                            }}>
                              <i className={`k-icon k-i-${icon}`} style={{ 
                                fontSize: '20px', 
                                color: messageData.infoPreference === value ? 'white' : '#9ca3af'
                              }}></i>
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{
                                color: messageData.infoPreference === value ? color : '#374151',
                                fontWeight: messageData.infoPreference === value ? '700' : '600',
                                fontSize: '1rem',
                                marginBottom: '4px',
                                transition: 'all 0.3s ease'
                              }}>
                                {value}
                              </div>
                              <div style={{
                                color: '#6b7280',
                                fontSize: '0.875rem',
                                lineHeight: '1.4'
                              }}>
                                {description}
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div style={{ marginBottom: '32px' }}>
                      <h5 style={{ 
                        color: '#1f2937', 
                        marginBottom: '20px',
                        fontWeight: '700',
                        fontSize: '1.1rem',
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        <div style={{
                          width: '6px',
                          height: '24px',
                          backgroundColor: '#ef4444',
                          borderRadius: '3px',
                          marginRight: '12px'
                        }}></div>
                        선호하는 소통 스타일
                      </h5>
                      <div style={{ 
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px'
                      }}>
                        {[
                          { 
                            value: '공식적', 
                            icon: 'star', 
                            color: '#6366f1',
                            description: '격식 있는 존댓말, 정중한 표현'
                          },
                          { 
                            value: '친근함', 
                            icon: 'heart', 
                            color: '#f59e0b',
                            description: '따뜻하고 친근한 톤, 편안한 분위기'
                          },
                          { 
                            value: '전문적', 
                            icon: 'gear', 
                            color: '#10b981',
                            description: '의료진다운 전문성, 신뢰감 있는 톤'
                          }
                        ].map(({ value, icon, color, description }) => (
                          <label key={value} style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '16px 20px',
                            backgroundColor: 'white',
                            border: messageData.communicationStyle === value ? `2px solid ${color}` : '2px solid #e5e7eb',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            boxShadow: messageData.communicationStyle === value 
                              ? `0 4px 12px ${color}20` 
                              : '0 2px 8px rgba(0, 0, 0, 0.04)',
                            transform: messageData.communicationStyle === value ? 'translateY(-1px)' : 'none',
                            position: 'relative',
                            overflow: 'hidden'
                          }}
                          onMouseEnter={(e) => {
                            if (messageData.communicationStyle !== value) {
                              e.target.style.transform = 'translateY(-2px)';
                              e.target.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.1)';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (messageData.communicationStyle !== value) {
                              e.target.style.transform = 'none';
                              e.target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.04)';
                            }
                          }}
                          >
                            {messageData.communicationStyle === value && (
                              <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                bottom: 0,
                                width: '4px',
                                background: `linear-gradient(180deg, ${color}, ${color}99)`,
                                borderRadius: '12px 0 0 12px'
                              }}></div>
                            )}
                            <input
                              type="radio"
                              name="communicationStyle"
                              value={value}
                              checked={messageData.communicationStyle === value}
                              onChange={(e) => handleMessageDataChange('communicationStyle', e.target.value)}
                              style={{ display: 'none' }}
                            />
                            <div style={{
                              width: '40px',
                              height: '40px',
                              backgroundColor: messageData.communicationStyle === value ? color : '#f3f4f6',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              marginRight: '16px',
                              transition: 'all 0.3s ease',
                              flexShrink: 0
                            }}>
                              <i className={`k-icon k-i-${icon}`} style={{ 
                                fontSize: '20px', 
                                color: messageData.communicationStyle === value ? 'white' : '#9ca3af'
                              }}></i>
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{
                                color: messageData.communicationStyle === value ? color : '#374151',
                                fontWeight: messageData.communicationStyle === value ? '700' : '600',
                                fontSize: '1rem',
                                marginBottom: '4px',
                                transition: 'all 0.3s ease'
                              }}>
                                {value}
                              </div>
                              <div style={{
                                color: '#6b7280',
                                fontSize: '0.875rem',
                                lineHeight: '1.4'
                              }}>
                                {description}
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2단계: 관심사 및 우려사항 설정 */}
              {messageStep === 2 && (
                <div className="message-modal-step">
                  <div className="mb-5" style={{ width: '100%', maxWidth: '790px', margin: '0 auto' }}>
                    <h4 style={{ color: '#1f2937', marginBottom: '24px', fontWeight: '600' }}>
                      <i className="k-icon k-i-heart" style={{ marginRight: '8px', color: '#6366f1' }}></i>
                      관심사 및 우려사항
                    </h4>
                    
                    <div style={{ display: 'flex', gap: '24px', marginBottom: '24px' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ 
                          display: 'block', 
                          marginBottom: '16px',
                          fontWeight: '600',
                          color: '#374151'
                        }}>
                          우선 관심사 (복수 선택 가능)
                        </label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {[
                            '비용 부담',
                            '품질 최우선',
                            '서비스 중요',
                            '심미성 중시',
                            '빠른 치료',
                            '안전성 우선'
                          ].map((interest) => (
                            <label key={interest} style={{
                              display: 'flex',
                              alignItems: 'center',
                              padding: '12px 16px',
                              backgroundColor: 'white',
                              border: '2px solid #e5e7eb',
                              borderRadius: '8px',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              ...(messageData.interests.includes(interest) && {
                                borderColor: '#6366f1',
                                backgroundColor: '#f8faff'
                              })
                            }}>
                              <input
                                type="checkbox"
                                checked={messageData.interests.includes(interest)}
                                onChange={(e) => handleArrayFieldChange('interests', interest, e.target.checked)}
                                style={{ marginRight: '12px' }}
                              />
                              <span style={{
                                color: messageData.interests.includes(interest) ? '#6366f1' : '#374151',
                                fontWeight: messageData.interests.includes(interest) ? '600' : '400'
                              }}>
                                {interest}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                      
                      <div style={{ flex: 1 }}>
                        <label style={{ 
                          display: 'block', 
                          marginBottom: '16px',
                          fontWeight: '600',
                          color: '#374151'
                        }}>
                          불안 요소 (복수 선택 가능)
                        </label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {[
                            '통증 민감',
                            '치과 공포',
                            '마취 걱정',
                            '출혈 우려',
                            '부작용 걱정',
                            '시간 부족'
                          ].map((anxiety) => (
                            <label key={anxiety} style={{
                              display: 'flex',
                              alignItems: 'center',
                              padding: '12px 16px',
                              backgroundColor: 'white',
                              border: '2px solid #e5e7eb',
                              borderRadius: '8px',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              ...(messageData.anxieties.includes(anxiety) && {
                                borderColor: '#ef4444',
                                backgroundColor: '#fef2f2'
                              })
                            }}>
                              <input
                                type="checkbox"
                                checked={messageData.anxieties.includes(anxiety)}
                                onChange={(e) => handleArrayFieldChange('anxieties', anxiety, e.target.checked)}
                                style={{ marginRight: '12px' }}
                              />
                              <span style={{
                                color: messageData.anxieties.includes(anxiety) ? '#ef4444' : '#374151',
                                fontWeight: messageData.anxieties.includes(anxiety) ? '600' : '400'
                              }}>
                                {anxiety}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label style={{ 
                        display: 'block', 
                        marginBottom: '16px',
                        fontWeight: '600',
                        color: '#374151'
                      }}>
                        라이프스타일 (복수 선택 가능)
                      </label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                        {[
                          '학생',
                          '직장인',
                          '주말 야간 선호',
                          '해외 일정',
                          '가족 동반',
                          '대중교통 이용'
                        ].map((lifestyle) => (
                          <label key={lifestyle} style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '8px 16px',
                            backgroundColor: 'white',
                            border: '2px solid #e5e7eb',
                            borderRadius: '20px',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            ...(messageData.lifestyle.includes(lifestyle) && {
                              borderColor: '#10b981',
                              backgroundColor: '#f0fdf4'
                            })
                          }}>
                            <input
                              type="checkbox"
                              checked={messageData.lifestyle.includes(lifestyle)}
                              onChange={(e) => handleArrayFieldChange('lifestyle', lifestyle, e.target.checked)}
                              style={{ marginRight: '8px' }}
                            />
                            <span style={{
                              color: messageData.lifestyle.includes(lifestyle) ? '#10b981' : '#374151',
                              fontWeight: messageData.lifestyle.includes(lifestyle) ? '600' : '400',
                              fontSize: '0.875rem'
                            }}>
                              {lifestyle}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3단계: 치료 및 예약 정보 */}
              {messageStep === 3 && (
                <div className="message-modal-step">
                  <div style={{
                    backgroundColor: 'white',
                    borderRadius: '16px',
                    padding: '32px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    width: '100%',
                    maxWidth: '730px',
                    margin: '0 auto'
                  }}>
                    <h4 style={{ color: '#1f2937', marginBottom: '24px', fontWeight: '600' }}>
                      <i className="k-icon k-i-calendar" style={{ marginRight: '8px', color: '#6366f1' }}></i>
                      치료 및 예약 정보
                    </h4>
                    
                    <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ 
                          display: 'block', 
                          marginBottom: '12px',
                          fontWeight: '600',
                          color: '#374151'
                        }}>
                          당일 치료 내용
                        </label>
                        <textarea
                          value={messageData.todayTreatment}
                          onChange={(e) => handleMessageDataChange('todayTreatment', e.target.value)}
                          rows={3}
                          style={{
                            width: '100%',
                            border: '2px solid #e5e7eb',
                            borderRadius: '8px',
                            padding: '12px 16px',
                            fontSize: '0.875rem',
                            backgroundColor: '#ffffff',
                            resize: 'vertical',
                            fontFamily: 'inherit',
                            outline: 'none',
                            transition: 'border-color 0.2s ease',
                            boxSizing: 'border-box'
                          }}
                          placeholder="오늘 진행된 치료 내용을 입력하세요"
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
                      
                      <div style={{ flex: 1 }}>
                        <label style={{ 
                          display: 'block', 
                          marginBottom: '12px',
                          fontWeight: '600',
                          color: '#374151'
                        }}>
                          다음 치료 내용
                        </label>
                        <textarea
                          value={messageData.nextTreatment}
                          onChange={(e) => handleMessageDataChange('nextTreatment', e.target.value)}
                          rows={3}
                          style={{
                            width: '100%',
                            border: '2px solid #e5e7eb',
                            borderRadius: '8px',
                            padding: '12px 16px',
                            fontSize: '0.875rem',
                            backgroundColor: '#ffffff',
                            resize: 'vertical',
                            fontFamily: 'inherit',
                            outline: 'none',
                            transition: 'border-color 0.2s ease',
                            boxSizing: 'border-box'
                          }}
                          placeholder="다음 예정된 치료 내용을 입력하세요"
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
                    </div>

                    <div style={{ display: 'flex', gap: '20px' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ 
                          display: 'block', 
                          marginBottom: '12px',
                          fontWeight: '600',
                          color: '#374151'
                        }}>
                          예약 날짜
                        </label>
                        <DatePicker
                          value={messageData.appointmentDate}
                          onChange={(e) => handleMessageDataChange('appointmentDate', e.value)}
                          format="yyyy. MM. dd."
                          style={{
                            width: '100%',
                            height: '42px',
                            padding: '8px 12px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '8px',
                            fontSize: '0.875rem',
                            backgroundColor: '#ffffff'
                          }}
                        />
                      </div>
                      
                      <div style={{ flex: 1 }}>
                        <label style={{ 
                          display: 'block', 
                          marginBottom: '12px',
                          fontWeight: '600',
                          color: '#374151'
                        }}>
                          예약 시간
                        </label>
                        <TimePicker
                          value={messageData.appointmentTime}
                          onChange={(e) => handleMessageDataChange('appointmentTime', e.value)}
                          format="HH:mm"
                          style={{
                            width: '100%',
                            height: '42px',
                            padding: '8px 12px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '8px',
                            fontSize: '0.875rem',
                            backgroundColor: '#ffffff'
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 4단계: 요약 및 생성 */}
              {messageStep === 4 && (
                <div className="message-modal-step">
                  <div style={{
                    backgroundColor: 'white',
                    borderRadius: '16px',
                    padding: '32px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    width: '100%',
                    maxWidth: '730px',
                    margin: '0 auto'
                  }}>
                    <h4 style={{ color: '#1f2937', marginBottom: '24px', fontWeight: '600' }}>
                      <i className="k-icon k-i-preview" style={{ marginRight: '8px', color: '#6366f1' }}></i>
                      입력 정보 요약
                    </h4>
                    
                    <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                      <div style={{ flex: 1 }}>
                        <h5 style={{ color: '#374151', marginBottom: '16px', fontWeight: '600' }}>환자 성향</h5>
                        <div style={{ backgroundColor: '#f8faff', padding: '16px', borderRadius: '8px' }}>
                          <p style={{ margin: '4px 0', fontSize: '0.875rem' }}>
                            <strong>성격 유형:</strong> {messageData.personality || '미선택'}
                          </p>
                          <p style={{ margin: '4px 0', fontSize: '0.875rem' }}>
                            <strong>정보 전달:</strong> {messageData.infoPreference || '미선택'}
                          </p>
                          <p style={{ margin: '4px 0', fontSize: '0.875rem' }}>
                            <strong>소통 스타일:</strong> {messageData.communicationStyle || '미선택'}
                          </p>
                        </div>
                      </div>
                      
                      <div style={{ flex: 1 }}>
                        <h5 style={{ color: '#374151', marginBottom: '16px', fontWeight: '600' }}>관심사 및 우려사항</h5>
                        <div style={{ backgroundColor: '#f0fdf4', padding: '16px', borderRadius: '8px' }}>
                          <p style={{ margin: '4px 0', fontSize: '0.875rem' }}>
                            <strong>관심사:</strong> {messageData.interests.length > 0 ? messageData.interests.join(', ') : '없음'}
                          </p>
                          <p style={{ margin: '4px 0', fontSize: '0.875rem' }}>
                            <strong>불안 요소:</strong> {messageData.anxieties.length > 0 ? messageData.anxieties.join(', ') : '없음'}
                          </p>
                          <p style={{ margin: '4px 0', fontSize: '0.875rem' }}>
                            <strong>라이프스타일:</strong> {messageData.lifestyle.length > 0 ? messageData.lifestyle.join(', ') : '없음'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                      <h5 style={{ color: '#374151', marginBottom: '16px', fontWeight: '600' }}>치료 및 예약 정보</h5>
                      <div style={{ backgroundColor: '#fef3c7', padding: '16px', borderRadius: '8px' }}>
                        <div style={{ display: 'flex', gap: '20px' }}>
                          <div style={{ flex: 1 }}>
                            <p style={{ margin: '4px 0', fontSize: '0.875rem' }}>
                              <strong>당일 치료:</strong> {messageData.todayTreatment || '미입력'}
                            </p>
                            <p style={{ margin: '4px 0', fontSize: '0.875rem' }}>
                              <strong>다음 치료:</strong> {messageData.nextTreatment || '미입력'}
                            </p>
                          </div>
                          <div style={{ flex: 1 }}>
                            <p style={{ margin: '4px 0', fontSize: '0.875rem' }}>
                              <strong>예약 날짜:</strong> {messageData.appointmentDate ? formatDate(messageData.appointmentDate) : '미설정'}
                            </p>
                            <p style={{ margin: '4px 0', fontSize: '0.875rem' }}>
                              <strong>예약 시간:</strong> {messageData.appointmentTime ? messageData.appointmentTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : '미설정'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div style={{
                      backgroundColor: '#f8faff',
                      border: '2px solid #e0e7ff',
                      borderRadius: '12px',
                      padding: '20px',
                      textAlign: 'center'
                    }}>
                      <i className="k-icon k-i-info-circle" style={{ fontSize: '24px', color: '#6366f1', marginBottom: '12px' }}></i>
                      <p style={{ margin: 0, color: '#6366f1', fontWeight: '500' }}>
                        위 정보를 바탕으로 {patient?.name}님에게 최적화된 맞춤 메시지를 생성합니다.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* 모달 하단 버튼 */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '32px 40px', 
              borderTop: '1px solid #e5e7eb',
              backgroundColor: '#ffffff',
              borderRadius: '0 0 20px 20px'
            }}>
              <div>
                {messageStep > 1 && (
                  <Button 
                    onClick={handleMessagePrev}
                    icon="arrow-left"
                    style={{
                      backgroundColor: '#f8faff',
                      color: '#6366f1',
                      border: '2px solid #e0e7ff',
                      borderRadius: '12px',
                      padding: '12px 24px',
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)'
                    }}
                  >
                    이전 단계
                  </Button>
                )}
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <Button 
                  onClick={closeMessageModal}
                  style={{
                    backgroundColor: '#f9fafb',
                    color: '#6b7280',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    padding: '12px 24px',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    transition: 'all 0.2s ease'
                  }}
                >
                  취소
                </Button>
                
                {messageStep < 4 ? (
                  <Button 
                    themeColor="primary" 
                    onClick={handleMessageNext}
                    icon="arrow-right"
                    style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      padding: '12px 32px',
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 4px 12px rgba(102, 126, 234, 0.2)'
                    }}
                  >
                    다음 단계
                  </Button>
                ) : (
                  <Button 
                    themeColor="success" 
                    onClick={handleGenerateMessage}
                    icon={isLoading ? "loading" : "comment"}
                    disabled={isLoading}
                    style={{
                      background: isLoading ? '#9ca3af' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      padding: '12px 32px',
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      transition: 'all 0.2s ease',
                      cursor: isLoading ? 'not-allowed' : 'pointer',
                      boxShadow: isLoading ? 'none' : '0 4px 12px rgba(16, 185, 129, 0.2)'
                    }}
                  >
                    {isLoading ? '메시지 생성 중...' : '맞춤 메시지 생성'}
                  </Button>
                )}
              </div>
            </div>
          </Dialog>
        )}

        {/* 생성된 메시지 보기 모달 */}
        {isViewMessageModalOpen && (
          <Dialog 
            title=""
            onClose={handleCloseViewMessage}
            style={{
              width: '1000px',
              height: '800px',
              maxHeight: '90vh',
              borderRadius: '20px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: 'none',
              outline: 'none',
              overflow: 'hidden',
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 1000,
              boxSizing: 'border-box'
            }}
          >
            {/* 모달 헤더 */}
            <div style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              padding: '32px',
              color: 'white',
              textAlign: 'center',
              position: 'relative'
            }}>
              {/* 닫기 버튼 */}
              <button
                onClick={handleCloseViewMessage}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  width: '32px',
                  height: '32px',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  border: 'none',
                  borderRadius: '50%',
                  color: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  zIndex: 1001,
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
                  e.target.style.transform = 'scale(1.1)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                  e.target.style.transform = 'scale(1)';
                }}
              >
                ×
              </button>
              
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '16px'
                }}>
                  <i className="k-icon k-i-email" style={{ fontSize: '28px', color: 'white' }}></i>
                </div>
                <div>
                  <h3 style={{
                    margin: 0,
                    fontSize: '1.5rem',
                    fontWeight: '700'
                  }}>생성된 메시지</h3>
                  <p style={{
                    margin: '4px 0 0 0',
                    fontSize: '1rem',
                    opacity: 0.9
                  }}>{patient?.name}님을 위한 맞춤 메시지</p>
                </div>
              </div>
            </div>

            <div style={{ 
              padding: '40px', 
              backgroundColor: '#fafbfc', 
              height: '520px', 
              overflowY: 'auto',
              width: '920px',
              margin: '0 auto'
            }}>
              <div style={{ width: '100%', maxWidth: '840px', margin: '0 auto' }}>
                {/* 상담 메시지 섹션 */}
                <div style={{ marginBottom: '32px' }}>
                  <div style={{
                    backgroundColor: 'white',
                    borderRadius: '16px',
                    padding: '24px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    border: '2px solid #e0e7ff'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '20px'
                    }}>
                      <h4 style={{
                        color: '#1f2937',
                        fontWeight: '700',
                        fontSize: '1.2rem',
                        margin: 0,
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        <i className="k-icon k-i-comment" style={{ marginRight: '8px', color: '#6366f1' }}></i>
                        상담 후 메시지
                      </h4>
                    </div>
                    
                    <div style={{ marginBottom: '20px' }}>
                      <textarea
                        value={editingMessages.consultMessage}
                        onChange={(e) => handleEditMessage('consultMessage', e.target.value)}
                        rows={10}
                        style={{
                          width: '100%',
                          border: '2px solid #e5e7eb',
                          borderRadius: '8px',
                          padding: '12px 16px',
                          fontSize: '0.875rem',
                          backgroundColor: '#ffffff',
                          resize: 'vertical',
                          lineHeight: '1.5',
                          minHeight: '200px',
                          fontFamily: 'inherit',
                          outline: 'none',
                          transition: 'border-color 0.2s ease',
                          boxSizing: 'border-box'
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
                    borderRadius: '16px',
                    padding: '24px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    border: '2px solid #fef3c7'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '20px'
                    }}>
                      <h4 style={{
                        color: '#1f2937',
                        fontWeight: '700',
                        fontSize: '1.2rem',
                        margin: 0,
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        <i className="k-icon k-i-calendar" style={{ marginRight: '8px', color: '#f59e0b' }}></i>
                        다음 방문 안내 메시지
                      </h4>
                    </div>
                    
                    <div style={{ marginBottom: '20px' }}>
                      <textarea
                        value={editingMessages.nextVisitMessage}
                        onChange={(e) => handleEditMessage('nextVisitMessage', e.target.value)}
                        rows={10}
                        style={{
                          width: '100%',
                          border: '2px solid #e5e7eb',
                          borderRadius: '8px',
                          padding: '12px 16px',
                          fontSize: '0.875rem',
                          backgroundColor: '#ffffff',
                          resize: 'vertical',
                          lineHeight: '1.5',
                          minHeight: '200px',
                          fontFamily: 'inherit',
                          outline: 'none',
                          transition: 'border-color 0.2s ease',
                          boxSizing: 'border-box'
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
              padding: '32px 40px', 
              borderTop: '1px solid #e5e7eb',
              backgroundColor: '#ffffff',
              borderRadius: '0 0 20px 20px'
            }}>
              <Button 
                onClick={handleCloseViewMessage}
                style={{
                  backgroundColor: '#f9fafb',
                  color: '#6b7280',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  padding: '12px 32px',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  transition: 'all 0.2s ease'
                }}
              >
                닫기
              </Button>
            </div>
          </Dialog>
        )}
         </CardBody>
       </Card>
     </>
   );
 };
 
 export default ConsultationDetail; 