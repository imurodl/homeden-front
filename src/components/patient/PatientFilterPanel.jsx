import React, { useState } from 'react';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { Button, ButtonGroup } from '@progress/kendo-react-buttons';
import { Input } from '@progress/kendo-react-inputs';
import { Checkbox } from '@progress/kendo-react-inputs';
import { TabStrip, TabStripTab } from '@progress/kendo-react-layout';
import { filterData } from '../../data/patientCRMData';

const PatientFilterPanel = ({
  filters,
  onFilterChange,
  searchTerm,
  setSearchTerm,
  resetFilters,
  showAdvancedFilters,
  setShowAdvancedFilters,
  appliedFiltersCount = 0
}) => {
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
  const teamOptions = ['전체', '팀1', '팀2', '팀3'];
  const tagOptions = ['전체', '태그1', '태그2', '태그3'];

  const commonDropdownStyle = { 
    width: '100%', 
    border: '1px solid #e5e7eb', 
    borderRadius: '8px',
    fontSize: '0.875rem',
    height: '38px',
    transition: 'all 0.2s ease'
  };

  return (
    <div className="patient-filter-panel">
      <div style={{ 
        backgroundColor: '#ffffff', 
        borderRadius: '12px', 
        border: '1px solid #e5e7eb', 
        padding: '20px',
        marginBottom: '20px'
      }}>
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#111827', margin: '0 0 16px 0' }}>
            환자 필터링
          </h3>
          
          {/* 상단 필터 행 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '6px', display: 'block' }}>
                환자 유형
              </label>
              <DropDownList
                name="patientType"
                data={patientTypeOptions}
                value={filters.patientType}
                onChange={handleDropdownChange('patientType')}
                style={commonDropdownStyle}
              />
            </div>
            
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '6px', display: 'block' }}>
                환자 유형2
              </label>
              <DropDownList
                name="patientType2"
                data={patientType2Options}
                value={filters.patientType2}
                onChange={handleDropdownChange('patientType2')}
                style={commonDropdownStyle}
              />
            </div>
            
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '6px', display: 'block' }}>
                환자 태그
              </label>
              <DropDownList
                name="patientTag"
                data={tagOptions}
                value={filters.patientTag || '전체'}
                onChange={handleDropdownChange('patientTag')}
                style={commonDropdownStyle}
              />
            </div>
            
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '6px', display: 'block' }}>
                담당 의사
              </label>
              <DropDownList
                name="doctor"
                data={doctorOptions}
                value={filters.doctor}
                onChange={handleDropdownChange('doctor')}
                style={commonDropdownStyle}
              />
            </div>
          </div>
          
          {/* 중간 필터 행 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '6px', display: 'block' }}>
                마지막 치료
              </label>
              <DropDownList
                name="lastTreatment"
                data={lastTreatmentOptions}
                value={filters.lastTreatment}
                onChange={handleDropdownChange('lastTreatment')}
                style={commonDropdownStyle}
              />
            </div>
            
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '6px', display: 'block' }}>
                내원 경로
              </label>
              <DropDownList
                name="visitPath"
                data={visitPathOptions}
                value={filters.visitPath}
                onChange={handleDropdownChange('visitPath')}
                style={commonDropdownStyle}
              />
            </div>
            
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '6px', display: 'block' }}>
                최근내원일
              </label>
              <DropDownList
                name="recentVisitDate"
                data={recentVisitOptions}
                value={filters.recentVisitDate}
                onChange={handleDropdownChange('recentVisitDate')}
                style={commonDropdownStyle}
              />
            </div>
            
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '6px', display: 'block' }}>
                다음 예약
              </label>
              <DropDownList
                name="nextAppointment"
                data={['전체', '예약 있음', '예약 없음']}
                value={filters.nextAppointment ? '예약 있음' : '전체'}
                onChange={(e) => {
                  onFilterChange({
                    target: {
                      name: 'nextAppointment',
                      value: e.target.value === '예약 있음',
                      checked: e.target.value === '예약 있음'
                    }
                  });
                }}
                style={commonDropdownStyle}
              />
            </div>
          </div>
          
          {/* 하단 필터 행 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '16px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '6px', display: 'block' }}>
                치과위생사
              </label>
              <DropDownList
                name="dentalhygienist"
                data={dentalhygienistOptions}
                value={filters.dentalhygienist}
                onChange={handleDropdownChange('dentalhygienist')}
                style={commonDropdownStyle}
              />
            </div>
            
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '6px', display: 'block' }}>
                내원횟수(첫내원일~마지막내원일 간격)
              </label>
              <DropDownList
                name="visitCount"
                data={visitCountOptions}
                value={filters.visitCount}
                onChange={handleDropdownChange('visitCount')}
                style={commonDropdownStyle}
              />
            </div>
            
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '6px', display: 'block' }}>
                환자 나이(만 나이)
              </label>
              <DropDownList
                name="patientAge"
                data={patientAgeOptions}
                value={filters.patientAge}
                onChange={handleDropdownChange('patientAge')}
                style={commonDropdownStyle}
              />
            </div>
            
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', marginBottom: '6px', display: 'block' }}>
                VIP 환자
              </label>
              <DropDownList
                name="vipPatient"
                data={['전체', 'VIP만']}
                value={filters.vipPatient}
                onChange={handleDropdownChange('vipPatient')}
                style={commonDropdownStyle}
              />
            </div>
          </div>
          
          {/* 검색 바 */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <Input
              placeholder="이름, 차트번호, 전화번호 검색"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ 
                flex: 1,
                height: '40px',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '0.875rem',
                transition: 'all 0.2s ease',
                paddingLeft: '12px'
              }}
            />
            <Button
              onClick={resetFilters}
              style={{
                backgroundColor: '#ef4444',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '0 24px',
                fontSize: '0.875rem',
                fontWeight: '600',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                height: '40px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#dc2626';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#ef4444';
              }}
            >
              <i className="k-icon k-i-close" style={{ fontSize: '0.875rem' }}></i>
              초기화
            </Button>
          </div>
        </div>
      </div>
      
      <style>
        {`
          /* 드롭다운 호버 효과 */
          .k-dropdown:hover {
            border-color: #d1d5db !important;
          }
          
          .k-dropdown:focus-within {
            border-color: #6366f1 !important;
            box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1) !important;
          }
          
          /* 인풋 호버 효과 */
          .k-textbox:hover {
            border-color: #d1d5db !important;
          }
          
          .k-textbox:focus {
            border-color: #6366f1 !important;
            box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1) !important;
            outline: none !important;
          }
        `}
      </style>
    </div>
  );
};

export default PatientFilterPanel;