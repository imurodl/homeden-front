/**
 * InHospitalCheckup
 *-------------------------------------------------------------------------------------------
 * InHospitalCheckup 페이지 (원내검진)
 * 원내검진 서비스는 의료기관에 소속이면 사용 가능 (관리자 권한 없음)
 * 검진 -> 의사 & 검진중인 의사
 * 상담 -> 의사 & 상담사
 * 
 * 페이지 이동 -> 검진/상담
 * 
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
  SearchIcon, EditIcon, ClipboardListIcon, CommentsIcon,
  UsersIcon, CalendarIcon, CheckCircleIcon, HourglassHalfIcon,
  UserIcon, UserMdIcon, UserTieIcon, FileAltIcon, 
  GirlIcon, WomenFillIcon, FemaleConsultantSimpleIcon
} from 'components/icons/Icons';
import { FaUserDoctor, FaUserNurse } from 'react-icons/fa6';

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

import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { CategoryFilterCell } from 'components/Grid/GridCellComponent'
import { agreeContractStatusDef } from 'data/defineDatas';

// 추가: 상담동의 상태 정의
const agreeStatusDef = {
  0: '미동의',
  1: '부분동의',
  2: '전체동의'
};

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "created", dir: "desc"}]; //등록일 최신순으로 정렬
const INITIAL_DATA_STATE = {
	sort: INITIAL_SORT,
	take: 10,
	skip: 0,
};

//검진 상태 (0: 검진 신청 / 1: 검진중 / 2: 검진완료 )
//상담 상태 (0: 상담 대기 / 1: 상담중 / 2: 상담완료 )
//치료 진행 상태 (0: 대기 / 1: 치료중 / 2: 치료종결 / 3: 치료중단/ 4: 환불)
const STATUS_DEF = {
  0:'검진신청',
	1:'검진중',
  2:'검진완료',
  12:'상담중',
  22:'상담완료',
  122:'치료중',
  222:'치료종결',
  322:'치료중단',
  422:'환불',
}


/* 상태 표시 Cell - Grid 전용 */
const StatusCustomCellGrid = props => {
  const {dataItem} = props;
  const getBadgeStyle = (status) => {
    switch(status) {
      case 0: //검진신청
        return { 
          backgroundColor: '#e8f5e9', 
          color: '#388e3c',
          boxShadow: '0 2px 4px rgba(56, 142, 60, 0.15)',
          border: '1px solid #c8e6c9'
        };
      case 1: //검진중
        return { 
          backgroundColor: '#ffeae5', 
          color: '#c72600',
          boxShadow: '0 2px 4px rgba(199, 38, 0, 0.15)',
          border: '1px solid #ffccbc'
        };
      case 2: //검진완료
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
      case 0: //검진신청
        return { 
          backgroundColor: '#e8f5e9', 
          color: '#388e3c',
          boxShadow: '0 2px 4px rgba(56, 142, 60, 0.15)',
          border: '1px solid #c8e6c9'
        };
      case 1: //검진중
        return { 
          backgroundColor: '#ffeae5', 
          color: '#c72600',
          boxShadow: '0 2px 4px rgba(199, 38, 0, 0.15)',
          border: '1px solid #ffccbc'
        };
      case 2: //검진완료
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
    <td {...props.tdProps} colSpan={1} style={{textAlign: 'center'}}>
      <BadgeSpan colorStyle={getBadgeStyle(dataItem?.agree_status)} text={dataItem?.agree_status_name || '미동의'} />
    </td>
  );
};

/* 상담동의 상태 표시 Component - 카드뷰 전용 */
const AgreeStatusCustomCell = props => {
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
    <BadgeSpan colorStyle={getBadgeStyle(dataItem?.agree_status)} text={dataItem?.agree_status_name || '미동의'} />
  );
};

/* 이름 표시 Cell */
const NameCustomCell = props => {
  const {dataItem, field} = props;
  return (
    <td {...props.tdProps} colSpan={1} style={{textAlign: 'center', fontWeight: 'bold'}}>
      {dataItem[field]}
    </td>
  );
};

