/**
 * OrthodonticDiary
 *-------------------------------------------------------------------------------------------
 * OrthodonticDiary 페이지 (교정일기)
 * 스마트 검진 환자 목록을 활용한 교정일기 신청 목록
 * InHospitalCheckup.jsx를 기반으로 수정
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardBody,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { Input } from "@progress/kendo-react-inputs";
import { DropDownList } from "@progress/kendo-react-dropdowns";
import {
  CameraIcon, EyeIcon, EditIcon, SearchIcon, UsersIcon,
  CalendarIcon, CheckCircleIcon, HourglassHalfIcon, UserIcon, MobilePhoneIcon,
  FileAltIcon, UserMdIcon
} from 'components/icons/Icons';

import { MessageDialog } from 'components/common/MessageDialog';
import { PageHeader } from 'components/common/PageHeader';
import { 
  useGet, usePut,
  useSelectHospitalStore,
  useSelectHospitalIsLinkedStore,
  FullLoading,
  getFormatDate,
  BadgeSpan,
  convertKoreanPrice,
  useLoginInfoStore
} from 'libs';

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "created", dir: "desc"}]; //등록일 최신순으로 정렬
const INITIAL_DATA_STATE = {
	sort: INITIAL_SORT,
	take: 10,
	skip: 0,
};

// 교정일기 상태 정의 (스마트 검진 상태를 교정일기용으로 변경)
const STATUS_DEF = {
  0:'교정일기 신청',
	1:'작성중',
  2:'전송완료',
  12:'상담중',
  22:'상담완료',
  122:'치료중',
  222:'치료종결',
  322:'치료중단',
  422:'환불',
}

// 상담동의 상태 정의
const agreeStatusDef = {
  0: '미동의',
  1: '부분동의',
  2: '전체동의'
};

// 계약동의 상태 정의
const agreeContractStatusDef = {
  0: '미동의',
  1: '동의'
};

/* 상태 표시 Cell - Grid 전용 */
const StatusCustomCellGrid = props => {
  const {dataItem} = props;
  const getBadgeStyle = (status) => {
    switch(status) {
      case 0: //교정일기 신청
        return { 
          backgroundColor: '#e8f5e9', 
          color: '#388e3c',
          boxShadow: '0 2px 4px rgba(56, 142, 60, 0.15)',
          border: '1px solid #c8e6c9'
        };
      case 1: //작성중
        return { 
          backgroundColor: '#ffeae5', 
          color: '#c72600',
          boxShadow: '0 2px 4px rgba(199, 38, 0, 0.15)',
          border: '1px solid #ffccbc'
        };
      case 2: //전송완료
        return { 
          backgroundColor: '#f5f5f5', 
          color: '#5a5a5a',
          boxShadow: '0 2px 4px rgba(90, 90, 90, 0.1)',
          border: '1px solid #e0e0e0'
        };
      case 12: //상담중
        return { 
          backgroundColor: '#f8e8f9', 
          color: '#600071',
          boxShadow: '0 2px 4px rgba(96, 0, 113, 0.15)',
          border: '1px solid #e1bee7'
        };
      case 22: //상담완료
        return { 
          backgroundColor: '#f5f5f5', 
          color: '#5a5a5a',
          boxShadow: '0 2px 4px rgba(90, 90, 90, 0.1)',
          border: '1px solid #e0e0e0'
        };
      case 122: //치료중
        return { 
          backgroundColor: '#e3f2fd', 
          color: '#353535',
          boxShadow: '0 2px 4px rgba(53, 53, 53, 0.1)',
          border: '1px solid #bbdefb'
        };  
      case 222: //치료완료
        return { 
          backgroundColor: '#e0f7fa', 
          color: '#222730',
          boxShadow: '0 2px 4px rgba(34, 39, 48, 0.1)',
          border: '1px solid #b2ebf2'
        };
      case 322: //치료중단
        return { 
          backgroundColor: '#ffeae5', 
          color: '#c72600',
          boxShadow: '0 2px 4px rgba(199, 38, 0, 0.15)',
          border: '1px solid #ffccbc'
        };
      case 422: //환불
        return { 
          backgroundColor: '#b70000', 
          color: 'white',
          boxShadow: '0 2px 4px rgba(183, 0, 0, 0.25)',
          border: '1px solid #8d0000'
        };
      default:
        return { 
          backgroundColor: '#e0e0e0', 
          color: '#4f4e4f',
          boxShadow: '0 2px 4px rgba(79, 78, 79, 0.1)',
          border: '1px solid #c5c5c5'
        };
    }
  };
  return (
    <td {...props.tdProps} colSpan={1} style={{textAlign: 'center'}}>
     <BadgeSpan colorStyle={getBadgeStyle(dataItem?.total_status)} text={STATUS_DEF[dataItem?.total_status]} />
    </td>
  );
};

