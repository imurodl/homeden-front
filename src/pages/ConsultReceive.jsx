/**
 * ConsultReceive
 *-------------------------------------------------------------------------------------------
 * 문진접수 페이지
 * 환자 목록 관리 및 문진 요청 발송을 위한 페이지입니다.
 * 
 *-------------------------------------------------------------------------------------------
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardBody,
} from "@progress/kendo-react-layout";
import { 
  Button, 
  ButtonGroup 
} from '@progress/kendo-react-buttons';
import { Dialog } from '@progress/kendo-react-dialogs';
import { Input, TextArea } from '@progress/kendo-react-inputs';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { DatePicker } from '@progress/kendo-react-dateinputs';
import { process } from '@progress/kendo-data-query';
import {
  UsersIcon, CalendarIcon, ClockIcon, CheckCircleIcon,
  SearchIcon, HourglassHalfIcon, UserIcon, CommentsIcon,
  HospitalIcon, WarningIcon, PillsIcon, BabyIcon, SmokingIcon
} from 'components/icons/Icons';

import { PageHeader } from 'components/common/PageHeader';
import { 
  useLoginInfoStore, 
  useLinkedHospitalStore, 
  useSelectHospitalIdStore, 
  useSelectHospitalIsLinkedStore,
  useSelectHospitalStore,
  FullLoading, 
  BadgeSpan,
  getFormatDate
} from 'libs';
import { getQuestionnaireAnswers } from 'libs/apis/api';

// 새로 만든 공통 컴포넌트 import
import { 
  PatientDetailCards,
  patientRowRender,
  DetailButtonCell,
  DateCell,
  NameCell,
  VisitStatusCell,
  InsuranceCell,
  CautionCell,
  ConsultResultCell,
  StatusCell,
  ActionCell
} from 'components/common';


// QR 코드 모달 및 암호화 유틸리티 import
import QRCodeModal from 'components/common/QRCodeModal';
import { generateQuestionnaireLink } from 'utils/encryption';
import PatientRegistrationModal from '../components/patient/PatientRegistrationModal';
import { InviteLinkManage } from 'components/management/InviteLinkManage';

export const ConsultReceive = () => {
  const navigate = useNavigate();
  const { loginInfo } = useLoginInfoStore();
  const { linkedHospitals } = useLinkedHospitalStore();
  const { selectHospitalId } = useSelectHospitalIdStore();
  const { selectHospitalIsLinked } = useSelectHospitalIsLinkedStore();
  const { selectHospital } = useSelectHospitalStore();

  // 상태 관리
  const [isLoading, setIsLoading] = useState(false);
  const [patients, setPatients] = useState([]);
  const [isQuestionnaireDialogOpen, setIsQuestionnaireDialogOpen] = useState(false);
  
  // QR 코드 모달 상태 추가
  const [isQRCodeModalOpen, setIsQRCodeModalOpen] = useState(false);
  const [currentQuestionnaireLink, setCurrentQuestionnaireLink] = useState('');
  const [selectedPatientForQR, setSelectedPatientForQR] = useState(null);
  
  // 초대 링크 모달 상태 추가
  const [isInviteLinkModalOpen, setIsInviteLinkModalOpen] = useState(false);
  
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [gridData, setGridData] = useState({ data: [], total: 0 });
  const [dataState, setDataState] = useState({
    skip: 0,
    take: 10,
    sort: [{ field: 'created_at', dir: 'desc' }],
    filter: null
  });
  
  // 필터 상태
  const [filterOptions, setFilterOptions] = useState({
    searchTerm: '',
    consultantFilter: '',
    startDate: null,
    endDate: null,
    activeDateFilter: '',
    referralFilter: '',
    ageGroupFilter: '',
    consultResultFilter: '',
    treatmentStatusFilter: ''
  });
  
  const [expandedPatientId, setExpandedPatientId] = useState(null);
  const [isPatientRegistrationModalOpen, setIsPatientRegistrationModalOpen] = useState(false);

  // 데이터 로드 (실제 API 호출)
  useEffect(() => {
    if (selectHospitalId && selectHospitalIsLinked) {
      setIsLoading(true);
      
      const fetchPatients = async () => {
        try {
          const response = await getQuestionnaireAnswers(selectHospitalId);
          if (response.code === '0000' && response.data) {
            // API 응답 데이터를 그리드에 맞게 변환
            const transformedData = response.data.map(patient => ({
              id: patient.id,
              name: patient.name,
              phone_number: patient.phoneNumber,
              gender: patient.gender === 1 ? '남성' : '여성',
              birth_date: new Date(patient.birthday),
              age: new Date().getFullYear() - new Date(patient.birthday).getFullYear(),
              age_group: Math.floor((new Date().getFullYear() - new Date(patient.birthday).getFullYear()) / 10) * 10 + "대",
              referral_source: patient.answers.find(a => a.id === 'q13')?.answer || '기타',
              has_visit: true,
              visit_area: patient.answers.find(a => a.id === 'q12')?.answer?.[0] || '',
              has_insurance: patient.answers.find(a => a.id === 'q6')?.answer === '가입했어요',
              insurance_period: patient.answers.find(a => a.id === 'q7')?.answer || '',
              caution: patient.answers.find(a => a.id === 'q19')?.answer?.[0] || '',
              status: patient.consultStatus ? '3' : '2', // 상담연결: 3, 작성완료: 2
              created_at: new Date(patient.created),
              note: patient.answers.find(a => a.id === 'q27')?.answer || '',
              registrant: '시스템',
              consultant: patient.consultantName,
              consultation_result: patient.consultResult === 1 ? '전체동의' : 
                                 patient.consultResult === 2 ? '부분동의' : 
                                 patient.consultResult === 3 ? '미동의' : '',
              has_consultation: !!patient.consultantId,
              consultation_id: patient.consultantId,
              // 추가 세부 정보
              address: patient.answers.find(a => a.id === 'q5')?.answer || '',
              email: patient.answers.find(a => a.id === 'q28')?.answer || '',
              emergency_contact: patient.answers.find(a => a.id === 'q29')?.answer || '',
              visit_purpose: patient.answers.find(a => a.id === 'q11')?.answer || '',
              allergies: patient.answers.find(a => a.id === 'q20')?.answer?.[0] || '없음',
              medical_history: patient.answers.find(a => a.id === 'q19')?.answer?.[0] || '없음',
              medications: patient.answers.find(a => a.id === 'q18')?.answer?.[0] || '없음',
              pregnancy_status: patient.answers.find(a => a.id === 'q21')?.answer || '',
              pregnancy: patient.answers.find(a => a.id === 'q21')?.answer === '예',
              smoking: patient.answers.find(a => a.id === 'q23')?.answer === '흡연' || patient.answers.find(a => a.id === 'q23')?.answer === '예',
              insurance_company: patient.answers.find(a => a.id === 'q8')?.answer || ''
            }));
            
            setPatients(transformedData);
            
            // 그리드 데이터 처리
            const processedData = process(transformedData, dataState);
            setGridData({
              data: processedData.data,
              total: transformedData.length
            });
          } else {
            throw new Error(response.message || '환자 목록을 불러오는데 실패했습니다.');
          }
        } catch (err) {
          console.error('환자 목록 조회 실패:', err);
        } finally {
          setIsLoading(false);
        }
      };

      fetchPatients();
    }
  }, [selectHospitalId, selectHospitalIsLinked]);

  // 데이터 필터링 및 정렬 변경 시 처리
  useEffect(() => {
    if (patients.length > 0) {
      let filteredData = [...patients];
      
      // 검색어 필터링
      if (filterOptions.searchTerm) {
        const term = filterOptions.searchTerm.toLowerCase();
        filteredData = filteredData.filter(patient => 
          patient.name.toLowerCase().includes(term) || 
          patient.phone_number.includes(term)
        );
      }
      
      // 상담자 필터링
      if (filterOptions.consultantFilter) {
        filteredData = filteredData.filter(patient => 
          patient.consultant === filterOptions.consultantFilter
        );
      }
      
      // 내원경로 필터링
      if (filterOptions.referralFilter) {
        filteredData = filteredData.filter(patient => 
          patient.referral_source === filterOptions.referralFilter
        );
      }
      
      // 연령대 필터링
      if (filterOptions.ageGroupFilter) {
        filteredData = filteredData.filter(patient => 
          patient.age_group === filterOptions.ageGroupFilter
        );
      }
      
      // 상담결과 필터링
      if (filterOptions.consultResultFilter) {
        filteredData = filteredData.filter(patient => 
          patient.consultation_result === filterOptions.consultResultFilter
        );
      }
      
      // 치료상태 필터링
      if (filterOptions.treatmentStatusFilter) {
        filteredData = filteredData.filter(patient => 
          patient.treatment_status === filterOptions.treatmentStatusFilter
        );
      }
      
      // 날짜 필터링
      if (filterOptions.startDate) {
        const startDate = new Date(filterOptions.startDate);
        startDate.setHours(0, 0, 0, 0);
        filteredData = filteredData.filter(patient => 
          new Date(patient.created_at) >= startDate
        );
      }
      
      if (filterOptions.endDate) {
        const endDate = new Date(filterOptions.endDate);
        endDate.setHours(23, 59, 59, 999);
        filteredData = filteredData.filter(patient => 
          new Date(patient.created_at) <= endDate
        );
      }
      
      // 그리드 데이터 처리
      const processedData = process(filteredData, dataState);
      setGridData({
        data: processedData.data,
        total: filteredData.length
      });
    }
  }, [patients, dataState, filterOptions]);

  // 데이터 상태 변경 핸들러
  const handleDataStateChange = (e) => {
    setDataState(e.dataState);
  };

  // 필터 변경 핸들러
  const handleFilterChange = (field, value) => {
    setFilterOptions(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 빠른 날짜 필터 설정
  const setQuickDateFilter = (filter) => {
    const today = new Date();
    let startDate = null;
    let endDate = new Date();
    
    switch(filter) {
      case 'today':
        startDate = new Date();
        break;
      case 'yesterday':
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 1);
        endDate = new Date(startDate);
        break;
      case 'thisWeek':
        startDate = new Date();
        startDate.setDate(startDate.getDate() - startDate.getDay() + (startDate.getDay() === 0 ? -6 : 1));
        break;
      case 'lastWeek':
        startDate = new Date();
        startDate.setDate(startDate.getDate() - startDate.getDay() - 6);
        endDate = new Date();
        endDate.setDate(endDate.getDate() - endDate.getDay());
        break;
      case 'thisMonth':
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        break;
      case 'lastMonth':
        startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        endDate = new Date(today.getFullYear(), today.getMonth(), 0);
        break;
      default:
        startDate = null;
        endDate = null;
    }
    
    setFilterOptions(prev => ({
      ...prev,
      startDate: startDate,
      endDate: endDate,
      activeDateFilter: filter
    }));
  };

  // 필터 초기화
  const resetFilters = () => {
    setFilterOptions({
      searchTerm: '',
      consultantFilter: '',
      startDate: null,
      endDate: null,
      activeDateFilter: '',
      referralFilter: '',
      ageGroupFilter: '',
      consultResultFilter: '',
      treatmentStatusFilter: ''
    });
  };

  // 문진요청 발송 핸들러
  const handleSendQuestionnaire = () => {
    setIsQuestionnaireDialogOpen(false);
    
    // 실제 구현에서는 API 호출 후 환자 상태 업데이트
    console.log('문진요청 발송:', selectedPatient);
    
    const updatedPatients = patients.map(patient => 
      patient.id === selectedPatient.id 
        ? { ...patient, status: '1' } // 상태를 '작성중'으로 변경
        : patient
    );
    
    setPatients(updatedPatients);
  };

  // 구환등록 모달 저장 핸들러
  const handlePatientRegistrationSave = async (newPatient) => {
    console.log('개별환자 등록 성공:', newPatient);
    
    // API 등록 성공 후 환자 목록 다시 불러오기
    if (selectHospitalId && selectHospitalIsLinked) {
      setIsLoading(true);
      
      try {
        const response = await getQuestionnaireAnswers(selectHospitalId);
        if (response.code === '0000' && response.data) {
          // API 응답 데이터를 그리드에 맞게 변환
          const transformedData = response.data.map(patient => ({
            id: patient.id,
            name: patient.name,
            phone_number: patient.phoneNumber,
            gender: patient.gender === 1 ? '남성' : '여성',
            birth_date: new Date(patient.birthday),
            age: new Date().getFullYear() - new Date(patient.birthday).getFullYear(),
            age_group: Math.floor((new Date().getFullYear() - new Date(patient.birthday).getFullYear()) / 10) * 10 + "대",
            referral_source: patient.answers.find(a => a.id === 'q13')?.answer || '기타',
            has_visit: true,
            visit_area: patient.answers.find(a => a.id === 'q12')?.answer?.[0] || '',
            has_insurance: patient.answers.find(a => a.id === 'q6')?.answer === '가입했어요',
            insurance_period: patient.answers.find(a => a.id === 'q7')?.answer || '',
            caution: patient.answers.find(a => a.id === 'q19')?.answer?.[0] || '',
            status: patient.consultStatus ? '3' : '2', // 상담연결: 3, 작성완료: 2
            created_at: new Date(patient.created),
            note: patient.answers.find(a => a.id === 'q27')?.answer || '',
            registrant: '시스템',
            consultant: patient.consultantName,
            consultation_result: patient.consultResult === 1 ? '전체동의' : 
                               patient.consultResult === 2 ? '부분동의' : 
                               patient.consultResult === 3 ? '미동의' : '',
            has_consultation: !!patient.consultantId,
            consultation_id: patient.consultantId,
            // 추가 세부 정보
            address: patient.answers.find(a => a.id === 'q5')?.answer || '',
            email: patient.answers.find(a => a.id === 'q28')?.answer || '',
            emergency_contact: patient.answers.find(a => a.id === 'q29')?.answer || '',
            visit_purpose: patient.answers.find(a => a.id === 'q11')?.answer || '',
            allergies: patient.answers.find(a => a.id === 'q20')?.answer?.[0] || '없음',
            medical_history: patient.answers.find(a => a.id === 'q19')?.answer?.[0] || '없음',
            medications: patient.answers.find(a => a.id === 'q18')?.answer?.[0] || '없음',
            pregnancy: patient.answers.find(a => a.id === 'q21')?.answer === '예',
            smoking: patient.answers.find(a => a.id === 'q23')?.answer === '흡연' || patient.answers.find(a => a.id === 'q23')?.answer === '예',
            insurance_company: patient.answers.find(a => a.id === 'q8')?.answer || ''
          }));
          
          setPatients(transformedData);
          
          // 그리드 데이터 처리
          const processedData = process(transformedData, dataState);
          setGridData({
            data: processedData.data,
            total: transformedData.length
          });
        }
      } catch (err) {
        console.error('환자 목록 재조회 실패:', err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // 문진표 링크 생성 핸들러
  const handleGenerateQuestionnaireLink = (patient) => {
    if (!selectHospitalId) {
      alert('병원이 선택되지 않았습니다.');
      return;
    }
    
    const link = generateQuestionnaireLink(selectHospitalId, 1);
    setCurrentQuestionnaireLink(link);
    setSelectedPatientForQR(patient);
    setIsQRCodeModalOpen(true);
  };

  if (isLoading) {
    return <FullLoading />;
  }

  // 필터 옵션 정의
  const dateFilterOptions = [
    { text: '전체 기간', value: '' },
    { text: '오늘', value: 'today' },
    { text: '어제', value: 'yesterday' },
    { text: '이번 주', value: 'thisWeek' },
    { text: '지난 주', value: 'lastWeek' },
    { text: '이번 달', value: 'thisMonth' },
    { text: '지난 달', value: 'lastMonth' }
  ];
  
  // 필터 옵션 생성
  const consultantOptions = [
    { text: '상담자', value: '' },
    ...Array.from(new Set(patients.map(p => p.consultant)))
      .filter(Boolean)
      .sort()
      .map(consultant => ({ text: consultant, value: consultant }))
  ];
  
  const referralOptions = [
    { text: '내원경로', value: '' },
    ...Array.from(new Set(patients.map(p => p.referral_source)))
      .filter(Boolean)
      .sort()
      .map(referral => ({ text: referral, value: referral }))
  ];
  
  const ageGroupOptions = [
    { text: '연령대', value: '' },
    ...Array.from(new Set(patients.map(p => p.age_group)))
      .filter(Boolean)
      .sort()
      .map(ageGroup => ({ text: ageGroup, value: ageGroup }))
  ];
  
  const consultResultOptions = [
    { text: '동의여부', value: '' },
    { text: '전체동의', value: '전체동의' },
    { text: '부분동의', value: '부분동의' },
    { text: '미동의', value: '미동의' }
  ];
  
  const treatmentStatusOptions = [
    { text: '전체', value: '' },
    { text: '치료대기', value: '치료대기' },
    { text: '치료중', value: '치료중' },
    { text: '치료종결', value: '치료종결' },
    { text: '치료중단', value: '치료중단' },
    { text: '환불', value: '환불' }
  ];

  return (
    <>
      <Card className="card-container" style={{ width: '100%' }}>
        <PageHeader hospitalName={selectHospital?.name} pageTitle="문진접수 환자목록" />
        <CardBody className="d-flex flex-column align-items-start" style={{ width: '100%' }}>
          {selectHospitalIsLinked ? (
            <div style={{ width: '100%' }}>
              {/* 통계 카드 섹션 */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
                gap: '20px', 
                marginBottom: '32px',
                width: '100%',
                padding: '0 8px'
              }}>
                <Card style={{ 
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none',
                  boxShadow: '0 10px 20px rgba(102, 126, 234, 0.2)',
                  transition: 'transform 0.2s ease',
                  cursor: 'default'
                }}>
                  <CardBody style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>전체 환자</p>
                        <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                          {patients.length}
                        </p>
                      </div>
                      <div style={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.2)', 
                        borderRadius: '12px', 
                        padding: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <UsersIcon size={28} color="#ffffff" />
                      </div>
                    </div>
                  </CardBody>
                </Card>
                
                <Card style={{ 
                  background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                  border: 'none',
                  boxShadow: '0 10px 20px rgba(240, 147, 251, 0.2)',
                  transition: 'transform 0.2s ease',
                  cursor: 'default'
                }}>
                  <CardBody style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>오늘 등록</p>
                        <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                          {(() => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            const tomorrow = new Date(today);
                            tomorrow.setDate(tomorrow.getDate() + 1);
                            
                            return patients.filter(p => {
                              const createdDate = new Date(p.created_at);
                              return createdDate >= today && createdDate < tomorrow;
                            }).length;
                          })()}
                        </p>
                      </div>
                      <div style={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.2)', 
                        borderRadius: '12px', 
                        padding: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <CalendarIcon size={28} color="#ffffff" />
                      </div>
                    </div>
                  </CardBody>
                </Card>
                
                <Card style={{ 
                  background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                  border: 'none',
                  boxShadow: '0 10px 20px rgba(79, 172, 254, 0.2)',
                  transition: 'transform 0.2s ease',
                  cursor: 'default'
                }}>
                  <CardBody style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>상담 대기</p>
                        <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                          {patients.filter(p => p.status === '2' && !p.has_consultation).length}
                        </p>
                      </div>
                      <div style={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.2)', 
                        borderRadius: '12px', 
                        padding: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <ClockIcon size={28} color="#ffffff" />
                      </div>
                    </div>
                  </CardBody>
                </Card>
                
                <Card style={{ 
                  background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                  border: 'none',
                  boxShadow: '0 10px 20px rgba(250, 112, 154, 0.2)',
                  transition: 'transform 0.2s ease',
                  cursor: 'default'
                }}>
                  <CardBody style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>상담 완료</p>
                        <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                          {patients.filter(p => p.status === '3' || p.has_consultation).length}
                        </p>
                      </div>
                      <div style={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.2)', 
                        borderRadius: '12px', 
                        padding: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <CheckCircleIcon size={28} color="#ffffff" />
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </div>

              {/* 필터 패널 */}
              <Card style={{ 
                backgroundColor: '#f9fafb',
                border: 'none',
                marginBottom: '20px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
              }}>
                <CardBody style={{ padding: '12px' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'nowrap', overflowX: 'auto' }}>
                    {/* 검색 입력 */}
                    <div style={{ position: 'relative', minWidth: '180px', flexShrink: 0 }}>
                      <span style={{ 
                        position: 'absolute', 
                        left: '10px', 
                        top: '50%', 
                        transform: 'translateY(-50%)', 
                        color: '#9ca3af',
                        fontSize: '14px'
                      }}><SearchIcon size={14} /></span>
                      <Input 
                        value={filterOptions.searchTerm} 
                        onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                        placeholder="환자명/전화번호 검색" 
                        style={{ 
                          paddingLeft: '32px',
                          height: '36px',
                          backgroundColor: 'white',
                          border: '1px solid #e5e7eb',
                          borderRadius: '6px',
                          fontSize: '13px',
                          width: '100%'
                        }}
                      />
                    </div>
                    
                    {/* 기간 필터 */}
                    <DropDownList 
                      data={dateFilterOptions} 
                      textField="text"
                      dataItemKey="value"
                      value={filterOptions.activeDateFilter ? 
                        dateFilterOptions.find(opt => opt.value === filterOptions.activeDateFilter) : 
                        dateFilterOptions[0]}
                      onChange={(e) => setQuickDateFilter(e.target.value.value)}
                      style={{ 
                        height: '36px',
                        width: '150px',
                        fontSize: '13px',
                        flexShrink: 0
                      }}
                    />
                    
                    {/* 상담자 필터 */}
                    <DropDownList
                      data={consultantOptions}
                      textField="text"
                      dataItemKey="value"
                      value={filterOptions.consultantFilter ? 
                        consultantOptions.find(opt => opt.value === filterOptions.consultantFilter) : 
                        consultantOptions[0]}
                      onChange={(e) => handleFilterChange('consultantFilter', e.target.value.value)}
                      style={{ 
                        height: '36px',
                        width: '150px',
                        fontSize: '13px',
                        flexShrink: 0
                      }}
                    />
                    
                    {/* 내원경로 필터 */}
                    <DropDownList
                      data={referralOptions}
                      textField="text"
                      dataItemKey="value"
                      value={filterOptions.referralFilter ? 
                        referralOptions.find(opt => opt.value === filterOptions.referralFilter) : 
                        referralOptions[0]}
                      onChange={(e) => handleFilterChange('referralFilter', e.target.value.value)}
                      style={{ 
                        height: '36px',
                        width: '150px',
                        fontSize: '13px',
                        flexShrink: 0
                      }}
                    />
                    
                    {/* 연령대 필터 */}
                    <DropDownList
                      data={ageGroupOptions}
                      textField="text"
                      dataItemKey="value"
                      value={filterOptions.ageGroupFilter ? 
                        ageGroupOptions.find(opt => opt.value === filterOptions.ageGroupFilter) : 
                        ageGroupOptions[0]}
                      onChange={(e) => handleFilterChange('ageGroupFilter', e.target.value.value)}
                      style={{ 
                        height: '36px',
                        width: '150px',
                        fontSize: '13px',
                        flexShrink: 0
                      }}
                    />
                    
                    {/* 상담결과 필터 */}
                    <DropDownList
                      data={consultResultOptions}
                      textField="text"
                      dataItemKey="value"
                      value={filterOptions.consultResultFilter ? 
                        consultResultOptions.find(opt => opt.value === filterOptions.consultResultFilter) : 
                        consultResultOptions[0]}
                      onChange={(e) => handleFilterChange('consultResultFilter', e.target.value.value)}
                      style={{ 
                        height: '36px',
                        width: '150px',
                        fontSize: '13px',
                        flexShrink: 0
                      }}
                    />
                    
                    {/* 필터 액션 버튼 */}
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px', flexShrink: 0 }}>
                      <Button 
                        onClick={resetFilters} 
                        fillMode="outline"
                        style={{ 
                          height: '36px',
                          padding: '0 12px',
                          borderColor: '#e5e7eb',
                          color: '#6b7280',
                          fontSize: '13px'
                        }}
                      >
                        초기화
                      </Button>
                    </div>
                  </div>
                </CardBody>
              </Card>
              
              {/* 환자 카드 목록 */}
              <Card style={{ marginTop: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', width: '100%' }}>
                <CardBody style={{ width: '100%' }}>
                  {/* 헤더 정보 */}
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    marginBottom: '20px',
                    paddingBottom: '16px',
                    borderBottom: '1px solid #e5e7eb'
                  }}>
                    <div style={{ fontSize: '18px', fontWeight: '600' }}>
                      환자 목록 <span style={{ 
                        backgroundColor: '#e5e7eb', 
                        padding: '4px 12px', 
                        borderRadius: '16px',
                        fontSize: '14px',
                        fontWeight: 'normal',
                        marginLeft: '8px'
                      }}>{gridData.total}명</span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Button 
                        icon="hyperlink-open" 
                        themeColor="success"
                        onClick={handleGenerateQuestionnaireLink}
                      >
                        문진표 링크 생성
                      </Button>
                      <Button 
                       icon="user-add" 
                       themeColor="primary" 
                       onClick={() => setIsPatientRegistrationModalOpen(true)}
                     >
                       개별 환자 등록
                     </Button>
                      <Button 
                        icon="user"
                        themeColor="primary"
                        onClick={() => setIsInviteLinkModalOpen(true)}
                      >
                        초대 링크 생성
                      </Button>
                    </div>
                  </div>

                  {/* 환자 카드 리스트 */}
                  {isLoading ? (
                    <div style={{ textAlign: 'center', padding: '60px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ marginBottom: '16px' }}>
                        <HourglassHalfIcon size={48} color="#3b82f6" />
                      </div>
                      <p style={{ color: '#6b7280' }}>데이터를 불러오는 중...</p>
                    </div>
                  ) : gridData.data.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {gridData.data.map((patient, index) => {
                        const isExpanded = expandedPatientId === patient.id;
                        const consultationDate = patient.consultation_date ? new Date(patient.consultation_date) : null;
                        const isToday = consultationDate && 
                          consultationDate.toDateString() === new Date().toDateString();
                        
                        return (
                          <Card 
                            key={patient.id} 
                            style={{ 
                              transition: 'all 0.2s ease',
                              cursor: 'pointer',
                              borderLeft: `4px solid ${
                                patient.consultation_result === '전체동의' ? '#10b981' :
                                patient.consultation_result === '부분동의' ? '#f59e0b' :
                                patient.consultation_result === '미동의' ? '#ef4444' :
                                patient.has_consultation ? '#3b82f6' : '#e5e7eb'
                              }`,
                              boxShadow: isExpanded ? '0 4px 12px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)',
                              backgroundColor: isToday ? '#fef3c7' : '#ffffff',
                              transform: 'translateY(0)'
                            }}
                            onClick={() => {
                              setExpandedPatientId(isExpanded ? null : patient.id);
                              setSelectedPatient(patient);
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.12)';
                              e.currentTarget.style.transform = 'translateY(-2px)';
                              e.currentTarget.style.backgroundColor = isToday ? '#fef3c7' : '#f9fafb';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.boxShadow = isExpanded ? '0 4px 12px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)';
                              e.currentTarget.style.transform = 'translateY(0)';
                              e.currentTarget.style.backgroundColor = isToday ? '#fef3c7' : '#ffffff';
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
                                {/* 환자 기본 정보 */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '0 0 auto', minWidth: '250px' }}>
                                  <div style={{ 
                                    width: '48px', 
                                    height: '48px', 
                                    backgroundColor: '#eff6ff',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                  }}>
                                    <UserIcon size={24} color="#3b82f6" />
                                  </div>
                                  <div style={{ flex: '1', marginTop: '18px' }}>
                                    <h3 style={{ 
                                      fontSize: '18px', 
                                      fontWeight: '600',
                                      color: patient.consultation_result === '미동의' ? '#ef4444' :
                                             patient.consultation_result === '전체동의' ? '#10b981' :
                                             patient.consultation_result === '부분동의' ? '#f59e0b' : '#111827',
                                      marginBottom: '4px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      flexWrap: 'wrap',
                                      gap: '8px'
                                    }}>
                                      <span>{patient.name || '-'}</span>
                                      {patient.consultation_result && (
                                        <BadgeSpan 
                                          type={
                                            patient.consultation_result === '전체동의' ? 'success' :
                                            patient.consultation_result === '부분동의' ? 'warning' :
                                            patient.consultation_result === '미동의' ? 'danger' : 'info'
                                          }
                                          style={{ fontSize: '12px' }}
                                        >
                                          {patient.consultation_result}
                                        </BadgeSpan>
                                      )}
                                    </h3>
                                    <p style={{ fontSize: '14px', color: '#6b7280' }}>
                                      {patient.gender} • {patient.age}세
                                    </p>
                                  </div>
                                </div>

                                {/* 내원목적 */}
                                <div style={{ flex: '0 0 auto', minWidth: '150px',marginTop: '18px' }}>
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>내원목적</p>
                                  <p style={{ fontSize: '14px', color: '#374151' }}>{patient.visit_purpose || '-'}</p>
                                </div>

                                {/* 상담자 */}
                                <div style={{ flex: '0 0 auto', minWidth: '100px',marginTop: '18px' }}>
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>상담자</p>
                                  <p style={{ fontSize: '14px', color: '#374151' }}>
                                    {patient.consultant || '-'}
                                  </p>
                                </div>

                                {/* 내원경로 */}
                                <div style={{ flex: '0 0 auto', minWidth: '100px',marginTop: '18px' }}>
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>내원경로</p>
                                  <p style={{ fontSize: '14px', color: '#374151' }}>
                                    {patient.referral_source || '-'}
                                  </p>
                                </div>

                                {/* 보험 */}
                                <div style={{ flex: '0 0 auto', minWidth: '60px', marginTop: '18px' }}>
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>보험</p>
                                  <p style={{ fontSize: '14px', color: patient.has_insurance ? '#10b981' : '#6b7280' }}>
                                    {patient.has_insurance ? '가입' : '미가입'}
                                  </p>
                                </div>

                                {/* 주의사항 */}
                                <div style={{ flex: '0 0 auto', minWidth: '200px' }}>
                                  
                                  <div style={{ fontSize: '14px' }}>
                                    {(() => {
                                      const cautions = [];
                                      
                                      // 전신질환 체크
                                      if (patient.medical_history && patient.medical_history !== '없음') {
                                        cautions.push({ type: '질환', text: patient.medical_history });
                                      }
                                      
                                      // 복용약물 체크
                                      if (patient.medications && patient.medications !== '없음') {
                                        cautions.push({ type: '약물', text: patient.medications });
                                      }
                                      
                                      // 알러지 체크
                                      if (patient.allergies && patient.allergies !== '없음') {
                                        cautions.push({ type: '알러지', text: patient.allergies });
                                      }
                                      
                                      // 임신 체크
                                      if (patient.pregnancy) {
                                        cautions.push({ type: '임신', text: '임신중' });
                                      }
                                      
                                      // 흡연 체크
                                      if (patient.smoking) {
                                        cautions.push({ type: '흡연', text: '흡연' });
                                      }
                                      
                                      if (cautions.length === 0) {
                                        return <span style={{ color: '#9ca3af' }}>-</span>;
                                      }
                                      
                                      // 주의사항을 컴팩트한 뱃지로 표시
                                      return (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', alignItems: 'center' }}>
                                          {cautions.map((caution, idx) => {
                                            let bgColor, textColor, borderColor, icon;
                                            
                                            if (caution.type === '질환') {
                                              bgColor = '#fee2e2';
                                              textColor = '#dc2626';
                                              borderColor = '#fca5a5';
                                              icon = <HospitalIcon size={16} />;
                                            } else if (caution.type === '알러지') {
                                              bgColor = '#fee2e2';
                                              textColor = '#dc2626';
                                              borderColor = '#fca5a5';
                                              icon = <WarningIcon size={16} />;
                                            } else if (caution.type === '약물') {
                                              bgColor = '#fef3c7';
                                              textColor = '#d97706';
                                              borderColor = '#fcd34d';
                                              icon = <PillsIcon size={16} />;
                                            } else if (caution.type === '임신') {
                                              bgColor = '#e0e7ff';
                                              textColor = '#4f46e5';
                                              borderColor = '#a5b4fc';
                                              icon = <BabyIcon size={16} />;
                                            } else {
                                              bgColor = '#f3f4f6';
                                              textColor = '#6b7280';
                                              borderColor = '#e5e7eb';
                                              icon = <SmokingIcon size={16} />;
                                            }
                                            
                                            return (
                                              <span 
                                                key={idx}
                                                style={{ 
                                                  display: 'inline-flex',
                                                  alignItems: 'center',
                                                  fontSize: '11px',
                                                  padding: '2px 8px',
                                                  borderRadius: '12px',
                                                  backgroundColor: bgColor,
                                                  color: textColor,
                                                  border: `1px solid ${borderColor}`,
                                                  fontWeight: '500',
                                                  cursor: 'pointer'
                                                }}
                                                title={`${caution.type}: ${caution.text}`}
                                              >
                                                <span style={{ marginRight: '4px', fontSize: '10px' }}>{icon}</span>
                                                {caution.text.length > 8 ? `${caution.text.substring(0, 8)}...` : caution.text}
                                              </span>
                                            );
                                          })}
                                        </div>
                                      );
                                    })()}
                                  </div>
                                </div>

                                {/* 액션 버튼 */}
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', flex: '0 0 auto', marginLeft: 'auto' }}>
                                  <Button
                                    size="small"
                                    themeColor={patient.has_consultation ? 'primary' : 'secondary'}
                                    fillMode={patient.has_consultation ? 'solid' : 'outline'}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(`/main/consultation-detail/${patient.id}`);
                                    }}
                                  >
                                    <CommentsIcon size={16} style={{ marginRight: '4px' }} />
                                    상담 {patient.has_consultation ? '보기' : '시작'}
                                  </Button>
                                </div>
                              </div>

                              {/* 확장된 상세 정보 */}
                              {isExpanded && (
                                <div style={{ 
                                  marginTop: '20px', 
                                  paddingTop: '20px',
                                  borderTop: '1px solid #e5e7eb'
                                }}>
                                  <PatientDetailCards patient={patient} />
                                </div>
                              )}
                            </CardBody>
                          </Card>
                        );
                      })}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '60px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <UserIcon size={48} color="#9ca3af" style={{ marginBottom: '16px', display: 'block' }} />
                      <p style={{ color: '#6b7280' }}>표시할 환자가 없습니다.</p>
                    </div>
                  )}

                  {/* 페이지네이션 */}
                  {gridData.total > 0 && (
                    <div style={{ 
                      marginTop: '24px', 
                      display: 'flex', 
                      justifyContent: 'center',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <Button
                        onClick={() => setDataState(prev => ({ ...prev, skip: Math.max(0, prev.skip - prev.take) }))}
                        disabled={dataState.skip === 0}
                        fillMode="outline"
                        size="small"
                        style={{
                          padding: '6px 12px',
                          fontSize: '14px',
                          borderColor: dataState.skip === 0 ? '#e5e7eb' : '#d1d5db',
                          color: dataState.skip === 0 ? '#9ca3af' : '#374151'
                        }}
                      >
                        이전
                      </Button>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {(() => {
                          const pageNumbers = [];
                          const maxPagesToShow = 5;
                          const totalPages = Math.ceil(gridData.total / dataState.take);
                          const currentPage = Math.floor(dataState.skip / dataState.take) + 1;
                          let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
                          let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);
                          if (endPage - startPage < maxPagesToShow - 1) {
                            startPage = Math.max(1, endPage - maxPagesToShow + 1);
                          }
                          if (startPage > 1) {
                            pageNumbers.push(
                              <Button
                                key={1}
                                onClick={() => setDataState(prev => ({ ...prev, skip: 0 }))}
                                fillMode="flat"
                                size="small"
                                style={{
                                  minWidth: '36px',
                                  height: '36px',
                                  padding: '0',
                                  fontSize: '14px',
                                  color: '#374151'
                                }}
                              >
                                1
                              </Button>
                            );
                            if (startPage > 2) {
                              pageNumbers.push(
                                <span key="dots1" style={{ padding: '0 8px', color: '#9ca3af' }}>...</span>
                              );
                            }
                          }
                          for (let i = startPage; i <= endPage; i++) {
                            pageNumbers.push(
                              <Button
                                key={i}
                                onClick={() => setDataState(prev => ({ ...prev, skip: (i - 1) * prev.take }))}
                                selected={currentPage === i}
                                fillMode={currentPage === i ? "solid" : "flat"}
                                themeColor={currentPage === i ? "primary" : undefined}
                                size="small"
                                style={{
                                  minWidth: '36px',
                                  height: '36px',
                                  padding: '0',
                                  fontSize: '14px',
                                  backgroundColor: currentPage === i ? '#3b82f6' : 'transparent',
                                  color: currentPage === i ? 'white' : '#374151',
                                  fontWeight: currentPage === i ? '600' : '400'
                                }}
                              >
                                {i}
                              </Button>
                            );
                          }
                          if (endPage < totalPages) {
                            if (endPage < totalPages - 1) {
                              pageNumbers.push(
                                <span key="dots2" style={{ padding: '0 8px', color: '#9ca3af' }}>...</span>
                              );
                            }
                            pageNumbers.push(
                              <Button
                                key={totalPages}
                                onClick={() => setDataState(prev => ({ ...prev, skip: (totalPages - 1) * prev.take }))}
                                fillMode="flat"
                                size="small"
                                style={{
                                  minWidth: '36px',
                                  height: '36px',
                                  padding: '0',
                                  fontSize: '14px',
                                  color: '#374151'
                                }}
                              >
                                {totalPages}
                              </Button>
                            );
                          }
                          return pageNumbers;
                        })()}
                      </div>
                      <Button
                        onClick={() => setDataState(prev => ({ ...prev, skip: prev.skip + prev.take }))}
                        disabled={dataState.skip + dataState.take >= gridData.total}
                        fillMode="outline"
                        size="small"
                        style={{
                          padding: '6px 12px',
                          fontSize: '14px',
                          borderColor: dataState.skip + dataState.take >= gridData.total ? '#e5e7eb' : '#d1d5db',
                          color: dataState.skip + dataState.take >= gridData.total ? '#9ca3af' : '#374151'
                        }}
                      >
                        다음
                      </Button>
                      <span style={{ 
                        marginLeft: '16px',
                        fontSize: '14px',
                        color: '#6b7280'
                      }}>
                        {Math.floor(dataState.skip / dataState.take) + 1} / {Math.ceil(gridData.total / dataState.take)} 페이지
                      </span>
                    </div>
                  )}
                </CardBody>
              </Card>
            </div>
          ) : (
            <div className="hospital-access-denied">
              <div className="access-denied-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 15H12.01M12 12V9M5.07183 19H18.9282C20.4678 19 21.4301 17.3333 20.6603 16L13.7321 4C12.9623 2.66667 11.0378 2.66667 10.268 4L3.33978 16C2.56998 17.3333 3.53223 19 5.07183 19Z" 
                    stroke="#ff3a5f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h3 className="access-denied-title">
                소속 의료기관 접근 권한이 없습니다
              </h3>
              <p className="access-denied-description">
                문진접수 서비스는 해당 의료기관의 소속 의사 및 직원만 이용 가능합니다.<br/>
                소속 등록이 필요하신 경우 관리자에게 문의해주세요.
              </p>
              <Button onClick={() => navigate('/main/hospital')}>의료기관 선택하기</Button>
            </div>
          )}
        </CardBody>
      </Card>

      {/* 문진요청 다이얼로그 */}
      {isQuestionnaireDialogOpen && (
        <Dialog title="문진요청 발송" onClose={() => setIsQuestionnaireDialogOpen(false)} width={400}>
          <div style={{ padding: '20px' }}>
            <p style={{ marginBottom: '16px' }}>
              <strong>{selectedPatient?.name}</strong> 환자에게 문진요청을 발송하시겠습니까?
            </p>
            <p style={{ fontSize: '14px', color: '#555' }}>
              환자에게 SMS로 문진지 작성 링크가 전송됩니다.<br />
              전화번호: {selectedPatient?.phone_number}
            </p>
          </div>
          <div className="k-dialog-actions">
            <Button onClick={() => setIsQuestionnaireDialogOpen(false)}>취소</Button>
            <Button themeColor="primary" onClick={handleSendQuestionnaire}>발송하기</Button>
          </div>
        </Dialog>
      )}

     {/* 개별 환자 등록 모달 */}
     <PatientRegistrationModal 
       isOpen={isPatientRegistrationModalOpen} 
       onClose={() => setIsPatientRegistrationModalOpen(false)}
       onSave={handlePatientRegistrationSave}
       showExcelUpload={false}
     />

      {/* QR 코드 모달 */}
      <QRCodeModal 
        isOpen={isQRCodeModalOpen}
        onClose={() => setIsQRCodeModalOpen(false)}
        questionnaireLink={currentQuestionnaireLink}
        hospitalName={selectHospital?.name}
        patientName={selectedPatientForQR?.name}
      />
      
      {/* 초대 링크 모달 */}
      <InviteLinkManage 
        isOpen={isInviteLinkModalOpen}
        onClose={() => setIsInviteLinkModalOpen(false)}
      />
      
      <style>{`
        /* 태블릿 반응형 */
        @media (max-width: 1024px) {
          /* 필터 패널 조정 */
          .card-container .k-card:nth-child(2) .k-card-body > div {
            flex-wrap: wrap !important;
            gap: 12px !important;
          }
          
          /* 검색 입력 크기 조정 */
          .card-container input.k-input {
            min-width: 160px !important;
          }
          
          /* 드롭다운 크기 조정 */
          .card-container .k-dropdown {
            width: 130px !important;
            min-width: 130px !important;
          }
        }
        
        /* 모바일 반응형 */
        @media (max-width: 768px) {
          /* 페이지 패딩 조정 */
          .card-container .k-card-body {
            padding: 12px !important;
          }
          
          /* 필터 패널 스크롤 가능하게 */
          .card-container .k-card:nth-child(2) .k-card-body {
            padding: 8px !important;
          }
          
          .card-container .k-card:nth-child(2) .k-card-body > div {
            overflow-x: auto !important;
            -webkit-overflow-scrolling: touch;
            padding-bottom: 4px;
          }
          
          /* 검색 입력 크기 조정 */
          .card-container input.k-input {
            min-width: 140px !important;
            font-size: 14px !important;
          }
          
          /* 드롭다운 크기 조정 */
          .card-container .k-dropdown {
            width: 110px !important;
            min-width: 110px !important;
            font-size: 12px !important;
          }
          
          /* 버튼 크기 조정 */
          .card-container button.k-button {
            height: 32px !important;
            font-size: 12px !important;
            padding: 0 8px !important;
          }
        }
      `}</style>
    </>
  );
}; 