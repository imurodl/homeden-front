import * as React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';
import { Checkbox, Switch } from "@progress/kendo-react-inputs";
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { Button } from '@progress/kendo-react-buttons';
import { fileImageIcon, filterClearIcon } from '@progress/kendo-svg-icons';
import { Window } from '@progress/kendo-react-dialogs';
import { DatePicker } from "@progress/kendo-react-dateinputs";
import { GridColumn as Column} from "@progress/kendo-react-grid";
import { parseDate, formatDate} from '@progress/kendo-intl';
import { HeaderTdElement } from "@progress/kendo-react-data-tools";


import { isEmptyObject, setImageReSize,getFormatDate} from 'libs'
import { sampleSignature } from 'data/testData'
import { CommandCell, ApproveCommandCell } from './CommandCell';
import { CommandCellStyle2 } from './CommandCellStyle2';
import { ColumnMenuTotal } from './ColumnMenu';

/**
 * DropdownFilterCell
 * -------------------------------------------------------------------------------------------
 * 필터링 cell
 * Dropdown 지원 (선택가능목록)
 * -------------------------------------------------------------------------------------------
 * */
export const CategoryFilterCell = (props) => {
	return (
		<HeaderTdElement columnId={props.thProps?.columnId || ''} {...props.thProps}>
				<DropdownFilterCell {...props} data={props?.data} defaultItem={'선택'} />
		</HeaderTdElement>
	);
}
export const CategoryFilterCell2 = (props) => {
	return (
		<HeaderTdElement columnId={props.thProps?.columnId || ''} {...props.thProps}>
				<DropdownFilterCell2 {...props} source={props?.source} dataDef={props?.dataDef}  />
		</HeaderTdElement>
	);
}

