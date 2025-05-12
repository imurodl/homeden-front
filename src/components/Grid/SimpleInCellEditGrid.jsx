
/**
 * SimpleInCellEditGrid
 * -------------------------------------------------------------------------------------------
 * Copyright © 2024 Catis. DebOps LebX. All rights reserved.
 * inline 상태에서 cell 편집이 가능하도록 하는 그리드 컴포넌트
 * 
 * -------------------------------------------------------------------------------------------
 * */
import * as React from 'react';
import { Button } from "@progress/kendo-react-buttons";
import { 
	Grid, 
	GridToolbar,
	GridColumn as Column
 } from "@progress/kendo-react-grid";
 import { orderBy, process, State, filterBy } from '@progress/kendo-data-query';
import { 
  editToolsIcon, 
  cancelIcon,
  plusIcon,
	trashIcon,
	minusOutlineIcon,
	checkOutlineIcon
} from "@progress/kendo-svg-icons";
import { MessageDialog } from 'components/common/MessageDialog';



export const CommandCell = (props) => {	
	const { dataItem, remove, save } = props;
	const onRemoveData = () => {
		remove(dataItem);
	};
	const onSaveData = () => {
		save(dataItem);
	}
	return (
		<td className="p-0 d-flex flex-row justify-content-center align-items-center">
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


export const SimpleInCellEditGrid = (props) => {
	const { dataItemKey, columns, onChange, gridData, width, isShowToolBar, initialDataState, initialSort, height} = props;
	const [data, setData] = React.useState(gridData);
	const [dataState, setDataState] = React.useState({...initialDataState, sort: initialSort});
	const [edit, setEdit] = React.useState({});
	const [msg, setMsg] = React.useState({visible:false});


	const onDataStateChange = (event) => {
		setDataState(event.dataState);
	};


//항목 추가
const addRecord = () => {	
	let index = data.findIndex((record) => record?.id === null);
	if(index > -1) {
		setMsg({visible: true,title:"추가",msg:"이미 추가 작업 항목이 있습니다."});
		return;
	}
	const newRecord = { id:null, inEdit: true };
	setData([...data, newRecord]);
};

	//항목 수정
	const itemChange = (event) => {	
		const field = event.field || "";
		const newData = data.map((item) =>
			item.id === event.dataItem.id ? { ...item, [field]: event.value } : item
		);
		setData(newData);
	};

	//항목 삭제
	const removeRecord = (dataItem) => {
		//let index = data.findIndex((record) => record.id === dataItem.id);
		//data.splice(index, 1);
		//setData([...data]);

		if(onChange) onChange("delete", dataItem);
	};

	//항목 저장
	const saveRecord = (dataItem) => {
		console.log("saveRecord",dataItem);
		//let index = data.findIndex((record) => record.id === dataItem.id);
		//data[index] = dataItem;
		//setData([...data]);
		//setEdit(false);

		if(onChange) onChange((dataItem?.id === null) ?"add": "update", dataItem);
	}

	const commandCellProps = {
		remove: removeRecord,
		save: saveRecord
	};



  return (
		<div style={{margin: 0, width:`${width}`}}>			
			<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />

			{isShowToolBar ? 
				<GridToolbar>			
					<Button type="button" themeColor='primary' fillMode={'outline'} size={'small'} onClick={addRecord}> 일정 추가 </Button>
				</GridToolbar>
			 : null
			 }


			<Grid 
				dataItemKey={dataItemKey}
				{...dataState}
				onDataStateChange={onDataStateChange}			
				defaultSort={initialSort}
				edit={edit}
				editable={{ mode: 'incell' }}
				onEditChange={(e) => setEdit(e?.edit)}
				onItemChange={itemChange}
				data={process(data, dataState)}
				style={{height: 'auto', maxHeight: height}}
			>
				{ 
					columns.map((item, index) => {					
						return (
							<Column
								editor={item?.editor??null}
								format={item?.format??null}
								field={item.field} title={item.title} key={index} width={item.width??"100px"} filterable={item?.filterable??false} sortable={item?.sortable??false}
								editable={item?.editable??false}
								cells={item?.cells}
							/>);
					})
				}
				<Column cells={ {data: (props) => <CommandCell {...props} {...commandCellProps} />} 	} width="60px"/>
			</Grid>		 	
		</div>

    );
}

