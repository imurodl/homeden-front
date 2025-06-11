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
import { Input } from '@progress/kendo-react-inputs';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { DatePicker } from '@progress/kendo-react-dateinputs';
import { Grid, GridColumn, GridToolbar } from '@progress/kendo-react-grid';
import { process } from '@progress/kendo-data-query';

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
  PatientFilters,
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

// 구환등록 모달 컴포넌트 import
import PatientRegistrationModal from 'components/patient/PatientRegistrationModal';

// QR 코드 모달 및 암호화 유틸리티 import
import QRCodeModal from 'components/common/QRCodeModal';
import { generateQuestionnaireLink } from 'utils/encryption';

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
  const [isPatientDialogOpen, setIsPatientDialogOpen] = useState(false);
  const [isQuestionnaireDialogOpen, setIsQuestionnaireDialogOpen] = useState(false);
  
  // 구환등록 모달 상태 추가
  const [isPatientRegistrationModalOpen, setIsPatientRegistrationModalOpen] = useState(false);
  
  // QR 코드 모달 상태 추가
  const [isQRCodeModalOpen, setIsQRCodeModalOpen] = useState(false);
  const [currentQuestionnaireLink, setCurrentQuestionnaireLink] = useState('');
  const [selectedPatientForQR, setSelectedPatientForQR] = useState(null);
  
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
  
  // 환자 등록 폼
  const [newPatientForm, setNewPatientForm] = useState({
    name: '',
    phone_number: '',
    gender: '남성',
    birth_date: new Date(),
    address: '',
    note: '',
    referral_source: '인터넷 검색'
  });

  const [expandedPatientId, setExpandedPatientId] = useState(null);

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
              pregnancy: patient.answers.find(a => a.id === 'q21')?.answer === '예',
              smoking: patient.answers.find(a => a.id === 'q23')?.answer !== '비흡연',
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

  // 새 환자 등록 핸들러
  const handleNewPatientSubmit = () => {
    console.log('환자 등록:', newPatientForm);
    setIsPatientDialogOpen(false);
    
    // 실제 구현에서는 API 호출 후 데이터 갱신
    const newPatient = {
      id: patients.length + 1,
      name: newPatientForm.name,
      phone_number: newPatientForm.phone_number,
      gender: newPatientForm.gender,
      birth_date: newPatientForm.birth_date,
      referral_source: newPatientForm.referral_source,
      status: '0', // 초기 상태: 문진요청
      created_at: new Date(),
      note: newPatientForm.note,
      registrant: loginInfo?.name || '시스템'
    };
    
    const updatedPatients = [newPatient, ...patients];
    setPatients(updatedPatients);
    
    // 폼 초기화
    setNewPatientForm({
      name: '',
      phone_number: '',
      gender: '남성',
      birth_date: new Date(),
      address: '',
      note: '',
      referral_source: '인터넷 검색'
    });
  };

  // 입력 핸들러
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewPatientForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // 드롭다운 핸들러
  const handleDropDownChange = (field, value) => {
    setNewPatientForm(prev => ({
      ...prev,
      [field]: value
    }));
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
  const handlePatientRegistrationSave = (newPatient) => {
    console.log('구환 등록:', newPatient);
    
    // TODO: 향후 백엔드 연동 시 API 호출 필요
    // 임시로 환자 목록에 데이터 추가
    const updatedPatients = [newPatient, ...patients];
    setPatients(updatedPatients);
    
    // 그리드 데이터 처리
    const processedData = process(updatedPatients, dataState);
    setGridData({
      data: processedData.data,
      total: updatedPatients.length
    });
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
    { text: '전체', value: '' },
    ...Array.from(new Set(patients.map(p => p.consultant)))
      .filter(Boolean)
      .sort()
      .map(consultant => ({ text: consultant, value: consultant }))
  ];
  
  const referralOptions = [
    { text: '전체', value: '' },
    ...Array.from(new Set(patients.map(p => p.referral_source)))
      .filter(Boolean)
      .sort()
      .map(referral => ({ text: referral, value: referral }))
  ];
  
  const ageGroupOptions = [
    { text: '전체', value: '' },
    ...Array.from(new Set(patients.map(p => p.age_group)))
      .filter(Boolean)
      .sort()
      .map(ageGroup => ({ text: ageGroup, value: ageGroup }))
  ];
  
  const consultResultOptions = [
    { text: '전체', value: '' },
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
      <Card className="card-container">
        <PageHeader hospitalName={selectHospital?.name} pageTitle="문진접수 환자목록" />
        <CardBody className="d-flex flex-column align-items-start">
          {selectHospitalIsLinked ? (
            <>
              {/* 필터 영역 */}
              <PatientFilters 
                filterOptions={filterOptions}
                handleFilterChange={handleFilterChange}
                resetFilters={resetFilters}
                setQuickDateFilter={setQuickDateFilter}
                openNewPatientDialog={() => setIsPatientDialogOpen(true)}
                consultantOptions={consultantOptions}
                dateFilterOptions={dateFilterOptions}
                referralOptions={referralOptions}
                ageGroupOptions={ageGroupOptions}
                consultResultOptions={consultResultOptions}
                treatmentStatusOptions={treatmentStatusOptions}
              />
              
              {/* 그리드 영역 */}
              <Grid
                className="modern-table"
                data={gridData}
                sortable={true}
                pageable={{ 
                  buttonCount: 5,
                  pageSizes: [10, 20, 50],
                  info: true
                }}
                total={gridData.total}
                onDataStateChange={handleDataStateChange}
                {...dataState}
                style={{ height: 'calc(100vh - 250px)', width: 'auto', padding: '0 8px' }}
                rowRender={(trElement, props) => 
                  patientRowRender(
                    trElement, 
                    props, 
                    expandedPatientId, 
                    selectedPatient,
                    setExpandedPatientId, 
                    setSelectedPatient
                  )
                }
              >
                <GridToolbar>
                  <div className="d-flex justify-content-between w-100 align-items-center">
                    <div>
                      총 <strong>{gridData.total}</strong>명의 환자
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Button 
                        icon="hyperlink-open" 
                        themeColor="success"
                        onClick={handleGenerateQuestionnaireLink}
                      >
                        문진표 링크 생성
                      </Button>
                      {/* <Button 
                        icon="user-add" 
                        themeColor="primary" 
                        onClick={() => setIsPatientRegistrationModalOpen(true)}
                      >
                        구환 등록
                      </Button> */}
                    </div>
                  </div>
                </GridToolbar>
                
                <GridColumn title="상세" width="70px" cell={(props) => 
                  <DetailButtonCell 
                    {...props} 
                    expandedPatientId={expandedPatientId}
                    setExpandedPatientId={setExpandedPatientId}
                    setSelectedPatient={setSelectedPatient}
                  />
                } />
                <GridColumn field="name" title="이름" width="90px" cell={NameCell} />
                <GridColumn field="gender" title="성별" width="70px" />
                <GridColumn field="birth_date" title="생년월일" width="110px" cell={DateCell} />
                <GridColumn field="age" title="나이(만)" width="90px" />
                <GridColumn field="referral_source" title="내원경로" width="110px" />
                <GridColumn field="has_visit" title="내원유무" width="90px" cell={VisitStatusCell} />
                <GridColumn field="visit_purpose" title="내원목적" width="100px" />
                <GridColumn field="has_insurance" title="보험유무(기간)" width="120px" cell={InsuranceCell} />
                <GridColumn field="caution" title="주의" width="100px" cell={CautionCell} />
                <GridColumn field="created_at" title="등록일" width="110px" cell={DateCell} />
                <GridColumn title="상담" width="180px" cell={(props) => 
                  <ActionCell 
                    {...props} 
                    setSelectedPatient={setSelectedPatient} 
                    navigate={navigate}
                  />
                } />
                <GridColumn field="consultation_result" title="상담결과" width="120px" cell={ConsultResultCell} />
              </Grid>
            </>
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

      {/* 새 환자 등록 다이얼로그 */}
      {isPatientDialogOpen && (
        <Dialog title="새 환자 등록" onClose={() => setIsPatientDialogOpen(false)} width={600}>
          <div style={{ padding: '20px' }}>
            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                  이름 <span style={{ color: 'red' }}>*</span>
                </label>
                <Input 
                  name="name"
                  value={newPatientForm.name}
                  onChange={handleInputChange}
                  style={{ width: '100%' }}
                  required={true}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                  연락처 <span style={{ color: 'red' }}>*</span>
                </label>
                <Input 
                  name="phone_number"
                  value={newPatientForm.phone_number}
                  onChange={handleInputChange}
                  style={{ width: '100%' }}
                  required={true}
                  placeholder="010-0000-0000"
                />
              </div>
            </div>
            
            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>성별</label>
                <DropDownList
                  data={['남성', '여성']}
                  value={newPatientForm.gender}
                  onChange={(e) => handleDropDownChange('gender', e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>생년월일</label>
                <DatePicker
                  value={newPatientForm.birth_date}
                  onChange={(e) => handleDropDownChange('birth_date', e.value)}
                  format="yyyy-MM-dd"
                  style={{ width: '100%' }}
                />
              </div>
            </div>
            
            <div className="form-row" style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>내원 경로</label>
              <DropDownList
                data={['인터넷 검색', '지인 추천', '광고', '기타']}
                value={newPatientForm.referral_source}
                onChange={(e) => handleDropDownChange('referral_source', e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            
            <div className="form-row" style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>주소</label>
              <Input 
                name="address"
                value={newPatientForm.address}
                onChange={handleInputChange}
                style={{ width: '100%' }}
              />
            </div>
            
            <div className="form-row" style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>메모</label>
              <Input 
                name="note"
                value={newPatientForm.note}
                onChange={handleInputChange}
                style={{ width: '100%' }}
                multiline={true}
                rows={3}
              />
            </div>
          </div>
          <div className="k-dialog-actions">
            <Button onClick={() => setIsPatientDialogOpen(false)}>취소</Button>
            <Button themeColor="primary" onClick={handleNewPatientSubmit}>환자 등록</Button>
          </div>
        </Dialog>
      )}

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

      {/* 구환 등록 모달 */}
      <PatientRegistrationModal 
        isOpen={isPatientRegistrationModalOpen} 
        onClose={() => setIsPatientRegistrationModalOpen(false)}
        onSave={handlePatientRegistrationSave}
      />

      {/* QR 코드 모달 */}
      <QRCodeModal 
        isOpen={isQRCodeModalOpen}
        onClose={() => setIsQRCodeModalOpen(false)}
        questionnaireLink={currentQuestionnaireLink}
        hospitalName={selectHospital?.name}
        patientName={selectedPatientForQR?.name}
      />
    </>
  );
}; 