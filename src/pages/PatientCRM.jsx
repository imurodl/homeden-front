import React, { useState, useEffect, useCallback } from 'react';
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
import RecommendedPatientGroups from '../components/patient/RecommendedPatientGroups';
import MessageSendModal from '../components/patient/MessageSendModal';
import { PageHeader } from '../components/common/PageHeader';
import { useSelectHospitalStore } from 'libs';
import { useGet, FullLoading } from 'libs';
import { styles } from '../styles/patientCRM.styles';

const PatientCRM = () => {
  const { selectHospital } = useSelectHospitalStore();
  const [selectedTab, setSelectedTab] = useState(0);
  const [patients, setPatients] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selectedPatients, setSelectedPatients] = useState([]);
  const [showMessageModal, setShowMessageModal] = useState(false);
  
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

  // 디바운스 훅
  const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    
    useEffect(() => {
      const handler = setTimeout(() => {
        setDebouncedValue(value);
      }, delay);
      
      return () => {
        clearTimeout(handler);
      };
    }, [value, delay]);
    
    return debouncedValue;
  };
  
  // 검색어 디바운싱
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  
  // 검색어 하이라이트 함수
  const highlightText = (text, searchTerm) => {
    if (!searchTerm || !text) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    const parts = text.toString().split(regex);
    
    return parts.map((part, index) =>
      regex.test(part) ? (
        <span key={index} style={{ backgroundColor: '#fef3c7', fontWeight: '600' }}>
          {part}
        </span>
      ) : (
        part
      )
    );
  };
  
  // 검색어와 필터 적용
  useEffect(() => {
    let result = [...patients];
    
    console.log('필터링 시작:', {
      totalPatients: patients.length,
      filters,
      searchTerm: debouncedSearchTerm
    });
    
    // 검색어 필터링 (디바운스된 검색어 사용)
    if (debouncedSearchTerm) {
      result = result.filter(patient =>
        patient.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        patient.chartNumber.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        patient.phone.includes(debouncedSearchTerm)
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
  }, [debouncedSearchTerm, filters, patients]);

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
  // 스켈레톤 로더 컴포넌트
  const SkeletonLoader = () => (
    <div style={{ padding: '24px' }}>
      {/* 헤더 스켈레톤 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <div style={{ height: '32px', width: '120px', backgroundColor: '#e5e7eb', borderRadius: '8px', marginBottom: '8px' }} />
          <div style={{ height: '20px', width: '200px', backgroundColor: '#f3f4f6', borderRadius: '6px' }} />
        </div>
        <div style={{ height: '40px', width: '120px', backgroundColor: '#e5e7eb', borderRadius: '8px' }} />
      </div>
      
      {/* 필터 스켈레톤 */}
      <div style={{ backgroundColor: '#f9fafb', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          {[1, 2, 3, 4].map(i => (
            <div key={i}>
              <div style={{ height: '16px', width: '60px', backgroundColor: '#e5e7eb', borderRadius: '4px', marginBottom: '8px' }} />
              <div style={{ height: '38px', backgroundColor: '#f3f4f6', borderRadius: '8px' }} />
            </div>
          ))}
        </div>
      </div>
      
      {/* 통계 카드 스켈레톤 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        {[1, 2, 3, 4].map(i => (
          <div key={i} style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '20px', border: '1px solid #e5e7eb' }}>
            <div style={{ width: '48px', height: '48px', backgroundColor: '#f3f4f6', borderRadius: '12px', margin: '0 auto 12px' }} />
            <div style={{ height: '16px', width: '80px', backgroundColor: '#e5e7eb', borderRadius: '4px', margin: '0 auto 8px' }} />
            <div style={{ height: '32px', width: '60px', backgroundColor: '#f3f4f6', borderRadius: '6px', margin: '0 auto' }} />
          </div>
        ))}
      </div>
      
      {/* 테이블 스켈레톤 */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #f3f4f6', backgroundColor: '#fafbfc' }}>
          <div style={{ height: '24px', width: '120px', backgroundColor: '#e5e7eb', borderRadius: '6px' }} />
        </div>
        <div style={{ padding: '20px' }}>
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} style={{ display: 'flex', gap: '16px', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #f3f4f6' }}>
              <div style={{ height: '20px', width: '100px', backgroundColor: '#f3f4f6', borderRadius: '4px' }} />
              <div style={{ height: '20px', width: '80px', backgroundColor: '#f3f4f6', borderRadius: '4px' }} />
              <div style={{ height: '20px', width: '120px', backgroundColor: '#f3f4f6', borderRadius: '4px' }} />
              <div style={{ height: '20px', width: '100px', backgroundColor: '#f3f4f6', borderRadius: '4px' }} />
              <div style={{ height: '20px', flex: 1, backgroundColor: '#f3f4f6', borderRadius: '4px' }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
  
  if (isPatientLoading || isStatsLoading) {
    return (
      <Card className="card-container" style={styles.card}>
        <SkeletonLoader />
      </Card>
    );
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
      <Card className="card-container" style={styles.card}>
        <div style={styles.pageHeader}>
          <div>
            <h1 style={styles.pageTitle}>구환 CRM</h1>
            <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '4px' }}>
              {selectHospital?.name}
            </div>
          </div>
          <Button
            themeColor="primary"
            onClick={() => setIsPatientRegistrationModalOpen(true)}
            style={styles.button.primary}
          >
            <i className="k-icon k-i-user-add" style={{ marginRight: '6px' }}></i>
            구환 등록
          </Button>
        </div>
        
        <CardBody style={{ padding: '24px', backgroundColor: '#f9fafb' }}>
          {/* 환자 필터링 패널 */}
          <div style={styles.filterSection}>
            <PatientFilterPanel 
              filters={filters}
              onFilterChange={handleFilterChange}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              resetFilters={resetFilters}
              showAdvancedFilters={showAdvancedFilters}
              setShowAdvancedFilters={setShowAdvancedFilters}
              appliedFiltersCount={appliedFiltersCount}
            />
          </div>
          
          {/* 추천 환자 그룹 */}
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ 
              fontSize: '1.125rem', 
              fontWeight: '700', 
              color: '#111827', 
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <i className="k-icon k-i-lightbulb" style={{ color: '#f59e0b' }}></i>
              추천 환자 그룹
            </h3>
            <RecommendedPatientGroups onGroupClick={(groupId) => {
              console.log('선택된 그룹:', groupId);
              // TODO: 해당 그룹의 환자만 필터링하여 표시
              alert(`${groupId} 그룹 필터링 기능은 추후 구현 예정입니다.`);
            }} />
          </div>
          
          {/* 환자 목록 */}
          <div style={styles.tableSection}>
            <div style={styles.tableHeader}>
              <h3 style={styles.tableTitle}>
                <i className="k-icon k-i-table" style={styles.icon.medium}></i>
                환자 목록
              </h3>
              <span style={styles.tableBadge}>
                총 {filteredData.length}명
              </span>
            </div>
              <Grid
                data={filteredData}
                style={styles.grid.container}
                rowHeight={48}
                selectedField="selected"
                onSelectionChange={(event) => {
                  const newSelectedPatients = event.dataItems.filter(item => item.selected);
                  setSelectedPatients(newSelectedPatients);
                  setFilteredData(event.dataItems);
                }}
              >
                <GridToolbar>
                  <div style={{ ...styles.grid.toolbar, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      필터 적용: <strong>{appliedFiltersCount}</strong>개 | 검색 결과: <strong>{filteredData.length}</strong>명
                    </div>
                    <Button 
                      themeColor="primary" 
                      fillMode="outline"
                      onClick={refetchPatients}
                      disabled={isPatientLoading}
                      style={{ ...styles.button.secondary, ...styles.button.small }}
                    >
                      <i className="k-icon k-i-refresh" style={{ marginRight: '4px' }}></i>
                      새로고침
                    </Button>
                  </div>
                </GridToolbar>
                <GridColumn 
                  field="selected"
                  width="50px"
                  headerSelectionValue={
                    filteredData.findIndex(dataItem => !dataItem.selected) === -1
                  }
                  headerStyle={styles.grid.header}
                  style={{ textAlign: 'center', ...styles.grid.cell }}
                />
                <GridColumn 
                  field="chartNumber" 
                  title="차트번호" 
                  width="100px"
                  headerStyle={styles.grid.header}
                  style={styles.grid.cell}
                  cell={(props) => (
                    <td style={styles.grid.cell}>
                      {highlightText(props.dataItem.chartNumber, debouncedSearchTerm)}
                    </td>
                  )}
                />
                <GridColumn 
                  field="name" 
                  title="이름" 
                  width="100px"
                  headerStyle={styles.grid.header}
                  style={styles.grid.cell}
                  cell={(props) => (
                    <td style={styles.grid.cell}>
                      {highlightText(props.dataItem.name, debouncedSearchTerm)}
                    </td>
                  )}
                />
                <GridColumn 
                  field="phone" 
                  title="전화번호" 
                  width="140px"
                  headerStyle={styles.grid.header}
                  style={styles.grid.cell}
                  cell={(props) => (
                    <td style={styles.grid.cell}>
                      {highlightText(props.dataItem.phone, debouncedSearchTerm)}
                    </td>
                  )}
                />
                <GridColumn 
                  field="patientType" 
                  title="환자유형" 
                  width="100px"
                  headerStyle={styles.grid.header}
                  style={styles.grid.cell}
                  cell={(props) => (
                    <td style={styles.grid.cell}>
                      <span style={{
                        backgroundColor: props.dataItem.patientType === '신환' ? styles.colors.infoLight : styles.colors.successLight,
                        color: props.dataItem.patientType === '신환' ? styles.colors.info : styles.colors.success,
                        padding: '4px 12px',
                        borderRadius: '16px',
                        fontSize: '0.75rem',
                        fontWeight: '600'
                      }}>
                        {props.dataItem.patientType}
                      </span>
                    </td>
                  )}
                />
                <GridColumn 
                  field="recentVisitDate" 
                  title="최근내원일" 
                  width="120px"
                  headerStyle={styles.grid.header}
                  style={styles.grid.cell}
                />
                <GridColumn 
                  field="doctor" 
                  title="담당의사" 
                  width="100px"
                  headerStyle={styles.grid.header}
                  style={styles.grid.cell}
                />
                <GridColumn 
                  field="visitPath" 
                  title="내원경로" 
                  width="150px"
                  headerStyle={styles.grid.header}
                  style={styles.grid.cell}
                />
                <GridColumn 
                  title="액션" 
                  width="240px"
                  cell={(props) => <PatientActionCell {...props} styles={styles} />}
                  headerStyle={styles.grid.header}
                  style={styles.grid.cell}
                />
              </Grid>
          </div>
        </CardBody>
      </Card>
      
      <style>
        {`
          /* Kendo Grid 커스텀 스타일 */
          .k-grid-header th {
            background-color: ${styles.colors.gray[50]} !important;
            color: ${styles.colors.gray[700]} !important;
            font-weight: 700 !important;
            font-size: 0.875rem !important;
            padding: 14px 20px !important;
            border-bottom: 2px solid ${styles.colors.gray[200]} !important;
            letter-spacing: -0.01em !important;
            text-align: left !important;
          }
          
          .k-grid tbody tr {
            transition: background-color 0.2s ease !important;
            border-bottom: 1px solid ${styles.colors.gray[100]} !important;
          }
          
          .k-grid tbody tr:nth-child(even) {
            background-color: ${styles.colors.gray[50]} !important;
          }
          
          .k-grid tbody tr:hover {
            background-color: ${styles.colors.gray[50]} !important;
          }
          
          .k-grid tbody td {
            padding: 14px 20px !important;
            font-size: 0.875rem !important;
            color: ${styles.colors.gray[900]} !important;
            vertical-align: middle !important;
          }
          
          .k-grid-toolbar {
            background-color: ${styles.colors.gray[50]} !important;
            border-bottom: 1px solid ${styles.colors.gray[200]} !important;
            padding: 12px 24px !important;
          }
          
          /* 애니메이션 효과 */
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          .card-container {
            animation: fadeIn 0.3s ease-out;
          }
          
          /* 버튼 호버 효과 */
          .k-button:hover {
            transform: translateY(-1px);
            transition: all 0.2s ease;
          }
        `}
      </style>
      
      {/* 선택된 환자 표시 바 */}
      {selectedPatients.length > 0 && (
        <div style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e5e7eb',
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 -4px 6px -1px rgba(0, 0, 0, 0.1)',
          zIndex: 1000
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ fontSize: '0.875rem', color: '#374151' }}>
              선택된 환자: <strong>{selectedPatients.length}명</strong>
            </span>
            <Button
              onClick={() => {
                setSelectedPatients([]);
                setFilteredData(filteredData.map(item => ({ ...item, selected: false })));
              }}
              style={{
                backgroundColor: 'transparent',
                color: '#6b7280',
                border: 'none',
                padding: '4px 8px',
                fontSize: '0.75rem',
                cursor: 'pointer'
              }}
            >
              선택 해제
            </Button>
          </div>
          <Button
            themeColor="primary"
            onClick={() => setShowMessageModal(true)}
            style={{
              ...styles.button.primary,
              padding: '10px 24px',
              fontSize: '0.875rem',
              fontWeight: '600'
            }}
          >
            <i className="k-icon k-i-email" style={{ marginRight: '8px' }}></i>
            메시지 보내기
          </Button>
        </div>
      )}

      {/* 구환 등록 모달 */}
      <PatientRegistrationModal 
        isOpen={isPatientRegistrationModalOpen} 
        onClose={() => setIsPatientRegistrationModalOpen(false)}
        onSave={handlePatientRegistrationSave}
        showExcelUpload={true}
        showIndividualForm={false}
      />
      
      {/* 메시지 발송 모달 */}
      {showMessageModal && (
        <MessageSendModal
          isOpen={showMessageModal}
          onClose={() => setShowMessageModal(false)}
          selectedPatients={selectedPatients}
        />
      )}
    </>
  );
};

export default PatientCRM; 