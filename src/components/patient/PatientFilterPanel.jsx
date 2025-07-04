import React, { useState } from 'react';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { Button, ButtonGroup } from '@progress/kendo-react-buttons';
import { Input } from '@progress/kendo-react-inputs';
import { Checkbox } from '@progress/kendo-react-inputs';
import { TabStrip, TabStripTab } from '@progress/kendo-react-layout';
import { filterData } from '../../data/patientCRMData';

const FilterGroup = ({ title, children, icon }) => {
  const [expanded, setExpanded] = useState(false);
  
  return (
    <div className="filter-group mb-2">
      <div 
        className="filter-group-header d-flex justify-content-between align-items-center p-2" 
        style={{ 
          backgroundColor: '#f0f4f8', 
          borderRadius: '4px',
          cursor: 'pointer',
          borderLeft: '3px solid #3498db'
        }}
        onClick={() => setExpanded(!expanded)}
      >
        <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#334155' }}>
          <i className={`k-icon k-i-${icon}`} style={{ marginRight: '8px', color: '#3498db' }}></i>
          {title}
        </span>
        <i className={`k-icon k-i-arrow-chevron-${expanded ? 'up' : 'down'}`} style={{ color: '#64748b' }}></i>
      </div>
      {expanded && (
        <div className="filter-group-content p-2">
          {children}
        </div>
      )}
    </div>
  );
};

const FilterItem = ({ label, children }) => (
  <div className="filter-item px-1 py-0" style={{ minWidth: '160px' }}>
    <label className="form-label" style={{ fontSize: '0.8rem', color: '#555', fontWeight: '500', marginBottom: '2px' }}>
      {label}
    </label>
    {children}
  </div>
);