/* 작업수행 Cell */
const CommandCell = props => {
  const { dataItem } = props;
  const navigate = useNavigate();
  const [msg, setMsg] = React.useState({visible:false});
  const {loginInfo} = useLoginInfoStore();  // 로그인 정보 추가

  /* 검진 상태 수정  */
  const { mutate: updateCheckup3CheckupStatus} = usePut([`updateCheckup3CheckupStatus`], [], 0, 
    (data) => {
      if(data?.success && data?.code === "0000") {
        navigate(`/main/checkup3report/${dataItem?.id}`);
      } else {
        setMsg({visible: true,title:"상태 변경",msg:data?.message});
      }  
    }, 
    (error) => setMsg({visible: true, title:`상태 변경`,msg:`상태 변경에 실패했습니다`})
  );
  /* 상담 상태 수정  */
  const { mutate: updateCheckup3Consultant} = usePut([`updateCheckup3Consultant`], [], 0, 
    (data) => {
      if(data?.success && data?.code === "0000") {
        navigate(`/main/Checkup3Consultant/${dataItem?.id}`);
      } else {
        setMsg({visible: true,title:"항목 수정",msg:data?.message});
      }  
    },  
    (error) => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
  );
  
  /* 검진 페이지 이동 (검진상태 변경) */
  const goCheckup3Report = () => {
    // 의사가 아닌 경우 검진 기능 차단
    if(loginInfo?.member_type !== 'D') {
      setMsg({
        visible: true,
        title: "권한 없음",
        msg: "검진 기능은 의사만 사용할 수 있습니다."
      });
      return;
    }
    
    if(!dataItem?.checkup_status || dataItem?.checkup_status === 0) {
      updateCheckup3CheckupStatus({url:`/v1/dentist/checkup3-report/report/checkup-status/${dataItem?.id}`,body:{ checkup_status: 1}}); //검진신청 -> 검진중
    } else {
      navigate(`/main/checkup3report/${dataItem?.id}`);
    }
  }

  /* 상담 페이지 이동 (상담상태 변경) */
  const goCheckup3Consultant = () => {
    //검진 완료 상태에서 
    if(dataItem?.checkup_status === 2 && (!dataItem?.consultant_status || dataItem?.consultant_status === 0)) {
      /* 상담 데이터 추가(빈항목) */
      const body = {
        consultant_memo: '',
        contractual_precautions: '',
        documents: null,
        consultant_status: 1,
        payment_status: 0,
        treatment_status: 0,
        treatment_plan_final_price: 0, // 명시적으로 숫자 0 추가 (null이면 에러 발생)
        treatment_plan_final: null,
        // 상담사 정보 추가 (현재 로그인한 사용자)
        consultant_id: loginInfo?.id,
        consultant_name: loginInfo?.name
      }
      updateCheckup3Consultant({url:`/v1/dentist/checkup3-report/report/consultant/${dataItem?.id}`,body:body});
    } else {
     navigate(`/main/Checkup3Consultant/${dataItem?.id}`)
    }
  }

  return (
  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
    <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
    {
      <>
      {(dataItem?.checkup_status === 0 && dataItem?.consultant_status === 0) && loginInfo?.member_type === 'D' && (
        <Button 
          onClick={goCheckup3Report} 
          themeColor="success"
          size="small"
          style={{ 
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <SearchIcon size={14} style={{ marginRight: '4px' }} /> 검진하기
        </Button>
      )}
      {(dataItem?.checkup_status > 0 && dataItem?.consultant_status === 0) && loginInfo?.member_type === 'D' && (
        <Button 
          onClick={goCheckup3Report} 
          themeColor="primary"
          size="small"
          style={{ 
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <EditIcon size={14} style={{ marginRight: '4px' }} /> 검진수정
        </Button>
      )}  
      </>    
    }
    {
      <>
      {(dataItem?.checkup_status === 2 && dataItem?.consultant_status < 2) && (
        <Button 
          onClick={goCheckup3Consultant} 
          themeColor="tertiary"
          size="small"
          style={{ 
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            backgroundColor: '#8b5cf6',
            borderColor: '#8b5cf6',
            color: 'white'
          }}
        >
          <CommentsIcon size={14} style={{ marginRight: '4px' }} /> 상담하기
        </Button>
      )}
      {(dataItem?.consultant_status === 2) && (
        <Button 
          onClick={goCheckup3Consultant} 
          themeColor="warning"
          size="small"
          style={{ 
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <ClipboardListIcon size={14} style={{ marginRight: '4px' }} /> 상담수정
        </Button>
      )}      
      </>    
    }
  </div>
  );
};

// 필터 컴포넌트 추가
const FilterPanel = ({ filters, setFilters, onApplyFilters, onClearFilters, consultantOptions }) => {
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
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'nowrap', overflow: 'hidden' }}>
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
              ...Object.entries(STATUS_DEF).map(([key, value]) => ({ text: value, value: key }))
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
          
          <DropDownList 
            data={[
              { text: '상담동의', value: '' },
              ...Object.entries(agreeStatusDef).map(([key, value]) => ({ text: value, value: key }))
            ]} 
            textField="text"
            dataItemKey="value"
            value={filters.agreeStatus ? { text: agreeStatusDef[filters.agreeStatus], value: filters.agreeStatus } : { text: '상담동의', value: '' }}
            onChange={(e) => setFilters({ ...filters, agreeStatus: e.target.value.value })}
            style={{ 
              height: '36px',
              width: '150px',
              fontSize: '13px',
              flexShrink: 0
            }}
          />
          
          <DropDownList 
            data={[
              { text: '계약동의', value: '' },
              ...Object.entries(agreeContractStatusDef).map(([key, value]) => ({ text: value, value: key }))
            ]} 
            textField="text"
            dataItemKey="value"
            value={filters.agreeContract ? { text: agreeContractStatusDef[filters.agreeContract], value: filters.agreeContract } : { text: '계약동의', value: '' }}
            onChange={(e) => setFilters({ ...filters, agreeContract: e.target.value.value })}
            style={{ 
              height: '36px',
              width: '150px',
              fontSize: '13px',
              flexShrink: 0
            }}
          />
          
          <DropDownList 
            data={consultantOptions.map(consultant => ({ text: consultant, value: consultant === '전체' ? '' : consultant }))}
            textField="text"
            dataItemKey="value"
            value={{ text: filters.consultant || '상담사', value: filters.consultant || '' }}
            onChange={(e) => setFilters({ ...filters, consultant: e.target.value.value })}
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

export const InHospitalCheckup = () => {         		                    //로그인정보
  const {selectHospital} = useSelectHospitalStore();	                        //선택 작업 의료기관
  const {selectHospitalIsLinked} = useSelectHospitalIsLinkedStore();	        //선택 작업 의료기관의 소속 여부
  const [msg, setMsg] = React.useState({visible:false});
  const {loginInfo} = useLoginInfoStore();  // 로그인 정보 추가
  
  // 필터 상태 추가
  const [filters, setFilters] = React.useState({
    patientName: '',
    status: '',
    agreeStatus: '',
    agreeContract: '',
    consultant: '',
    period: 'all' // 기간 필터 추가
  });
  
  // 필터 적용 여부 상태
  const [isFiltersApplied, setIsFiltersApplied] = React.useState(false);
  
  // 카드 확장 상태 추가
  const [expandedPatientId, setExpandedPatientId] = React.useState(null);
  
  // 페이지네이션 상태 추가
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 10;

  /* 검진데이터 조회 */
  const { data, isLoading } = useGet(`/v1/dentist/checkup3-report/report-list-summary1/${selectHospital?.id}`,[`getcheckup3ReportSummary`,selectHospital?.id],0,true,false);
  
  // 필터 적용 함수
  const handleApplyFilters = () => {
    setIsFiltersApplied(true);
    setCurrentPage(1); // 필터 적용 시 첫 페이지로 이동
  };

  // 필터 초기화 함수
  const handleClearFilters = () => {
    setFilters({
      patientName: '',
      status: '',
      agreeStatus: '',
      agreeContract: '',
      consultant: '',
      period: 'all'
    });
    setIsFiltersApplied(false);
    setCurrentPage(1); // 필터 초기화 시 첫 페이지로 이동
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
        // 이번 주 일요일로 설정 (한국 기준으로는 월요일부터 시작할 수도 있음)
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
      default: // 'all'
        return null;
    }
    
    return { startDate, endDate };
  };
  
  // 상담사 목록 추출 (중복 제거)
  const consultantOptions = React.useMemo(() => {
    if(data?.success && data?.data) {
      const consultants = data.data
        .filter(item => item.consultant_name) // null 값 제외
        .map(item => item.consultant_name);
      
      // 중복 제거
      return ['전체', ...Array.from(new Set(consultants))];
    }
    return ['전체'];
  }, [data]);
  
  const gridDatas = React.useMemo( 
  () => {
    if(data?.success && data?.data) {      
      let filteredData = data?.data.map((data) => {
        // 검진일이 유효한지 확인 (1970/01/01 또는 null, undefined 체크)
        const formattedCheckupDate = data?.checkup_date ? 
          (new Date(data.checkup_date).getFullYear() > 1970 ? 
            getFormatDate(data.checkup_date, "yyyy/MM/dd") : 
            "") : 
          "";
          
        // 상담일 추가 (created를 상담일로 사용)
        const formattedConsultDate = data?.created ? 
          (new Date(data.created).getFullYear() > 1970 ? 
            getFormatDate(data.created, "yyyy/MM/dd") : 
            "") : 
          "";
          
        return {
          ...data,
          diagnosis_price: convertKoreanPrice(data?.treatment_plan_total_price || 0), // 백엔드에서 계산된 진단금액 사용
          treatment_plan_price: convertKoreanPrice(data?.treatment_plan_price),
          treatment_plan_final_price: convertKoreanPrice(data?.treatment_plan_final_price),
          total_status: data?.checkup_status + data?.consultant_status*10 + data?.treatment_status*100,
          total_status_name: STATUS_DEF[data?.checkup_status + data?.consultant_status*10 + data?.treatment_status*100],
          agree_contract_name: agreeContractStatusDef[data?.agree_contract]??'미동의',
          agree_status_name: agreeStatusDef[data?.agree_status]??'미동의', // 상담동의 상태 이름 추가
          checkup_status: data?.checkup_status??0,
          consultant_status: data?.consultant_status??0,
          treatment_status: data?.treatment_status??0,  
          checkup_date: formattedCheckupDate,
          consult_date: formattedConsultDate, // 상담일 필드 추가
          created_date: getFormatDate(data?.created, "yyyy/MM/dd"), // 화면 표시용 필드
          created: data?.created, // 원본 날짜 데이터 보존 (정렬용)
          updated: getFormatDate(data?.updated, "yyyy/MM/dd"),
        }
      });
      
      // 필터가 적용된 경우 데이터 필터링
      if(isFiltersApplied) {
        filteredData = filteredData.filter(item => {
          // 환자명 필터
          if(filters.patientName && (item.patient_name == null || !String(item.patient_name).includes(filters.patientName))) {
            return false;
          }
          
          // 검진상태 필터
          if(filters.status && (item.total_status == null || item.total_status.toString() !== filters.status)) {
            return false;
          }
          
          // 상담동의 필터
          if(filters.agreeStatus && (item.agree_status == null || item.agree_status.toString() !== filters.agreeStatus)) {
            return false;
          }
          
          // 계약동의 필터
          if(filters.agreeContract && (item.agree_contract == null || item.agree_contract.toString() !== filters.agreeContract)) {
            return false;
          }
          
          // 상담사 필터
          if(filters.consultant && filters.consultant !== '전체') {
            if(item.consultant_name !== filters.consultant) {
              return false;
            }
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
        return dateB - dateA; // 내림차순 정렬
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
    // 페이지 변경 시 스크롤을 상단으로
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) {return (<FullLoading />)} 

  return  (
    <>
     <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <Card className="card-container" style={{ width: '100%' }}>
      <PageHeader hospitalName={selectHospital?.name} pageTitle="스마트 검진 환자목록" />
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
                    <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>오늘 검진</p>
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
                    <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>검진 완료</p>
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
                      {gridDatas.filter(p => p.consultant_status === 2).length}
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
                    <CommentsIcon size={28} color="#ffffff" />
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
            consultantOptions={consultantOptions}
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
                <div style={{ textAlign: 'center', padding: '60px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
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
                            patient.total_status === 222 ? '#10b981' : // 치료종결
                            patient.total_status === 22 ? '#3b82f6' : // 상담완료
                            patient.total_status === 2 ? '#6366f1' : // 검진완료
                            patient.total_status === 12 ? '#a855f7' : // 상담중
                            patient.total_status === 1 ? '#f59e0b' : // 검진중
                            patient.total_status === 0 ? '#10b981' : // 검진신청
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
                          <div className="patient-card-content" style={{ 
                            display: 'flex',
                            flexWrap: 'nowrap',
                            gap: '20px',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                            overflow: 'hidden'
                          }}>
                            {/* 환자 기본 정보 */}
                            <div className="patient-info" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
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
                                  등록일: {patient.created_date}
                                </p>
                              </div>
                            </div>

                            {/* 계약 동의 상태 */}
                            <div className="contract-status" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0', lineHeight: '18px' }}>계약동의</p>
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

                            {/* 상담 동의 상태 */}
                            <div className="agree-status" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0', lineHeight: '18px' }}>상담동의</p>
                              <AgreeStatusCustomCell dataItem={patient} />
                            </div>

                            {/* 금액 정보 */}
                            <div className="amount-info" style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                              <div style={{ width: '100px' }}>
                                <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0', lineHeight: '18px' }}>진단금액</p>
                                <p style={{ fontSize: '16px', color: '#374151', fontWeight: '600', margin: 0, lineHeight: '22px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {patient.diagnosis_price || '-'}
                                </p>
                              </div>
                              <div style={{ width: '120px' }}>
                                <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0', lineHeight: '18px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <span style={{ 
                                    backgroundColor: '#dbeafe',
                                    color: '#1e40af',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    fontSize: '11px',
                                    fontWeight: '600',
                                    lineHeight: '14px'
                                  }}>상담동의</span>
                                  <span>금액</span>
                                </p>
                                <p style={{ fontSize: '16px', color: '#1e40af', fontWeight: '700', margin: 0, lineHeight: '22px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {patient.treatment_plan_price || '-'}
                                </p>
                              </div>
                              <div style={{ width: '100px' }}>
                                <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0', lineHeight: '18px' }}>최종비용</p>
                                <p style={{ fontSize: '16px', color: '#374151', fontWeight: '600', margin: 0, lineHeight: '22px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {patient.treatment_plan_final_price || '-'}
                                </p>
                              </div>
                            </div>

                            {/* 의사 정보 */}
                            <div className="doctor-info" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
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
                                <FaUserDoctor size={16} color="#4f46e5" />
                              </div>
                              <p style={{ fontSize: '14px', color: '#374151', fontWeight: '500', margin: 0, lineHeight: '32px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '112px' }}>
                                {patient.dentist_name || '-'}
                              </p>
                            </div>

                            {/* 상담사 정보 */}
                            <div className="consultant-info" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <div style={{ 
                                width: '32px', 
                                height: '32px', 
                                backgroundColor: '#fce7f3',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                              }}>
                                <FaUserNurse size={16} color="#ec4899" />
                              </div>
                              <p style={{ fontSize: '14px', color: '#374151', fontWeight: '500', margin: 0, lineHeight: '32px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '112px' }}>
                                {patient.consultant_name || '-'}
                              </p>
                            </div>

                            {/* 액션 버튼 */}
                            <div className="action-buttons">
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
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>최종검진일</p>
                                  <p style={{ fontSize: '14px', color: '#374151' }}>
                                    {patient.checkup_date || '-'}
                                  </p>
                                </div>
                                <div>
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>첫상담일</p>
                                  <p style={{ fontSize: '14px', color: '#374151' }}>
                                    {patient.consult_date || '-'}
                                  </p>
                                </div>
                              </div>
                              {patient.consultant_memo && (
                                <div style={{ marginTop: '16px' }}>
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>메모</p>
                                  <p style={{ 
                                    fontSize: '14px', 
                                    color: '#374151',
                                    backgroundColor: '#f9fafb',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    border: '1px solid #e5e7eb'
                                  }}>
                                    {patient.consultant_memo}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </CardBody>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '60px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <FileAltIcon size={48} color="#9ca3af" style={{ marginBottom: '16px', display: 'block' }} />
                  <h4 style={{ fontSize: '18px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                    {gridDatas.length === 0 ? '등록된 검진 내역이 없습니다' : '현재 페이지에 표시할 데이터가 없습니다'}
                  </h4>
                  <p style={{ color: '#6b7280' }}>
                    {gridDatas.length === 0 ? '새로운 검진을 등록하면 이곳에 표시됩니다' : '다른 페이지를 확인해주세요'}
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
                      
                      if (startPage > 1) {
                        pageNumbers.push(
                          <Button
                            key={1}
                            onClick={() => handlePageChange(1)}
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
                      
                      if (endPage < totalPages) {
                        if (endPage < totalPages - 1) {
                          pageNumbers.push(
                            <span key="dots2" style={{ padding: '0 8px', color: '#9ca3af' }}>...</span>
                          );
                        }
                        pageNumbers.push(
                          <Button
                            key={totalPages}
                            onClick={() => handlePageChange(totalPages)}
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
              HomeDen 스마트 검진 서비스는 해당 의료기관의 소속 의사 및 직원만 이용 가능합니다.<br/>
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
        
        .action-button {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 6px 12px;
          font-size: 13px;
          border-radius: 6px;
          border: none;
          transition: all 0.2s ease;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
        
        .checkup-button {
          background-color: #10b981;
          color: white;
        }
        
        .checkup-button:hover {
          background-color: #059669;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
        }
        
        .edit-button {
          background-color: #3b82f6;
          color: white;
        }
        
        .edit-button:hover {
          background-color: #2563eb;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
        }
        
        .consult-button {
          background-color: #8b5cf6;
          color: white;
        }
        
        .consult-button:hover {
          background-color: #7c3aed;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
        }
        
        .plan-button {
          background-color: #f59e0b;
          color: white;
        }
        
        .plan-button:hover {
          background-color: #d97706;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
        }
        
        .button-icon {
          font-size: 14px;
        }
        
        .hospital-access-denied {
          display: flex;
          flex-direction: column;
          align-items: center;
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
        
        /* 데스크탑 모드 기본 스타일 */
        @media (min-width: 1025px) {
          .patient-info {
            flex: 0 0 230px;
          }
          
          .contract-status {
            flex: 0 0 80px;
            margin-right: 40px;
          }
          
          .agree-status {
            flex: 0 0 80px;
            margin-right: 40px;
          }
          
          .amount-info {
            flex: 0 0 340px;
            margin-right: 30px;
          }
          
          .doctor-info {
            flex: 0 0 120px;
          }
          
          .consultant-info {
            flex: 0 0 120px;
          }
          
          .action-buttons {
            flex: 0 0 auto;
          }
        }
        
        /* 태블릿 반응형 */
        @media (max-width: 1024px) {
          /* 환자 카드 컨텐츠 flexWrap 활성화 */
          .patient-card-content {
            flex-wrap: wrap !important;
            overflow: visible !important;
          }
          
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
          
          /* 환자 카드 두 줄 레이아웃 - Grid 사용 */
          .patient-card-content {
            display: grid !important;
            grid-template-columns: auto auto auto auto 1fr auto;
            grid-template-rows: auto auto;
            gap: 16px !important;
            align-items: center;
          }
          
          /* 첫 번째 줄 */
          .patient-info {
            grid-column: 1 / 3;
            grid-row: 1 / 2;
            min-width: 250px;
          }
          
          .doctor-info {
            grid-column: 3 / 4;
            grid-row: 1 / 2;
            justify-self: center;
          }
          
          .consultant-info {
            grid-column: 4 / 5;
            grid-row: 1 / 2;
            justify-self: center;
          }
          
          .action-buttons {
            grid-column: 6 / 7;
            grid-row: 1 / 2;
            margin-left: 0 !important;
            justify-self: end;
          }
          
          /* 두 번째 줄 - 컴팩트한 배치 */
          .contract-status {
            grid-column: 1 / 2;
            grid-row: 2 / 3;
            flex: none !important;
            width: auto !important;
            margin-left: 0 !important;
            margin-right: 0 !important;
          }
          
          .agree-status {
            grid-column: 2 / 3;
            grid-row: 2 / 3;
            flex: none !important;
            width: auto !important;
            margin-right: 0 !important;
          }
          
          .amount-info {
            grid-column: 3 / 7;
            grid-row: 2 / 3;
            justify-self: stretch;
            margin-right: 0 !important;
            flex: none !important;
            display: flex !important;
            gap: 20px !important;
            min-width: 0 !important;
          }
          
          /* 금액 정보 내부 요소 크기 조정 */
          .amount-info > div {
            min-width: 80px !important;
            width: auto !important;
          }
        }
        
        /* 모바일 반응형 */
        @media (max-width: 768px) {
          /* 페이지 패딩 조정 */
          .card-container .k-card-body {
            padding: 12px !important;
          }
          
          /* 환자 카드 패딩 축소 */
          .patient-card-content {
            padding: 12px !important;
          }
          
          /* 통계 카드 그리드 조정 */
          .card-container > div > div:first-child {
            grid-template-columns: 1fr 1fr !important;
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
          
          /* 모바일에서 환자 카드 그리드 레이아웃 */
          .patient-card-content {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            grid-template-rows: repeat(5, auto) !important;
            gap: 12px !important;
            align-items: center !important;
          }
          
          /* 환자 정보 */
          .patient-info {
            grid-column: 1 / -1 !important;
            grid-row: 1 !important;
            width: 100% !important;
            min-width: 0 !important;
            margin-right: 0 !important;
          }
          
          /* 환자 아이콘 숨기기 */
          .patient-info > div:first-child {
            display: none !important;
          }
          
          /* 환자 정보 내부 레이아웃 */
          .patient-info > div:last-child {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            width: 100% !important;
          }
          
          .patient-info h3 {
            font-size: 16px !important;
            margin: 0 !important;
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
            flex: 0 0 auto !important;
          }
          
          /* 이름과 상태를 감싸는 span 스타일 */
          .patient-info h3 > span:first-child {
            font-weight: 600 !important;
          }
          
          .patient-info p {
            font-size: 12px !important;
            margin: 0 !important;
            text-align: right !important;
            flex: 0 0 auto !important;
            color: #6b7280 !important;
          }
          
          /* 담당자 정보 컨테이너 */
          .doctor-info {
            grid-column: 1 !important;
            grid-row: 2 !important;
            display: flex !important;
            align-items: center !important;
            gap: 4px !important;
            justify-content: center !important;
            margin-right: 0 !important;
          }
          
          .consultant-info {
            grid-column: 2 !important;
            grid-row: 2 !important;
            display: flex !important;
            align-items: center !important;
            gap: 4px !important;
            justify-content: center !important;
            margin-right: 0 !important;
          }
          
          /* 담당자 아이콘 크기 */
          .doctor-info svg,
          .consultant-info svg {
            width: 14px !important;
            height: 14px !important;
          }
          
          .doctor-info > div:first-child,
          .consultant-info > div:first-child {
            width: 26px !important;
            height: 26px !important;
          }
          
          .doctor-info p,
          .consultant-info p {
            font-size: 13px !important;
            line-height: 26px !important;
            max-width: 100px !important;
          }
          
          /* 동의 상태들 - 한 줄에 */
          .contract-status {
            grid-column: 1 !important;
            grid-row: 3 !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            margin-right: 0 !important;
            margin-left: 0 !important;
          }
          
          .agree-status {
            grid-column: 2 !important;
            grid-row: 3 !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            margin-right: 0 !important;
            margin-left: 0 !important;
          }
          
          /* 동의 상태 텍스트 크기 */
          .contract-status p:first-child,
          .agree-status p:first-child {
            font-size: 11px !important;
            margin-bottom: 2px !important;
          }
          
          /* 금액 정보 - 가로 배치 */
          .amount-info {
            grid-column: 1 / -1 !important;
            grid-row: 4 !important;
            display: flex !important;
            gap: 15px !important;
            width: 100% !important;
            margin-right: 0 !important;
            margin-top: 0 !important;
            flex-wrap: wrap !important;
            justify-content: center !important;
          }
          
          .amount-info > div {
            text-align: center;
            padding: 6px 4px;
            background-color: #f9fafb;
            border-radius: 6px;
          }
          
          .amount-info > div p:first-child {
            font-size: 11px !important;
            margin-bottom: 2px !important;
          }
          
          .amount-info > div p:last-child {
            font-size: 13px !important;
          }
          
          /* 액션 버튼 */
          .action-buttons {
            grid-column: 1 / -1 !important;
            grid-row: 5 !important;
            width: 100% !important;
            margin-left: 0 !important;
            margin-top: 0 !important;
          }
          
          .action-buttons > div {
            display: flex !important;
            gap: 8px !important;
            width: 100% !important;
          }
          
          .action-buttons button {
            flex: 1 !important;
          }
        }
      `}</style>
    </>
  );
}