import React from 'react';
import { Input } from '@progress/kendo-react-inputs';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { Button } from '@progress/kendo-react-buttons';

/**
 * 환자 목록 필터링 컴포넌트
 * 환자 목록을 필터링하기 위한 다양한 옵션을 제공합니다.
 */
export const PatientFilters = ({ 
  filterOptions, 
  handleFilterChange, 
  resetFilters, 
  setQuickDateFilter,
  openNewPatientDialog,
  consultantOptions,
  dateFilterOptions,
  referralOptions,
  ageGroupOptions,
  consultResultOptions,
  treatmentStatusOptions
}) => {
  return (
    <div className="filter-bar">
      <div className="filter-left" style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontSize: '12px', fontWeight: 'bold' }}>검색어</label>
          <div className="search-box" style={{ width: '200px' }}>
            <Input
              placeholder="환자명 또는 연락처 검색"
              value={filterOptions.searchTerm}
              onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
            />
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontSize: '12px', fontWeight: 'bold' }}>상담자</label>
          <div className="consultant-filter" style={{ width: '120px' }}>
            <DropDownList
              data={consultantOptions}
              textField="text"
              dataItemKey="value"
              value={consultantOptions.find(option => option.value === filterOptions.consultantFilter)}
              onChange={(e) => handleFilterChange('consultantFilter', e.target.value?.value || '')}
              placeholder="상담자"
            />
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontSize: '12px', fontWeight: 'bold' }}>기간</label>
          <div className="date-filter" style={{ width: '120px' }}>
            <DropDownList
              data={dateFilterOptions}
              textField="text"
              dataItemKey="value"
              value={dateFilterOptions.find(option => option.value === filterOptions.activeDateFilter)}
              onChange={(e) => setQuickDateFilter(e.target.value?.value || '')}
              placeholder="기간 선택"
            />
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontSize: '12px', fontWeight: 'bold' }}>내원경로</label>
          <div className="referral-filter" style={{ width: '120px' }}>
            <DropDownList
              data={referralOptions}
              textField="text"
              dataItemKey="value"
              value={referralOptions.find(option => option.value === filterOptions.referralFilter)}
              onChange={(e) => handleFilterChange('referralFilter', e.target.value?.value || '')}
              placeholder="내원경로"
            />
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontSize: '12px', fontWeight: 'bold' }}>연령대</label>
          <div className="age-group-filter" style={{ width: '100px' }}>
            <DropDownList
              data={ageGroupOptions}
              textField="text"
              dataItemKey="value"
              value={ageGroupOptions.find(option => option.value === filterOptions.ageGroupFilter)}
              onChange={(e) => handleFilterChange('ageGroupFilter', e.target.value?.value || '')}
              placeholder="연령대"
            />
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontSize: '12px', fontWeight: 'bold' }}>상담결과</label>
          <div className="consult-result-filter" style={{ width: '120px' }}>
            <DropDownList
              data={consultResultOptions}
              textField="text"
              dataItemKey="value"
              value={consultResultOptions.find(option => option.value === filterOptions.consultResultFilter)}
              onChange={(e) => handleFilterChange('consultResultFilter', e.target.value?.value || '')}
              placeholder="상담결과"
            />
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontSize: '12px', fontWeight: 'bold' }}>치료진행상태</label>
          <div className="treatment-status-filter" style={{ width: '120px' }}>
            <DropDownList
              data={treatmentStatusOptions}
              textField="text"
              dataItemKey="value"
              value={treatmentStatusOptions.find(option => option.value === filterOptions.treatmentStatusFilter)}
              onChange={(e) => handleFilterChange('treatmentStatusFilter', e.target.value?.value || '')}
              placeholder="치료진행상태"
            />
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontSize: '12px', fontWeight: 'bold', opacity: 0 }}>버튼</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button
              icon="reset"
              onClick={resetFilters}
              title="필터 초기화"
            >
              초기화
            </Button>
            <Button
              primary={true}
              icon="plus"
              onClick={openNewPatientDialog}
            >
              구환등록
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}; 