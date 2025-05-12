/**
 * TreatmentSchedulePanel
 *-------------------------------------------------------------------------------------------
 * TreatmentSchedulePanel 
 * 치료계획 일정 관리
 * 일정의 추가 및 일정 수정 및 삭제 처리
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { parseDate, formatDate} from '@progress/kendo-intl';
import { process } from '@progress/kendo-data-query';
import { useQueryClient } from '@tanstack/react-query';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import {
  Grid,
  GridColumn as Column,
} from '@progress/kendo-react-grid';
import { DatePicker } from '@progress/kendo-react-dateinputs';

import { SvgIcon } from '@progress/kendo-react-common';
import { 
	minusOutlineIcon,
	checkOutlineIcon,
  calendarDateIcon
} from "@progress/kendo-svg-icons";
import { MessageDialog } from 'components/common/MessageDialog';
import { 
  useGet, usePut,useDelete,usePost,
  getFormatDate, getFormatToDate,getCurrentDate
} from 'libs';


const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "treatment_date", dir: "asc"}];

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

/* 일정 일자 셀 */
export const DateCell = (props) => {
	const handleChange = (event) => {
    const makeEvent = {dataItem:props?.dataItem , field:props?.field, value: event.value}
    props?.onChange(makeEvent);
  }
  return (
    <td className="p-0 d-flex flex-row justify-content-center align-items-center">
        <DatePicker 
          format={"yyyy/MM/dd"}
          value={new Date(props?.dataItem?.treatment_date)}
          onChange={handleChange}
          min={new Date()}
        />       
    </td>
  );
};


/* 예상치료 종료 시기 리스트 판넬 */
export const TreatmentSchedulePanel = (props) => {
  const {reportId, width, height} = props;
  const [msg, setMsg] = React.useState({visible:false});
  const [dataList, setDataList] = React.useState([]);
  const [edit, setEdit] = React.useState(allInEdit());
  const queryClient = useQueryClient();
	const [dataState, setDataState] = React.useState({sort: INITIAL_SORT});

  React.useEffect(() => {
    setEdit(allInEdit());
  }, [dataList]);

  function allInEdit() {
    let result = {};
    if(dataList.length > 0) {
      //const editedColumns = Object.keys(dataList[0]); //the column names
      const editedColumns = ['treatment_date', 'description'];
      dataList.forEach(item => {
        result[item.id] = editedColumns;
      });
    }
    return result;
  };


  /* 예상치료 종료 시기 리스트 조회 */
  const { data } = useGet(`/v1/dentist/checkup3-report/report/treatment-schedule/${reportId}`,[`getExpectSchedule`,reportId],0,true,false);
  React.useEffect(() => {
    if(data?.success && data?.data) {      
      const newData = data?.data.map((data) => {
        return {
          ...data,
          treatment_date: getFormatToDate( data?.treatment_date,"yyyy/MM/dd"),
          updated: getFormatDate( data?.updated,"yyyy/MM/dd"),
          created: getFormatDate( data?.created,"yyyy/MM/dd"),
        }
      });
      setDataList(newData);
      setEdit(false);
    }   
  }, [data]);

  
 /* 예상치료 종료 시기 리스트 추가  */
 const { mutate: insertExpectSchedule} = usePost([`insertExpectSchedule`], [], 0, 
  (data) => {
    if(data?.success && data?.code === "0000") {
      setMsg({visible: true,title:"예상치료 종료 일정 추가",msg:"예상치료 종료 일정 추가 완료", isSuccess:true});
      queryClient.invalidateQueries({ queryKey: [`getExpectSchedule`,reportId] }); //요청 리스트 무효화하고 다시 조회
    }  
  }, 
  (error) => setMsg({visible: true, title:`예상치료 종료 시기 정보 변경`,msg:`변경에 실패했습니다`})
);

/* 예상치료 종료 시기 리스트 수정  */
const { mutate: updateExpectSchedule} = usePut([`updateExpectSchedule`], [], 0, 
  (data) => {
    if(data?.success && data?.code === "0000") {
      setMsg({visible: true,title:"예상치료 종료 일정 수정",msg:"예상치료 종료 일정 수정 완료", isSuccess:true});
      queryClient.invalidateQueries({ queryKey: [`getExpectSchedule`,reportId] }); //요청 리스트 무효화하고 다시 조회   
    }  
  }, 
  (error) => setMsg({visible: true, title:`예상치료 종료 시기 정보 변경`,msg:`변경에 실패했습니다`})
);

/* 예상치료 종료 시기 삭제 */
const { mutate: deleteExpectSchedule} = useDelete([`deleteExpectSchedule`], [], 0, 
  (data) => {
    if(data?.success && data?.code === "0000") {
      setMsg({visible: true,title:"예상치료 종료 일정 삭제",msg:"예상치료 종료 일정 삭제 완료", isSuccess:true});
      queryClient.invalidateQueries({ queryKey: [`getExpectSchedule`,reportId] }); //요청 리스트 무효화하고 다시 조회   
    }  
  }, 
  (error) => setMsg({visible: true, title:`예상치료 종료 시기 정보 변경`,msg:`변경에 실패했습니다`})
);
 

//항목 추가
const addRecord = () => {	
  let index = dataList.findIndex((record) => record?.id === null);
  if(index > -1) {
    setMsg({visible: true,title:"추가",msg:"이미 추가 작업 항목이 있습니다."});
    return;
  }
  const newRecord = { id:null, treatment_date: new Date(), description: "" };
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
    deleteExpectSchedule(`/v1/dentist/checkup3-report/report/treatment-schedule/${reportId}/${dataItem?.id}`);
  }
  
};

//항목 저장
const saveRecord = (dataItem) => {
  
  if(dataItem?.description && dataItem?.treatment_date) {
    const body = {
      description: dataItem?.description,
      treatment_date: dataItem?.treatment_date
    }

    if(dataItem?.id === null) {
      //추가
      insertExpectSchedule({url:`/v1/dentist/checkup3-report/report/treatment-schedule/${reportId}`,body:body});
    } else {
      //수정
      updateExpectSchedule({url:`/v1/dentist/checkup3-report/report/treatment-schedule/${reportId}/${dataItem?.id}`,body:body});
    }	
  } else {
    setMsg({visible: true,title:"예상치료 종료 시기 정보 변경",msg:"설명과 일정을 입력해주세요."});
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
    <CardHeader className="trans-card-header">  
      <CardTitle className="d-flex flex-row justify-content-between align-items-center">
        <h5>
        <SvgIcon icon={calendarDateIcon} themeColor={'primary'} />
        <span className='ml-2'>예상치료 종료 시기</span>
        </h5>
        <Button type="button" themeColor='primary' fillMode={'solid'} size={'small'} onClick={addRecord}> 일정 추가 </Button>
        </CardTitle>
    </CardHeader>
    <CardBody className='pt-0 -flex flex-column w-100'>
    
    
    <Grid 
      cells={{headerCell: (props) => (<td className='p-0'></td>)}}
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
			  <Column 
          editor="date" 
          format="{0:yyyy/MM/dd}" 
          field="treatment_date" title="일정"  width="150px" editable={true}
          cells={ {data: (props) => <DateCell {...props} edit={edit} />} 	} 
        />
        <Column field="description" title="설명" editable={true} />
				<Column width="60px"  cells={ {data: (props) => <CommandCell {...props} {...commandCellProps} />} 	} />
			</Grid>		 	
    
    </CardBody>
  </Card>
  );
}