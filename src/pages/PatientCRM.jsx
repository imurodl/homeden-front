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
import { patientData, statsData } from '../data/patientCRMData';
import PatientFilterPanel from '../components/patient/PatientFilterPanel';
import PatientStatCards from '../components/patient/PatientStatCards';
import PatientActionCell from '../components/patient/PatientActionCell';
import { PageHeader } from '../components/common/PageHeader';
import { useSelectHospitalStore } from 'libs';

const PatientCRM = () => {
  const { selectHospital } = useSelectHospitalStore();
  const [selectedTab, setSelectedTab] = useState(0);
  const [patients, setPatients] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  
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

  // 데이터 로드
  useEffect(() => {
    setPatients(patientData);
    setFilteredData(patientData);
  }, []);

  // 검색어와 필터 적용
  useEffect(() => {
    let result = [...patients];
    
    // 검색어 필터링
    if (searchTerm) {
      result = result.filter(patient =>
        patient.name.includes(searchTerm) ||
        patient.chartNumber.includes(searchTerm) ||
        patient.phone.includes(searchTerm)
      );
    }
    
    // 필터 적용
    if (filters.patientType !== '전체') {
      result = result.filter(patient => patient.patientType === filters.patientType);
    }
    
    if (filters.doctor !== '전체') {
      result = result.filter(patient => patient.doctor === filters.doctor);
    }
    
    if (filters.visitPath !== '전체') {
      result = result.filter(patient => patient.visitPath === filters.visitPath);
    }
    
    if (filters.recentVisitDate !== '전체') {
      // 최근내원일 필터링 로직 (실제로는 날짜 계산이 필요)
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
      
      if (filters.visitCount === '5회 이상') {
        result = result.filter(patient => patient.visitCount >= 5);
      } else {
        const count = visitCountMap[filters.visitCount];
        result = result.filter(patient => patient.visitCount === count);
      }
    }
    
    if (filters.patientAge !== '전체') {
      // 환자 나이 필터링 로직
      const ageRanges = {
        '10대 이하': [0, 19],
        '20대': [20, 29],
        '30대': [30, 39],
        '40대': [40, 49],
        '50대': [50, 59],
        '60대': [60, 69],
        '70대 이상': [70, 999]
      };
      
      const [min, max] = ageRanges[filters.patientAge];
      result = result.filter(patient => patient.age >= min && patient.age <= max);
    }
    
    // 추가 필터
    if (filters.patientType2 !== '전체') {
      result = result.filter(patient => patient.patientType2 === filters.patientType2);
    }
    
    if (filters.lastTreatment !== '전체') {
      result = result.filter(patient => patient.lastTreatment === filters.lastTreatment);
    }
    
    if (filters.dentalhygienist !== '전체') {
      result = result.filter(patient => patient.dentalhygienist === filters.dentalhygienist);
    }
    
    // 다음 예약 필터
    if (filters.nextAppointment) {
      result = result.filter(patient => patient.hasNextAppointment);
    }
    
    // 다음 리콜 필터
    if (filters.nextRecall) {
      result = result.filter(patient => patient.hasNextRecall);
    }
    
    // VIP 환자 필터
    if (filters.vipPatient !== '전체') {
      result = result.filter(patient => patient.isVIP);
    }
    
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
    const { name, value, checked } = e.target;
    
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

  const appliedFiltersCount = getAppliedFiltersCount();

  return (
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
  );
};

export default PatientCRM; 