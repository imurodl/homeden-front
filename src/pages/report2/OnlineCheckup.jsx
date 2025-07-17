/**
 * OnlineCheckup
 *-------------------------------------------------------------------------------------------
 * OnlineCheckup 페이지 (비대면 온라인 문의 및 답변)
 *
 *-------------------------------------------------------------------------------------------
 */
import React from "react";
import Enumerable from "linq";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalization } from "@progress/kendo-react-intl";
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
} from "@progress/kendo-react-layout";
import { Button, ButtonGroup } from '@progress/kendo-react-buttons';
import { Rating  } from '@progress/kendo-react-inputs';
import { Input } from '@progress/kendo-react-inputs';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { DatePicker } from '@progress/kendo-react-dateinputs';
// import { process } from '@progress/kendo-data-query';

import {
  useGet,
  usePut,
  getFormatDate,
  useSelectHospitalIdStore,
  useLinkedHospitalStore,
  useSelectHospitalStore,
  useSelectHospitalIsAdminStore,
  useSelectHospitalIsLinkedStore,
  ReviewRankCell,
  FullLoading,
  BadgeSpan,
} from "libs";
import {
  ToothIcon,
  CalendarIcon,
  CheckCircleIcon,
  SearchIcon,
  StarIcon,
  UserIcon,
  CommentsIcon,
  HourglassHalfIcon
} from 'components/icons/Icons';
import { InlineEditGrid } from "components/Grid/InlineEditGrid";
import {
  report2StatusDef,
  memberTypeDef,
  emptyExtInfo,
  emptyImage,
  defaultAvatar,
} from "data/defineDatas";
import { MessageDialog } from "components/common/MessageDialog";
import { report2datas } from "data/testData";
import { Report2Panel } from "components/report2/Report2Panel";
import {
  HighlightCell,
  StatusBadgeCustomCell,
} from "components/Grid/CommandCell";
import { Checkup2EditPanel } from "components/report2/Checkup2EditPanel";
import { PageHeader } from "components/common/PageHeader";

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [{ field: "created", dir: "desc" }];
const INITIAL_DATA_STATE = {
  sort: INITIAL_SORT,
  take: 10,
  skip: 0,
};

