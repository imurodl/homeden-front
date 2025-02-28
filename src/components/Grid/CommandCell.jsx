import * as React from 'react';
import { Dialog, DialogActionsBar } from '@progress/kendo-react-dialogs';
import { Button } from '@progress/kendo-react-buttons';


export const CommandCell = props => {
  const { dataItem } = props;
  const inEdit = dataItem?.inEdit??false;
  const isNewItem = dataItem.id === null;
  const [visible, setVisible] = React.useState(false);



  const onDeleteData = () => {
    props.remove(dataItem);
    setVisible(!visible);
  };
  const toggleDialog = () => {
    setVisible(!visible);
  };

  return <td className="k-command-cell">
      <Button themeColor={'primary'} onClick={() => inEdit ? isNewItem ? props.add(dataItem) : props.update(dataItem) : props.edit(dataItem)}>
          {inEdit ? isNewItem ? '추가' : '적용' : '편집모드'}
      </Button>
      <Button themeColor={inEdit ? isNewItem ? 'warning' : 'secondary' : 'error'} onClick={() => inEdit ? isNewItem ? props.discard(dataItem) : props.cancel(dataItem) : toggleDialog()}>
          {inEdit ? isNewItem ? '버림' : '취소' : '삭제'}
      </Button>
      {visible && 
        <Dialog title={'Delete Data'} onClose={toggleDialog} width={350}>
            <div>Are you sure you want to delete item with ID {dataItem.name}?</div>
            <DialogActionsBar>
                <Button onClick={onDeleteData}>삭제</Button>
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
  /*const getButton1 = () => {
    if(dataItem[targetField] === "가입대기") {
      return (<Button themeColor={'primary'} onClick={() => onAction('승인', dataItem[`id`])}>승인</Button>)
    } else if(dataItem[targetField] === "활성") {
      return null;
    } else if(dataItem[targetField] === "비활성") {
      return (<Button themeColor={'primary'} onClick={() => onAction('활성', dataItem[`id`])}>활성</Button>)
    }
  }
  const getButton2 = () => {
    if(dataItem[targetField] === "가입대기") {
      return (<Button themeColor={'error'} onClick={() => toggleDialog()}>거절</Button>)
    } else if(dataItem[targetField] === "활성") {
      return (<Button themeColor={'error'} onClick={() => onAction('비활성', dataItem[`id`])}>비활성</Button>)
    } else if(dataItem[targetField] === "비활성") {
      return null;
    }
  }*/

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
        <Dialog title={'reject item'} onClose={toggleDialog} width={350}>
            <div>선택 항목의 가입을 거절(비활성) 하시겠습니까? ({dataItem.name})</div>
            <DialogActionsBar>
                <Button onClick={onReject}>거절</Button>
                <Button onClick={toggleDialog}>취소</Button>
            </DialogActionsBar>
          </Dialog>
        }
  </td>;
};