export const GetColumn = (item, index, commandCellProps, onAction) => {
	
	if(item.type === "select") {
		return (
			<Column 
				field={item.field} title={item.title} key={index} width={item.width??"100px"} filterable={item?.filterable??false} sortable={item?.sortable??false} columnMenu={(item?.columnMenu && item?.filterable) ?ColumnMenuTotal:null}
				//cell={ (props) => <DropDownCell {...props} source={item.data??[]} dataDef={item?.dataDef} editable={item?.editable??false}/> }
				cells={{
					      filterCell: (props) =>  <CategoryFilterCell {...props} data={item?.data}  />,
			          data:(props) => <DropDownCell {...props} source={item.data??[]} dataDef={item?.dataDef} editable={item?.editable??false}/>
							}}
			/>	
		);
	} else if(item.type === "select2") {
			return (
				<Column 
					field={item.field} title={item.title} key={index} width={item.width??"100px"} filterable={item?.filterable??false} sortable={item?.sortable??false} columnMenu={(item?.columnMenu && item?.filterable) ?ColumnMenuTotal:null}
					//cell={ (props) => <DropDownCell {...props} source={item.data??[]} dataDef={item?.dataDef} editable={item?.editable??false}/> }
					cells={{
									filterCell: (props) =>  <CategoryFilterCell2 {...props} source={item.data??[]} dataDef={item?.dataDef}  />,
									data:(props) => <DropDownCell {...props} source={item.data??[]} dataDef={item?.dataDef} editable={item?.editable??false}/>
							}}

				/>	
			);
	} else if(item.type === "image") {
		return (
			<Column 
				field={item.field} title={item.title} key={index} width={item.width??"100px"} filterable={item?.filterable??false} sortable={item?.sortable??false} columnMenu={(item?.columnMenu && item?.filterable) ?ColumnMenuTotal:null}
				editable={item?.editable??false}
				cell={(props) => <ImageCell {...props} />} 
			/>	
		);
	
	} else if(item.type === "date") {
		return (
			<Column 
				filter={'date'}
				format="{0:yyyy/MM/dd}"
				field={item.field} title={item.title} key={index} width={item.width??"100px"} filterable={item?.filterable??false} sortable={item?.sortable??false} columnMenu={(item?.columnMenu && item?.filterable) ?ColumnMenuTotal:null}
				editable={item?.editable??false}
				//cells={{
				//	data:(props) => <DatePickerCell {...props} />
				//}}
				/>
		);
	} else if(item.type === "action-button") {
		return (
			<Column 
				field={item.field} title={item.title} key={index} width={item.width??"100px"} filterable={item?.filterable??false} sortable={item?.sortable??false} columnMenu={(item?.columnMenu && item?.filterable) ?ColumnMenuTotal:null}
				editable={item?.editable??false}
				cell={(props) => <ActionButtonCell {...props} name={item?.name} bgcolor={item?.bgcolor} onAction={onAction} />} 
				/>
		);
	} else if(item.type === "action-button2") {
		return (
			<Column 
				field={item.field} title={item.title} key={index} width={item.width??"100px"} filterable={item?.filterable??false} sortable={item?.sortable??false} columnMenu={(item?.columnMenu && item?.filterable) ?ColumnMenuTotal:null}
				editable={item?.editable??false}
				cell={(props) => <ActionButtonCell2 {...props} btname={item?.btname} bgcolor={item?.bgcolor} showCondition={item?.showCondition} data={item?.data} onAction={onAction} />} 
				/>
		);
	} else if(item.type === "action-switch") {
		return (
			<Column 
				field={item.field} title={item.title} key={index} width={item.width??"100px"} filterable={item?.filterable??false} sortable={item?.sortable??false} columnMenu={(item?.columnMenu && item?.filterable) ?ColumnMenuTotal:null}
				editable={item?.editable??false}
				cell={(props) => <ActionSwitchCell {...props} targetField={item?.targetField} onAction={onAction} />} 
				/>
		);
	} else if(item.type === "command") {
		return (
			<Column 
				key={index} sortable={false} filterable={false} width={item.width??"180px"} columnMenu={(item?.columnMenu && item?.filterable) ?ColumnMenuTotal:null}
				cell={(props) => <CommandCell {...props} {...commandCellProps} onlyEdit={item?.onlyEdit} />} 
				/>
		);
	}	else if(item.type === "commandStyle2") {
			return (
				<Column 
					key={index} sortable={false} filterable={false} width={item.width??"180px"} columnMenu={(item?.columnMenu && item?.filterable) ?ColumnMenuTotal:null}
					cells={{
						data:(props) => <CommandCellStyle2 {...props} {...commandCellProps} onlyEdit={item?.onlyEdit} />
					}}
					/>
			);
	} else if(item.type === "approveCommand") {
			return (
				<Column 
				key={index} sortable={false} filterable={false} width={item.width??"200px"} columnMenu={(item?.columnMenu && item?.filterable) ?ColumnMenuTotal:null}
				cell={(props) => <ApproveCommandCell {...props} targetField={item?.targetField} data={item?.data} onAction={onAction}/>} 
				/>
		);
	} else {
		return (
			<Column
				editor={item?.editor??null}
				field={item.field} title={item.title} key={index} width={item.width??"100px"} filterable={item?.filterable??false} sortable={item?.sortable??false} columnMenu={(item?.columnMenu && item?.filterable) ?ColumnMenuTotal:null}
				editable={item?.editable??false}
				cells={item?.cells}
				/>
		);
	}
}


/**
 * DropdownFilterCell
 * -------------------------------------------------------------------------------------------
 * 필터링 cell
 * Dropdown 지원 (선택가능목록)
 * -------------------------------------------------------------------------------------------
 * */
export const DropdownFilterCell = props => {
	let hasValue = value => Boolean(value && value !== props.defaultItem);
	const onChange = event => {
		hasValue = hasValue(event.target.value);
		props.onChange({
			value: hasValue ? event.target.value : '',
			operator: hasValue ? 'eq' : '',
			syntheticEvent: event.syntheticEvent
		});
	};
	const onClearButtonClick = event => {
		event.preventDefault();
		props.onChange({
			value: '',
			operator: '',
			syntheticEvent: event
		});
	};
	return <div className="k-filtercell">
				<DropDownList data={props.data} onChange={onChange} value={props.value || props.defaultItem} defaultItem={props.defaultItem} />
				<Button className='ml-1' title="Clear" disabled={!hasValue(props.value)} onClick={onClearButtonClick} svgIcon={filterClearIcon} />
			</div>;
};

export const DropdownFilterCell2 = props => {
	let hasValue = value => Boolean(value && value !== props.defaultItem);
	const onChange = event => {
		console.log(event);
		hasValue = hasValue(event.target.value);
		props.onChange({
			value: hasValue ? event.target.value : '',
			operator: hasValue ? 'eq' : '',
			syntheticEvent: event.syntheticEvent
		});
	};
	const onClearButtonClick = event => {
		event.preventDefault();
		props.onChange({
			value: '',
			operator: '',
			syntheticEvent: event
		});
	};
	return <div className="k-filtercell">
				<DropDownList data={props.data} onChange={onChange} value={props.value || props.defaultItem} defaultItem={props.defaultItem} />
				<Button className='ml-1' title="Clear" disabled={!hasValue(props.value)} onClick={onClearButtonClick} svgIcon={filterClearIcon} />
			</div>;
};

