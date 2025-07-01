/**
 * Patients
 *-------------------------------------------------------------------------------------------
 * Patients 페이지
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocalization } from '@progress/kendo-react-intl';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardActions,
  CardFooter,
} from "@progress/kendo-react-layout";
import { HighlightCell } from 'components/Grid/CommandCell';
import { useGet, getFormatDate,FullLoading} from 'libs';
import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { MessageDialog } from 'components/common/MessageDialog';


const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "name", dir: "acs"}];

/* 환자 리스트 정보 */
export const Patients = () => {
  const [msg, setMsg] = React.useState({visible:false});
  // Add pagination state
  // 페이지네이션 상태 추가
  const [dataState, setDataState] = React.useState({
    skip: 0,
    take: 10, // default page size
    sort: INITIAL_SORT,
  });

  /* 환자 조회 */
  const { data, isLoading } = useGet(`/v1/admin/patient/list`,[`allPatientList`],0,true,false);
  const gridData = React.useMemo( 
    () => {
      if(data?.success && data?.data) {   
        return data?.data.map((data) => {
          return {
            ...data, 
            updated: getFormatDate(data?.updated,"yyyy/MM/dd"),
            created:getFormatDate(data?.created,"yyyy/MM/dd"),
          }
        });
      }     
      return [];
  }, [data]);

  // Reset pagination when data changes
  // 데이터 변경 시 페이지네이션 초기화
  React.useEffect(() => {
    setDataState(prev => ({ ...prev, skip: 0 }));
  }, [gridData.length]);

  if(isLoading) {
    return (
      <FullLoading />
    );
  }
  return  (
	  <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      <CardHeader>
        <CardTitle>환자리스트</CardTitle>
      </CardHeader>
      <CardBody className='d-flex flex-wrap justify-content-start'>    
          <InlineEditGrid 
            dataItemKey={DATA_ITEM_KEY}
            initialSort={INITIAL_SORT}
            initialDataState={dataState}
            onDataStateChange={e => setDataState(e.dataState)}
            width={'auto'}
            isShowToolBar={false}
            totalFilterable={false}
            totalPageable={true}
            detailComponent={null}
            columns={[
              { type: "text", field: "name", title: `이름`, width:"150px", editable:false, filterable: false, sortable:true,
                cells:{data:(props) => <HighlightCell {...props} fontcolor={'blue'} targetValue={''}/>}
              },	
              { type: "text", field: "email", title: `이메일`, width:"200px", editable:false, filterable: false, sortable:true},		
              { type: "text", field: "phone_number", title: `폰번호`, width:"200px", editable:false, filterable: false, sortable:true},
              { type: "date", field: "created", title: `가입일`, width:"150px", editable:false, filterable: true, sortable:true },
            ]} 
            gridData={gridData}
            />    
      </CardBody>
      <CardFooter>
        <section>
          <p className='m-1'>* Admin만 조회 가능</p>
          <p className='m-1'>* 수정 여부 결정 필요 </p>
        </section>  
      </CardFooter>
	  </Card>
  );
}