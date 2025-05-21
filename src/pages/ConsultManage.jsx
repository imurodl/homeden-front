/**
 * ConsultManage
 *-------------------------------------------------------------------------------------------
 * 상담관리 페이지
 * 환자 상담 진행 상태 관리 및 상담 이력 관리를 위한 페이지입니다.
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
import { 
  TabStrip, 
  TabStripTab 
} from '@progress/kendo-react-layout';
import { Grid, GridColumn, GridToolbar } from '@progress/kendo-react-grid';
import { Input } from '@progress/kendo-react-inputs';
import { DropDownList } from '@progress/kendo-react-dropdowns';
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

// 가상의 상담 데이터 생성
const generateDummyConsultations = (count) => {
  const statuses = ['waiting', 'in_progress', 'completed'];
  const types = ['구강검진', '교정상담', '임플란트', '일반진료', '치아미백'];
  const patients = [
    {name: '홍길동', phone: '010-1234-5678'}, 
    {name: '김철수', phone: '010-2345-6789'}, 
    {name: '이영희', phone: '010-3456-7890'}, 
    {name: '박지민', phone: '010-4567-8901'}, 
    {name: '정수진', phone: '010-5678-9012'}
  ];
  const consultants = ['김의사', '이간호사', '박상담사'];
  const messages = [
    '치아가 시리고 아픈데 어떻게 해야 할까요?',
    '교정 치료에 관해 상담받고 싶습니다.',
    '임플란트 시술 후 주의사항을 알려주세요.',
    '정기 검진 예약을 하고 싶습니다.',
    '치아 미백 비용이 궁금합니다.'
  ];
  
  return Array.from({ length: count }, (_, i) => {
    const patient = patients[Math.floor(Math.random() * patients.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    
    return {
      id: i + 1,
      patientId: 1000 + i,
      patientName: patient.name,
      patientPhoneNumber: patient.phone,
      consultType: types[Math.floor(Math.random() * types.length)],
      status: status,
      lastMessage: messages[Math.floor(Math.random() * messages.length)],
      created_at: new Date(2023, Math.floor(Math.random() * 5), Math.floor(1 + Math.random() * 28)),
      updated_at: new Date(2023, Math.floor(Math.random() * 5), Math.floor(1 + Math.random() * 28) + 1),
      consultantName: consultants[Math.floor(Math.random() * consultants.length)],
      messageCount: Math.floor(1 + Math.random() * 20),
      hasAttachments: Math.random() > 0.7,
      consultationResult: status === 'completed' ? ['치료계획 동의', '예약 완료', '정보 제공'][Math.floor(Math.random() * 3)] : null
    };
  });
};

export const ConsultManage = () => {
  const navigate = useNavigate();
  const { loginInfo } = useLoginInfoStore();
  const { linkedHospitals } = useLinkedHospitalStore();
  const { selectHospitalId } = useSelectHospitalIdStore();
  const { selectHospitalIsLinked } = useSelectHospitalIsLinkedStore();
  const { selectHospital } = useSelectHospitalStore();

  // 상태 관리
  const [isLoading, setIsLoading] = useState(false);
  const [consultations, setConsultations] = useState([]);
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [isConsultationDialogOpen, setIsConsultationDialogOpen] = useState(false);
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
    typeFilter: '',
    dateFilter: ''
  });

  // 상태 표시 컴포넌트
  const StatusCell = (props) => {
    const status = props.dataItem.status;
    let statusText, statusClass;
    
    switch(status) {
      case 'waiting':
        statusText = '대기중';
        statusClass = 'bg-yellow-100 text-yellow-800';
        break;
      case 'in_progress':
        statusText = '상담중';
        statusClass = 'bg-blue-100 text-blue-800';
        break;
      case 'completed':
        statusText = '완료';
        statusClass = 'bg-green-100 text-green-800';
        break;
      default:
        statusText = '알 수 없음';
        statusClass = 'bg-gray-100 text-gray-800';
    }
    
    return (
      <td {...props.tdProps}>
        <span className={`BadgeSpan ${statusClass}`}>{statusText}</span>
      </td>
    );
  };

  // 액션 버튼 컴포넌트
  const ActionCell = (props) => {
    const handleConsultClick = () => {
      setSelectedConsultation(props.dataItem);
      setIsConsultationDialogOpen(true);
    };
    
    return (
      <td className="k-command-cell">
        <div style={{ display: 'flex', gap: '4px' }}>
          {props.dataItem.status === 'waiting' && (
            <Button size="small" icon="comment" onClick={handleConsultClick} title="상담 시작하기">
              상담하기
            </Button>
          )}
          {props.dataItem.status === 'in_progress' && (
            <Button size="small" icon="edit" onClick={handleConsultClick} title="상담 계속하기">
              상담계속
            </Button>
          )}
          {props.dataItem.status === 'completed' && (
            <Button size="small" icon="file" onClick={handleConsultClick} title="상담 내역 보기">
              기록보기
            </Button>
          )}
        </div>
      </td>
    );
  };

  // 첨부파일 표시 컴포넌트
  const AttachmentCell = (props) => {
    return (
      <td>
        {props.dataItem.hasAttachments ? (
          <span className="k-icon k-i-attachment" style={{ color: '#0d47a1' }}></span>
        ) : null}
      </td>
    );
  };

  // 메시지 미리보기 셀
  const MessagePreviewCell = (props) => {
    return (
      <td>
        <div title={props.dataItem.lastMessage} className="message-preview-box">
          {props.dataItem.lastMessage}
        </div>
      </td>
    );
  };

  // 날짜 표시 컴포넌트
  const DateCell = (props) => {
    const formattedDate = props.dataItem[props.field] 
      ? new Date(props.dataItem[props.field]).toLocaleDateString('ko-KR')
      : '';
    return <td>{formattedDate}</td>;
  };

  // 탭 선택 처리
  const handleTabSelect = (e) => {
    setSelectedTab(e.selected);
  };

  // 데이터 로드 (가상 데이터)
  useEffect(() => {
    if (selectHospitalId && selectHospitalIsLinked) {
      setIsLoading(true);
      
      // 실제 구현에서는 API 호출로 대체
      setTimeout(() => {
        const dummyData = generateDummyConsultations(50);
        setConsultations(dummyData);
        
        // 그리드 데이터 초기 처리
        const processedData = process(dummyData, dataState);
        setGridData({
          data: processedData.data,
          total: dummyData.length
        });
        
        setIsLoading(false);
      }, 500);
    }
  }, [selectHospitalId, selectHospitalIsLinked]);

  // 탭 또는 필터 변경 시 데이터 처리
  useEffect(() => {
    if (consultations.length > 0) {
      let filteredData = [...consultations];
      
      // 상태별 필터링 (탭)
      if (selectedTab > 0) {
        const statusFilter = ['all', 'waiting', 'in_progress', 'completed'][selectedTab];
        if (statusFilter !== 'all') {
          filteredData = filteredData.filter(item => item.status === statusFilter);
        }
      }
      
      // 검색어 필터링
      if (filterOptions.searchTerm) {
        const term = filterOptions.searchTerm.toLowerCase();
        filteredData = filteredData.filter(item => 
          item.patientName.toLowerCase().includes(term) || 
          item.patientPhoneNumber.includes(term) ||
          (item.lastMessage && item.lastMessage.toLowerCase().includes(term))
        );
      }
      
      // 상담사 필터링
      if (filterOptions.consultantFilter) {
        filteredData = filteredData.filter(item => 
          item.consultantName === filterOptions.consultantFilter
        );
      }
      
      // 상담 유형 필터링
      if (filterOptions.typeFilter) {
        filteredData = filteredData.filter(item => 
          item.consultType === filterOptions.typeFilter
        );
      }
      
      // 데이터 처리
      const processedData = process(filteredData, dataState);
      setGridData({
        data: processedData.data,
        total: filteredData.length
      });
    }
  }, [consultations, selectedTab, filterOptions, dataState]);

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

  // 필터 초기화
  const resetFilters = () => {
    setFilterOptions({
      searchTerm: '',
      consultantFilter: '',
      typeFilter: '',
      dateFilter: ''
    });
  };

  // 상담 처리 핸들러
  const handleStartConsultation = () => {
    setIsConsultationDialogOpen(false);
    
    // 실제 구현에서는 상담 페이지로 이동하거나 API 호출로 상태 변경
    console.log('상담 시작:', selectedConsultation);
    
    if (selectedConsultation.status === 'waiting') {
      // 상태를 '상담중'으로 변경
      const updatedConsultations = consultations.map(item => 
        item.id === selectedConsultation.id 
          ? { ...item, status: 'in_progress', updated_at: new Date() }
          : item
      );
      
      setConsultations(updatedConsultations);
    }
  };

  if (isLoading) {
    return <FullLoading />;
  }

  // 상담사 목록 추출
  const consultantOptions = [
    { text: '전체', value: '' },
    ...Array.from(new Set(consultations.map(item => item.consultantName)))
      .filter(Boolean)
      .sort()
      .map(consultant => ({ text: consultant, value: consultant }))
  ];

  // 상담 유형 목록 추출
  const consultTypeOptions = [
    { text: '전체', value: '' },
    ...Array.from(new Set(consultations.map(item => item.consultType)))
      .filter(Boolean)
      .sort()
      .map(type => ({ text: type, value: type }))
  ];

  return (
    <>
      <Card className="card-container">
        <PageHeader hospitalName={selectHospital?.name} pageTitle="상담관리(예시)" />
        <CardBody className="d-flex flex-wrap justify-content-start flex-wrap">
          {selectHospitalIsLinked ? (
            <>
              {/* 상태별 탭 */}
              <TabStrip selected={selectedTab} onSelect={handleTabSelect} className="custom-tabstrip w-full mb-4">
                <TabStripTab title="전체" />
                <TabStripTab title="대기중" />
                <TabStripTab title="상담중" />
                <TabStripTab title="완료" />
              </TabStrip>
              
              {/* 필터 영역 */}
              <div className="filter-bar" style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '16px'
              }}>
                <div className="filter-left" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div className="search-box" style={{ width: '200px' }}>
                    <Input
                      placeholder="환자명, 연락처 검색"
                      value={filterOptions.searchTerm}
                      onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                    />
                  </div>
                  
                  <div className="consultant-filter" style={{ width: '120px' }}>
                    <DropDownList
                      data={consultantOptions}
                      textField="text"
                      dataItemKey="value"
                      value={consultantOptions.find(option => option.value === filterOptions.consultantFilter)}
                      onChange={(e) => handleFilterChange('consultantFilter', e.target.value?.value || '')}
                      placeholder="상담사"
                    />
                  </div>
                  
                  <div className="type-filter" style={{ width: '120px' }}>
                    <DropDownList
                      data={consultTypeOptions}
                      textField="text"
                      dataItemKey="value"
                      value={consultTypeOptions.find(option => option.value === filterOptions.typeFilter)}
                      onChange={(e) => handleFilterChange('typeFilter', e.target.value?.value || '')}
                      placeholder="상담유형"
                    />
                  </div>
                  
                  <Button
                    icon="reset"
                    onClick={resetFilters}
                    title="초기화"
                  >
                    초기화
                  </Button>
                </div>
                
                <div className="stats">
                  <span className="font-bold">전체: </span> {consultations.length}건 | 
                  <span className="font-bold text-yellow-600"> 대기: </span> {consultations.filter(c => c.status === 'waiting').length}건 | 
                  <span className="font-bold text-blue-600"> 상담중: </span> {consultations.filter(c => c.status === 'in_progress').length}건 | 
                  <span className="font-bold text-green-600"> 완료: </span> {consultations.filter(c => c.status === 'completed').length}건
                </div>
              </div>
              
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
                style={{ height: 'calc(100vh - 250px)' }}
              >
                <GridToolbar>
                  <div style={{ padding: '8px 0' }}>
                    총 <strong>{gridData.total}</strong>건의 상담
                  </div>
                </GridToolbar>
                
                <GridColumn field="patientName" title="환자명" width="100px" />
                <GridColumn field="patientPhoneNumber" title="연락처" width="130px" />
                <GridColumn field="consultType" title="상담유형" width="100px" />
                <GridColumn field="lastMessage" title="마지막 메시지" width="300px" cell={MessagePreviewCell} />
                <GridColumn field="created_at" title="접수일시" width="110px" cell={DateCell} />
                <GridColumn field="updated_at" title="최근활동" width="110px" cell={DateCell} />
                <GridColumn field="status" title="상태" width="90px" cell={StatusCell} />
                <GridColumn field="consultantName" title="상담사" width="100px" />
                <GridColumn field="messageCount" title="메시지 수" width="90px" />
                <GridColumn title="첨부" width="60px" cell={AttachmentCell} />
                <GridColumn title="관리" width="120px" cell={ActionCell} />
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
                상담관리 서비스는 해당 의료기관의 소속 의사 및 직원만 이용 가능합니다.<br/>
                소속 등록이 필요하신 경우 관리자에게 문의해주세요.
              </p>
              <Button onClick={() => navigate('/main/hospital')}>의료기관 선택하기</Button>
            </div>
          )}
        </CardBody>
      </Card>

      {/* 상담 시작 다이얼로그 */}
      {isConsultationDialogOpen && (
        <Dialog title="상담 관리" onClose={() => setIsConsultationDialogOpen(false)} width={450}>
          <div style={{ padding: '20px' }} className="consultation-dialog">
            <div style={{ marginBottom: '20px' }}>
              <div className="patient-header">
                <div>
                  <strong className="patient-name">{selectedConsultation.patientName}</strong>
                  <span className="patient-phone">{selectedConsultation.patientPhoneNumber}</span>
                </div>
                <div>
                  <span className={`BadgeSpan ${
                    selectedConsultation.status === 'waiting' ? 'bg-yellow-100 text-yellow-800' :
                    selectedConsultation.status === 'in_progress' ? 'bg-blue-100 text-blue-800' : 
                    'bg-green-100 text-green-800'
                  }`}>
                    {selectedConsultation.status === 'waiting' ? '대기중' :
                     selectedConsultation.status === 'in_progress' ? '상담중' : '완료'}
                  </span>
                </div>
              </div>
              <div style={{ marginBottom: '8px' }}>
                <div className="info-row"><span className="info-label">상담유형:</span> {selectedConsultation.consultType}</div>
                <div className="info-row"><span className="info-label">상담사:</span> {selectedConsultation.consultantName}</div>
                <div className="info-row"><span className="info-label">접수일시:</span> {new Date(selectedConsultation.created_at).toLocaleString('ko-KR')}</div>
                {selectedConsultation.status === 'completed' && selectedConsultation.consultationResult && (
                  <div className="info-row"><span className="info-label">상담결과:</span> {selectedConsultation.consultationResult}</div>
                )}
              </div>
              <div className="message-detail">
                <div className="message-title">마지막 메시지:</div>
                <div className="message-content">{selectedConsultation.lastMessage}</div>
              </div>
            </div>
          </div>
          <div className="k-dialog-actions">
            <Button onClick={() => setIsConsultationDialogOpen(false)}>닫기</Button>
            {selectedConsultation.status !== 'completed' && (
              <Button primary={true} onClick={handleStartConsultation}>
                {selectedConsultation.status === 'waiting' ? '상담 시작하기' : '상담 계속하기'}
              </Button>
            )}
          </div>
        </Dialog>
      )}
    </>
  );
}; 