/* 상태 표시 Component - 카드뷰 전용 */
const StatusCustomCell = props => {
  const {dataItem} = props;
  const getBadgeStyle = (status) => {
    switch(status) {
      case 0: //교정일기 신청
        return { 
          backgroundColor: '#e8f5e9', 
          color: '#388e3c',
          boxShadow: '0 2px 4px rgba(56, 142, 60, 0.15)',
          border: '1px solid #c8e6c9'
        };
      case 1: //작성중
        return { 
          backgroundColor: '#ffeae5', 
          color: '#c72600',
          boxShadow: '0 2px 4px rgba(199, 38, 0, 0.15)',
          border: '1px solid #ffccbc'
        };
      case 2: //전송완료
        return { 
          backgroundColor: '#f5f5f5', 
          color: '#5a5a5a',
          boxShadow: '0 2px 4px rgba(90, 90, 90, 0.1)',
          border: '1px solid #e0e0e0'
        };
      default:
        return { 
          backgroundColor: '#e0e0e0', 
          color: '#4f4e4f',
          boxShadow: '0 2px 4px rgba(79, 78, 79, 0.1)',
          border: '1px solid #c5c5c5'
        };
    }
  };
  return (
    <BadgeSpan colorStyle={getBadgeStyle(dataItem?.total_status)} text={STATUS_DEF[dataItem?.total_status]} />
  );
};

/* 상담동의 상태 표시 Cell - Grid 전용 */
const AgreeStatusCustomCellGrid = props => {
  const {dataItem} = props;
  const getBadgeStyle = (status) => {
    switch(status) {
      case 0: // 미동의
        return { 
          backgroundColor: '#ffeae5', 
          color: '#c72600',
          boxShadow: '0 2px 4px rgba(199, 38, 0, 0.15)',
          border: '1px solid #ffccbc'
        };
      case 1: // 부분동의
        return { 
          backgroundColor: '#fff8e5', 
          color: '#975a00',
          boxShadow: '0 2px 4px rgba(151, 90, 0, 0.15)',
          border: '1px solid #ffe5b2'
        };
      case 2: // 전체동의
        return { 
          backgroundColor: '#e8f5e9', 
          color: '#388e3c',
          boxShadow: '0 2px 4px rgba(56, 142, 60, 0.15)',
          border: '1px solid #c8e6c9'
        };
      default:
        return { 
          backgroundColor: '#e0e0e0', 
          color: '#4f4e4f',
          boxShadow: '0 2px 4px rgba(79, 78, 79, 0.1)',
          border: '1px solid #c5c5c5'
        };
    }
  };
  return (
    <div style={{textAlign: 'center'}}>
      <BadgeSpan colorStyle={getBadgeStyle(dataItem?.agree_status)} text={dataItem?.agree_status_name || '미동의'} />
    </div>
  );
};