/**
 * DatePickerCell
 * -------------------------------------------------------------------------------------------
 * cell 편집에서 DatePicker 형태의 cell로 편집 가능하도록 표현하고 적용하는 컴포넌트
 * -------------------------------------------------------------------------------------------
 * */
export const DatePickerCell = (props) => {
	const { dataItem, editable, onChange, format} = props;
	const value = dataItem[props.field]; 
	const [state, setState] = React.useState(parseDate(value, "yyyy-MM-ddTHH:mm:ss.SSSXXX"));

	const handleChange = (event) => {
		const makeEvent = {dataItem:dataItem , field:props.field, value: event.value}
		setState(event.value);
		onChange(makeEvent);
    }

	if (!dataItem.inEdit || !editable ) {
		return (
			<td> {(value === null) ? '' : formatDate(new Date(state), format)}</td>
		);
	}
	return (
		<td>
			<DatePicker 
			format={format}
			value={new Date(state)}
			label={props.label} onChange={handleChange}/>
		</td>
	);
};

/**
 * DropDownCell
 * -------------------------------------------------------------------------------------------
 * cell 편집에서 DropDown 형태의 cell로 편집 가능하도록 표현하고 적용하는 컴포넌트
 * 선택항목의 내용이 object형도 지원
 * source -> array
 * value -> object or 일반
 * -------------------------------------------------------------------------------------------
 * */
export const DropDownCell = (props) => {
	const { dataItem, source, onChange, width, dataDef, editable} = props;
	const value = dataItem[props.field]; 
	
  const getItem = () => {
		if(!dataDef || isEmptyObject(dataDef) ) {
			return value;
		} else {
			return source.find((p) => p[`${dataDef?.dataItemKey}`] == `${value}`);
		}
  };
	const [selectItem, setSelectItem] = React.useState(getItem); //object


	React.useEffect( () => {
	}, [selectItem]);
	
	const handleChange = (event) => {
		let makeEvent = {dataItem:dataItem , field:props.field};
		if(!dataDef || isEmptyObject(dataDef) ) {
			makeEvent = {...makeEvent,  value: event.value};	
		} else {
			makeEvent = {...makeEvent,  value: event.value[`${dataDef?.dataItemKey}`]};	
		}
		setSelectItem(event.value);
		onChange(makeEvent);	
  }

	if (!dataItem.inEdit || !editable) {
		return (
			<td> 
				{ 
					(!dataDef || isEmptyObject(dataDef)) ? (
						selectItem
					) : (
						selectItem[dataDef?.textField]
					)
				} 
			</td>
		);
	}
	return (
		<td>
			<DropDownList
				style={{ width: `${width}` }}
				onChange={handleChange}
				data={source}
				value={selectItem}
				textField={dataDef?.textField??''}
				dataItemKey={dataDef?.dataItemKey?`${dataDef?.dataItemKey}`:''}
			/>
		</td>
	);
};


/**
 * CheckBoxCell
 * -------------------------------------------------------------------------------------------
 * cell 편집에서 CheckBox 형태의 cell로 편집 가능하도록 표현하고 적용하는 컴포넌트
 * 변경사항은 위에 전달
 * -------------------------------------------------------------------------------------------
 * */
export const CheckBoxCell = (props) => {
	const { dataItem, onChange, editable} = props;
	const localizationService = useLocalization();
	const value = dataItem[props.field]; 
	const [state, setState] = React.useState(Boolean(value));

	const handleChange = (event) => {
		const makeEvent = {dataItem:dataItem , field:props.field, value: Number(event.value)}
		setState(event.value);
		onChange(makeEvent);
    }

	if (!dataItem.inEdit || !editable) {
		return (
			<td> {(value === null) ? '' : value.toString()}</td>
		);
	}
	return (
		<td>
			<Checkbox defaultChecked={state} label={props.label} onChange={handleChange}/>
		</td>
	);
};



/**
 * ImageCell
 * -------------------------------------------------------------------------------------------
 * 이미지 존재시 아이콘 존재하며 클릭하면 해당 이미지 보이기
 * -------------------------------------------------------------------------------------------
 * */
