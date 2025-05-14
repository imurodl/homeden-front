/**
 * TreatmentSchedulePanel
 *-------------------------------------------------------------------------------------------
 * TreatmentSchedulePanel 
 * 치료계획 일정 관리
 * 일정의 추가 및 일정 수정 및 삭제 처리
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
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


const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "treatment_date", dir: "asc"}];


/* 예상치료 종료 시기 리스트 판넬 */
export const TreatmentSchedulePanel = React.memo((props) => {
  const {reportId, width, height} = props;
  const [msg, setMsg] = React.useState({visible:false});
  const [dataList, setDataList] = React.useState([]);
  const queryClient = useQueryClient();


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
  <Card className="m-2" style={{width: width}} type="warning">
    <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
    <CardHeader className="trans-card-header">  
      <CardTitle className="d-flex flex-row justify-content-between align-items-center">
        <h5>
        <SvgIcon icon={calendarDateIcon} themeColor={'primary'} />
        <span className='ml-2'>예상치료 종료 시기</span>
        </h5>
        </CardTitle>
    </CardHeader>
    <CardBody className='pt-0 -flex flex-column w-100'>
    
      <InlineEditGrid 
        dataItemKey={DATA_ITEM_KEY}
        initialSort={INITIAL_SORT}
        width={"auto"}
        isShowToolBar={true}
        totalFilterable={false}
        totalPageable={false}    
        columns={[
          { type: "text", field: "treatment_date", title: `일정`, width:"160px", editable:true, filterable: false, sortable:false, 
            cells:{
              data:(props) => <DateCell {...props} />
            }
          },
          { type: "text", field: "description", title: `설명`, width:"200px", editable:true, filterable: false, sortable:true, columnMenu:false},
          { type: "commandStyle2", field: "", title: ``, width:"130px", editable:false, filterable: false, sortable:false, onlyEdit:false}
        ]}
        gridData={dataList}
        emptyItem={{ id:null, treatment_date: getFormatDate( new Date(),"yyyy/MM/dd"), description: "" }}
        addButtonName={`일정 추가`}
        buttonSize={'small'}
        onInsert={saveRecord}
        onUpdate={saveRecord}
        onDelete={removeRecord}
      />          
    </CardBody>
  </Card>
  );
});