import * as React from 'react';
import { Dialog, DialogActionsBar } from '@progress/kendo-react-dialogs';
import { Button } from '@progress/kendo-react-buttons';
import { DatePicker } from '@progress/kendo-react-dateinputs';
import { NumericTextBox } from '@progress/kendo-react-inputs';
import { BadgeSpan, convertKoreanPrice } from 'libs';
import { CommandCellStyle2 } from './CommandCellStyle2';

/* 모든 편집 (삭제 포함) */
export const CommandCell = props => {
  const { dataItem, onlyEdit } = props;

  const inEdit = dataItem?.inEdit??false;
  const isNewItem = dataItem.id === null;
  const [visible, setVisible] = React.useState(false);
  
  // 한글 입력 중인지 여부를 추적하는 ref
  const isComposing = React.useRef(false);
  
  // 컴포지션 이벤트 처리
  const handleCompositionStart = () => {
    isComposing.current = true;
  };
  
  const handleCompositionEnd = () => {
    isComposing.current = false;
  };
  
  // 항목 추가 처리
  const handleAdd = (item) => {
    // 한글 입력 중이면 처리하지 않음
    if (isComposing.current) return;
    props.add(item);
  };
  
  // 항목 업데이트 처리
  const handleUpdate = (item) => {
    // 한글 입력 중이면 처리하지 않음
    if (isComposing.current) return;
    props.update(item);
  };

  const onDeleteData = () => {
    props.remove(dataItem);
    setVisible(!visible);
  };
  const toggleDialog = () => {
    setVisible(!visible);
  };

  return <td className="k-command-cell">
    <div
      onCompositionStart={handleCompositionStart}
      onCompositionEnd={handleCompositionEnd}
    >
      { !onlyEdit ? (
        <>
          <Button 
            className="mx-1" 
            themeColor={'primary'} 
            size={'medium'} 
            onClick={() => inEdit ? 
              isNewItem ? 
                handleAdd(dataItem) : 
                handleUpdate(dataItem) : 
                props.edit(dataItem)}
          >
            {inEdit ? isNewItem ? '추가' : '적용' : '편집'}
          </Button>
          <Button 
            className="mx-1" 
            themeColor={inEdit ? isNewItem ? 'warning' : 'secondary' : 'error'} 
            size={'medium'} 
            onClick={() => inEdit ? 
              isNewItem ? 
                props.discard(dataItem) : 
                props.cancel(dataItem) : 
                toggleDialog()}
          >
            {inEdit ? isNewItem ? '버림' : '취소' : '삭제'}
          </Button>
        </>
        ) : (
        <>
          <Button 
            className="mx-1" 
            themeColor={'primary'} 
            size={'medium'} 
            onClick={() => inEdit ? 
              handleUpdate(dataItem) : 
              props.edit(dataItem)}
          >
            {inEdit ? '적용' : '편집'}
          </Button>
          {inEdit ? (
            <Button 
              className="mx-1" 
              themeColor={'secondary'} 
              size={'medium'} 
              onClick={() => props.cancel(dataItem)}
            >
              취소
            </Button>
          ) : null}
        </>
        )
      }
    </div>
      {visible && 
        <Dialog title={'삭제'} onClose={toggleDialog} width={350}>
            <div>{dataItem.name} 항목을 삭제하시겠습니까? </div>
            <DialogActionsBar>
                <Button themeColor={'error'} onClick={onDeleteData}>삭제</Button>
                <Button onClick={toggleDialog}>취소</Button>
            </DialogActionsBar>
          </Dialog>
        }
  </td>;
};

export const ApproveCommandCell = props => {
  const { dataItem, targetField, data, onAction } = props;
  const [visible, setVisible] = React.useState(false);

  const onReject = () => {
    onAction('거절', dataItem[`member_id`]);
    setVisible(!visible);
  };
  const toggleDialog = () => {
    setVisible(!visible);
  };
  
  const getButton1 = () => {
    if(dataItem[targetField] === 0) {
      return (<Button themeColor={'primary'} onClick={() => onAction('승인', dataItem[`member_id`])}>승인</Button>)
    } else  {
      return null;
    }
  }
  const getButton2 = () => {
    if(dataItem[targetField] === 0) {
      return (<Button themeColor={'error'} onClick={() => toggleDialog()}>거절</Button>)
    } else {
      return null;
    }
  }
  return <td className="k-command-cell">
          {getButton1()}
          {getButton2()}
      {visible && 
        <Dialog title={'거절'} onClose={toggleDialog} width={350}>
            <div>{dataItem.name}의 가입을 거절 하시겠습니까?</div>
            <DialogActionsBar>
                <Button themeColor={'error'} onClick={onReject}>거절</Button>
                <Button onClick={toggleDialog}>취소</Button>
            </DialogActionsBar>
          </Dialog>
        }
  </td>;
};

/* 일정 일자 셀 */
export const DateCell = (props) => {
  const value = props?.dataItem[props?.field];
 

	const handleChange = (event) => {
    const makeEvent = {dataItem:props?.dataItem , field:props?.field, value: event.value}
    props?.onChange(makeEvent);
  }
 
  return (
    <td {...props.tdProps}>
      { (props?.isInEdit) ? (
        <DatePicker 
          format={"yyyy/MM/dd"}
          value={new Date(value)}
          onChange={handleChange}
          min={new Date()}
        />
      ) : (
        <span>{value}</span>
      )
    } 
    </td>
  );
};

/* 숫자 일자 셀 */
export const NumbericCell = (props) => {
  const value = props?.dataItem[props?.field];


	const handleChange = (event) => {
    const makeEvent = {dataItem:props?.dataItem , field:props?.field, value: event.value}
    props?.onChange(makeEvent);
  }
 
  return (
    <td {...props.tdProps}>
      { (props?.isInEdit) ? (
        <NumericTextBox width={"100%"} value={value} min={props?.min??0} onChange={handleChange} />

      ) : (
        <span>{value}</span>
      )
    } 
    </td>
  );
};

/* 숫자 일자 셀 */
export const PriceCell = (props) => {
  const value = props?.dataItem[props?.field];


	const handleChange = (event) => {
    const makeEvent = {dataItem:props?.dataItem , field:props?.field, value: event.value}
    props?.onChange(makeEvent);
  }
 
  return (
    <td {...props.tdProps}>
      { (props?.isInEdit) ? (
        <NumericTextBox width={"100%"} min={props?.min??0} onChange={handleChange} />

      ) : (
        <span>{convertKoreanPrice(value)}</span>
      )
    } 
    </td>
  );
};

/* 이름 표시 Cell */
export const HighlightCell = props => {
  const {dataItem, field, fontcolor, targetValue} = props;
  const value = dataItem[field];

  return (

    <td {...props.tdProps} >
      {(!targetValue || targetValue === "" || value === targetValue) ? 
      <span style={{fontWeight: 'bold', color: fontcolor??'black'}}>{value}</span>
       : value
       }
    </td>
  );
};


/**
 * colorDefs 정의 
 * {
 *  "소속": {backgroundColor: '#e8f5e9', color: '#388e3c'}
 *  "가입대기": {backgroundColor: '#ffd3cc', color: '#c72600'}
 * }
 *  
 * */ 

  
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
     <BadgeSpan colorStyle={getColorStyle()} text={value} />
    </td>
  );
};

