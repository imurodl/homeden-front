import React, { useState, useEffect } from 'react';
import { Grid, GridColumn, GridToolbar } from '@progress/kendo-react-grid';
import { filterBy } from '@progress/kendo-data-query';
import { TabStrip, TabStripTab } from '@progress/kendo-react-layout';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { Button, ButtonGroup } from '@progress/kendo-react-buttons';
import { Input } from '@progress/kendo-react-inputs';
import { DatePicker } from '@progress/kendo-react-dateinputs';
import { Card, CardHeader, CardTitle, CardBody } from '@progress/kendo-react-layout';
import { Checkbox } from '@progress/kendo-react-inputs';
import PatientFilterPanel from '../components/patient/PatientFilterPanel';
import PatientStatCards from '../components/patient/PatientStatCards';
import PatientActionCell from '../components/patient/PatientActionCell';
import PatientRegistrationModal from '../components/patient/PatientRegistrationModal';
import { PageHeader } from '../components/common/PageHeader';
import { useSelectHospitalStore } from 'libs';
import { useGet, FullLoading } from 'libs';

const PatientCRM = () => {
  const { selectHospital } = useSelectHospitalStore();
  const [selectedTab, setSelectedTab] = useState(0);
  const [patients, setPatients] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  
  // 구환등록 모달 상태 추가
  const [isPatientRegistrationModalOpen, setIsPatientRegistrationModalOpen] = useState(false);
  
  // 필터 상태 관리
  const [filters, setFilters] = useState({
    patientType: '전체',
    visitPath: '전체',
    doctor: '전체',
    recentVisitDate: '전체',
    visitCount: '전체',
    patientAge: '전체',
    patientType2: '전체',
    lastTreatment: '전체',
    dentalhygienist: '전체',
    nextAppointment: false,
    nextRecall: false,
    vipPatient: '전체',
  });

  // 백엔드에서 환자 목록 가져오기 
  const { data: patientApiData, isLoading: isPatientLoading, refetch: refetchPatients } = useGet(
    selectHospital?.id ? `/v1/member/patient-crm/hospital/${selectHospital.id}` : null,
    [`patientCrmList`, selectHospital?.id],
    0,
    !!selectHospital?.id,
    false
  );

  // 백엔드에서 통계 데이터 가져오기 (선택사항)
  const { data: statsApiData, isLoading: isStatsLoading } = useGet(
    selectHospital?.id ? `/v1/member/patient-crm/stats/${selectHospital.id}` : null,
    [`patientCrmStats`, selectHospital?.id],
    0,
    !!selectHospital?.id,
    false
  );

  // API 데이터를 컴포넌트 상태로 변환
  useEffect(() => {
    if (patientApiData?.success && patientApiData?.data) {
      console.log('원본 API 데이터:', patientApiData.data);
      console.log('첫 번째 환자 원본 데이터:', patientApiData.data[0]);
      
      const transformedPatients = patientApiData.data.map(patient => ({
        id: patient.id,
        chartNumber: patient.chartNumber,
        name: patient.name,
        phone: patient.mobileNumber,
        patientType: patient.patientType1,
        recentVisitDate: patient.lastVisitDate,
        doctor: patient.dentistName,
        visitPath: patient.referralSource,
        patientType2: patient.patientType2 || '일반',
        lastTreatment: patient.lastTreatment || '-', // API에 없으면 기본값
        dentalhygienist: patient.hygienistName,
        nextAppointment: patient.nextAppointment || null,
        hasNextRecall: patient.autoRecall || false,
        isVIP: (patient.vipLevel && patient.vipLevel > 0) || false,
        age: patient.age,
        firstVisitDate: patient.firstVisitDate,
        visitCount: patient.visitCount || 0, // API에 없으면 기본값
        // 추가 정보
        gender: patient.gender === 1 ? '남성' : patient.gender === 0 ? '여성' : '미정',
        address: patient.address,
        guardianName: patient.guardianName,
        guardianPhone: patient.guardianPhone,
        insuranceType: patient.insuranceType,
        memo: patient.memo,
        patientTags: patient.patientTags,
        privacyConsent: patient.privacyConsent,
        smsConsent: patient.smsConsent,
        createdAt: patient.createdAt,
        updatedAt: patient.updatedAt,
        birthday: patient.birthday
      }));
      
      console.log('변환된 환자 데이터:', transformedPatients);
      console.log('첫 번째 환자 변환된 데이터:', transformedPatients[0]);
      
      // API 원본 필드와 변환된 필드 비교
      if (patientApiData.data.length > 0) {
        const originalFields = Object.keys(patientApiData.data[0]);
        const transformedFields = Object.keys(transformedPatients[0]);
        console.log('API 원본 필드들:', originalFields);
        console.log('변환된 필드들:', transformedFields);
        
        // 매핑되지 않은 필드 확인
        const unmappedFields = originalFields.filter(field => 
          !['id', 'chartNumber', 'name', 'mobileNumber', 'patientType1', 'lastVisitDate', 
            'dentistName', 'referralSource', 'patientType2', 'lastTreatment', 'hygienistName',
            'nextAppointment', 'autoRecall', 'vipLevel', 'age', 'firstVisitDate', 'visitCount',
            'gender', 'address', 'guardianName', 'guardianPhone', 'insuranceType', 'memo',
            'patientTags', 'privacyConsent', 'smsConsent', 'createdAt', 'updatedAt', 'birthday'].includes(field)
        );
        
        if (unmappedFields.length > 0) {
          console.warn('매핑되지 않은 API 필드들:', unmappedFields);
          unmappedFields.forEach(field => {
            console.log(`${field}:`, patientApiData.data[0][field]);
          });
        }
      }
      
      setPatients(transformedPatients);
      setFilteredData(transformedPatients);
    } else if (patientApiData && !patientApiData.success) {
      console.error('환자 목록 로드 실패:', patientApiData.message);
      setPatients([]);
      setFilteredData([]);
    }
  }, [patientApiData]);

  // 병원 변경 시 데이터 새로고침
  useEffect(() => {
    if (selectHospital?.id) {
      refetchPatients();
    }
  }, [selectHospital?.id, refetchPatients]);

  // 검색어와 필터 적용
  useEffect(() => {
    let result = [...patients];
    
    console.log('필터링 시작:', {
      totalPatients: patients.length,
      filters,
      searchTerm
    });
    
    // 검색어 필터링
    if (searchTerm) {
      result = result.filter(patient =>
        patient.name.includes(searchTerm) ||
        patient.chartNumber.includes(searchTerm) ||
        patient.phone.includes(searchTerm)
      );
      console.log('검색어 필터링 후:', result.length);
    }
    
    // 필터 적용
    if (filters.patientType !== '전체') {
      result = result.filter(patient => patient.patientType === filters.patientType);
      console.log('환자유형 필터링 후:', result.length);
    }
    
    if (filters.doctor !== '전체') {
      result = result.filter(patient => patient.doctor === filters.doctor);
      console.log('담당의사 필터링 후:', result.length);
    }
    
    if (filters.visitPath !== '전체') {
      result = result.filter(patient => patient.visitPath === filters.visitPath);
      console.log('내원경로 필터링 후:', result.length);
    }
    
    // 최근내원일 필터링 로직
    if (filters.recentVisitDate !== '전체') {
      console.log('최근내원일 필터 적용:', filters.recentVisitDate);
      
      const today = new Date();
      const currentDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      
      const beforeFilter = result.length;
      result = result.filter(patient => {
        if (!patient.recentVisitDate) {
          console.log('환자의 최근내원일이 없음:', patient.name);
          return false;
        }
        
        // 날짜 파싱 개선
        let visitDate;
        try {
          visitDate = new Date(patient.recentVisitDate);
          if (isNaN(visitDate.getTime())) {
            console.log('유효하지 않은 날짜:', patient.recentVisitDate);
            return false;
          }
        } catch (error) {
          console.log('날짜 파싱 오류:', patient.recentVisitDate, error);
          return false;
        }
        
        const timeDiff = currentDate.getTime() - visitDate.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
        
        console.log(`환자 ${patient.name}: 최근내원일=${patient.recentVisitDate}, 일수차이=${daysDiff}`);
        
        switch (filters.recentVisitDate) {
          case '1개월 이내':
            return daysDiff <= 30;
          case '3개월 이내':
            return daysDiff <= 90;
          case '6개월 이내':
            return daysDiff <= 180;
          case '1년 이내':
            return daysDiff <= 365;
          case '1년 이상':
            return daysDiff > 365;
          default:
            return true;
        }
      });
      console.log(`최근내원일 필터링: ${beforeFilter} → ${result.length}`);
    }
    
    if (filters.visitCount !== '전체') {
      // 내원횟수 필터링 로직
      const visitCountMap = {
        '1회': 1,
        '2회': 2,
        '3회': 3,
        '4회': 4,
        '5회 이상': 5
      };
      
      const beforeFilter = result.length;
      if (filters.visitCount === '5회 이상') {
        result = result.filter(patient => patient.visitCount >= 5);
      } else {
        const count = visitCountMap[filters.visitCount];
        result = result.filter(patient => patient.visitCount === count);
      }
      console.log(`내원횟수 필터링: ${beforeFilter} → ${result.length}`);
    }
    
    // 환자 나이 필터링 로직
    if (filters.patientAge !== '전체') {
      console.log('환자나이 필터 적용:', filters.patientAge);
      
      const ageRanges = {
        '10대 이하': [0, 19],
        '20대': [20, 29],
        '30대': [30, 39],
        '40대': [40, 49],
        '50대': [50, 59],
        '60대': [60, 69],
        '70대 이상': [70, 999]
      };
      
      const ageRange = ageRanges[filters.patientAge];
      if (ageRange) {
        const [min, max] = ageRange;
        const beforeFilter = result.length;
        result = result.filter(patient => {
          const age = patient.age;
          console.log(`환자 ${patient.name}: 나이=${age}, 범위=[${min}-${max}]`);
          return age >= min && age <= max;
        });
        console.log(`환자나이 필터링: ${beforeFilter} → ${result.length}`);
      }
    }
    
    // 추가 필터
    if (filters.patientType2 !== '전체') {
      result = result.filter(patient => patient.patientType2 === filters.patientType2);
      console.log('환자유형2 필터링 후:', result.length);
    }
    
    if (filters.lastTreatment !== '전체') {
      result = result.filter(patient => patient.lastTreatment === filters.lastTreatment);
      console.log('최근치료 필터링 후:', result.length);
    }
    
    if (filters.dentalhygienist !== '전체') {
      result = result.filter(patient => patient.dentalhygienist === filters.dentalhygienist);
      console.log('치위생사 필터링 후:', result.length);
    }
    
    // 다음 예약 필터
    if (filters.nextAppointment) {
      result = result.filter(patient => patient.nextAppointment);
      console.log('다음예약 필터링 후:', result.length);
    }
    
    // 다음 리콜 필터
    if (filters.nextRecall) {
      result = result.filter(patient => patient.hasNextRecall);
      console.log('다음리콜 필터링 후:', result.length);
    }
    
    // VIP 환자 필터
    if (filters.vipPatient !== '전체') {
      result = result.filter(patient => patient.isVIP);
      console.log('VIP환자 필터링 후:', result.length);
    }
    
    console.log('최종 필터링 결과:', result.length);
    setFilteredData(result);
  }, [searchTerm, filters, patients]);

  // 필터 초기화
  const resetFilters = () => {
    setFilters({
      patientType: '전체',
      visitPath: '전체',
      doctor: '전체',
      recentVisitDate: '전체',
      visitCount: '전체',
      patientAge: '전체',
      patientType2: '전체',
      lastTreatment: '전체',
      dentalhygienist: '전체',
      nextAppointment: false,
      nextRecall: false,
      vipPatient: '전체',
    });
    setSearchTerm('');
  };

  // 필터 변경 핸들러
  const handleFilterChange = (e) => {
    console.log('필터 변경 이벤트:', e);
    
    const { name, value, checked } = e.target;
    
    if (!name) {
      console.warn('이벤트에 name 속성이 없습니다:', e);
      return;
    }
    
    console.log(`필터 변경: ${name} = ${value || checked}`);
    
    // 체크박스일 경우 checked 값 사용
    if (name === 'nextAppointment' || name === 'nextRecall') {
      setFilters(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      // 드롭다운과 다른 컨트롤
      setFilters(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // 적용된 필터 개수 계산
  const getAppliedFiltersCount = () => {
    let count = 0;
    
    if (filters.patientType !== '전체') count++;
    if (filters.visitPath !== '전체') count++;
    if (filters.doctor !== '전체') count++;
    if (filters.recentVisitDate !== '전체') count++;
    if (filters.visitCount !== '전체') count++;
    if (filters.patientAge !== '전체') count++;
    if (filters.patientType2 !== '전체') count++;
    if (filters.lastTreatment !== '전체') count++;
    if (filters.dentalhygienist !== '전체') count++;
    if (filters.nextAppointment) count++;
    if (filters.nextRecall) count++;
    if (filters.vipPatient !== '전체') count++;
    if (searchTerm) count++;
    
    return count;
  };

  // 구환등록 모달 저장 핸들러
  const handlePatientRegistrationSave = (newPatient) => {
    console.log('구환 등록:', newPatient);
    
    // TODO: 향후 백엔드 연동 시 API 호출 필요
    // 임시로 환자 목록에 데이터 추가
    const updatedPatients = [newPatient, ...patients];
    setPatients(updatedPatients);
    setFilteredData(updatedPatients);
    
    // 환자 목록 새로고침
    refetchPatients();
  };

  // 통계 데이터 처리
  const statsData = statsApiData?.success && statsApiData?.data ? statsApiData.data : [
    {
      id: 'total',
      title: '전체 환자',
      count: filteredData.length,
      description: '등록된 전체 환자 수',
    },
    {
      id: 'new',
      title: '신환',
      count: filteredData.filter(p => p.patientType === '신환').length,
      description: '신규 환자',
    },
    {
      id: 'return',
      title: '구환',
      count: filteredData.filter(p => p.patientType === '구환').length,
      description: '재내원 환자',
    },
    {
      id: 'vip',
      title: 'VIP 환자',
      count: filteredData.filter(p => p.isVIP).length,
      description: 'VIP 환자',
    }
  ];

  const appliedFiltersCount = getAppliedFiltersCount();

  // 로딩 상태 처리
  if (isPatientLoading || isStatsLoading) {
    return <FullLoading />;
  }

  // 병원이 선택되지 않은 경우
  if (!selectHospital) {
    return (
      <Card className="card-container">
        <PageHeader 
          hospitalName="병원을 선택해주세요" 
          pageTitle="구환 CRM" 
        />
        <CardBody className="text-center p-5">
          <div style={{ color: '#666', fontSize: '1.1rem' }}>
            <i className="k-icon k-i-warning" style={{ fontSize: '2rem', marginBottom: '1rem', display: 'block' }}></i>
            구환 CRM을 이용하려면 먼저 병원을 선택해주세요.
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <>
      <Card className="card-container">
        <PageHeader 
          hospitalName={selectHospital?.name} 
          pageTitle="구환 CRM" 
        />
        
        <CardBody className="d-flex flex-column align-items-start">
          {/* 환자 필터링 패널 - 직접 표시 */}
          <Card style={{ width: '100%', marginBottom: '20px', backgroundColor: '#f8f9fa', border: '1px solid #dee2e6', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
            <CardBody className="p-2">
              <PatientFilterPanel 
                filters={filters}
                onFilterChange={handleFilterChange}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                resetFilters={resetFilters}
                showAdvancedFilters={showAdvancedFilters}
                setShowAdvancedFilters={setShowAdvancedFilters}
              />
            </CardBody>
          </Card>
          
          {/* 환자 통계 카드 - 콤팩트한 디자인으로 변경 */}
          <Card style={{ width: '100%', marginBottom: '15px', backgroundColor: '#f8f9fa', border: '1px solid #dee2e6', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div className="d-flex align-items-center px-3 py-2">
              <h3 style={{ fontSize: '1rem', fontWeight: 'bold', color: '#2c3e50', margin: '0', display: 'flex', alignItems: 'center' }}>
                <i className="k-icon k-i-chart-bar-column" style={{ marginRight: '6px', color: '#27ae60', fontSize: '0.9rem' }}></i>
                환자 통계
              </h3>
            </div>
            <CardBody className="p-2">
              <PatientStatCards stats={statsData} />
            </CardBody>
          </Card>
          
          {/* 환자 목록 */}
          <Card style={{ width: '100%', marginBottom: '20px', backgroundColor: '#f8f9fa', border: '1px solid #dee2e6', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
            <CardTitle>
              <div className="d-flex justify-content-between align-items-center m-3">
                <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#2c3e50', marginBottom: '0' }}>
                  <i className="k-icon k-i-table" style={{ marginRight: '8px', color: '#9b59b6' }}></i>
                  환자 목록
                </h3>
                <div className="d-flex align-items-center gap-3">
                  <span style={{ 
                    backgroundColor: '#3498db', 
                    color: 'white', 
                    padding: '4px 12px', 
                    borderRadius: '20px', 
                    fontSize: '0.85rem', 
                    fontWeight: '500'
                  }}>
                    총 {filteredData.length}명
                  </span>
                </div>
              </div>
            </CardTitle>
            <CardBody>
              <Grid
                data={filteredData}
                style={{ 
                  height: '500px', 
                  border: 'none', 
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  borderRadius: '8px',
                  overflow: 'hidden'
                }}
                rowHeight={46}
                headerClassName="k-grid-header"
              >
                <GridToolbar>
                  <div className="d-flex justify-content-between w-100 align-items-center">
                    <div>
                      총 <strong>{filteredData.length}</strong>명의 환자
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Button 
                        icon="user-add" 
                        themeColor="primary" 
                        onClick={() => setIsPatientRegistrationModalOpen(true)}
                      >
                        구환 등록
                      </Button>
                      <Button 
                        icon="refresh" 
                        themeColor="primary" 
                        fillMode="outline"
                        size="small"
                        onClick={refetchPatients}
                        disabled={isPatientLoading}
                      >
                        새로고침
                      </Button>
                    </div>
                  </div>
                </GridToolbar>
                <GridColumn field="chartNumber" title="차트번호" width="120px" 
                  headerClassName="grid-header-cell"
                  className="grid-cell" 
                />
                <GridColumn field="name" title="이름" width="100px" 
                  headerClassName="grid-header-cell"
                  className="grid-cell" 
                />
                <GridColumn field="phone" title="전화번호" width="150px" 
                  headerClassName="grid-header-cell"
                  className="grid-cell" 
                />
                <GridColumn field="patientType" title="환자유형" width="150px" 
                  headerClassName="grid-header-cell"
                  className="grid-cell" 
                />
                <GridColumn field="recentVisitDate" title="최근내원일" width="120px" 
                  headerClassName="grid-header-cell"
                  className="grid-cell" 
                />
                <GridColumn field="doctor" title="담당의사" width="120px" 
                  headerClassName="grid-header-cell"
                  className="grid-cell" 
                />
                <GridColumn field="visitPath" title="내원경로" width="200px" 
                  headerClassName="grid-header-cell"
                  className="grid-cell" 
                />
                <GridColumn 
                  title="액션" 
                  width="300px"
                  cell={PatientActionCell}
                  headerClassName="grid-header-cell"
                  className="grid-cell"
                />
              </Grid>
            </CardBody>
            <style>
              {`
                .k-grid-header th {
                  background-color: #f1f5f9;
                  color: #475569;
                  font-weight: 600;
                  font-size: 0.9rem;
                  padding: 10px 8px;
                }
                .k-grid tbody tr {
                  transition: background-color 0.2s;
                }
                .k-grid tbody tr:nth-child(even) {
                  background-color: #f8fafc;
                }
                .k-grid tbody tr:hover {
                  background-color: #e6f7ff;
                }
                .grid-cell {
                  vertical-align: middle;
                  font-size: 0.95rem;
                  color: #334155;
                }
                .grid-header-cell {
                  text-align: left;
                }
              `}
            </style>
          </Card>
        </CardBody>
      </Card>

      {/* 구환 등록 모달 */}
      <PatientRegistrationModal 
        isOpen={isPatientRegistrationModalOpen} 
        onClose={() => setIsPatientRegistrationModalOpen(false)}
        onSave={handlePatientRegistrationSave}
        showExcelUpload={true}
        showIndividualForm={false}
      />
    </>
  );
};

export default PatientCRM; 