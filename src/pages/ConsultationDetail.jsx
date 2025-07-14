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
import CustomMessageModal from 'components/common/CustomMessageModal';
import PatientInfoCard from 'components/consultation/PatientInfoCard';
import ConsultationHistoryTable from 'components/consultation/ConsultationHistoryTable';
import NewConsultationDialog from 'components/consultation/NewConsultationDialog';
import EditConsultationDialog from 'components/consultation/EditConsultationDialog';
import ViewMessageModal from 'components/consultation/ViewMessageModal';
import { styles } from '../styles/consultationDetail.styles.js';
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
  const [isNewDialogOpen, setIsNewDialogOpen] = useState(false);
   const [editingConsultation, setEditingConsultation] = useState(null);
   const [expandedSection, setExpandedSection] = useState({
     contactHistory: false  // 연락 기록은 기본적으로 접혀있음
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
  
  // 맞춤 메시지 생성 모달을 위한 추가 상태
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [generatedMessage, setGeneratedMessage] = useState('');
  const [messageTemplates] = useState([
    { id: 1, name: '기본 상담 메시지', content: '안녕하세요, 오늘 상담 감사합니다. 궁금하신 점이 있으시면 언제든 연락주세요.' },
    { id: 2, name: '치료 안내 메시지', content: '치료 계획에 대해 안내드립니다. 다음 방문 시 준비사항을 확인해주세요.' },
    { id: 3, name: '예약 확인 메시지', content: '예약이 확정되었습니다. 방문 전 안내사항을 확인해주세요.' }
  ]);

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
     consultDate: new Date(),
     consultResult: { text: '전체동의', value: 1 },
     diagnosisAmount: 0,
     agreedAmount: 0,
     treatmentPlan: '',
     consultMemo: '',
     firstContactDate: null,
     firstContactMethod: { text: '전화', value: '전화' },
     firstContactMemo: '',
     secondContactDate: null,
     secondContactMethod: { text: '전화', value: '전화' },
     secondContactMemo: '',
     thirdContactDate: null,
     thirdContactMethod: { text: '전화', value: '전화' },
     thirdContactMemo: ''
   });

  // 수정용 상태 (별도 관리)
  const [editFormData, setEditFormData] = useState({
    patientType: { text: '신환', value: true },
    diagnosisDentistId: '',
    consultantId: '',
    consultDate: new Date(),
    consultResult: { text: '전체동의', value: 1 },
    diagnosisAmount: 0,
    agreedAmount: 0,
    treatmentPlan: '',
    consultMemo: '',
    firstContactDate: null,
    firstContactMethod: { text: '전화', value: '전화' },
    firstContactMemo: '',
    secondContactDate: null,
    secondContactMethod: { text: '전화', value: '전화' },
    secondContactMemo: '',
    thirdContactDate: null,
    thirdContactMethod: { text: '전화', value: '전화' },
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
    
    setFormData(prev => {
      // 음수 입력 차단
      let validatedValue = value;
      if ((name === 'diagnosisAmount' || name === 'agreedAmount') && value < 0) {
        validatedValue = 0;
      }
      
      const newFormData = {
        ...prev,
        [name]: validatedValue
      };
      
      // 진단금액이나 동의금액이 변경될 때 상담결과 자동 계산
      if (name === 'diagnosisAmount' || name === 'agreedAmount') {
        const diagnosisAmount = name === 'diagnosisAmount' ? validatedValue : prev.diagnosisAmount;
        const agreedAmount = name === 'agreedAmount' ? validatedValue : prev.agreedAmount;
        
        // 상담결과 자동 결정 로직
        let consultResult;
        if (!agreedAmount || agreedAmount === 0) {
          consultResult = { text: '미동의', value: 3 };
        } else if (diagnosisAmount === agreedAmount) {
          consultResult = { text: '전체동의', value: 1 };
        } else {
          consultResult = { text: '부분동의', value: 2 };
        }
        
        newFormData.consultResult = consultResult;
      }
      
      return newFormData;
    });
  };

  // 수정 폼 입력 핸들러
  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    
    setEditFormData(prev => {
      // 음수 입력 차단
      let validatedValue = value;
      if ((name === 'diagnosisAmount' || name === 'agreedAmount') && value < 0) {
        validatedValue = 0;
      }
      
      const newFormData = {
        ...prev,
        [name]: validatedValue
      };
      
      // 진단금액이나 동의금액이 변경될 때 상담결과 자동 계산
      if (name === 'diagnosisAmount' || name === 'agreedAmount') {
        const diagnosisAmount = name === 'diagnosisAmount' ? validatedValue : prev.diagnosisAmount;
        const agreedAmount = name === 'agreedAmount' ? validatedValue : prev.agreedAmount;
        
        // 상담결과 자동 결정 로직
        let consultResult;
        if (!agreedAmount || agreedAmount === 0) {
          consultResult = { text: '미동의', value: 3 };
        } else if (diagnosisAmount === agreedAmount) {
          consultResult = { text: '전체동의', value: 1 };
        } else {
          consultResult = { text: '부분동의', value: 2 };
        }
        
        newFormData.consultResult = consultResult;
      }
      
      return newFormData;
    });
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
       setEditFormData({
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
         consultDate: editFormData.consultDate?.toISOString(),
         consultResult: editFormData.consultResult?.value,
         consultantId: editFormData.consultantId?.value,
         diagnosisDentistId: editFormData.diagnosisDentistId?.value,
         patientType: editFormData.patientType?.value ? 1 : 2, // 신환: 1, 구환: 2
         diagnosisAmount: editFormData.diagnosisAmount,
         agreedAmount: editFormData.agreedAmount,
         treatmentPlan: editFormData.treatmentPlan,
         consultMemo: editFormData.consultMemo,
         firstContactDate: editFormData.firstContactDate?.toISOString(),
         firstContactMethod: editFormData.firstContactMethod?.value,
         firstContactMemo: editFormData.firstContactMemo,
         secondContactDate: editFormData.secondContactDate?.toISOString(),
         secondContactMethod: editFormData.secondContactMethod?.value,
         secondContactMemo: editFormData.secondContactMemo,
         thirdContactDate: editFormData.thirdContactDate?.toISOString(),
         thirdContactMethod: editFormData.thirdContactMethod?.value,
         thirdContactMemo: editFormData.thirdContactMemo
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
       // setIsLoading(true); // 전역 로딩 제거 - 모달 내부에서 처리
       
       // 기존 메시지가 있는 경우 재생성 확인
       if (selectedPatientForMessage?.happyCallMessage || selectedPatientForMessage?.nextVisitMessage) {
         const confirmRegenerate = window.confirm('기존 메시지를 새로운 메시지로 교체하시겠습니까?');
         if (!confirmRegenerate) {
           return;
         }
       }
       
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

           // alert 제거 - 생성 후 바로 메시지 모달 열기
           
           setIsMessageModalOpen(false);
           
           // 상담 기록 목록 다시 불러오기 (버튼 상태 업데이트를 위해)
           const consultationResult = await getConsultationHistory(questionnaireAnswerId);
           if (consultationResult?.success && consultationResult?.data) {
             setConsultations(consultationResult.data);
             
             // 업데이트된 상담 정보 찾기
             const updatedConsultation = consultationResult.data.find(c => c.id === selectedPatientForMessage.id);
             if (updatedConsultation) {
               // 메시지 보기 모달 열기
               setSelectedPatientForMessage(updatedConsultation);
               const messages = {
                 consultMessage: updatedConsultation.happyCallMessage || '',
                 nextVisitMessage: updatedConsultation.nextVisitMessage || ''
               };
               setSelectedMessages(messages);
               setEditingMessages(messages);
               setIsViewMessageModalOpen(true);
             }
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
       
       /* Dialog titlebar - commented out to show titles
       .k-dialog .k-dialog-titlebar {
         display: none !important;
       } */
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
           {/* 환자 정보 카드 */}
           <PatientInfoCard patient={patient} />
          {/* 상담 기록 내역 섹션 */}
          <ConsultationHistoryTable 
            consultations={consultations}
            patient={patient}
            onEdit={handleEditConsultation}
            onDelete={(id) => {
              setSelectedConsultationId(id);
              setIsDeleteDialogOpen(true);
            }}
            onCreateMessage={handleCreateMessage}
            onViewMessage={handleViewMessage}
            onAddNew={() => setIsNewDialogOpen(true)}
          />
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
      <EditConsultationDialog 
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        formData={editFormData}
        handleInputChange={handleEditInputChange}
        handleUpdateConsultation={handleUpdateConsultation}
        dentists={dentists}
        consultants={consultants}
        patientTypeOptions={patientTypeOptions}
        consultationResultOptions={consultationResultOptions}
        contactMethodOptions={contactMethodOptions}
      />
        {/* 새 상담 추가 모달 */}
        <NewConsultationDialog 
          isOpen={isNewDialogOpen}
          onClose={() => setIsNewDialogOpen(false)}
          formData={formData}
          handleInputChange={handleInputChange}
          handleSave={handleSave}
          dentists={dentists}
          consultants={consultants}
          patientTypeOptions={patientTypeOptions}
          consultationResultOptions={consultationResultOptions}
          contactMethodOptions={contactMethodOptions}
          contactCount={contactCount}
          handleAddContact={handleAddContact}
          handleRemoveContact={handleRemoveContact}
        />

        {/* 맞춤 메시지 생성 모달 */}
        <CustomMessageModal 
          isOpen={isMessageModalOpen}
          onClose={closeMessageModal}
          patient={patient}
          messageStep={messageStep}
          setMessageStep={setMessageStep}
          messageData={messageData}
          handleMessageDataChange={handleMessageDataChange}
          generateCustomMessage={handleGenerateMessage}
          selectedTemplate={selectedTemplate}
          setSelectedTemplate={setSelectedTemplate}
          messageTemplates={messageTemplates}
          generatedMessage={generatedMessage}
          setGeneratedMessage={setGeneratedMessage}
        />

        {/* 생성된 메시지 보기 모달 */}
        <ViewMessageModal
          isOpen={isViewMessageModalOpen}
          onClose={handleCloseViewMessage}
          patient={patient}
          consultation={selectedPatientForMessage}
          editingMessages={editingMessages}
          handleEditMessage={handleEditMessage}
          handleSaveMessage={handleSaveMessage}
          handleSendMessage={handleSendMessage}
        />
     </>
   );
 };
 
 export default ConsultationDetail; 