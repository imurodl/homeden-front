/**
 * InlineEditGrid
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
} from "@progress/kendo-svg-icons";



export const RemoveCell = (props) => {	
	const { dataItem, remove } = props;
	const onRemoveData = () => {
		remove(dataItem);
	};
	return (
		<td className="p-0">
			<Button
					size={'large'}
					svgIcon={minusOutlineIcon}
					type="button"
					fillMode={'clear'}
					style={{width: '50px', height: '50px',color: '#ff0000'}}
					onClick={onRemoveData}
				/>
		</td>
	);
};


export const SimpleInlineEditGrid = React.forwardRef((props, ref) => {
	const { dataItemKey, columns, onChange, gridData, width, isShowToolBar, initialDataState, initialSort, height} = props;
	const [data, setData] = React.useState(initDataGrid(gridData));
	const [dataState, setDataState] = React.useState({...initialDataState, sort: initialSort});
	const [editMode, setEditMode] = React.useReducer(reducer1, true);	//토글

	// 외부에서 접근할 수 있도록 ref에 함수 노출
	React.useImperativeHandle(ref, () => ({
		addNew: addRecord
	}));

	const onDataStateChange = (event) => {
		setDataState(event.dataState);
	};

	function reducer1(state, action) {
		switch (action.type) {
		  case 'ENABLE':
			return true;
		  case 'DISABLE':
			return false;
		  case 'TOGGLE':
			return !state;
		  default:
			return !state;
		}
	}

	React.useEffect(() => {
		setData(initDataGrid(gridData));
	}, [gridData]);

	//초기 설정
	function initDataGrid(items)  {	
		const newData = items.map((item,index ) => (
			//{ ...item, id: index+1, inEdit: false}
			{ ...item, inEdit: true}
		));	
	
		return newData;
	};

	React.useEffect( () => {
		setAllInEdit(editMode);
  }, [editMode]);


	const setAllInEdit = (bEdit) => {	
		const newData = data.map((item,index ) => (
			{ ...item, inEdit: bEdit}
		));		
		setData(newData);	
		if(onChange) onChange(newData);				
	};

	//항목 추가
	const addRecord = () => {	
		const newRecord = { id: data.length + 1 ,inEdit: editMode };
		setData([...data, newRecord]);
		if(onChange) onChange([...data, newRecord]);
	};

	//항목 수정
	const itemChange = (event) => {	
		const field = event.field || "";
		const newData = data.map((item) =>
			item.id === event.dataItem.id ? { ...item, [field]: event.value } : item
		);
		setData(newData);
		if(onChange) onChange(newData);
	};

	//항목 삭제
	const removeRecord = (dataItem) => {
		let index = data.findIndex((record) => record.id === dataItem.id);
		data.splice(index, 1);
		setData([...data]);
		if(onChange) onChange([...data]);
	};

	const commandCellProps = {
		remove: removeRecord
	};



  return (
		<div style={{margin: 0, width:`${width}`}}>			
			{isShowToolBar ? 
				<GridToolbar>			
					<Button style={{paddingBlock:0}} themeColor={"primary"} onClick={addRecord} svgIcon={plusIcon} type="button"></Button>
					{/*<Button style={{paddingBlock:0}} themeColor={(editMode)? "error": "primary"} onClick={() => {setEditMode({type: 'TOGGLE'})}} svgIcon={(editMode)? cancelIcon: editToolsIcon} type="button"></Button>*/}
				</GridToolbar>
			 : null
			 }


			<Grid 
				dataItemKey={dataItemKey}
				{...dataState}
				onDataStateChange={onDataStateChange}			
				defaultSort={initialSort}
				editField={'inEdit'}	
				sortable={true}
				resizable={true}	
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
				<Column cells={ {data: (props) => <RemoveCell {...props} {...commandCellProps} />} 	} width="60px"/>
			</Grid>		 	
		</div>

    );
});

