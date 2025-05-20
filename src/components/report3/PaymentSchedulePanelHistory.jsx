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
   CardHeader,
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
					className='modern-window'
					draggable={true}
					title={`수납 일정 변경 내역`} 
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
						<Card className='modern-card w-100 h-100 border-0'>	
              <CardHeader className="modern-card-header p-3" 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#f8f9fa',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                  borderRadius: '0',
                  height: '64px'
                }}
              >
                <div className="header-title-container">
                  <h4 className="section-title">수납 일정 변경 이력</h4>
                  <div className="header-divider"></div>
                  <div className="header-subtitle">모든 수정 이력을 확인할 수 있습니다</div>
                </div>
              </CardHeader>
							<CardBody className='p-3'> 
                <InlineEditGrid 
                  customClassName="history-grid reduce-text-cell-grid"
                  dataItemKey={DATA_ITEM_KEY}
                  width={"100%"}
                  isShowToolBar={false}
                  initialSort={INITIAL_SORT}
                  initialDataState={INITIAL_DATA_STATE}
                  isVisiableCommandCell={false}
                  detailComponent={null}
                  totalFilterable={false}
                  totalPageable={true}
                  columns={[
                    { type: "text", field: "actionText", title: `작업`, width:"90px", editable:false, filterable: true, sortable:true, columnMenu:true,
                      cells:{data:(props) => {
                        const colors = {
                          "추가": { color: "#4caf50", backgroundColor: "#e8f5e9" },
                          "수정": { color: "#2196f3", backgroundColor: "#e3f2fd" },
                          "삭제": { color: "#f44336", backgroundColor: "#ffebee" }
                        };
                        const style = colors[props.dataItem.actionText] || { color: "black" };
                        return (
                          <td {...props.tdProps} style={{textAlign: 'center'}}>
                            <span style={{
                              display: 'inline-block',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '14px',
                              fontWeight: '500',
                              backgroundColor: style.backgroundColor,
                              color: style.color
                            }}>
                              {props.dataItem.actionText}
                            </span>
                          </td>
                        );
                      }}
                    },
                    { type: "text", field: "payment_date", title: `수납일`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:true,
                      cells:{data:(props) => {
                        return <td {...props.tdProps} style={{fontSize: '15px'}}>{props.dataItem.payment_date}</td>
                      }}
                    },
                    { type: "text", field: "payment_completed", title: `수납여부`,  width:"120px", editable:false, filterable: true, sortable:true, columnMenu:true,
                      cells:{data:(props) => {
                        return (
                          <td {...props.tdProps} style={{textAlign: 'center'}}>
                            <span style={{
                              display: 'inline-block',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '14px',
                              fontWeight: '500',
                              backgroundColor: props.dataItem.payment_completed ? '#e6f7ee' : '#fff4e6',
                              color: props.dataItem.payment_completed ? '#0ca678' : '#fd7e14'
                            }}>
                              {props.dataItem.payment_completed ? '완료' : '미완료'}
                            </span>
                          </td>
                        );
                      }}
                    },
                    { type: "text", field: "description", title: `설명`, width:"auto", editable:false, filterable: true, sortable:true, columnMenu:true,
                      cells:{
                        data:(props) => <DescriptionCell {...props} />
                      }
                    },
                    { type: "text", field: "payment_price", title: `수납금액`, width:"120px", editable:false, filterable: true, sortable:true, columnMenu:true,
                      cells:{data:(props) => {
                        return <td {...props.tdProps} style={{textAlign: 'right', fontSize: '15px'}}>{convertKoreanPrice(props.dataItem.payment_price)}</td>
                      }}
                    },
                    { type: "text", field: "worker_name", title: `변경자`, width:"100px", editable:false, filterable: true, sortable:true, columnMenu:true,
                      cells:{data:(props) => {
                        return (
                          <td {...props.tdProps} style={{textAlign: 'center'}}>
                            <span style={{fontWeight: 'bold', color: '#3f51b5', fontSize: '15px'}}>
                              {props.dataItem.worker_name}
                            </span>
                          </td>
                        );
                      }}
                    },
                    { type: "date", field: "updated", title: `수정일`,  width:"150px", editable:false, filterable: true, sortable:true, columnMenu:true,
                      cells:{data:(props) => {
                        return <td {...props.tdProps} style={{fontSize: '15px'}}>{props.dataItem.updated}</td>
                      }}
                    },  
                    { type: "date", field: "created", title: `등록일`,  width:"150px", editable:false, filterable: true, sortable:true, columnMenu:true,
                      cells:{data:(props) => {
                        return <td {...props.tdProps} style={{fontSize: '15px'}}>{props.dataItem.created}</td>
                      }}
                    },
                  ]} 
                  gridData={dataList}
                />
							</CardBody>
						</Card>
	  		</Window>
		)}
		<style>
			{`
				.modern-window {
					border-radius: 10px;
					overflow: hidden;
					box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);

					> .k-window-titlebar {
						background-color: #2c3e50;
						color: white;
						font-weight: 500;
						font-family: 'Pretendard', sans-serif;
						padding: 12px 20px;
						letter-spacing: 0.5px;
					}
					
					> .k-window-content {
						padding: 16px;
						background-color: #f8f9fa;
					}
				}	

				.modern-card {
					border-radius: 8px;
					overflow: hidden;
					border: 1px solid #e9ecef;
					box-shadow: 0 3px 10px rgba(0, 0, 0, 0.04);
				}
				
				.modern-card-header {
					background-color: #f8f9fa;
					border-bottom: 1px solid #e9ecef;
				}

				.header-title-container {
					display: flex;
					align-items: center;
					height: 100%;
				}
				
				.section-title {
					margin: 0;
					font-size: 18px;
					font-weight: 600;
					color: #2c3e50;
					letter-spacing: 0.5px;
					font-family: 'Pretendard', sans-serif;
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
				
				/* 그리드 표 스타일 개선 */
				.history-grid.k-grid {
					border-radius: 8px;
					border: 1px solid #e9ecef;
					overflow: hidden;
					box-shadow: 0 3px 10px rgba(0, 0, 0, 0.04);
				}
				
				.history-grid.k-grid .k-table-th {
					background-color: #f8f9fa;
					font-weight: 600;
					color: #2c3e50;
					padding: 12px 10px;
					border-bottom: 1px solid #e9ecef;
					font-size: 16px;
				}
				
				.history-grid.k-grid tbody tr {
					transition: background-color 0.2s ease;
				}
				
				.history-grid.k-grid tbody tr:hover {
					background-color: #f8f9fa;
				}
				
				.history-grid.k-grid td {
					padding: 8px;
					vertical-align: middle;
					border-color: #e9ecef;
					font-size: 15px;
				}
				
				.history-grid.k-pager {
					background-color: #f8f9fa;
					border-top: 1px solid #e9ecef;
					border-bottom-left-radius: 8px;
					border-bottom-right-radius: 8px;
				}
				
				.history-grid.k-grid .k-pager-numbers .k-link.k-selected {
					background-color: #2c3e50;
					color: white;
				}
				
				/* 설명 셀 스타일 - 말줄임표 적용 */
				.description-cell-content {
					white-space: nowrap;
					overflow: hidden;
					text-overflow: ellipsis;
					max-width: 100%;
					display: block;
				}
				
				@media (max-width: 992px) {
					.modern-window {
						width: 95vw !important;
						height: 90vh !important;
					}
				}
			`}
		</style>
		</>
	 )
 }

//설명 셀에 대한 커스텀 컴포넌트 추가
const DescriptionCell = (props) => {
  return (
    <td {...props.tdProps} title={props.dataItem.description}>
      <div className="description-cell-content" style={{ fontSize: '15px' }}>
        {props.dataItem.description}
      </div>
    </td>
  );
};