/**
 * PaymentSchedulePanel
 *-------------------------------------------------------------------------------------------
 * PaymentSchedulePanel 
 * 수납일정 관리
 * 일정의 추가 및 일정 수정 및 삭제 처리
 * 수정 이력 확인
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import { process } from '@progress/kendo-data-query';
 import { parseDate, formatDate} from '@progress/kendo-intl';
 import { useQueryClient } from '@tanstack/react-query';
 import {
   Card,
   CardHeader,
   CardTitle,
   CardBody,
 } from "@progress/kendo-react-layout";
 import { DateCell,NumbericCell,PriceCell } from 'components/Grid/CommandCell';
 import { Button } from '@progress/kendo-react-buttons';
 import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
 import { SvgIcon } from '@progress/kendo-react-common';
 import { calendarIcon } from "@progress/kendo-svg-icons";

 import { MessageDialog } from 'components/common/MessageDialog';
 import { 
   useGet, usePut,useDelete,usePost,
   getFormatDate,
 } from 'libs';
 import { PaymentSchedulePanelHistory } from './PaymentSchedulePanelHistory';

 
 const DATA_ITEM_KEY = "id";
 const INITIAL_SORT = [ { field: "payment_date", dir: "asc"}];


 
 /* 수납일정 리스트 판넬 */
 export const PaymentSchedulePanel = React.memo((props) => {
   const {reportId, width, height} = props;
   const [msg, setMsg] = React.useState({visible:false});
   const [dataList, setDataList] = React.useState([]);
   const queryClient = useQueryClient();
   const [openHistory, setOpenHistory] = React.useState({visible:false});

   const handleSuccess = React.useCallback((title, message) => {
    setMsg({visible: true, title, msg: message, isSuccess: true});
  }, []);

  const handleError = React.useCallback(() => {
    setMsg({visible: true, title: '예상치료 종료 시기 정보 변경', msg: '변경에 실패했습니다'});
  }, []);

   /* 수납 일정 리스트 조회 */
   const { data } = useGet(`/v1/dentist/checkup3-report/report/payment-schedule/${reportId}`,[`getPaymentSchedule`,reportId],0,true,false);
   React.useEffect(() => {
     if(data?.success && data?.data) {      
       const newData = data?.data.map((data) => {
         return {
           ...data,
           payment_date: getFormatDate(data?.payment_date, "yyyy/MM/dd"),
           payment_completed: (data?.payment_completed === 1)? true : false,
           updated: getFormatDate( data?.updated,"yyyy/MM/dd"),
           created:getFormatDate( data?.created,"yyyy/MM/dd"),
         }
       });
       setDataList(newData);
     }   
   }, [data]);
 
   
  /* 수납일정 리스트 추가  */
  const { mutate: insertPaymentSchedule} = usePost([`insertPaymentSchedule`], 
    [], 
    0, 
    React.useCallback((data) => {
      if(data?.success && data?.code === "0000") {
        handleSuccess("수납일정 추가", "수납일정 변경 완료");
        queryClient.invalidateQueries({ queryKey: [`getPaymentSchedule`,reportId] });
      }  
    }, [handleSuccess, queryClient, reportId]),
    handleError
  );
 
  /* 수납일정 리스트 수정  */
  const { mutate: updatePaymentSchedule} = usePut([`updatePaymentSchedule`], 
    [], 
    0, 
    React.useCallback((data) => {
      if(data?.success && data?.code === "0000") {
        handleSuccess("수납일정 수정","수납일정 수정 완료");
        queryClient.invalidateQueries({ queryKey: [`getPaymentSchedule`,reportId] });
      }  
    }, [handleSuccess, queryClient, reportId]),
    handleError
  );
  /* 수납일정 삭제 */
  const { mutate: deletePaymentSchedule} = useDelete([`deletePaymentSchedule`], 
    [], 
    0, 
    React.useCallback((data) => {
      if(data?.success && data?.code === "0000") {
        handleSuccess("수납일정 삭제","수납일정 삭제 완료");
        queryClient.invalidateQueries({ queryKey: [`getPaymentSchedule`,reportId] });
      }  
    }, [handleSuccess, queryClient, reportId]),
    handleError
  );
  

 
  //항목 추가
  const addRecord = () => {	
    let index = dataList.findIndex((record) => record?.id === null);
    if(index > -1) {
      setMsg({visible: true,title:"추가",msg:"이미 추가 작업 항목이 있습니다."});
      return;
    }

    const newRecord = { id:null, payment_date: new Date(), description: "" };
    setDataList([...dataList, newRecord]);
  };


 
  //항목 삭제
  const removeRecord = (dataItem) => {
    if(dataItem?.id === null) {
      setDataList(prev => prev.filter((item) => item.id !== null));
    } else {
      deletePaymentSchedule(`/v1/dentist/checkup3-report/report/payment-schedule/${reportId}/${dataItem?.id}`);
    }
    
  };
 
  //항목 저장
  const saveRecord = (dataItem) => {
    console.log("ㅌㅌㅌㅌ", dataItem);

   if(dataItem?.description !== ""  && dataItem?.treatment_date !== "" ) {
      const body = {
        description: dataItem?.description,
        payment_completed: (dataItem?.payment_completed)? 1 : 0,
        payment_price: dataItem?.payment_price,
        payment_date:  new Date(dataItem?.payment_date)
      }
      if(dataItem?.id === null) {
        //추가
        insertPaymentSchedule({url:`/v1/dentist/checkup3-report/report/payment-schedule/${reportId}`,body:body});
      } else {
        //수정
        updatePaymentSchedule({url:`/v1/dentist/checkup3-report/report/payment-schedule/${reportId}/${dataItem?.id}`,body:body});
      }	
    } else {
      setMsg({visible: true,title:"수납일정 정보 변경",msg:"빈 항목이 있습니다. "});
    }
  }

 
 return (
   <Card className="m-2" style={{width: width}} type="warning">
     <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
     <PaymentSchedulePanelHistory reportId={reportId} data={openHistory}  setData={setOpenHistory} />
     <CardHeader className="trans-card-header">  
       <CardTitle className="d-flex flex-row justify-content-between align-items-center">
         <h5>
         <SvgIcon icon={calendarIcon} themeColor={'primary'} />
         <span className='ml-2'>수납일정</span>
         </h5>
         <div className='d-flex flex-row justify-content-end'>
          <Button type="button" themeColor='primary' fillMode={'outline'} size={'small'} onClick={() => setOpenHistory({visible:true})}> 수정 이력 </Button>
         </div>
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
            { type: "text", field: "payment_date", title: `일정`, width:"160px", editable:true, filterable: false, sortable:false, 
              cells:{
                data:(props) => <DateCell {...props} />
              }
            },
            { type: "text", field: "payment_completed", title: `수납완료`, width:"80px", editable:true, filterable: false, sortable:false, editor:"boolean"},
            { type: "text", field: "description", title: `설명`, width:"100px", editable:true, filterable: false, sortable:true, columnMenu:false},
            { type: "text", field: "payment_price", title: `결제금액`, width:"100px", editable:true, filterable: false, sortable:false, columnMenu:false, 
              cells:{
                data:(props) => <NumbericCell {...props} min={0}/>
              }
            },
            { type: "commandStyle2", field: "", title: ``, width:"130px", editable:false, filterable: false, sortable:false, onlyEdit:false}
          ]}
          gridData={dataList}
          emptyItem={{ id:null, payment_date: getFormatDate( new Date(),"yyyy/MM/dd"), description: "", payment_completed: false, payment_price: 0 }}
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