import * as React from 'react';
import { Button } from '@progress/kendo-react-buttons';

export const CommandCellStyle2 = props => {
  const { dataItem, onlyEdit } = props;
  const inEdit = dataItem?.inEdit??false;
  const isNewItem = dataItem.id === null;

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

  return <td className="k-command-cell" style={{textAlign: 'center', padding: '5px'}}>
    { !onlyEdit ? (
      <div 
        className="btn-actions-container"
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
      >
        <Button 
          className="edit-btn mr-1" 
          themeColor={'primary'} 
          size={'small'} 
          onClick={() => inEdit ? 
            isNewItem ? 
              handleAdd(dataItem) : 
              handleUpdate(dataItem) : 
              props.edit(dataItem)
          }
        >
          {inEdit ? isNewItem ? '추가' : '적용' : '편집'}
        </Button>
        <Button 
          className="delete-btn ml-1" 
          themeColor={inEdit ? isNewItem ? 'warning' : 'secondary' : 'error'} 
          size={'small'} 
          onClick={() => inEdit ? 
            isNewItem ? 
              props.discard(dataItem) : 
              props.cancel(dataItem) : 
              props.remove(dataItem)
          }
        >
          {inEdit ? isNewItem ? '버림' : '취소' : '삭제'}
        </Button>
      </div>
      ) : (
      <div 
        className="btn-actions-container"
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
      >
        <Button 
          className="edit-btn mr-1" 
          themeColor={'primary' } 
          size={'small'} 
          onClick={() => inEdit ? 
            handleUpdate(dataItem) : 
            props.edit(dataItem)
          }
        >
          {inEdit ? '적용' : '편집'}
        </Button>
        {inEdit ? (
          <Button 
            className="cancel-btn ml-1" 
            themeColor={'secondary'} 
            size={'small'} 
            onClick={() => props.cancel(dataItem)}
          >
            취소
          </Button>
        ) : null}
      </div>
      )
    }
    <style>{`
      .btn-actions-container {
        display: flex;
        justify-content: center;
        white-space: nowrap;
      }
      .edit-btn, .delete-btn, .cancel-btn {
        min-width: 40px;
        margin: 0 2px;
      }
    `}</style>
  </td>;
}; 