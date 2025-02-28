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
import { CommandCell } from './CommandCell';
import { GetColumn, DropDownCell, ImageCell, DropdownFilterCell, ActionButtonCell, ActionButtonCell2 } from './GridCellComponent';
import { ColumnMenuTotal } from './ColumnMenu';
import { orderBy, process, State, filterBy } from '@progress/kendo-data-query';
import { HeaderTdElement } from "@progress/kendo-react-data-tools";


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
	if(props?.dataItem?.status === "가입대기") {
		return <tr {...trElement.props} style={{backgroundColor: 'rgb(243, 23, 0, 0.32)'}}>{trElement.props.children}</tr>;
	} 
	return React.cloneElement(trElement, trElement.props, trElement.props.children);
};

export const DetailGrid = (props) => {
	const { columns, onAction, gridData, width, isShowToolBar, detailComponent, dataItemKey, initialSort, totalFilterable, totalPageable} = props;
	const [dataState, setDataState] = React.useState({...initialDataState, sort: initialSort});
	const [data, setData] = React.useState([]);

	React.useEffect( () => {
		setData(gridData);
  }, [gridData]);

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
		setDataState(event.dataState);
	};


	return (
	<div style={{margin: 0, width:`${width}`, overflow:`auto`}}>			
		{ isShowToolBar ? 
			<GridToolbar>			
			</GridToolbar>
			: null
		}


		<Grid 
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
				pageSizes: [5, 10, 15],
			}: false }	
			//rowRender={customRowRender}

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
												return GetColumn(item, 100 + index, {}, onAction);
										})
								 }
								</Column>
							)
						} else {
							return GetColumn(item1, index1, {}, onAction);
						}
					})
			}
		</Grid>		 	
		<style>
         {`
            .k-detail-row {
              background-color: lightgray !important;
            }
         `} 
        </style>
	</div>

	);
}

