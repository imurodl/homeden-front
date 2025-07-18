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
import { OrthodonticDiaryDialog } from 'components/orthodontic/OrthodonticDiaryDialog';
import { 
  useGet, usePut,
  useSelectHospitalStore,
  useSelectHospitalIsLinkedStore,
  FullLoading,
  getFormatDate,
  BadgeSpan,
  convertKoreanPrice,
  useLoginInfoStore,
  updateDocument
} from 'libs';

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "created", dir: "desc"}]; //등록일 최신순으로 정렬
const INITIAL_DATA_STATE = {
	sort: INITIAL_SORT,
	take: 10,
	skip: 0,
};

// 교정일기 상태 정의 (영어 -> 한글 매핑)
const STATUS_DEF = {
  'requested': '신청',
  'draft': '진행',
  'completed': '완료',
  'refund': '환불'
}

// 상담동의 상태 정의
const agreeStatusDef = {
  0: '미동의',
  1: '부분동의',
  2: '전체동의'
};

// 상태 변환 헬퍼 함수
const getKoreanStatus = (englishStatus) => {
  return STATUS_DEF[englishStatus] || englishStatus;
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
      case '신청':
        return { 
          backgroundColor: '#e8f5e9', 
          color: '#388e3c',
          boxShadow: '0 2px 4px rgba(56, 142, 60, 0.15)',
          border: '1px solid #c8e6c9'
        };
      case '진행':
        return { 
          backgroundColor: '#e3f2fd', 
          color: '#1976d2',
          boxShadow: '0 2px 4px rgba(25, 118, 210, 0.15)',
          border: '1px solid #bbdefb'
        };
      case '완료':
        return { 
          backgroundColor: '#f5f5f5', 
          color: '#5a5a5a',
          boxShadow: '0 2px 4px rgba(90, 90, 90, 0.1)',
          border: '1px solid #e0e0e0'
        };
      case '환불':
        return { 
          backgroundColor: '#fee2e2', 
          color: '#dc2626',
          boxShadow: '0 2px 4px rgba(220, 38, 38, 0.15)',
          border: '1px solid #fecaca'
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
     <BadgeSpan colorStyle={getBadgeStyle(dataItem?.status)} text={dataItem?.status || '-'} />
    </td>
  );
};