const PatientFilterPanel = ({
  filters,
  onFilterChange,
  searchTerm,
  setSearchTerm,
  resetFilters,
  showAdvancedFilters,
  setShowAdvancedFilters
}) => {
  const [selected, setSelected] = useState(0);

  const handleSelect = (e) => {
    setSelected(e.selected);
  };

  // DropDownList를 위한 커스텀 onChange 핸들러
  const handleDropdownChange = (fieldName) => (e) => {
    console.log(`DropDown 변경: ${fieldName} = ${e.target.value}`);
    
    // 올바른 이벤트 구조로 onFilterChange 호출
    onFilterChange({
      target: {
        name: fieldName,
        value: e.target.value
      }
    });
  };

  const patientTypeOptions = ['전체', '신환', '구환', 'Implant 환자', '교정 환자', '미백 환자'];
  const visitPathOptions = ['전체', '인터넷(사랑니)', '인터넷(검색어적어주세요)', '환자소개', '지인소개', '간판보고', '기타'];
  const doctorOptions = ['전체', '박대웅', '공성배', '김지현', '이승훈'];
  const recentVisitOptions = ['전체', '1개월 이내', '3개월 이내', '6개월 이내', '1년 이내', '1년 이상'];
  const visitCountOptions = ['전체', '1회', '2회', '3회', '4회', '5회 이상'];
  const patientAgeOptions = ['전체', '10대 이하', '20대', '30대', '40대', '50대', '60대', '70대 이상'];
  
  const patientType2Options = ['전체', '일반', 'VIP', '블랙리스트'];
  const lastTreatmentOptions = ['전체', '스케일링', '충치치료', '신경치료', '크라운', '임플란트', '교정', '미백'];
  const dentalhygienistOptions = ['전체', '김철수', '이영희', '박지영'];

  const commonDropdownStyle = { 
    width: '100%', 
    border: '1px solid #ddd', 
    borderRadius: '4px',
    fontSize: '0.85rem',
    height: '32px'
  };

  return (
    <div className="patient-filter-panel">
      <TabStrip selected={selected} onSelect={handleSelect} className="filter-tabs mb-3">
        <TabStripTab title="기본 필터" className="filter-tab">
          <div className="filter-tab-content p-2" style={{ backgroundColor: 'white', borderRadius: '0 0 6px 6px', border: '1px solid #dee2e6', borderTop: 'none' }}>
            <div className="d-flex flex-wrap align-items-end gap-2">
              <div className="filter-item px-1 py-0" style={{ minWidth: '220px', flex: '1' }}>
                <label className="form-label" style={{ fontSize: '0.8rem', color: '#555', fontWeight: '500', marginBottom: '2px' }}>
                  검색
                </label>
                <Input
                  placeholder="이름, 차트번호, 전화번호"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: '100%', height: '32px' }}
                />
              </div>
              
              <FilterItem label="환자 유형">
                <DropDownList
                  name="patientType"
                  data={patientTypeOptions}
                  value={filters.patientType}
                  onChange={handleDropdownChange('patientType')}
                  style={commonDropdownStyle}
                />
              </FilterItem>
              
              <FilterItem label="내원 경로">
                <DropDownList
                  name="visitPath"
                  data={visitPathOptions}
                  value={filters.visitPath}
                  onChange={handleDropdownChange('visitPath')}
                  style={commonDropdownStyle}
                />
              </FilterItem>
              
              <FilterItem label="최근내원일">
                <DropDownList
                  name="recentVisitDate"
                  data={recentVisitOptions}
                  value={filters.recentVisitDate}
                  onChange={handleDropdownChange('recentVisitDate')}
                  style={commonDropdownStyle}
                />
              </FilterItem>
              
              <FilterItem label="환자 나이">
                <DropDownList
                  name="patientAge"
                  data={patientAgeOptions}
                  value={filters.patientAge}
                  onChange={handleDropdownChange('patientAge')}
                  style={commonDropdownStyle}
                />
              </FilterItem>
              
              <div className="ml-auto" style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '1px' }}>
                <ButtonGroup>
                  <Button themeColor="primary" style={{ height: '32px', fontSize: '0.85rem', backgroundColor: '#3498db', borderColor: '#2980b9' }}>
                    <i className="k-icon k-i-search" style={{ marginRight: '3px' }}></i>
                    검색
                  </Button>
                  <Button onClick={resetFilters} style={{ height: '32px', fontSize: '0.85rem', borderColor: '#cbd5e1', color: '#64748b' }}>
                    <i className="k-icon k-i-refresh" style={{ marginRight: '3px' }}></i>
                    초기화
                  </Button>
                </ButtonGroup>
              </div>
            </div>
          </div>
        </TabStripTab>
        
        <TabStripTab title="추가 필터" className="filter-tab">
          <div className="filter-tab-content p-3" style={{ backgroundColor: 'white', borderRadius: '0 0 6px 6px', border: '1px solid #dee2e6', borderTop: 'none' }}>
            <div className="d-flex flex-wrap gap-2">
              <FilterItem label="담당 의사">
                <DropDownList
                  name="doctor"
                  data={doctorOptions}
                  value={filters.doctor}
                  onChange={handleDropdownChange('doctor')}
                  style={commonDropdownStyle}
                />
              </FilterItem>
              
              <FilterItem label="내원횟수">
                <DropDownList
                  name="visitCount"
                  data={visitCountOptions}
                  value={filters.visitCount}
                  onChange={handleDropdownChange('visitCount')}
                  style={commonDropdownStyle}
                />
              </FilterItem>
              
              <FilterItem label="환자 유형2">
                <DropDownList
                  name="patientType2"
                  data={patientType2Options}
                  value={filters.patientType2}
                  onChange={handleDropdownChange('patientType2')}
                  style={commonDropdownStyle}
                />
              </FilterItem>
              
              <FilterItem label="마지막 치료">
                <DropDownList
                  name="lastTreatment"
                  data={lastTreatmentOptions}
                  value={filters.lastTreatment}
                  onChange={handleDropdownChange('lastTreatment')}
                  style={commonDropdownStyle}
                />
              </FilterItem>
              
              <FilterItem label="치과위생사">
                <DropDownList
                  name="dentalhygienist"
                  data={dentalhygienistOptions}
                  value={filters.dentalhygienist}
                  onChange={handleDropdownChange('dentalhygienist')}
                  style={commonDropdownStyle}
                />
              </FilterItem>
              
              <FilterItem label="VIP 환자">
                <DropDownList
                  name="vipPatient"
                  data={['전체', 'VIP만']}
                  value={filters.vipPatient}
                  onChange={handleDropdownChange('vipPatient')}
                  style={commonDropdownStyle}
                />
              </FilterItem>
            </div>
            
            <div className="d-flex mt-3 gap-3">
              <div className="form-check d-flex align-items-center">
                <Checkbox
                  name="nextAppointment"
                  checked={filters.nextAppointment}
                  onChange={onFilterChange}
                  label="다음 예약이 있는 환자만 표시"
                  style={{ marginRight: '5px' }}
                />
              </div>
              
              <div className="form-check d-flex align-items-center">
                <Checkbox
                  name="nextRecall"
                  checked={filters.nextRecall}
                  onChange={onFilterChange}
                  label="다음 리콜이 있는 환자만 표시"
                  style={{ marginRight: '5px' }}
                />
              </div>
            </div>
          </div>
        </TabStripTab>
      </TabStrip>
    </div>
  );
};

export default PatientFilterPanel; 