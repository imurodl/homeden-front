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
import { MessageDialog } from 'components/common/MessageDialog';



const customRowRender = (trElement,props) => {
	const trProps = {
		...trElement.props,
		className: `${trElement.props.className || ''} ${
			props.dataItem?.selected ? 'k-selected' : ''
		}`.trim()
	};
	
	return React.cloneElement(trElement, trProps, trElement.props.children);
};

const EDIT_FIELD = "inEdit"


export const InlineEditGrid = (props) => {
	const { columns, emptyItem, onInsert, onUpdate, onDelete, onAction, gridData, width, height, isShowToolBar, detailComponent, initialDataState, initialSort, dataItemKey, totalFilterable, totalPageable, selectable, onSelectionChange, customClassName, addButtonName} = props;
	const localizationService = useLocalization();
	const [msg, setMsg] = React.useState({visible:false});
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


	/* 디테일 확장 */
	const expandChange = (event) => {
		//console.log("expandChange",event);
    let newData = data.map((item) => {
      if (item.id === event.dataItem.id) {
        item.expanded = !event.dataItem.expanded;
      }
      return item;
    });
    setData(newData);
  };

	const onDataStateChange = (event) => {
		setDataState(event.dataState);
	};

	//항목 선택
	const selectionChange = (event) => {
		//console.log("selectionChange",event);
		const newData = data.map((item) => item[dataItemKey]  === event?.startDataItem[dataItemKey] ? 
		{...item, selected: true} : {...item, selected: false});
		//console.log("selectionChange",newData);
		setData(newData);
		if(onSelectionChange) {
			onSelectionChange(event?.startDataItem);
		}
	};

	// 에디트 관련 함수 ------------------------------------------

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
		//let index = data.findIndex((record) => record.id === dataItem.id);
		//data.splice(index, 1);	
		//setData([...data]);
		onDelete(dataItem);
	};

	//항목 변경 (업데이트)
	const update = (dataItem) => {
		const targetlItem = data.find((p) => p.id === dataItem.id);
		onUpdate(targetlItem);
  };

  //새 항목 추가
  const addNew = () => {
		let index = data.findIndex((record) => record.id === null);
		if(index > -1) {
			setMsg({visible: true,title:"추가",msg:"이미 추가 작업 항목이 있습니다."});
			return;
		}
    const newDataItem = {
			...emptyItem,
			inEdit: true,
			id: null,
    };
    setData([newDataItem, ...data]);
  };

	//새 항목 버림
	const discard = () => {
		let index = data.findIndex((record) => record.id === null);
		data.splice(index, 1);	
		setData([...data]);
  };

	//항목 추가
	const add = (dataItem) => {
		onInsert(dataItem);
	}

	const commandCellProps = {
		edit: enterEdit,
		remove: removeRecord,
		add: add,
		discard, discard,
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
	const customRowRender = (trElement,props) => {
		const trProps = {
			...trElement.props,
			className: `${trElement.props.className || ''} ${
				props.dataItem?.selected ? 'k-selected' : ''
			}`.trim()
		};
	
		return React.cloneElement(trElement, trProps, trElement.props.children);
	};


	return (
	<div className='p-0 pt-2 m-0' style={{width:`${width}`, overflow:`auto`}}>			
		<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
		{isShowToolBar ? 
			<GridToolbar>		
				  <Button title="Add new" themeColor={'primary'} onClick={addNew} type="button"> {addButtonName??'항목추가'} </Button>
			</GridToolbar>
			: null
			}

		<Grid 
			className={customClassName}
			resizable={true}	
			dataItemKey={dataItemKey}
			data={ process(data, dataState) }
			{...dataState}
			onDataStateChange={onDataStateChange}			
			detail={detailComponent} 
			expandField="expanded"
			onExpandChange={expandChange}

			filterable={totalFilterable??false}
			sortable={true}
			pageable={(totalPageable)? {
				buttonCount: 4,
				//pageSizes: [initialDataState?.take, initialDataState?.take*2, initialDataState?.take*3],
				pageSizes: [5, 10, 15],
			}: false }		
			//scrollable={'virtual'}
			//rowHeight={50}	
			selectable={selectable??false}
			onSelectionChange={selectionChange}
			selectedField="selected"	

			//cellRender={customCellRender}
			//rowRender={customRowRender}

			editable={true}
			editField={EDIT_FIELD}	
			onItemChange={itemChange}
			style={{height: height}}
		>
			{/* 일반컬럼*/}
			{ 
				
				columns.map(
					(item1, index1) => {
						if(item1?.child) {
							return (
								<Column 
									field={item1.field} title={item1.title}  key={index1} width={item1.width??"100px"} 
									filterable={item1?.filterable??false} sortable={item1?.sortable??false} columnMenu={(item1?.columnMenu && item1?.filterable)?ColumnMenuTotal:null}
								>
								{
									item1.child.map(
										(item, index) => {
												return GetColumn(item, 100 + index, (item1.type === "command" || item1.type === "commandStyle2") ? {...commandCellProps} : {}, onAction);
										})
								 }
								</Column>
							)
						} else {
							return GetColumn(item1, index1, (item1.type === "command" || item1.type === "commandStyle2") ? {...commandCellProps} : {}, onAction);
						}
					})


			}
			{/* 커멘드 컬럼 
			{ isVisiableCommandCell ? (
				<Column key="command" sortable={false} filterable={false} 
					cell={(props) => <CommandCell {...props} {...commandCellProps} />} 
					width="200px"
				/>
				) : null
			}*/}
		</Grid>		 	
		<style>
			{`
				.k-detail-row {
					background-color: lightgray !important;
				}
				.reduce-text-cell-grid.k-grid td, .reduce-text-cell-grid.k-grid .k-table-td {
					white-space: nowrap !important;
					//text-overflow: clip !important;
				}
			`} 
		</style>
	</div>

	);
}

