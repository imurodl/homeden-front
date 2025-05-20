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


export const InlineEditGrid = React.forwardRef((props, ref) => {
	const { columns, emptyItem, 
		gridData, width, height, isShowToolBar, detailComponent, 
		initialDataState, initialSort, dataItemKey, 
		totalFilterable, totalPageable, selectable, 
		onInsert, onUpdate, onDelete, onAction, 
		onSelectionChange, customClassName, addButtonName,
		buttonSize,
	} = props;
	const [msg, setMsg] = React.useState({visible:false});
	const [dataState, setDataState] = React.useState({...initialDataState, sort: initialSort});
	const [data, setData] = React.useState([]);
	const [isEditing, setIsEditing] = React.useState(false); // 편집 모드 상태 관리

	// 외부에서 접근할 수 있도록 ref에 함수 노출
	React.useImperativeHandle(ref, () => ({
		addNew
	}));

	React.useEffect( () => {
		setData(gridData);
  }, [gridData]);

  // 항목 편집 상태 확인
  React.useEffect(() => {
    const editing = data.some(item => item.inEdit === true);
    setIsEditing(editing);
  }, [data]);

	/* 디테일 확장 */
	const expandChange = (event) => {
    let newData = data.map((item) => {
      if (item.id === event.dataItem.id) {
        item.expanded = !event.dataItem.expanded;
      }
      return item;
    });
    setData(newData);
  };

	const onDataStateChange = (event) => {
    // 편집 중이 아닐 때만 데이터 상태 변경
    if (!isEditing) {
		  setDataState(event.dataState);
    }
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
    try {
      let index = data.findIndex((record) => record.id === dataItem.id);
      if (index >= 0) {
        // 수정할 데이터의 원본 복사본 저장
        const newData = [...data];
        newData[index] = {
          ...newData[index], 
          inEdit: true, 
          originalItem: {...newData[index]}
        };
        setData(newData);
      }
    } catch (error) {
      console.error("편집 모드 진입 중 오류:", error);
    }
  };

	//항목 수정 취소
	const cancel = (dataItem) => {
    try {
      const targetItem = data.find((item) => item.id === dataItem.id);
      if (targetItem && targetItem.originalItem) {
        // 원본 데이터로 복원
        const newData = data.map((item) => 
          item.id === targetItem.id ? 
            {...targetItem.originalItem, inEdit: false} : 
            item
        );
        setData(newData);
      }
    } catch (error) {
      console.error("편집 취소 중 오류:", error);
    }
  };

	//항목 수정 
	const itemChange = (event) => {	
		// 이벤트가 composition 관련 이벤트인지 확인 (한글 입력 중인지)
		const isComposition = event.syntheticEvent && 
			(event.syntheticEvent.nativeEvent.type === 'compositionstart' || 
			 event.syntheticEvent.nativeEvent.type === 'compositionupdate' || 
			 event.syntheticEvent.nativeEvent.type === 'compositionend');
		
		// 입력 중인 한글이 완성되었거나 다른 입력인 경우만 상태 업데이트
		if (!isComposition || event.syntheticEvent.nativeEvent.type === 'compositionend') {
			const newData = data.map((item) => 
				item.id === event.dataItem.id 
					? { ...item, [event.field || '']: event.value } 
					: item
			);
			setData(newData);
		}
	};

	//항목 삭제
	const removeRecord = (dataItem) => {
		onDelete(dataItem);
	};

	//항목 변경 (업데이트)
	const update = (dataItem) => {
		const targetlItem = data.find((p) => p.id === dataItem.id);
		onUpdate(targetlItem);
  };

  //새 항목 추가
  const addNew = () => {
		// 이미 편집 중인 항목이 있는지 확인
		let index = data.findIndex((record) => record.id === null);
		if(index > -1) {
			setMsg({visible: true,title:"추가",msg:"이미 추가 작업 항목이 있습니다."});
			return;
		}
		
		// 새 데이터 아이템 생성
    const newDataItem = {
			...emptyItem,
			inEdit: true,
			id: null,
      _isNew: true, // 새 항목 표시
    };
		
		// 현재 데이터 복사 후 새 아이템 추가 (정렬 중지 상태로)
		const newData = [newDataItem, ...data];
		setData(newData);
  };

	//새 항목 버림
	const discard = () => {
		let index = data.findIndex((record) => record.id === null);
		if(index > -1) {
      // 삭제 후 데이터 업데이트
      const newData = [...data];
      newData.splice(index, 1);
      setData(newData);
    }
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



	return (
	<div className='p-0 m-0' style={{width:`${width}`, overflow:`auto`}}>			
		<MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
		{isShowToolBar ? 
			<GridToolbar className='p-0 m-0'>		
				  <Button 
            title="Add new" 
            themeColor={'primary'} 
            onClick={addNew} 
            type="button" 
            size={buttonSize??'medium'}
            disabled={isEditing} // 편집 중일 때는 버튼 비활성화
          > 
            {addButtonName??'항목추가'} 
          </Button>
			</GridToolbar>
			: null
			}

		<Grid 
			className={customClassName}
			resizable={true}	
			dataItemKey={dataItemKey}
			data={isEditing ? data : process(data, dataState)}
			{...dataState}
			onDataStateChange={onDataStateChange}			
			detail={detailComponent} 
			expandField="expanded"
			onExpandChange={expandChange}

			filterable={isEditing ? false : totalFilterable??false}
			sortable={isEditing ? false : true}
			pageable={(totalPageable && !isEditing)? {
				buttonCount: 4,
				pageSizes: [5, 10, 15],
			}: false }		
			selectable={isEditing ? false : selectable??false}
			onSelectionChange={selectionChange}
			selectedField="selected"	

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
});