export const OnlineCheckup = () => {
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({ visible: false });
  const { selectHospitalId } = useSelectHospitalIdStore(); //선택 작업 의료기관
  const { selectHospital } = useSelectHospitalStore(); //선택 작업 의료기관
  const { selectHospitalIsLinked } = useSelectHospitalIsLinkedStore(); //선택 작업 의료기관의 소속 여부
  const [openCheckup2EditPanel, setOpenCheckup2EditPanel] = React.useState({
    visible: false,
    data: null,
  });

  // 확장된 문의 ID 상태
  const [expandedCheckupId, setExpandedCheckupId] = React.useState(null);
  
  // 페이지네이션 상태
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 10;
  
  // 필터 상태
  const [filterOptions, setFilterOptions] = React.useState({
    searchTerm: '',
    statusFilter: '',
    startDate: null,
    endDate: null,
    activeDateFilter: '',
    regularFilter: '',
    satisfactionFilter: '',
    categoryFilter: ''  // 추가
  });

  // 데이터 상태 (사용하지 않음 - 페이지네이션으로 대체)
  // const [dataState, setDataState] = React.useState({
  //   skip: 0,
  //   take: 10,
  //   sort: [{ field: 'created', dir: 'desc' }],
  //   filter: null
  // });

  console.log("selectHospital", selectHospital);

  /* 문의 리스트 조회 */
  const {
    data,
    refetch: getData,
    isLoading,
  } = useGet(
    `/v1/member/checkup-report2/list/${selectHospital?.id}`,
    [`Checkup2ReportList`, selectHospital?.id],
    0,
    true,
    false
  );
  const processedData = React.useMemo(() => {
    if (!data) {
      return [];
    }
    console.log("data >>", data);
    if (data?.success) {
      if (data?.code === "0000" && data?.data) {
        return data?.data.map((data) => {
          return {
            ...data,
            satisfaction: data?.satisfaction ? data?.satisfaction : 0,
            status_text: report2StatusDef[data?.status],
            statusCode: data?.status,
            category_text: !data?.category || data?.category === ""
              ? "미입력"
              : data?.category?.toLowerCase() === "general"
              ? "일반"
              : data?.category?.toLowerCase() === "orthodontics"
              ? "교정"
              : data?.category,
            updated: getFormatDate(data?.updated, "yyyy/MM/dd"),
            created: getFormatDate(data?.created, "yyyy/MM/dd"),
            checkup_image:
              data?.checkup_image === "" || !data?.checkup_image
                ? {}
                : JSON.parse(data?.checkup_image),
            answer:
              data?.answer === "" || !data?.answer
                ? {}
                : JSON.parse(data?.answer),
          };
        });
      } else {
        setMsg({
          visible: true,
          title: "검진데이터 조회 실패",
          msg: data?.message,
        });
      }
    }
    return [];
  }, [data]);

  // 필터링된 데이터
  const filteredData = React.useMemo(() => {
    let result = [...processedData];
    
    // 검색어 필터링
    if (filterOptions.searchTerm) {
      const term = filterOptions.searchTerm.toLowerCase();
      result = result.filter(item => 
        item.patient_name?.toLowerCase().includes(term) || 
        item.title?.toLowerCase().includes(term)
      );
    }
    
    // 상태 필터링
    if (filterOptions.statusFilter) {
      result = result.filter(item => item.status_text === filterOptions.statusFilter);
    }
    
    // 단골 여부 필터링
    if (filterOptions.regularFilter !== '') {
      result = result.filter(item => 
        item.is_regular === (filterOptions.regularFilter === '1' ? 1 : 0)
      );
    }
    
    // 만족도 필터링
    if (filterOptions.satisfactionFilter) {
      result = result.filter(item => 
        item.satisfaction >= parseInt(filterOptions.satisfactionFilter)
      );
    }

    // 질문 유형 필터링
    if (filterOptions.categoryFilter) {
      result = result.filter(item => 
        item.category_text === filterOptions.categoryFilter
      );
    }
    
    // 날짜 필터링
    if (filterOptions.startDate) {
      const startDate = new Date(filterOptions.startDate);
      startDate.setHours(0, 0, 0, 0);
      result = result.filter(item => 
        new Date(item.created) >= startDate
      );
    }
    
    if (filterOptions.endDate) {
      const endDate = new Date(filterOptions.endDate);
      endDate.setHours(23, 59, 59, 999);
      result = result.filter(item => 
        new Date(item.created) <= endDate
      );
    }
    
    // 시간순 정렬 (최신순)
    result.sort((a, b) => {
      const dateA = new Date(a.created);
      const dateB = new Date(b.created);
      return dateB - dateA;
    });
    
    return result;
  }, [processedData, filterOptions]);
  
  // 페이지네이션을 위한 데이터 계산
  const paginatedData = React.useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage, itemsPerPage]);
  
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  
  // 페이지 변경 핸들러
  const handlePageChange = (page) => {
    setCurrentPage(page);
    // 페이지 변경 시 스크롤을 상단으로
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 그리드 데이터 처리
  const gridData = React.useMemo(() => {
    return {
      data: paginatedData,
      total: filteredData.length
    };
  }, [paginatedData, filteredData]);

  /* 의료기관 선택 변경시 데이터 조회 */
  React.useEffect(() => {
    getData();
  }, [selectHospitalId]);

  // 필터 변경 핸들러
  const handleFilterChange = (field, value) => {
    setFilterOptions(prev => ({
      ...prev,
      [field]: value
    }));
    setCurrentPage(1); // 필터 변경 시 첫 페이지로 이동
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
    setCurrentPage(1); // 날짜 필터 변경 시 첫 페이지로 이동
  };

  // 필터 초기화
  const resetFilters = () => {
    setFilterOptions({
      searchTerm: '',
      statusFilter: '',
      startDate: null,
      endDate: null,
      activeDateFilter: '',
      regularFilter: '',
      satisfactionFilter: '',
      categoryFilter: ''  // 추가
    });
    setCurrentPage(1); // 필터 초기화 시 첫 페이지로 이동
  };

  // 통계 계산
  const statistics = React.useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return {
      total: processedData.length,
      todayCount: processedData.filter(item => {
        const created = new Date(item.created);
        return created >= today && created < tomorrow;
      }).length,
      waitingCount: processedData.filter(item => item.statusCode === 0).length,
      completedCount: processedData.filter(item => item.statusCode === 1).length
    };
  }, [processedData]);

  console.log("selectHospitalIsLinked", selectHospitalIsLinked);

  /* 문의 선택시 패널 표시 */
  const onSelectionChange = (event) => {
    setOpenCheckup2EditPanel({ visible: true, data: event });
  };

  if (isLoading) {
    return <FullLoading />;
  }

  return (
    <>
      <MessageDialog
        msg={msg}
        setMsg={setMsg}
        onOk={() => setMsg({ visible: false })}
      />
      <Checkup2EditPanel
        reportId={openCheckup2EditPanel?.data?.id}
        data={openCheckup2EditPanel}
        setData={setOpenCheckup2EditPanel}
      />

      <Card className="card-container" style={{ width: '100%' }}>
        <PageHeader
          hospitalName={selectHospital?.name}
          pageTitle="치아 상담 문의"
          subtitle="환자들의 치아 관련 문의와 답변을 관리합니다"
        />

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
                        <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>전체 문의</p>
                        <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                          {statistics.total}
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
                        <ToothIcon size={28} color="#ffffff" />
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
                        <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>오늘 접수</p>
                        <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                          {statistics.todayCount}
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
                        <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>답변 대기</p>
                        <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                          {statistics.waitingCount}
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
                        <HourglassHalfIcon size={28} color="#ffffff" />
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
                        <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>답변 완료</p>
                        <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                          {statistics.completedCount}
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
                        placeholder="환자명/제목 검색" 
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
                      data={[
                        { text: '전체 기간', value: '' },
                        { text: '오늘', value: 'today' },
                        { text: '어제', value: 'yesterday' },
                        { text: '이번주', value: 'thisWeek' },
                        { text: '이번달', value: 'thisMonth' },
                        { text: '지난달', value: 'lastMonth' }
                      ]} 
                      textField="text"
                      dataItemKey="value"
                      value={filterOptions.activeDateFilter ? 
                        { text: filterOptions.activeDateFilter === 'today' ? '오늘' : 
                                filterOptions.activeDateFilter === 'yesterday' ? '어제' :
                                filterOptions.activeDateFilter === 'thisWeek' ? '이번주' :
                                filterOptions.activeDateFilter === 'thisMonth' ? '이번달' :
                                filterOptions.activeDateFilter === 'lastMonth' ? '지난달' : '전체 기간',
                          value: filterOptions.activeDateFilter } : 
                        { text: '전체 기간', value: '' }}
                      onChange={(e) => setQuickDateFilter(e.target.value.value)}
                      style={{ 
                        height: '36px',
                        width: '150px',
                        fontSize: '13px',
                        flexShrink: 0
                      }}
                    />
                    
                    {/* 상태 필터 */}
                    <DropDownList
                      data={[
                        { text: '답변상태', value: '' },
                        ...Object.values(report2StatusDef).map(status => ({ text: status, value: status }))
                      ]}
                      textField="text"
                      dataItemKey="value"
                      value={filterOptions.statusFilter ? 
                        { text: filterOptions.statusFilter, value: filterOptions.statusFilter } : 
                        { text: '답변상태', value: '' }}
                      onChange={(e) => handleFilterChange('statusFilter', e.target.value.value)}
                      style={{ 
                        height: '36px',
                        width: '150px',
                        fontSize: '13px',
                        flexShrink: 0
                      }}
                    />
                    
                    {/* 고객 유형 필터 */}
                    <DropDownList
                      data={[
                        { text: '고객유형', value: '' },
                        { text: '단골', value: '1' },
                        { text: '일반', value: '0' }
                      ]}
                      textField="text"
                      dataItemKey="value"
                      value={filterOptions.regularFilter ? 
                        { text: filterOptions.regularFilter === '1' ? '단골' : '일반', 
                          value: filterOptions.regularFilter } : 
                        { text: '고객유형', value: '' }}
                      onChange={(e) => handleFilterChange('regularFilter', e.target.value.value)}
                      style={{ 
                        height: '36px',
                        width: '150px',
                        fontSize: '13px',
                        flexShrink: 0
                      }}
                    />
                    
                    {/* 만족도 필터 */}
                    <DropDownList
                      data={[
                        { text: '만족도', value: '' },
                        { text: '5점', value: '5' },
                        { text: '4점이상', value: '4' },
                        { text: '3점이상', value: '3' }
                      ]}
                      textField="text"
                      dataItemKey="value"
                      value={filterOptions.satisfactionFilter ? 
                        { text: filterOptions.satisfactionFilter === '5' ? '5점' :
                                filterOptions.satisfactionFilter === '4' ? '4점이상' :
                                filterOptions.satisfactionFilter === '3' ? '3점이상' : '만족도',
                          value: filterOptions.satisfactionFilter } : 
                        { text: '만족도', value: '' }}
                      onChange={(e) => handleFilterChange('satisfactionFilter', e.target.value.value)}
                      style={{ 
                        height: '36px',
                        width: '150px',
                        fontSize: '13px',
                        flexShrink: 0
                      }}
                    />

                    {/* 질문 유형 필터 */}
                    <DropDownList
                      data={[
                        { text: '질문 유형', value: '' },
                        { text: '일반', value: '일반' },
                        { text: '교정', value: '교정' }
                      ]}
                      textField="text"
                      dataItemKey="value"
                      value={filterOptions.categoryFilter ? 
                        { text: filterOptions.categoryFilter, value: filterOptions.categoryFilter } : 
                        { text: '질문 유형', value: '' }}
                      onChange={(e) => handleFilterChange('categoryFilter', e.target.value.value)}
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

              {/* 문의 카드 목록 */}
              <Card style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)', width: '100%' }}>
                <CardBody style={{ width: '100%', padding: '16px' }}>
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
                      문의 목록 <span style={{ 
                        backgroundColor: '#e5e7eb', 
                        padding: '4px 12px', 
                        borderRadius: '16px',
                        fontSize: '14px',
                        fontWeight: 'normal',
                        marginLeft: '8px'
                      }}>{gridData.total}건</span>
                    </div>
                  </div>

                  {/* 문의 카드 리스트 */}
                  {gridData.data.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {gridData.data.map((item) => {
                        const isExpanded = expandedCheckupId === item.id;
                        
                        return (
                          <Card 
                            key={item.id} 
                            style={{ 
                              transition: 'all 0.2s ease',
                              cursor: 'pointer',
                              borderLeft: `4px solid ${
                                item.statusCode === 1 ? '#10b981' :
                                '#e5e7eb'
                              }`,
                              boxShadow: isExpanded ? '0 4px 12px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)',
                              transform: 'translateY(0)'
                            }}
                            onClick={() => {
                              if (!isExpanded) {
                                setExpandedCheckupId(item.id);
                                onSelectionChange(item);
                              } else {
                                setExpandedCheckupId(null);
                              }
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
                            <CardBody style={{ padding: '16px' }}>
                              <div style={{ 
                                display: 'flex',
                                gap: '16px',
                                alignItems: 'stretch',
                                width: '100%',
                                flexWrap: 'wrap'
                              }}>
                                {/* 환자 정보 */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1 1 200px', minWidth: '180px' }}>
                                  <div style={{ 
                                    width: '40px', 
                                    height: '40px', 
                                    backgroundColor: item.is_regular === 1 ? '#dbeafe' : '#f3f4f6',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                  }}>
                                    <span style={{ fontSize: '20px', color: item.is_regular === 1 ? '#3b82f6' : '#9ca3af' }}>
                                      {item.is_regular === 1 ? <StarIcon size={14} /> : <UserIcon size={14} />}
                                    </span>
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                    <h3 style={{ 
                                      fontSize: '16px', 
                                      fontWeight: '600',
                                      marginBottom: '2px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '6px'
                                    }}>
                                      <span>{item.patient_name || '-'}</span>
                                      {item.is_regular === 1 && (
                                        <BadgeSpan type="info" style={{ fontSize: '12px' }}>
                                          단골
                                        </BadgeSpan>
                                      )}
                                    </h3>
                                    <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                                      {item.age ? (
                                        // age 값에서 "세", "살" 등의 단위를 제거하고 표시
                                        `${item.age.toString().replace(/[세살]/g, '')}세`
                                      ) : ''}
                                    </p>
                                  </div>
                                </div>

                                {/* 상태 */}
                                <div style={{ display: 'flex', alignItems: 'center', flex: '0 1 auto' }}>
                                  <span
                                    style={{ 
                                      padding: '6px 16px',
                                      fontSize: '14px',
                                      fontWeight: '600',
                                      borderRadius: '20px',
                                      backgroundColor: item.statusCode === 1 ? '#10b981' : '#ef4444',
                                      color: '#ffffff',
                                      display: 'inline-block',
                                      whiteSpace: 'nowrap'
                                    }}
                                  >
                                    {item.status_text}
                                  </span>
                                </div>

                                {/* 제목 */}
                                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: '2 1 200px', minWidth: '150px' }}>
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '6px', margin: 0 }}>문의 제목</p>
                                  <p style={{ 
                                    fontSize: '15px', 
                                    color: '#374151', 
                                    fontWeight: '500',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    margin: 0
                                  }}>
                                    {item.title || '-'}
                                  </p>
                                </div>

                                {/* 질문 유형 */}
                                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: '1 1 100px', minWidth: '90px' }}>
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '6px', margin: 0 }}>질문 유형</p>
                                  <p style={{ 
                                    fontSize: '14px', 
                                    color: '#374151', 
                                    fontWeight: '500',
                                    margin: 0
                                  }}>
                                    {item.category_text || '-'}
                                  </p>
                                </div>

                                {/* 만족도 */}
                                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: '1 1 120px', minWidth: '120px' }}>
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '6px', margin: 0 }}>만족도</p>
                                  <div style={{ height: '24px', display: 'flex', alignItems: 'center' }}>
                                    {item.satisfaction && item.satisfaction > 0 ? (
                                      <Rating 
                                        value={item.satisfaction} 
                                        max={5} 
                                        readonly={true}
                                        style={{ fontSize: '16px' }}
                                      />
                                    ) : (
                                      <span style={{ color: '#9ca3af' }}>-</span>
                                    )}
                                  </div>
                                </div>

                                {/* 날짜 정보 */}
                                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: '0 1 100px', minWidth: '90px' }}>
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '6px', margin: 0 }}>등록일</p>
                                  <p style={{ fontSize: '14px', color: '#374151', margin: 0 }}>
                                    {item.created}
                                  </p>
                                </div>

                                {/* 리뷰 미리보기 */}
                                {item.review && (
                                  <div style={{ display: 'none' }}>
                                    <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '6px', margin: 0 }}>리뷰</p>
                                    <p style={{ 
                                      fontSize: '14px', 
                                      color: '#6b7280',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                      margin: 0
                                    }}>
                                      {item.review}
                                    </p>
                                  </div>
                                )}

                                {/* 액션 버튼 */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '0 1 auto' }}>
                                  <Button
                                    size="small"
                                    themeColor={item.statusCode === 1 ? 'primary' : 'secondary'}
                                    fillMode={item.statusCode === 1 ? 'solid' : 'outline'}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onSelectionChange(item);
                                    }}
                                  >
                                    <CommentsIcon size={14} style={{ marginRight: '4px' }} />
                                    {item.statusCode === 1 ? '답변 수정' : '답변 작성'}
                                  </Button>
                                </div>
                              </div>

                              {/* 확장된 상세 정보 - 패널을 여기서 표시하지 않고 위의 Checkup2EditPanel로 표시 */}
                            </CardBody>
                          </Card>
                        );
                      })}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '60px 0' }}>
                      <div style={{ marginBottom: '16px' }}>
                        <ToothIcon size={48} color="#9ca3af" />
                      </div>
                      <h4 style={{ color: '#374151', marginBottom: '8px', fontWeight: '600' }}>
                        등록된 상담 문의가 없습니다
                      </h4>
                      <p style={{ color: '#6b7280' }}>
                        새로운 문의가 등록되면 이곳에 표시됩니다
                      </p>
                    </div>
                  )}

                  {/* 페이지네이션 */}
                  {filteredData.length > itemsPerPage && (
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

              {/* 서비스 이용 안내 */}
              <Card style={{ marginTop: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                <CardBody>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#374151' }}>
                    서비스 이용 안내
                  </h3>
                  <ul style={{ 
                    listStyle: 'none', 
                    padding: 0, 
                    margin: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}>
                    <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: '#6b7280', fontSize: '14px' }}>
                      <span style={{ color: '#10b981' }}>✓</span>
                      환자명을 클릭하면 상세 문의 내용과 답변을 확인할 수 있습니다.
                    </li>
                    <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: '#6b7280', fontSize: '14px' }}>
                      <span style={{ color: '#10b981' }}>✓</span>
                      48시간 이내 답변하지 않은 문의는 자동으로 상위에 표시됩니다.
                    </li>
                    <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: '#6b7280', fontSize: '14px' }}>
                      <span style={{ color: '#10b981' }}>✓</span>
                      리뷰 및 만족도는 환자가 답변을 받은 후 작성할 수 있습니다.
                    </li>
                    <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: '#6b7280', fontSize: '14px' }}>
                      <span style={{ color: '#10b981' }}>✓</span>
                      문의 내용에 첨부된 이미지는 환자의 동의 하에 진단 목적으로만 사용해야 합니다.
                    </li>
                  </ul>
                </CardBody>
              </Card>
            </div>
          ) : (
            <div className="hospital-access-denied">
              <div className="access-denied-icon">
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 15H12.01M12 12V9M5.07183 19H18.9282C20.4678 19 21.4301 17.3333 20.6603 16L13.7321 4C12.9623 2.66667 11.0378 2.66667 10.268 4L3.33978 16C2.56998 17.3333 3.53223 19 5.07183 19Z"
                    stroke="#ff3a5f"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="access-denied-title">
                소속 의료기관 접근 권한이 없습니다
              </h3>
              <p className="access-denied-description">
                HomeDen 치아 상담 문의 서비스는 해당 의료기관의 소속 의사 및
                직원만 이용 가능합니다.
                <br />
                소속 등록이 필요하신 경우 관리자에게 문의해주세요.
              </p>
            </div>
          )}
        </CardBody>
      </Card>

      <style>
        {`
          /* 태블릿 반응형 */
          @media (max-width: 1024px) {
            /* 통계 카드 그리드 조정 */
            .card-container .k-card-body > div:first-child > div:first-child {
              grid-template-columns: repeat(2, 1fr) !important;
            }
            
            /* 필터 패널 조정 */
            .card-container .k-card-body .k-card:nth-child(2) .k-card-body > div {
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
            
            /* 통계 카드 그리드 조정 */
            .card-container .k-card-body > div:first-child > div:first-child {
              grid-template-columns: 1fr !important;
              gap: 12px !important;
              padding: 0 !important;
            }
            
            /* 통계 카드 내부 패딩 조정 */
            .card-container .k-card-body > div:first-child > div:first-child .k-card .k-card-body {
              padding: 16px !important;
            }
            
            /* 필터 패널 스크롤 가능하게 */
            .card-container .k-card-body .k-card:nth-child(2) .k-card-body {
              padding: 8px !important;
            }
            
            .card-container .k-card-body .k-card:nth-child(2) .k-card-body > div {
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
            
            /* 문의 카드 내부 레이아웃 조정 */
            .card-container .k-card-body > .k-card:last-child .k-card {
              margin-bottom: 12px !important;
            }
            
            /* 리뷰 미리보기는 모바일에서 숨김 */
            .card-container .k-card-body > .k-card:last-child .k-card .k-card-body > div > div:nth-last-child(2) {
              display: none !important;
            }
            
            /* 페이지네이션 버튼 크기 조정 */
            .card-container button.k-button {
              min-width: 32px !important;
              height: 32px !important;
              font-size: 12px !important;
            }
            
            /* 페이지네이션 이전/다음 버튼 패딩 조정 */
            .card-container button.k-button:first-child,
            .card-container button.k-button:nth-last-child(2) {
              padding: 4px 8px !important;
            }
            
            /* 서비스 이용 안내 카드 */
            .card-container > .k-card:last-child .k-card-body {
              padding: 16px !important;
            }
            
            .card-container > .k-card:last-child h3 {
              font-size: 14px !important;
              margin-bottom: 12px !important;
            }
            
            .card-container > .k-card:last-child ul li {
              font-size: 13px !important;
            }
          }
          
          /* 아주 작은 모바일 화면 */
          @media (max-width: 480px) {
            /* 문의 카드 내부 아이템들을 수직 배치 */
            .card-container .k-card-body > .k-card:last-child .k-card .k-card-body > div {
              flex-direction: column !important;
              gap: 12px !important;
            }
            
            /* 각 섹션을 전체 너비로 */
            .card-container .k-card-body > .k-card:last-child .k-card .k-card-body > div > div {
              width: 100% !important;
              min-width: unset !important;
              flex: unset !important;
            }
            
            /* 환자 정보와 상태를 한 줄에 */
            .card-container .k-card-body > .k-card:last-child .k-card .k-card-body > div > div:first-child,
            .card-container .k-card-body > .k-card:last-child .k-card .k-card-body > div > div:nth-child(2) {
              width: auto !important;
              display: inline-flex !important;
            }
            
            /* 만족도와 날짜를 한 줄에 */
            .card-container .k-card-body > .k-card:last-child .k-card .k-card-body > div > div:nth-child(4),
            .card-container .k-card-body > .k-card:last-child .k-card .k-card-body > div > div:nth-child(5) {
              width: 50% !important;
              display: inline-flex !important;
            }
          }
          
          .hospital-access-denied {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 60px 20px;
            text-align: center;
            width: 100%;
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
        `}
      </style>
    </>
  );
};