/**
 * PaymentSchedulePanelHistory
 *-------------------------------------------------------------------------------------------
 * PaymentSchedulePanelHistory 
 * 수납일정 히스토리
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import {
   Card,
   CardBody,
 } from "@progress/kendo-react-layout";
 import { Window } from '@progress/kendo-react-dialogs';
 import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
 import { 
   useGet,
   getFormatDate,
   FullLoading,
   convertKoreanPrice
 } from 'libs';

 import { HighlightCell } from 'components/Grid/CommandCell';

 const DATA_ITEM_KEY = "id";
 const INITIAL_SORT = [ { field: "updated", dir: "desc"}];
 const INITIAL_DATA_STATE = {
	sort: INITIAL_SORT,
	take: 10,
	skip: 0,
};


 /* 수납일정 리스트 판넬 */
 export const PaymentSchedulePanelHistory = (props) => {
   const {reportId, data, setData} = props;
   const [dataList, setDataList] = React.useState([]);
   const [windowSize, setWindowSize] = React.useState({
     width: 1300,
     height: 700
   });
  
 
   /* 수납 일정 리스트 조회 */
   const { data: data1, isLoading, refetch } = useGet(`/v1/dentist/checkup3-report/report/payment-schedule-log/${reportId}`,
    [`getPaymentScheduleHistory`,reportId],
    0,
    !!reportId && data?.visible, // visible일 때만 실행
    false
  );
   React.useEffect(() => {

     if(data1?.success && data1?.data) {     
       const newData = data1?.data.map((data) => {
         return {
           ...data,
           actionText: (data?.action === 0)? "추가" : (data?.action === 1)? "수정" : "삭제",
           //payment_price: convertKoreanPrice(data?.payment_price),
           payment_completed: (data?.payment_completed === 1)? true : false,
           payment_date: getFormatDate( data?.payment_date,"yyyy/MM/dd HH:mm"),
           updated:getFormatDate( data?.updated,"yyyy/MM/dd HH:mm"),
           created:getFormatDate( data?.created,"yyyy/MM/dd HH:mm"),
         }
       });
       setDataList(newData);
     }   
   }, [data1]);


  // 컴포넌트 mount 시 refetch
  React.useEffect(() => {

    if (reportId && data?.visible) {
      refetch();
    }
  }, [data?.visible, reportId, refetch]);


 
   if(isLoading) {
    return (
      <FullLoading />
    );
  }
 
	 return (
		<>
			{data?.visible && (
				<Window 
					className='image-window'
					draggable={true}
					title={`수납 일정 히스토리`} 
					onClose={()=>setData({visible:false})} 
          width={windowSize.width}
          height={windowSize.height}
          resizable={true}
          minWidth={800}
          minHeight={500}
          onResize={(e) => {
            setWindowSize({
              width: e.target.width,
              height: e.target.height
            });
          }}
				>
            {/* 수납일정 히스토리 리스트 */}
						<Card className='w-100'>	
							<CardBody className='d-flex flex-wrap justify-content-start'> 
                <InlineEditGrid 
                  customClassName="reduce-text-cell-grid"
                  dataItemKey={DATA_ITEM_KEY}
                  width={"auto"}
                  isShowToolBar={false}
                  initialSort={INITIAL_SORT}
                  initialDataState={INITIAL_DATA_STATE}
                  isVisiableCommandCell={false}
                  detailComponent={null}
                  totalFilterable={false}
                  totalPageable={true}
                  columns={[
                    { type: "text", field: "actionText", title: `작업`, width:"100px", editable:false, filterable: true, sortable:true, columnMenu:true},
                    { type: "text", field: "payment_date", title: `수납일`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:true},
                    { type: "text", field: "payment_completed", title: `수납여부`,  width:"150px", editable:false, filterable: true, sortable:true, columnMenu:true },
                    { type: "text", field: "description", title: `설명`, width:"250px", editable:false, filterable: true, sortable:true, columnMenu:true },
                    { type: "text", field: "payment_price", title: `수납금액`, width:"120px", editable:false, filterable: true, sortable:true, columnMenu:true},
                    { type: "text", field: "worker_name", title: `상담사`, width:"120px", editable:false, filterable: true, sortable:true, columnMenu:true,
                      cells:{data:(props) => <HighlightCell {...props} fontcolor={'blue'} targetValue={''}/>}
                    },
                    { type: "date", field: "updated", title: `수정일`,  width:"160px", editable:false, filterable: true, sortable:true , columnMenu:true},  
                    { type: "date", field: "created", title: `등록일`,  width:"160px", editable:false, filterable: true, sortable:true , columnMenu:true},    
                  ]} 
                  gridData={dataList}
                />
							</CardBody>
						</Card>

	  		</Window>
		)}
		<style>
			{`
				.image-window {
						> .k-window-titlebar {
							background-color: var(--kendo-color-primary-hover);
							color: white;
						}
					}					
			`}
		</style>
		</>
	 )
 }