/* 상태 표시 Component - 카드뷰 전용 */
const StatusCustomCell = props => {
  const {dataItem} = props;
  const getBadgeStyle = (status) => {
    switch(status) {
      case '신청':
        return { 
          backgroundColor: '#e8f5e9', 
          color: '#388e3c',
          boxShadow: '0 2px 4px rgba(56, 142, 60, 0.15)',
          border: '1px solid #c8e6c9'
        };
      case '진행':
        return { 
          backgroundColor: '#e3f2fd', 
          color: '#1976d2',
          boxShadow: '0 2px 4px rgba(25, 118, 210, 0.15)',
          border: '1px solid #bbdefb'
        };
      case '완료':
        return { 
          backgroundColor: '#f5f5f5', 
          color: '#5a5a5a',
          boxShadow: '0 2px 4px rgba(90, 90, 90, 0.1)',
          border: '1px solid #e0e0e0'
        };
      case '환불':
        return { 
          backgroundColor: '#fee2e2', 
          color: '#dc2626',
          boxShadow: '0 2px 4px rgba(220, 38, 38, 0.15)',
          border: '1px solid #fecaca'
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
    <BadgeSpan colorStyle={getBadgeStyle(dataItem?.status)} text={dataItem?.status || '-'} />
  );
};

// 상태별 테두리 색상 가져오기 함수
const getStatusBorderColor = (status) => {
  switch(status) {
    case '신청':
      return '#388e3c'; // 신청 상태의 텍스트 색상과 동일
    case '진행':
      return '#1976d2'; // 진행 상태의 텍스트 색상과 동일
    case '완료':
      return '#5a5a5a'; // 완료 상태의 텍스트 색상과 동일
    case '환불':
      return '#dc2626'; // 환불 상태의 텍스트 색상과 동일
    default:
      return '#e5e7eb';
  }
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

// 필터 컴포넌트
const FilterPanel = ({ filters, setFilters, data }) => {
  // 동적으로 재료 옵션 생성 - 모든 고유한 재료를 추출
  const extractUniqueMaterials = () => {
    const materialsSet = new Set();
    if (data?.data?.content) {
      data.data.content.forEach(item => {
        if (item.treatment_material_names && Array.isArray(item.treatment_material_names)) {
          item.treatment_material_names.forEach(material => {
            materialsSet.add(material);
          });
        }
      });
    }
    const sortedMaterials = Array.from(materialsSet).sort();
    return [
      { text: '재료 선택', value: '', disabled: true },
      ...sortedMaterials.map(material => ({ text: material, value: material }))
    ];
  };
  
  const materialOptions = extractUniqueMaterials();
  
  // 필터 변경 처리 (즉시 적용)
  const handleFilterChange = (field, value) => {
    setFilters({ ...filters, [field]: value });
  };
  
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
              onChange={(e) => handleFilterChange('patientName', e.target.value)}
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
          
          {/* 상태 필터 */}
          <DropDownList 
            data={[
              { text: '상태 선택', value: '', disabled: true },
              { text: '신청', value: '신청' },
              { text: '진행', value: '진행' },
              { text: '완료', value: '완료' },
              { text: '환불', value: '환불' }
            ]} 
            textField="text"
            dataItemKey="value"
            itemRender={(li, itemProps) => {
              const itemChildren = <span>{itemProps.dataItem.text}</span>;
              return React.cloneElement(li, li.props, itemChildren);
            }}
            value={filters.status ? { text: filters.status, value: filters.status } : { text: '상태 선택', value: '' }}
            onChange={(e) => {
              if (e.target.value && e.target.value.value !== '') {
                handleFilterChange('status', e.target.value.value);
              }
            }}
            style={{ 
              height: '36px',
              width: '150px',
              fontSize: '13px',
              flexShrink: 0
            }}
          />
          
          {/* 재료 필터 */}
          <DropDownList 
            data={materialOptions} 
            textField="text"
            dataItemKey="value"
            itemRender={(li, itemProps) => {
              const itemChildren = <span>{itemProps.dataItem.text}</span>;
              return React.cloneElement(li, li.props, itemChildren);
            }}
            value={filters.material ? materialOptions.find(m => m.value === filters.material) : materialOptions[0]}
            onChange={(e) => {
              if (e.target.value && e.target.value.value !== '') {
                handleFilterChange('material', e.target.value.value);
              }
            }}
            style={{ 
              height: '36px',
              width: '180px',
              fontSize: '13px',
              flexShrink: 0
            }}
          />
          
          {/* 초기화 버튼 */}
          <Button
            onClick={() => setFilters({ patientName: '', status: '', material: '' })}
            themeColor="base"
            fillMode="flat"
            style={{ 
              height: '36px',
              padding: '0 16px',
              fontSize: '13px',
              fontWeight: '500',
              color: '#6b7280',
              backgroundColor: 'transparent',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <span style={{ fontSize: '12px' }}>↻</span> 초기화
          </Button>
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
    material: ''
  });
  
  // 카드 확장 상태
  const [expandedPatientId, setExpandedPatientId] = React.useState(null);
  
  // 페이지네이션 상태
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 10;
  
  // 모달 상태
  const [showCreateDialog, setShowCreateDialog] = React.useState(false);
  const [selectedPatient, setSelectedPatient] = React.useState(null);

  /* 교정일기 데이터 조회 */
  const { data, isLoading, refetch } = useGet(
    selectHospital?.id ? `/v1/member/ortho-diary/hospital/${selectHospital.id}` : null,
    [`orthodonticDiaryList`, selectHospital?.id],
    0,
    !!selectHospital?.id,
    false
  );
  
  /* 교정일기 정보 업데이트 mutation */
  const { mutate: updateOrthodonticDiary, isLoading: isSaving } = usePut(
    ['updateOrthodonticDiaryInfo'],
    [],
    0,
    (response) => {
      // Check if the response indicates an error
      if (response?.code !== '0000' && response?.code !== 'success') {
        // API returned an error
        setMsg({
          visible: true,
          title: '오류',
          msg: response?.message || '교정일기 생성에 실패했습니다.'
        });
        return;
      }
      
      // Success: close dialog, show message, refresh list
      setShowCreateDialog(false);
      setSelectedPatient(null);
      setMsg({
        visible: true,
        title: '성공',
        msg: '교정일기가 성공적으로 생성되었습니다.',
        isSuccess: true
      });
      refetch(); // Refresh the list
    },
    (error) => {
      // Error handling
      setMsg({
        visible: true,
        title: '오류',
        msg: '교정일기 생성에 실패했습니다.'
      });
    }
  );
  
  // Log API response (optional - remove in production)
  React.useEffect(() => {
    if (data && !data.success) {
      console.error('교정일기 API 오류:', data.message);
    }
  }, [data]);

  const gridDatas = React.useMemo(() => {
    // Check if API call was successful
    if (data?.success && data?.data?.content) {
      let filteredData = data.data.content.map((data) => {
        return {
          ...data,
          id: data.ortho_diary_id,
          status: STATUS_DEF[data.status] || data.status, // 영어 상태를 한글로 변환
          patient_birthday: data.patient_birthday, // 환자 생년월일 포함
          child_birthday: data.child_birthday, // 자녀 생년월일 포함
          start_date_formatted: data.start_date ? getFormatDate(data.start_date, "yyyy/MM/dd") : '-',
          finish_date_formatted: data.finish_date ? getFormatDate(data.finish_date, "yyyy/MM/dd") : '-',
          expected_finish_date_formatted: data.expected_finish_date ? getFormatDate(data.expected_finish_date, "yyyy/MM/dd") : '-',
          total_price_formatted: data.total_price ? convertKoreanPrice(data.total_price) : '-',
          expected_price_formatted: data.expected_price_per_month ? convertKoreanPrice(data.expected_price_per_month) : '-',
          remaining_price_formatted: data.remaining_price !== null ? convertKoreanPrice(data.remaining_price) : '-',
          created: new Date().toISOString() // 임시로 현재 날짜 사용
        };
      });
    
    // 필터 적용
    filteredData = filteredData.filter(item => {
      // 환자명 필터 (환자명과 자녀이름 모두 검색)
      if(filters.patientName) {
        const searchTerm = filters.patientName.toLowerCase();
        const patientMatch = item.patient_name && item.patient_name.toLowerCase().includes(searchTerm);
        const childMatch = item.child_name && item.child_name.toLowerCase().includes(searchTerm);
        if(!patientMatch && !childMatch) {
          return false;
        }
      }
      
      // 상태 필터
      if(filters.status && item.status !== filters.status) {
        return false;
      }
      
      // 재료 필터
      if(filters.material && !item.treatment_material_names.includes(filters.material)) {
        return false;
      }
      
      return true;
    });
    
      // 시작일 기준 정렬 (최신순)
      filteredData.sort((a, b) => {
        const dateA = new Date(a.start_date || '1970-01-01');
        const dateB = new Date(b.start_date || '1970-01-01');
        return dateB - dateA;
      });
      
      return filteredData;
    }
    return [];
  }, [data, filters]);

  // 페이지네이션을 위한 데이터 계산
  const paginatedData = React.useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return gridDatas.slice(startIndex, endIndex);
  }, [gridDatas, currentPage, itemsPerPage]);
  
  const totalPages = data?.data?.totalPages || Math.ceil(gridDatas.length / itemsPerPage);
  
  // 페이지 변경 핸들러
  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  // 수첩 생성 모달 열기
  const handleOpenCreateDialog = (patient) => {
    setSelectedPatient(patient);
    setShowCreateDialog(true);
  };
  
  // 수첩 생성 저장 핸들러
  const handleSaveOrthodonticDiary = async (formData) => {
    try {
      // Get orthodontic diary ID from selected patient
      const orthoDiaryId = selectedPatient?.ortho_diary_id || selectedPatient?.id;
      
      if (!orthoDiaryId) {
        setMsg({
          visible: true,
          title: '오류',
          msg: '교정일기 ID를 찾을 수 없습니다.'
        });
        return;
      }
      
      // Upload files to S3 and get file IDs
      const filesData = [];
      
      for (const fileItem of formData.attachedFiles || []) {
        try {
          // Upload file to S3
          const fileId = await updateDocument(
            fileItem.file, 
            fileItem.name, 
            "public/orthodontic/documents",
            (error) => {
              console.error('File upload error:', error);
            }
          );
          
          if (fileId) {
            // Add file data with the same structure as smart checkup
            filesData.push({
              title: fileItem.name.replace(/\.[^/.]+$/, ""), // Remove file extension for title
              file: {
                file_id: fileId,
                filename: fileItem.name
              }
            });
          }
        } catch (error) {
          console.error('Failed to upload file:', fileItem.name, error);
        }
      }
      
      // Transform dialog data to API format
      const requestData = {
        // Basic Information
        start_date: formData.treatmentStartDate ? 
          new Date(formData.treatmentStartDate).toISOString().split('T')[0] : 
          new Date().toISOString().split('T')[0], // Default to today if not set
        treatment_duration_months: formData.expectedMonths || 24,
        expected_price_per_month: formData.monthlyPayment || 0,
        precautions: formData.notice || "",
        // Send files as JSON string through warranty field
        warranty: filesData.length > 0 ? JSON.stringify(filesData) : "",
        
        // Cost Items Array - Combine all cost-related items
        ortho_diary_cost_items: [
          // Estimates (positive amounts)
          ...(formData.estimates || []).map(item => ({
            label: item.name,  // Changed from item_name to label
            amount: item.cost,
            type: "ESTIMATE"   // Changed from item_type to type, removed is_discount
          })),
          // Discounts (marked as discount)
          ...(formData.discounts || []).map(item => ({
            label: item.name,  // Changed from item_name to label
            amount: item.cost,
            type: "DISCOUNT"   // Changed from item_type to type
          })),
          // Prepaid amount if exists
          ...(formData.prepaidAmount > 0 ? [{
            label: "기수납금액",
            amount: formData.prepaidAmount,
            type: "PREPAID"
          }] : [])
        ],
        
        // Treatment Material IDs - Send codes as the IDs
        treatment_item_codes: (formData.materialsUsed || [])
          .filter(material => material.code) // Only include items with valid codes
          .map(material => material.code) // Send only the code strings
      };
      
      // Call the API
      updateOrthodonticDiary({
        url: `/v1/member/ortho-diary/${orthoDiaryId}/info`,
        body: requestData
      });
    } catch (error) {
      setMsg({
        visible: true,
        title: '오류',
        msg: '교정일기 생성에 실패했습니다.'
      });
    }
  };
  
  /* 작업수행 Cell */
  const CommandCell = props => {
    const { dataItem } = props;
    const navigate = useNavigate();

    /* 수첩 보기 페이지 이동 */
    const goOrthodonticDiaryView = () => {
      navigate(`/main/orthodontic-diary-dashboard/${dataItem?.id}`);
    }

    return (
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        {dataItem?.status === '신청' && (
          <Button 
            onClick={() => handleOpenCreateDialog(dataItem)} 
            themeColor="success"
            size="medium"
            style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '14px',
              padding: '8px 16px'
            }}
          >
            <span>📔</span> 수첩 생성
          </Button>
        )}
        {(dataItem?.status === '진행' || dataItem?.status === '완료' || dataItem?.status === '환불') && (
          <Button 
            onClick={goOrthodonticDiaryView} 
            themeColor="info"
            size="medium"
            style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '14px',
              padding: '8px 16px'
            }}
          >
            <span>📔</span> 수첩 보기
          </Button>
        )}
      </div>
    );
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
                      {data?.data?.totalElements || 0}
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
                    <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>신청</p>
                    <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                      {gridDatas.filter(p => p.status === '신청').length}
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
                    <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>진행</p>
                    <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                      {gridDatas.filter(p => p.status === '진행').length}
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
                    <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.8)', marginBottom: '8px', fontWeight: '500' }}>완료</p>
                    <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                      {gridDatas.filter(p => p.status === '완료').length}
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
            data={data}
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
                  }}>{data?.data?.totalElements || gridDatas.length}명</span>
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
                          borderLeft: `4px solid ${getStatusBorderColor(patient.status)}`,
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
                            flexWrap: 'nowrap',
                            gap: '20px',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                            overflow: 'hidden'
                          }}>
                            {/* 환자 기본 정보 */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: '200px' }}>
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
                                  margin: 0,
                                  lineHeight: '24px'
                                }}>
                                  {patient.patient_name}
                                </h3>
                                <p style={{ fontSize: '14px', color: '#6b7280', margin: 0, lineHeight: '20px' }}>
                                  {patient.child_name ? `자녀: ${patient.child_name}` : ''}
                                </p>
                              </div>
                            </div>

                            {/* 생년월일 */}
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '100px' }}>
                              <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0', lineHeight: '18px' }}>생년월일</p>
                              <p style={{ fontSize: '15px', color: '#374151', fontWeight: '500', margin: 0, lineHeight: '22px' }}>
                                {(() => {
                                  let birthdayToDisplay = null;
                                  
                                  if (patient.child_name && patient.child_birthday) {
                                    birthdayToDisplay = patient.child_birthday;
                                  } else if (patient.patient_birthday) {
                                    birthdayToDisplay = patient.patient_birthday;
                                  }
                                  
                                  if (birthdayToDisplay) {
                                    // Handle date-only format (yyyy-MM-dd)
                                    if (birthdayToDisplay.length === 10) {
                                      return birthdayToDisplay.replace(/-/g, '.');
                                    } else {
                                      // Handle full datetime format
                                      return getFormatDate(birthdayToDisplay, "yyyy.MM.dd");
                                    }
                                  }
                                  
                                  return '-';
                                })()}
                              </p>
                            </div>

                            {/* 상태 */}
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '80px' }}>
                              <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0', lineHeight: '18px' }}>상태</p>
                              <StatusCustomCell dataItem={patient} />
                            </div>

                            {/* 금액 정보 */}
                            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                              <div style={{ width: '100px' }}>
                                <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0', lineHeight: '18px' }}>총 비용</p>
                                <p style={{ fontSize: '16px', color: '#374151', fontWeight: '600', margin: 0, lineHeight: '22px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {patient.total_price_formatted}
                                </p>
                              </div>
                              <div style={{ width: '100px' }}>
                                <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0', lineHeight: '18px' }}>예상월비</p>
                                <p style={{ fontSize: '16px', color: '#1e40af', fontWeight: '700', margin: 0, lineHeight: '22px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {patient.expected_price_formatted}
                                </p>
                              </div>
                              <div style={{ width: '100px' }}>
                                <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0', lineHeight: '18px' }}>남은 금액</p>
                                <p style={{ fontSize: '16px', color: patient.remaining_price > 0 ? '#dc2626' : '#059669', fontWeight: '600', margin: 0, lineHeight: '22px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {patient.remaining_price_formatted}
                                </p>
                              </div>
                            </div>

                            {/* 재료 정보 */}
                            <div style={{ minWidth: '150px' }}>
                              <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0', lineHeight: '18px' }}>재료</p>
                              <div style={{ fontSize: '14px', color: '#374151' }}>
                                {(() => {
                                  const materials = patient.treatment_material_names;
                                  if (!materials || materials.length === 0) return '-';
                                  if (materials.length === 1) return materials[0];
                                  if (materials.length === 2) return `${materials[0]}, ${materials[1]}`;
                                  return `${materials[0]} 외 ${materials.length - 1}개`;
                                })()}
                              </div>
                            </div>

                            {/* 액션 버튼 */}
                            <div style={{ flexShrink: 0 }}>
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
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                                <div>
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>치료 시작일</p>
                                  <p style={{ fontSize: '14px', color: '#374151' }}>
                                    {patient.start_date ? patient.start_date.replace(/-/g, '.') : '-'}
                                  </p>
                                </div>
                                <div>
                                  <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '4px' }}>치료 종료 예정일</p>
                                  <p style={{ fontSize: '14px', color: '#374151' }}>
                                    {patient.finish_date ? patient.finish_date.replace(/-/g, '.') : '-'}
                                  </p>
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
                <div style={{ textAlign: 'center', padding: '60px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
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
      
      {/* 교정일기 생성 모달 */}
      {showCreateDialog && (
        <OrthodonticDiaryDialog
          isOpen={showCreateDialog}
          onClose={() => {
            setShowCreateDialog(false);
            setSelectedPatient(null);
          }}
          mode="create"
          diaryData={selectedPatient}
          onSave={handleSaveOrthodonticDiary}
          isSaving={isSaving}
        />
      )}
      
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

export default OrthodonticDiary;