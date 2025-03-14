/**
 * InlineEditGrid
 * -------------------------------------------------------------------------------------------
 * inline 상태에서 cell 편집이 가능하도록 하는 그리드 컴포넌트
 * 
 * -------------------------------------------------------------------------------------------
 * */
import * as React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';
import { Button } from "@progress/kendo-react-buttons";
import { 
	Grid, 
	GridToolbar,
	GridColumn as Column
 } from "@progress/kendo-react-grid";
import { editToolsIcon, cancelIcon,plusIcon,trashIcon} from "@progress/kendo-svg-icons";
import { CommandCell, ApproveCommandCell } from './CommandCell';
import { GetColumn, DropDownCell, ImageCell,DropdownFilterCell, ActionButtonCell, ActionButtonCell2 } from './GridCellComponent';
import { ColumnMenuTotal } from './ColumnMenu';
//import { ColorPickerCell,DropDownCellStrAry,DropDownCellOb } from "components/Grid/InlineEditGridCommon"
import { Checkbox, Input } from "@progress/kendo-react-inputs";
import { orderBy, process, State, filterBy } from '@progress/kendo-data-query';


import { HeaderTdElement } from "@progress/kendo-react-data-tools";

import { statusDef,memberTypeDef, emptyExtInfo  } from 'data/defineDatas'


const EDIT_FIELD = "inEdit"

const initialDataState = {
	sort: [{ field: "id", dir: "desc"}],
	take: 5,
	skip: 0,
	filter: {
			logic: 'and',
			filters: [
				//{field:"updated",operator: "eq",value:'Thu Mar 20 2025 16:41:57 GMT+0900 (한국 표준시)'}
			]
	}
};

const customRowRender = (trElement,props) => {
	const trProps = {
		...trElement.props,
		className: `${trElement.props.className || ''} ${
			props.dataItem?.selected ? 'k-selected' : ''
		}`.trim()
	};
	
	return React.cloneElement(trElement, trProps, trElement.props.children);
};



export const InlineEditGrid = (props) => {
	const { columns, onAction, onChange, gridData, width, isShowToolBar, detailComponent, initialSort, dataItemKey, totalFilterable, totalPageable, selectable, onSelectionChange, customClassName} = props;
	const localizationService = useLocalization();
	const [dataState, setDataState] = React.useState({...initialDataState, sort: initialSort});


	const [data, setData] = React.useState([]);

	//초기 설정
	/*function initDataGrid(items)  {	
		const newData = items.map((item,index ) => (
			{ ...item, inEdit: false}
		));		
		return newData;
	};*/

	React.useEffect( () => {
		//setData(initDataGrid(gridData));
		setData(gridData);
  }, [gridData]);


	//항목 선택
	const selectionChange = (event) => {
		const newData = data.map((item) => item[dataItemKey]  === event?.startDataItem[dataItemKey] ? 
		{...item, selected: true} : {...item, selected: false});
		setData(newData);
	};

	//항목 수정 모드
	const enterEdit = (dataItem) => {
    let index = data.findIndex((record) => record.id === dataItem.id);
		data[index] = {...data[index], inEdit: true, originalItem:data[index] }; //수정전 데이터 저장
		setData([...data]);
  };

	//항목 수정 취소
	const cancel = (dataItem) => {
		const targetlItem = data.find((p) => p.id === dataItem.id);
		const newData = data.map((item) => item.id === targetlItem.id ? targetlItem?.originalItem :  item);
		setData(newData);
  };

	//항목 수정 
	const itemChange = (event) => {	
		const newData = data.map((item) => item.id === event.dataItem.id ? { 
			...item, [event.field || '']: event.value 
		} : item);
		setData(newData);
	};

	//항목 삭제
	const removeRecord = (dataItem) => {
		console.log(dataItem);
		let index = data.findIndex((record) => record.id === dataItem.id);
		data.splice(index, 1);	
		setData([...data]);
	};

	//항목 변경 (업데이트)
	const update = (dataItem) => {
		const targetlItem = data.find((p) => p.id === dataItem.id);
		console.log("update",targetlItem);
		onChange(targetlItem);
  };


	const commandCellProps = {
		edit: enterEdit,
		remove: removeRecord,
		update: update,
    cancel: cancel,
	};

	const approveCommandCellProps = {
		remove: removeRecord,
		update: update,
    cancel: cancel,
	};
	
	const customCellRender = (tdElement,props) => {
		return React.cloneElement(tdElement, tdElement.props, tdElement.props.children);
	};


	/*const handleFilterChange = (event) => {
		setFilter(event.filter);
	};*/


	const onDataStateChange = (event) => {
		console.log("변화", event);
		setDataState(event.dataState);
	};


	return (
	<div style={{margin: 0, width:`${width}`, overflow:`auto`}}>			
		{isShowToolBar ? 
			<GridToolbar>			
				
			</GridToolbar>
			: null
			}


		<Grid 
			className={customClassName}
			editField={EDIT_FIELD}	
			resizable={true}	
			dataItemKey={dataItemKey}
			cellRender={customCellRender}
			rowRender={customRowRender}
			editable={true}
			onItemChange={itemChange}
			data={ process(data, dataState) }
			{...dataState}
			onDataStateChange={onDataStateChange}			
			sortable={true}
			filterable={totalFilterable??false}
			pageable={(totalPageable)? {
				buttonCount: 4,
				pageSizes: [5, 10, 15],
			}: false }	
			selectable={selectable??false}
			onSelectionChange={selectionChange}
			selectedField="selected"
		>
			{/* 일반컬럼*/}
			{ 
				
				columns.map(
					(item1, index1) => {
						if(item1?.child) {
							return (
								<Column 
									field={item1.field} title={item1.title}  key={index1} width={item1.width??"100px"} filterable={item1?.filterable??false} sortable={item1?.sortable??false} columnMenu={(item1?.filterable)?ColumnMenuTotal:null}
								>
								{
									item1.child.map(
										(item, index) => {
												return GetColumn(item, 100 + index, commandCellProps, onAction);
										})
								 }
								</Column>
							)
						} else {
							return GetColumn(item1, index1, commandCellProps, onAction);
						}
					})


			}
			{/* 커멘드 컬럼
			{ isVisiableCommandCell ? (
				<Column sortable={false} filterable={false} cell={(props) => <CommandCell {...props} {...commandCellProps} />} width="200px"/>
				) : null
			}*/}
		</Grid>		 	
		<style>
			{`
				.reduce-text-cell-grid.k-grid td, .reduce-text-cell-grid.k-grid .k-table-td {
					white-space: nowrap !important;
					text-overflow: clip !important;
				}
			`} 
		</style>
	</div>

	);
}