/* 진행기간 계산 함수 */
const calculateDuration = (startDate) => {
  if (!startDate) return '-';
  
  const start = new Date(startDate);
  const today = new Date();
  const diffTime = Math.abs(today - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 30) {
    return `${diffDays}일`;
  } else {
    const months = Math.floor(diffDays / 30);
    const days = diffDays % 30;
    return days > 0 ? `${months}개월 ${days}일` : `${months}개월`;
  }
};

/* 진행기간 표시 Cell */
const DurationCell = props => {
  const {dataItem} = props;
  const duration = calculateDuration(dataItem?.orthodontic_start_date);
  
  return (
    <td {...props.tdProps} colSpan={1} style={{textAlign: 'center'}}>
      {duration}
    </td>
  );
};

/* 작업수행 Cell */
const CommandCell = props => {
  const { dataItem } = props;
  const navigate = useNavigate();
  const [msg, setMsg] = React.useState({visible:false});
  const {loginInfo} = useLoginInfoStore();

  /* 교정일기 상태 수정 (스마트 검진 API 사용 - 추후 변경) */
  const { mutate: updateOrthodonticStatus} = usePut([`updateOrthodonticStatus`], [], 0, 
    (data) => {
      if(data?.success && data?.code === "0000") {
        navigate(`/main/orthodontic-diary-upload/${dataItem?.id}`);
      } else {
        setMsg({visible: true,title:"상태 변경",msg:data?.message});
      }  
    }, 
    (error) => setMsg({visible: true, title:`상태 변경`,msg:`상태 변경에 실패했습니다`})
  );
  
  /* 교정일기 작성 페이지 이동 */
  const goOrthodonticDiaryWrite = () => {
    if(!dataItem?.checkup_status || dataItem?.checkup_status === 0) {
      // 임시로 스마트 검진 API 사용 - 추후 교정일기 API로 변경
      updateOrthodonticStatus({url:`/v1/dentist/checkup3-report/report/checkup-status/${dataItem?.id}`,body:{ checkup_status: 1}});
    } else {
      navigate(`/main/orthodontic-diary-upload/${dataItem?.id}`);
    }
  }

  /* 교정일기 보기 페이지 이동 */
  const goOrthodonticDiaryView = () => {
    navigate(`/main/orthodontic-diary-view/${dataItem?.id}`);
  }

  return (
  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
    <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
    {(dataItem?.checkup_status === 0 && dataItem?.consultant_status === 0) && (
      <Button 
        onClick={goOrthodonticDiaryWrite} 
        themeColor="success"
        size="small"
        style={{ 
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}
      >
        <span>📷</span> 일기 작성
      </Button>
    )}
    {(dataItem?.checkup_status === 1) && (
      <>
        <Button 
          onClick={goOrthodonticDiaryView} 
          themeColor="info"
          size="small"
          style={{ 
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <EyeIcon size={14} style={{ marginRight: '4px' }} /> 일기 보기
        </Button>
        <Button 
          onClick={goOrthodonticDiaryWrite} 
          themeColor="primary"
          size="small"
          style={{ 
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <EditIcon size={14} style={{ marginRight: '4px' }} /> 작성 계속
        </Button>
      </>
    )}
    {(dataItem?.checkup_status === 2) && (
      <>
        <Button 
          onClick={goOrthodonticDiaryView} 
          themeColor="info"
          size="small"
          style={{ 
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <EyeIcon size={14} style={{ marginRight: '4px' }} /> 일기 보기
        </Button>
        <Button 
          onClick={goOrthodonticDiaryWrite} 
          themeColor="primary"
          size="small"
          style={{ 
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <EditIcon size={14} style={{ marginRight: '4px' }} /> 일기 작성
        </Button>
      </>
    )}
  </div>
  );
};

// 필터 컴포넌트
const FilterPanel = ({ filters, setFilters, onApplyFilters, onClearFilters }) => {
  // 기간 옵션 정의
  const periodOptions = [
    { text: '전체 기간', value: 'all' },
    { text: '오늘', value: 'today' },
    { text: '이번주', value: 'thisWeek' },
    { text: '이번달', value: 'thisMonth' },
    { text: '지난달', value: 'lastMonth' }
  ];
  
  return (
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
            }}>🔍</span>
            <Input 
              value={filters.patientName} 
              onChange={(e) => setFilters({ ...filters, patientName: e.target.value })}
              placeholder="환자명 검색" 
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
          
          {/* 필터 드롭다운들 */}
          <DropDownList 
            data={periodOptions} 
            textField="text"
            dataItemKey="value"
            value={periodOptions.find(p => p.value === filters.period) || periodOptions[0]}
            onChange={(e) => setFilters({ ...filters, period: e.target.value.value })}
            style={{ 
              height: '36px',
              width: '150px',
              fontSize: '13px',
              flexShrink: 0
            }}
          />
          
          <DropDownList 
            data={[
              { text: '전체상태', value: '' },
              { text: '교정일기 신청', value: '0' },
              { text: '작성중', value: '1' },
              { text: '전송완료', value: '2' }
            ]} 
            textField="text"
            dataItemKey="value"
            value={filters.status ? { text: STATUS_DEF[filters.status], value: filters.status } : { text: '전체상태', value: '' }}
            onChange={(e) => setFilters({ ...filters, status: e.target.value.value })}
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
              onClick={onClearFilters} 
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
            <Button 
              onClick={onApplyFilters} 
              themeColor="primary"
              style={{ 
                height: '36px',
                padding: '0 16px',
                backgroundColor: '#3b82f6',
                border: 'none',
                fontSize: '13px'
              }}
            >
              적용
            </Button>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

export const OrthodonticDiary = () => {
  const {selectHospital} = useSelectHospitalStore();
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();
  const [msg, setMsg] = React.useState({visible:false});
  const {loginInfo} = useLoginInfoStore();
  
  // 필터 상태
  const [filters, setFilters] = React.useState({
    patientName: '',
    status: '',
    period: 'all'
  });
  
  // 필터 적용 여부 상태
  const [isFiltersApplied, setIsFiltersApplied] = React.useState(false);
  
  // 카드 확장 상태
  const [expandedPatientId, setExpandedPatientId] = React.useState(null);
  
  // 페이지네이션 상태
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 10;

  /* 스마트 검진 데이터 조회 (추후 교정일기 API로 변경) */
  const { data, isLoading } = useGet(`/v1/dentist/checkup3-report/report-list-summary1/${selectHospital?.id}`,[`getOrthodonticDiary`,selectHospital?.id],0,true,false);
  
  // 필터 적용 함수
  const handleApplyFilters = () => {
    setIsFiltersApplied(true);
    setCurrentPage(1);
  };

  // 필터 초기화 함수
  const handleClearFilters = () => {
    setFilters({
      patientName: '',
      status: '',
      period: 'all'
    });
    setIsFiltersApplied(false);
    setCurrentPage(1);
  };

  // 날짜 필터 기간 계산 함수
  const getDateRangeByPeriod = (period) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);
    
    let startDate = new Date();
    
    switch(period) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'thisWeek':
        startDate.setDate(today.getDate() - today.getDay());
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'thisMonth':
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'lastMonth':
        startDate.setMonth(today.getMonth() - 1);
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
        
        endDate.setMonth(today.getMonth());
        endDate.setDate(0);
        endDate.setHours(23, 59, 59, 999);
        break;
      default:
        return null;
    }
    
    return { startDate, endDate };
  };
  
  const gridDatas = React.useMemo( 
  () => {
    if(data?.success && data?.data) {      
      let filteredData = data?.data.map((data) => {
        // 교정 시작일 (임시로 created 사용 - 추후 실제 필드로 변경)
        const orthodonticStartDate = data?.created || new Date().toISOString();
        
        return {
          ...data,
          orthodontic_start_date: orthodonticStartDate,
          orthodontic_start_date_formatted: getFormatDate(orthodonticStartDate, "yyyy/MM/dd"),
          diagnosis_price: convertKoreanPrice(data?.treatment_plan_total_price || 0),
          treatment_plan_price: convertKoreanPrice(data?.treatment_plan_price),
          treatment_plan_final_price: convertKoreanPrice(data?.treatment_plan_final_price),
          total_status: data?.checkup_status + data?.consultant_status*10 + data?.treatment_status*100,
          total_status_name: STATUS_DEF[data?.checkup_status + data?.consultant_status*10 + data?.treatment_status*100],
          agree_contract_name: agreeContractStatusDef[data?.agree_contract]??'미동의',
          agree_status_name: agreeStatusDef[data?.agree_status]??'미동의',
          checkup_status: data?.checkup_status??0,
          consultant_status: data?.consultant_status??0,
          treatment_status: data?.treatment_status??0,  
          created_date: getFormatDate(data?.created, "yyyy/MM/dd"),
          created: data?.created,
          updated: getFormatDate(data?.updated, "yyyy/MM/dd"),
        }
      });
      
      // 필터 적용
      if(isFiltersApplied) {
        filteredData = filteredData.filter(item => {
          // 환자명 필터
          if(filters.patientName && (item.patient_name == null || !String(item.patient_name).includes(filters.patientName))) {
            return false;
          }
          
          // 상태 필터
          if(filters.status && (item.checkup_status == null || item.checkup_status.toString() !== filters.status)) {
            return false;
          }
          
          // 기간 필터
          if(filters.period && filters.period !== 'all') {
            const dateRange = getDateRangeByPeriod(filters.period);
            if(dateRange) {
              const itemDate = new Date(item.created);
              if(itemDate < dateRange.startDate || itemDate > dateRange.endDate) {
                return false;
              }
            }
          }
          
          return true;
        });
      }
      
      // 시간순 정렬 (최신순)
      filteredData.sort((a, b) => {
        const dateA = new Date(a.created);
        const dateB = new Date(b.created);
        return dateB - dateA;
      });
      
      return filteredData;
    }   
    return [];
}, [data, filters, isFiltersApplied]);

  // 페이지네이션을 위한 데이터 계산
  const paginatedData = React.useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return gridDatas.slice(startIndex, endIndex);
  }, [gridDatas, currentPage, itemsPerPage]);
  
  const totalPages = Math.ceil(gridDatas.length / itemsPerPage);
  
  // 페이지 변경 핸들러
  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) {return (<FullLoading />)} 

  return  (
    <>
     <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <Card className="card-container" style={{ width: '100%' }}>
      <PageHeader hospitalName={selectHospital?.name} pageTitle="교정일기 환자목록" />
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
                      {gridDatas.length}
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
                    <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>오늘 신청</p>
                    <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                      {(() => {
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        const tomorrow = new Date(today);
                        tomorrow.setDate(tomorrow.getDate() + 1);
                        
                        return gridDatas.filter(p => {
                          const createdDate = new Date(p.created);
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
                    <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>작성중</p>
                    <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                      {gridDatas.filter(p => p.checkup_status === 1).length}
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
                    <EditIcon size={28} color="#ffffff" />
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
                    <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>전송 완료</p>
                    <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                      {gridDatas.filter(p => p.checkup_status === 2).length}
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
          <FilterPanel 
            filters={filters} 
            setFilters={setFilters}
            onApplyFilters={handleApplyFilters}
            onClearFilters={handleClearFilters}
          />
          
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
                  }}>{gridDatas.length}명</span>
                </div>
              </div>

              {/* 환자 카드 리스트 */}
              {isLoading ? (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <div style={{ marginBottom: '16px' }}>
                    <HourglassHalfIcon size={48} color="#3b82f6" />
                  </div>
                  <p style={{ color: '#6b7280' }}>데이터를 불러오는 중...</p>
                </div>
              ) : paginatedData.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {paginatedData.map((patient) => {
                    const isExpanded = expandedPatientId === patient.id;
                    
                    return (
                      <Card 
                        key={patient.id} 
                        style={{ 
                          transition: 'all 0.2s ease',
                          cursor: 'pointer',
                          borderLeft: `4px solid ${
                            patient.total_status === 2 ? '#10b981' : // 전송완료
                            patient.total_status === 1 ? '#f59e0b' : // 작성중
                            patient.total_status === 0 ? '#3b82f6' : // 신청
                            '#e5e7eb'
                          }`,
                          boxShadow: isExpanded ? '0 4px 12px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)',
                          transform: 'translateY(0)'
                        }}
                        onClick={() => {
                          setExpandedPatientId(isExpanded ? null : patient.id);
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.12)';
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.backgroundColor = '#f9fafb';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.boxShadow = isExpanded ? '0 4px 12px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)';
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.backgroundColor = '#ffffff';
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
                              <div style={{ flex: '1' }}>
                                <h3 style={{ 
                                  fontSize: '18px', 
                                  fontWeight: '600',
                                  color: '#111827',
                                  marginBottom: '4px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  margin: 0,
                                  lineHeight: '24px'
                                }}>
                                  <span>{patient.patient_name || '-'}</span>
                                  <StatusCustomCell dataItem={patient} />
                                </h3>
                                <p style={{ fontSize: '14px', color: '#6b7280', margin: 0, lineHeight: '20px' }}>
                                  <MobilePhoneIcon size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> {patient.patient_phone || '-'}
                                </p>
                              </div>
                            </div>

                            {/* 교정 정보 */}
                            <div style={{ display: 'flex', gap: '20px', flex: '0 0 auto', alignItems: 'center' }}>
                              <div>
                                <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0', lineHeight: '18px' }}>교정 시작일</p>
                                <p style={{ fontSize: '16px', color: '#374151', fontWeight: '600', margin: 0, lineHeight: '22px' }}>
                                  {patient.orthodontic_start_date_formatted || '-'}
                                </p>
                              </div>
                              <div>
                                <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0', lineHeight: '18px' }}>진행기간</p>
                                <p style={{ fontSize: '16px', color: '#1e40af', fontWeight: '700', margin: 0, lineHeight: '22px' }}>
                                  {calculateDuration(patient.orthodontic_start_date)}
                                </p>
                              </div>
                              <div>
                                <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0', lineHeight: '18px' }}>신청일</p>
                                <p style={{ fontSize: '16px', color: '#374151', fontWeight: '600', margin: 0, lineHeight: '22px' }}>
                                  {patient.created_date || '-'}
                                </p>
                              </div>
                            </div>

                            {/* 담당의사 정보 */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: '0 0 auto' }}>
                              <div style={{ 
                                width: '32px', 
                                height: '32px', 
                                backgroundColor: '#e0e7ff',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                              }}>
                                <UserMdIcon size={20} color="#374151" />
                              </div>
                              <p style={{ fontSize: '14px', color: '#374151', fontWeight: '500', margin: 0, lineHeight: '32px' }}>
                                {patient.dentist_name || '-'}
                              </p>
                            </div>

                            {/* 액션 버튼 */}
                            <div style={{ flex: '0 0 auto' }}>
                              <CommandCell dataItem={patient} />
                            </div>
                          </div>

                          {/* 확장된 상세 정보 */}
                          {isExpanded && (
                            <div style={{ 
                              marginTop: '20px', 
                              paddingTop: '20px',
                              borderTop: '1px solid #e5e7eb'
                            }}>
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                                <div>
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>상담동의</p>
                                  <AgreeStatusCustomCellGrid dataItem={patient} />
                                </div>
                                <div>
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>계약동의</p>
                                  <BadgeSpan 
                                    colorStyle={{
                                      backgroundColor: patient.agree_contract === 1 ? '#e8f5e9' : '#ffeae5',
                                      color: patient.agree_contract === 1 ? '#388e3c' : '#c72600',
                                      border: patient.agree_contract === 1 ? '1px solid #c8e6c9' : '1px solid #ffccbc',
                                      boxShadow: patient.agree_contract === 1 ? 
                                        '0 2px 4px rgba(56, 142, 60, 0.15)' : 
                                        '0 2px 4px rgba(199, 38, 0, 0.15)'
                                    }}
                                    text={patient.agree_contract_name || '미동의'}
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </CardBody>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <FileAltIcon size={48} color="#9ca3af" style={{ marginBottom: '16px', display: 'block' }} />
                  <h4 style={{ fontSize: '18px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                    {gridDatas.length === 0 ? '등록된 교정일기가 없습니다' : '현재 페이지에 표시할 데이터가 없습니다'}
                  </h4>
                  <p style={{ color: '#6b7280' }}>
                    {gridDatas.length === 0 ? '새로운 교정일기를 신청하면 이곳에 표시됩니다' : '다른 페이지를 확인해주세요'}
                  </p>
                </div>
              )}
              
              {/* 페이지네이션 */}
              {gridDatas.length > itemsPerPage && (
                <div style={{ 
                  marginTop: '24px', 
                  display: 'flex', 
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <Button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    fillMode="outline"
                    size="small"
                    style={{
                      padding: '6px 12px',
                      fontSize: '14px',
                      borderColor: currentPage === 1 ? '#e5e7eb' : '#d1d5db',
                      color: currentPage === 1 ? '#9ca3af' : '#374151'
                    }}
                  >
                    이전
                  </Button>
                  
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {(() => {
                      const pageNumbers = [];
                      const maxPagesToShow = 5;
                      let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
                      let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);
                      
                      if (endPage - startPage < maxPagesToShow - 1) {
                        startPage = Math.max(1, endPage - maxPagesToShow + 1);
                      }
                      
                      for (let i = startPage; i <= endPage; i++) {
                        pageNumbers.push(
                          <Button
                            key={i}
                            onClick={() => handlePageChange(i)}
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
                      
                      return pageNumbers;
                    })()}
                  </div>
                  
                  <Button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    fillMode="outline"
                    size="small"
                    style={{
                      padding: '6px 12px',
                      fontSize: '14px',
                      borderColor: currentPage === totalPages ? '#e5e7eb' : '#d1d5db',
                      color: currentPage === totalPages ? '#9ca3af' : '#374151'
                    }}
                  >
                    다음
                  </Button>
                  
                  <span style={{ 
                    marginLeft: '16px',
                    fontSize: '14px',
                    color: '#6b7280'
                  }}>
                    {currentPage} / {totalPages} 페이지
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
            <h3 className="access-denied-title">소속 의료기관 접근 권한이 없습니다</h3>
            <p className="access-denied-description">
              HomeDen 교정일기 서비스는 해당 의료기관의 소속 의사 및 직원만 이용 가능합니다.<br/>
              소속 등록이 필요하신 경우 관리자에게 문의해주세요.
            </p>
          </div>
      )}
      </CardBody>
      </Card>
      
      {/* 커스텀 스타일 */}
      <style jsx="true">{`
        .command-buttons-container {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        
        .hospital-access-denied {
          text-align: center;
          padding: 60px 20px;
        }
        
        .access-denied-icon {
          margin-bottom: 24px;
        }
        
        .access-denied-title {
          font-size: 24px;
          font-weight: 600;
          color: #111827;
          margin-bottom: 12px;
        }
        
        .access-denied-description {
          font-size: 16px;
          color: #6b7280;
          line-height: 1.5;
        }
      `}</style>
    </>
  );
}