export const ImageCell = (props) => {
	const { dataItem } = props;
	const localizationService = useLocalization();
	const value = dataItem[props?.field]; 
	const [visible, setVisible] = React.useState(false);
	const [windowSize, setWindowSize ] = React.useState({});
	const [backSize, setbackSize ] = React.useState({});

	const toggleWindow  = () => {
		setVisible(!visible);
	}

	const resizeWindow = React.useCallback (
		() => {
			setbackSize({width:window.innerWidth-100, height:window.innerHeight-100});
	},[backSize.width, backSize.height]);

	React.useLayoutEffect(() => {	
		window.addEventListener('resize', () => resizeWindow(), false)
		resizeWindow();
		return () => window.removeEventListener('resize',resizeWindow);
		
	}, [])


	React.useEffect(() => {
		//console.log(value)
		const img = new Image();
		img.src = sampleSignature;
		img.onload = function() {
			const size = setImageReSize({width:img.width, height:img.height},backSize);
			setWindowSize({width:size.width, height: size.height+90});
		}
	},[backSize.width, backSize.height]);


	
	if ( !value || !value === "") {
		return (
			<td></td>
		);
	}
	return (
		<td>
			<Button className="image-cell-button" svgIcon={fileImageIcon} type="button" onClick={toggleWindow} />
			{visible && 
				<>
				<Window 
				draggable={false}
				title={`${localizationService.toLanguageString(`dbcolumms.${props?.field}`)}`} 
				onClose={toggleWindow} initialWidth={windowSize?.width??350}  initialHeight={windowSize?.height??350}
				>
 					<img
							src={value}
							alt=""
							style={{ width: "100%", height: "auto", border: `1px solid var(--kendo-color-border)`}}
					/>
				</Window>
				</>
			}
		</td>

	);
};


/**
 * ActionSwitchCell
 * -------------------------------------------------------------------------------------------
 * 액션버튼 존재시 아이콘 존재하며 클릭하면 해당 이미지 보이기
 * -------------------------------------------------------------------------------------------
 * */
export const ActionSwitchCell = (props) => {
	const { dataItem, targetField, onAction } = props;
	const value = dataItem[targetField];

	const handleAction = (e) => {
		onAction(dataItem,e?.value);
	}
	
	if ( dataItem?.id < 0 ) {
		return (
			<td></td>
		);
	}

	return (
		<td>
			<Switch checked={value} onChange={handleAction} />
		</td>
	);
};


/**
 * ActionButtonCell
 * -------------------------------------------------------------------------------------------
 * 액션버튼 존재시 아이콘 존재하며 클릭하면 해당 이미지 보이기
 * -------------------------------------------------------------------------------------------
 * */
export const ActionButtonCell = (props) => {
	const { dataItem, name, bgcolor, onAction } = props;

	const handleAction = () => {
		onAction(name, dataItem?.id);
	}
	return (
		<td>
			<Button type="button" themeColor={bgcolor} fillMode="solid" onClick={handleAction}>{name}</Button>
		</td>
	);
};


/**
 * ActionButtonCell2
 * -------------------------------------------------------------------------------------------
 * 액션버튼 존재시 아이콘 존재하며 클릭하면 해당 이미지 보이기
 * -------------------------------------------------------------------------------------------
 * */
export const ActionButtonCell2 = (props) => {
	const { dataItem, btname, bgcolor, showCondition, data, onAction } = props;
	const value = dataItem[props?.field]; 

	const handleAction = () => {
		onAction(btname, dataItem?.id);
	}
	if ( showCondition === value ) {
		return (
			<td>
				<Button type="button" themeColor={bgcolor} fillMode="solid" onClick={handleAction}>{btname}</Button>
			</td>
		);
	}
	
	return (
		<td>{data[`${value}`]}</td>
	);
};

/* bage형태의 컬러 적용 표시 Cell */
export const StatusBadgeCustomCell = props => {
  const {dataItem, field, colordefs} = props;
  const value = dataItem[field];

  const getColorStyle = () => {
    if(colordefs && colordefs[`${value}`]) {
      return colordefs[`${value}`];
    } else {
      return { backgroundColor: '#c5c5c5', color: '#4f4e4f' };
    }
  }

  return (
    <td {...props.tdProps} colSpan={1} style={{textAlign: 'center'}}>
     <span className="badge-span" style={getColorStyle()}>{value}</span>
    </td>
	);
};

