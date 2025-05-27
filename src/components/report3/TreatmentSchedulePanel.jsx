/**
 * TreatmentSchedulePanel
 *-------------------------------------------------------------------------------------------
 * TreatmentSchedulePanel 
 * 치료계획 일정 관리
 * 일정의 추가 및 일정 수정 및 삭제 처리
 *-------------------------------------------------------------------------------------------
 */
import React, { useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody
} from "@progress/kendo-react-layout";
import { DateCell } from 'components/Grid/CommandCell';
import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { SvgIcon } from '@progress/kendo-react-common';
import { calendarDateIcon } from "@progress/kendo-svg-icons";
import { MessageDialog } from 'components/common/MessageDialog';
import { 
  useGet, usePut,useDelete,usePost,
  getFormatDate,
} from 'libs';
import { Button } from '@progress/kendo-react-buttons';


const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "treatment_date", dir: "asc"}];

// 날짜 입력을 위한 커스텀 셀 (달력 아이콘 왼쪽 배치)
const SimpleDateCell = (props) => {
  const value = props?.dataItem[props?.field];
  const inputRef = React.useRef(null);
  
  const handleChange = (event) => {
    const makeEvent = {dataItem:props?.dataItem, field:props?.field, value: event.target.value};
    props?.onChange(makeEvent);
  }
  
  const handleIconClick = () => {
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.showPicker && inputRef.current.showPicker();
    }
  }
  
  return (
    <td {...props.tdProps}>
      {(props?.dataItem?.inEdit) ? (
        <div className="date-input-container">
          <SvgIcon 
            icon={calendarDateIcon} 
            className="date-icon" 
            onClick={handleIconClick}
            title="날짜 선택"
          />
          <input 
            ref={inputRef}
            type="date" 
            className="k-input k-textbox date-input" 
            value={value ? value.replace(/\//g, '-') : ''} 
            onChange={handleChange}
          />
        </div>
      ) : (
        <span>{value}</span>
      )}
    </td>
  );
};

// 설명란을 위한 커스텀 셀 (세로 길이 조절)
const DescriptionInputCell = (props) => {
  const value = props?.dataItem[props?.field];
  
  const handleChange = (event) => {
    const makeEvent = {dataItem:props?.dataItem, field:props?.field, value: event.target.value};
    props?.onChange(makeEvent);
  }
  
  return (
    <td {...props.tdProps}>
      {(props?.dataItem?.inEdit) ? (
        <input 
          type="text" 
          className="k-input k-textbox description-input" 
          value={value || ''} 
          onChange={handleChange}
          style={{width: '100%', height: '26px'}}
        />
      ) : (
        <div className="description-cell-content">
          {value}
        </div>
      )}
    </td>
  );
};

/* 예상치료 종료 시기 리스트 판넬 */
export const TreatmentSchedulePanel = React.memo((props) => {
  const {reportId, width, height} = props;
  const [msg, setMsg] = React.useState({visible:false});
  const [dataList, setDataList] = React.useState([]);
  const queryClient = useQueryClient();
  const gridRef = useRef(null);


  const handleSuccess = React.useCallback((title, message) => {
    setMsg({visible: true, title, msg: message, isSuccess: true});
  }, []);

  const handleError = React.useCallback(() => {
    setMsg({visible: true, title: '예상치료 종료 시기 정보 변경', msg: '변경에 실패했습니다'});
  }, []);

  /* 예상치료 종료 시기 리스트 조회 */
  const { data } = useGet(`/v1/dentist/checkup3-report/report/treatment-schedule/${reportId}`,[`getExpectSchedule`,reportId],0,true,false);
  React.useEffect(() => {
    if(data?.success && data?.data) {      
      const newData = data?.data.map((data) => ({
        ...data,
        treatment_date: getFormatDate(data?.treatment_date, "yyyy/MM/dd"),
        updated: getFormatDate(data?.updated, "yyyy/MM/dd"),
        created: getFormatDate(data?.created, "yyyy/MM/dd"),
      }));
      setDataList(newData);
    }   
  }, [data]);

  
 /* 예상치료 종료 시기 리스트 추가  */
 const { mutate: insertExpectSchedule } = usePost(
  [`insertExpectSchedule`], 
  [], 
  0,
  React.useCallback((data) => {
    if(data?.success && data?.code === "0000") {
      handleSuccess("예상치료 종료 일정 추가", "예상치료 종료 일정 추가 완료");
      queryClient.invalidateQueries({ queryKey: [`getExpectSchedule`,reportId] });
    }  
  }, [handleSuccess, queryClient, reportId]),
  handleError
);

/* 예상치료 종료 시기 리스트 수정  */
const { mutate: updateExpectSchedule} = usePut([`updateExpectSchedule`],
   [], 
   0, 
  React.useCallback((data) => {
    if(data?.success && data?.code === "0000") {
      handleSuccess("예상치료 종료 일정 수정", "예상치료 종료 일정 수정 완료");
      queryClient.invalidateQueries({ queryKey: [`getExpectSchedule`,reportId] }); //요청 리스트 무효화하고 다시 조회   
    }  
  }, [handleSuccess, queryClient, reportId]),
  handleError
);

/* 예상치료 종료 시기 삭제 */
const { mutate: deleteExpectSchedule} = useDelete([`deleteExpectSchedule`], 
  [], 
  0, 
  React.useCallback((data) => {
    if(data?.success && data?.code === "0000") {
      handleSuccess("예상치료 종료 일정 삭제", "예상치료 종료 일정 삭제 완료");
      queryClient.invalidateQueries({ queryKey: [`getExpectSchedule`,reportId] }); //요청 리스트 무효화하고 다시 조회   
    }  
  }, [handleSuccess, queryClient, reportId]),
  handleError
);
 
//항목 삭제
const removeRecord = React.useCallback((dataItem) => {
  if(dataItem?.id === null) {
    setDataList(prev => prev.filter((item) => item.id !== null));
  } else {
    deleteExpectSchedule(`/v1/dentist/checkup3-report/report/treatment-schedule/${reportId}/${dataItem?.id}`);
  }
}, [deleteExpectSchedule, reportId]);

//항목 저장
const saveRecord = React.useCallback((dataItem) => {
  if(dataItem?.description && dataItem?.treatment_date) {
    const body = {
      description: dataItem?.description,
      treatment_date: new Date(dataItem?.treatment_date)
    }
 
    if(dataItem?.id === null) {
      insertExpectSchedule({url:`/v1/dentist/checkup3-report/report/treatment-schedule/${reportId}`,body:body});
    } else {
      updateExpectSchedule({url:`/v1/dentist/checkup3-report/report/treatment-schedule/${reportId}/${dataItem?.id}`,body:body});
    }
  } else {
    setMsg({visible: true, title:"예상치료 종료 시기 정보 변경", msg:"설명과 일정을 입력해주세요."});
  }
}, [insertExpectSchedule, updateExpectSchedule, reportId]);

return (
  <Card className="m-2" style={{width: width}}>
    <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
    <CardHeader className="panel-header p-3" 
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#f8f9fa',
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
            borderRadius: '8px 8px 0 0',
            height: '64px'
          }}
      >  
      <div className="header-title-container">
        <h4 className="header-title">예상치료 종료 시기</h4>
        <div className="header-divider"></div>
        <div className="header-subtitle">치료 일정 관리</div>
        <SvgIcon icon={calendarDateIcon} className="header-icon" style={{marginLeft: '8px'}} />
      </div>
      <div className='ml-auto'>
        <Button type="button" themeColor='primary' fillMode={'outline'} size={'small'} onClick={() => gridRef.current && gridRef.current.addNew()}>일정 추가</Button>
      </div>
    </CardHeader>
    <CardBody className='pt-0 d-flex flex-column w-100'>
    
      <InlineEditGrid 
        ref={gridRef}
        dataItemKey={DATA_ITEM_KEY}
        initialSort={INITIAL_SORT}
        width={"100%"}
        isShowToolBar={false}
        totalFilterable={false}
        totalPageable={false}    
        columns={[
          { type: "text", field: "treatment_date", title: `일정`, width:"140px", editable:true, filterable: false, sortable:false, 
            cells:{
              data:(props) => <SimpleDateCell {...props} />
            }
          },
          { type: "text", field: "description", title: `설명`, width:"220px", editable:true, filterable: false, sortable:true, columnMenu:false,
            cells:{
              data:(props) => <DescriptionInputCell {...props} />
            }
          },
          { type: "commandStyle2", field: "", title: ``, width:"90px", editable:false, filterable: false, sortable:false, onlyEdit:false}
        ]}
        gridData={dataList}
        emptyItem={{ id:null, treatment_date: getFormatDate( new Date(),"yyyy/MM/dd"), description: "" }}
        addButtonName={`일정 추가`}
        buttonSize={'small'}
        onInsert={saveRecord}
        onUpdate={saveRecord}
        onDelete={removeRecord}
        customClassName={"treatment-schedule-grid"}
        noRecords={() => (
          <div className="empty-schedule-container">
            <div className="empty-icon">
              <SvgIcon icon={calendarDateIcon} />
            </div>
            <div className="empty-text">등록된 일정이 없습니다</div>
            <Button 
              themeColor='primary' 
              fillMode={'outline'} 
              size='small' 
              className="empty-add-button"
              onClick={() => gridRef.current && gridRef.current.addNew()}
            >
              일정 추가하기
            </Button>
          </div>
        )}
      />          
    </CardBody>

    <style>
      {`
        .header-title-container {
          display: flex;
          align-items: center;
          height: 100%;
        }
        .header-title {
          font-weight: 600;
          color: #333;
          margin: 0;
          font-size: 18px;
          letter-spacing: -0.01em;
        }
        .header-divider {
          width: 1px;
          height: 24px;
          background-color: #ddd;
          margin: 0 12px;
        }
        .header-subtitle {
          color: #666;
          font-size: 14px;
          font-weight: 400;
        }
        .header-icon {
          color: var(--kendo-color-primary);
        }
        
        /* 그리드 표 스타일 개선 */
        .treatment-schedule-grid.k-grid {
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0,0,0,0.02);
        }
        
        .treatment-schedule-grid.k-grid .k-table-th {
          background-color: #f5f7f9;
          font-weight: 600;
          color: #333;
          padding: 8px 6px;
          border-bottom: 1px solid #e2e8f0;
          height: 36px;
          font-size: 13px;
        }
        
        .treatment-schedule-grid.k-grid tbody tr {
          transition: background-color 0.2s ease;
        }
        
        .treatment-schedule-grid.k-grid tbody tr:hover {
          background-color: #f8f9fa;
        }
        
        .treatment-schedule-grid.k-grid td {
          padding: 6px;
          vertical-align: middle;
          border-color: #edf2f7;
          height: 36px;
          font-size: 13px;
        }
        
        .treatment-schedule-grid.k-grid .k-button {
          border-radius: 4px;
          transition: all 0.2s;
          padding: 3px 6px;
          font-size: 12px;
          line-height: 1.2;
        }
        
        .treatment-schedule-grid.k-grid .k-button:hover {
          transform: translateY(-1px);
          box-shadow: 0 1px 2px rgba(0,0,0,0.1);
        }
        
        /* 편집/삭제 버튼 스타일 개선 */
        .treatment-schedule-grid.k-grid .k-command-cell .k-button {
          margin: 0 1px;
          min-width: 32px;
          height: 24px;
          padding: 2px 6px;
          font-size: 11px;
          line-height: 1.2;
          border-radius: 3px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        
        .treatment-schedule-grid.k-grid .k-command-cell {
          text-align: center !important;
          white-space: nowrap;
          padding: 6px 4px !important;
          vertical-align: middle;
        }
        
        .treatment-schedule-grid.k-grid .k-command-cell .btn-actions-container {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 2px;
          height: 100%;
        }
        
        .treatment-schedule-grid.k-grid .k-command-cell .edit-btn,
        .treatment-schedule-grid.k-grid .k-command-cell .delete-btn,
        .treatment-schedule-grid.k-grid .k-command-cell .cancel-btn,
        .treatment-schedule-grid.k-grid .k-command-cell .save-btn {
          min-width: 32px;
          height: 24px;
          padding: 2px 6px;
          font-size: 11px;
          line-height: 1.2;
          border-radius: 3px;
          margin: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
        }
        
        /* 입력 필드 개선 */
        .treatment-schedule-grid.k-grid input, 
        .treatment-schedule-grid.k-grid .k-input, 
        .treatment-schedule-grid.k-grid .k-dropdown {
          border-radius: 4px;
          border-color: #e2e8f0;
          height: 26px;
          min-height: 26px;
          padding: 0 6px;
          font-size: 13px;
          box-shadow: 0 1px 2px rgba(0,0,0,0.02);
        }

        /* 설명 셀 스타일 - 말줄임표 적용 */
        .description-cell-content {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 100%;
          display: block;
        }
        
        /* 모든 셀의 높이 통일 */
        .treatment-schedule-grid.k-grid tr {
          height: 36px;
        }
        
        .treatment-schedule-grid.k-grid tr.k-grid-edit-row {
          height: 36px;
        }
        
        /* 빈 상태 스타일 추가 */
        .empty-schedule-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 30px 0;
          background-color: #f8fafc;
          border-radius: 8px;
        }
        
        .empty-icon {
          width: 50px;
          height: 50px;
          background-color: #fff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
        }
        
        .empty-icon svg {
          color: var(--kendo-color-primary);
          width: 24px;
          height: 24px;
          opacity: 0.8;
        }
        
        .empty-text {
          font-size: 14px;
          color: #718096;
          margin-bottom: 16px;
        }
        
        .empty-add-button {
          padding: 6px 12px;
          font-size: 13px;
        }
        
        /* 날짜 입력 컨테이너 스타일 */
        .date-input-container {
          display: flex;
          align-items: center;
          width: 100%;
          position: relative;
          background-color: white;
          border: 1px solid #e2e8f0;
          border-radius: 4px;
          padding: 0 6px;
          height: 26px;
        }
        
        .date-icon {
          color: var(--kendo-color-primary);
          width: 14px;
          height: 14px;
          margin-right: 6px;
          flex-shrink: 0;
          cursor: pointer;
        }
        
        .date-input {
          border: none !important;
          background: transparent !important;
          padding: 0 !important;
          margin: 0 !important;
          width: 100% !important;
          height: 100% !important;
          box-shadow: none !important;
          outline: none !important;
        }
        
        .date-input::-webkit-calendar-picker-indicator {
          display: none;
        }
        
        .date-input-container:hover {
          border-color: var(--kendo-color-primary);
        }
        
        .date-input-container:focus-within {
          border-color: var(--kendo-color-primary);
          box-shadow: 0 0 0 2px rgba(0, 115, 255, 0.1);
        }
      `}
    </style>
  </Card>
  );
});