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
 import { Button } from '@progress/kendo-react-buttons';
 import {
   Grid,
   GridColumn as Column,
 } from '@progress/kendo-react-grid';

 import { SvgIcon } from '@progress/kendo-react-common';
 import { 
   minusOutlineIcon,
   checkOutlineIcon,
   calendarIcon
 } from "@progress/kendo-svg-icons";

 import { MessageDialog } from 'components/common/MessageDialog';
 import { 
   useGet, usePut,useDelete,usePost,
   getFormatDate,
 } from 'libs';
 import { DatePicker } from '@progress/kendo-react-dateinputs';
 import { PaymentSchedulePanelHistory } from './PaymentSchedulePanelHistory';

 
 const DATA_ITEM_KEY = "id";
 const INITIAL_SORT = [ { field: "payment_date", dir: "asc"}];
 
 /* 커맨드 셀 컴포넌트 */
 export const CommandCell = (props) => {	
   const { dataItem, remove, save } = props;
   const onRemoveData = () => {
     remove(dataItem);
   };
   const onSaveData = () => {
     save(dataItem);
   }
   return (
     <td className="p-0 d-flex flex-row justify-content-start">
       <Button
           className="px-0"
           size={'large'}
           svgIcon={checkOutlineIcon}
           type="button"
           fillMode={'clear'}
           themeColor={'primary'}
           onClick={onSaveData}
         />
         <Button
           className="px-0"
           size={'x-large'}
           svgIcon={minusOutlineIcon}
           type="button"
           fillMode={'clear'}
           themeColor={'error'}
           onClick={onRemoveData}
         />
     </td>
   );
 };
 

 /* 결제 일자 셀 */
 export const PaymentDateCell = (props) => {
   const [isDate, setIsDate] = React.useState(true);
   const [value, setValue] = React.useState(props.dataItem?.payment_date);

   React.useEffect(() => {
     // 날짜 형식인지 확인
     const dateValue = new Date(props.dataItem?.payment_date);
     setIsDate(!isNaN(dateValue.getTime()));
     setValue(props.dataItem?.payment_date);
   }, [props.dataItem?.payment_date]);

   const handleDateChange = (event) => {
     const makeEvent = {dataItem: props?.dataItem, field: props?.field, value: formatDate(event.value, "yyyy/MM/dd")};
     props?.onChange(makeEvent);
   };

   /*const handleTextChange = (event) => {
     const makeEvent = {dataItem: props?.dataItem, field: props?.field, value: event.value};
     props?.onChange(makeEvent);
   };*/

   const toggleInputType = () => {
     setIsDate(!isDate);
     if (!isDate) {
       // 텍스트에서 날짜로 변경시 현재 날짜로 설정
       const makeEvent = {dataItem: props?.dataItem, field: props?.field, value: new Date()};
       props?.onChange(makeEvent);
     } else {
       // 날짜에서 텍스트로 변경시 빈 문자열로 설정
       const makeEvent = {dataItem: props?.dataItem, field: props?.field, value: '수시'};
       props?.onChange(makeEvent);
     }
   };

   return (
     <td className="p-0 d-flex flex-row justify-content-between align-items-center">
       {isDate ? (
         <DatePicker 
           format={"yyyy/MM/dd"}
           value={new Date(value)}
           onChange={handleDateChange}
           min={new Date()}
         />
       ) : (
         <span className="text-center w-100">{value}</span>
       )}
       <Button
         className="ml-2"
         size={'small'}
         type="button"
         themeColor={'primary'}
         onClick={toggleInputType}
       >
         {isDate ? '수시' : '날짜'}
       </Button>
     </td>
   );
 };
 
 /* 수납일정 리스트 판넬 */
 export const PaymentSchedulePanel = (props) => {
   const {reportId, width, height} = props;
   const [msg, setMsg] = React.useState({visible:false});
   const [dataList, setDataList] = React.useState([]);
   const [edit, setEdit] = React.useState({});
   const queryClient = useQueryClient();
   const [dataState, setDataState] = React.useState({sort: INITIAL_SORT});
   const [openHistory, setOpenHistory] = React.useState({visible:false});


 
   React.useEffect(() => {
    setEdit(allInEdit());
  }, [dataList]);

  function allInEdit() {
    let result = {};
    if(dataList.length > 0) {
      //const editedColumns = Object.keys(dataList[0]); //the column names
      const editedColumns = ['payment_completed','payment_date', 'description', 'payment_price'];
      dataList.forEach(item => {
        result[item.id] = editedColumns;
      });
    } 
    return result;
  };


   /* 수납 일정 리스트 조회 */
   const { data } = useGet(`/v1/dentist/checkup3-report/report/payment-schedule/${reportId}`,[`getPaymentSchedule`,reportId],0,true,false);
   React.useEffect(() => {
     if(data?.success && data?.data) {      
       const newData = data?.data.map((data) => {
         return {
           ...data,
           payment_completed: (data?.payment_completed === 1)? true : false,
           updated: getFormatDate( data?.updated,"yyyy/MM/dd"),
           created:getFormatDate( data?.created,"yyyy/MM/dd"),
         }
       });
       setDataList(newData);
       setEdit(false);
     }   
   }, [data]);
 
   
  /* 수납일정 리스트 추가  */
  const { mutate: insertPaymentSchedule} = usePost([`insertPaymentSchedule`], [], 0, 
   (data) => {
     if(data?.success && data?.code === "0000") {
       setMsg({visible: true,title:"수납일정 추가",msg:"수납일정 변경 완료", isSuccess:true});
       queryClient.invalidateQueries({ queryKey: [`getPaymentSchedule`,reportId] }); //요청 리스트 무효화하고 다시 조회
     }  
   }, 
   (error) => setMsg({visible: true, title:`수납일정 변경`,msg:`변경에 실패했습니다`})
 );
 
  /* 수납일정 리스트 수정  */
  const { mutate: updatePaymentSchedule} = usePut([`updatePaymentSchedule`], [], 0, 
    (data) => {
      if(data?.success && data?.code === "0000") {
        setMsg({visible: true,title:"수납일정 수정",msg:"수납일정 수정 완료", isSuccess:true});
        queryClient.invalidateQueries({ queryKey: [`getPaymentSchedule`,reportId] }); //요청 리스트 무효화하고 다시 조회
      }  
    }, 
    (error) => setMsg({visible: true, title:`예상치료 종료 시기 정보 변경`,msg:`변경에 실패했습니다`})
  );
  /* 수납일정 삭제 */
  const { mutate: deletePaymentSchedule} = useDelete([`deletePaymentSchedule`], [], 0, 
    (data) => {
      if(data?.success && data?.code === "0000") {
        setMsg({visible: true,title:"수납일정 삭제",msg:"수납일정 삭제 완료", isSuccess:true});
        queryClient.invalidateQueries({ queryKey: [`getPaymentSchedule`,reportId] }); //요청 리스트 무효화하고 다시 조회
      }  
    }, 
    (error) => setMsg({visible: true, title:`수납일정 변경`,msg:`변경에 실패했습니다`})
  );
  

 
  //항목 추가
  const addRecord = () => {	
    let index = dataList.findIndex((record) => record?.id === null);
    if(index > -1) {
      setMsg({visible: true,title:"추가",msg:"이미 추가 작업 항목이 있습니다."});
      return;
    }
    const newRecord = { id:null };
    setDataList([...dataList, newRecord]);
  };


 
  //항목 수정
  const itemChange = (event) => {	
    const field = event.field || "";
    const newData = dataList.map((item) =>
      item.id === event.dataItem.id ? { ...item, [field]: event.value } : item
    );
    setDataList(newData);
  };
 
  //항목 삭제
  const removeRecord = (dataItem) => {
    if(dataItem?.id === null) {
      const newList = dataList.filter((item) => item.id !== null);
      setDataList(newList);
    } else {
      deletePaymentSchedule(`/v1/dentist/checkup3-report/report/payment-schedule/${reportId}/${dataItem?.id}`);
    }
    
  };
 
  //항목 저장
  const saveRecord = (dataItem) => {

    if(dataItem?.description && dataItem?.payment_price && dataItem?.payment_date) {
      const body = {
        description: dataItem?.description,
        payment_completed: (dataItem?.payment_completed)? 1 : 0,
        payment_price: dataItem?.payment_price,
        payment_date: dataItem?.payment_date, //text 형식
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
 
  const commandCellProps = {
    remove: removeRecord,
    save: saveRecord
  };

  const onDataStateChange = (event) => {
    setDataState(event.dataState);
  };
 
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
          <Button className="mx-2" type="button" themeColor='primary' fillMode={'solid'} size={'small'} onClick={addRecord}> 일정 추가 </Button>  
          <Button type="button" themeColor='primary' fillMode={'outline'} size={'small'} onClick={() => setOpenHistory({visible:true})}> 수정 이력 </Button>
         </div>
          </CardTitle>
     </CardHeader>
     <CardBody className='pt-0 -flex flex-column w-100'>
     
   
     <Grid 
        //cells={{headerCell: (props) => (<td className='p-0'></td>)}}
        //onDataStateChange={onDataStateChange}		
        dataItemKey={DATA_ITEM_KEY}	
        sortable={true}
        autoProcessData={true} 
        defaultSort={INITIAL_SORT}
        //{...dataState}
        edit={edit}
        //editable={{ mode: 'incell' }}
        editable={true}
        //onEditChange={(e) => setEdit(e?.edit)}
        onItemChange={itemChange}
        data={ dataList }
        style={{height: 'auto', maxHeight: height}}
       >
         <Column editor="boolean" field="payment_completed" title="수납완료" width="50px" editable={true}/>
         <Column 
           field="payment_date" 
           title="일정"  
           width="190px"  
           editable={true}
           cells={{ data: (props) => <PaymentDateCell {...props} /> }}
         />
         <Column field="description" title="설명" editable={true}/>
         <Column field="payment_price" title="결제금액" width="100px" editable={true}/>
         <Column width="60px" cells={ {data: (props) => <CommandCell {...props} {...commandCellProps} />} 	} />
       </Grid>		 
     
     </CardBody>
     
   </Card>
   );
 }