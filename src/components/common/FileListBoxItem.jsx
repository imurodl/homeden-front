/**
 * FileListBoxItem
 *-------------------------------------------------------------------------------------------
 * FileListBoxItem 
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import Enumerable from "linq";
import { InputSeparator, InputSuffix, TextBox,InputClearValue } from '@progress/kendo-react-inputs';
import { SvgIcon } from '@progress/kendo-react-common';
import { 
  cancelIcon, 
  clipboardTextIcon, 
  pencilIcon,
  eyeIcon,
  trashIcon,
  uploadIcon,
  fileIcon,
  filePdfIcon,
  swapHorizontalIcon,
  refreshIcon
} from "@progress/kendo-svg-icons";
import { Button } from '@progress/kendo-react-buttons';
import { ListBox, ListBoxToolbar, processListBoxData } from '@progress/kendo-react-listbox';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { updateDocument,isEmptyObject, isExistItemObjectArray} from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';
import { Window } from '@progress/kendo-react-dialogs';

const EMPTY_VALUE = "";
const SELECTED_FIELD = 'selected';

const CardItem = props => {
  let {
    dataItem,
    onClick,
    isSelected,
    onDelete,
    onUpload,
    isUploading,
    selectedItem,
    onPreviewPDF,
    ...others
  } = props;

  // 파일 형식에 따른 아이콘 선택
  const getFileTypeIcon = (filename) => {
    return { icon: filePdfIcon, color: '#dc2626' }; // PDF 아이콘 (빨간색)
  };

  const handleFileClick = () => {
    // URL이 없는 경우 저장 후 미리보기 가능하다는 메시지 표시
    if (!dataItem?.file?.file_url) {
      alert("저장후 미리보기가 가능합니다");
      return;
    }
    
    // 파일 확장자 확인
    const fileExtension = dataItem?.file?.filename.split('.').pop().toLowerCase();
    
    if (fileExtension === 'pdf') {
      // PDF인 경우 모달로 미리보기
      if (onPreviewPDF) {
        onPreviewPDF({
          visible: true,
          url: dataItem?.file?.file_url,
          title: dataItem?.title || '문서 미리보기'
        });
      }
    } else {
      // 그 외 파일은 다운로드
      const link = document.createElement('a');
      link.href = dataItem?.file?.file_url;
      link.download = dataItem?.file?.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // 파일이 있는 경우 파일 아이콘 정보 가져오기
  const fileIconInfo = dataItem?.file?.file_id 
    ? getFileTypeIcon(dataItem?.file?.filename)
    : { icon: fileIcon, color: '#9ca3af' };
    
  // 삭제 버튼 핸들러
  const handleDelete = (e) => {
    e.stopPropagation();
    console.log('Deleting item:', dataItem);
    onDelete(dataItem);
  };
  
  // 업로드 버튼 핸들러 추가
  const handleUpload = (e) => {
    e.stopPropagation();
    onUpload(dataItem);
  };

  // 카드 선택 여부에 따른 클래스
  const cardClassName = `document-card ${isSelected ? 'selected' : ''} ${dataItem?.file?.file_id ? 'has-file' : 'no-file'}`;

  return (
    <div className={cardClassName} onClick={() => onClick(dataItem)}>
      <div className="card-header">
        <span className="document-title" title={dataItem?.title}>
          {dataItem?.title}
        </span>
        <div className="header-actions">
          {/* 파일 업로드 상태 표시 - 아이콘 클릭 시 파일 업로드/변경 */}
          {dataItem?.file?.file_id ? (
            <div className="file-status uploaded" onClick={handleUpload} title="클릭하여 파일 변경">
              <SvgIcon icon={uploadIcon} size="small" style={{color: '#3b82f6'}} />
            </div>
          ) : (
            <div className="file-status not-uploaded" onClick={handleUpload} title="클릭하여 파일 업로드">
              <SvgIcon icon={uploadIcon} size="small" style={{color: '#9ca3af'}} />
            </div>
          )}
        </div>
      </div>
      
      <div className="card-body">
        {dataItem?.file?.file_id ? (
          <div className="file-info">
            <span className="file-name" title={dataItem?.file?.filename}>
              {dataItem?.file?.filename}
            </span>
            <div className="file-actions">
              <div 
                className={`view-document-btn ${!dataItem?.file?.file_url ? 'disabled-btn' : ''}`}
                onClick={handleFileClick} 
                title={dataItem?.file?.file_url ? "미리보기" : "저장후 미리보기가 가능합니다"}
              >
                <SvgIcon icon={eyeIcon} size="small" style={{marginRight: '4px'}} />
                {dataItem?.file?.file_url ? "미리보기" : "저장후 미리보기 가능"}
              </div>
              <div 
                className="delete-btn" 
                onClick={handleDelete} 
                onMouseDown={(e) => e.stopPropagation()} 
                title="문서 삭제"
              >
                <SvgIcon icon={trashIcon} size="small" style={{color: '#ef4444'}} />
              </div>
            </div>
          </div>
        ) : (
          <div className="file-upload-notice" onClick={handleUpload}>
            <span className="upload-text">문서(PDF)를 업로드해주세요</span>
            <div 
              className="delete-btn" 
              onClick={handleDelete} 
              onMouseDown={(e) => e.stopPropagation()} 
              title="문서 삭제"
            >
              <SvgIcon icon={cancelIcon} size="small" />
            </div>
          </div>
        )}
      </div>
      {isUploading && selectedItem?.title === dataItem.title && (
        <div className="upload-loading-overlay">
          <div className="upload-spinner"></div>
          <span>업로드 중...</span>
        </div>
      )}
    </div>
  );
};

/* 치료 항목 리스트 정보 */
export const FileListBoxItem = (props) => {
  const {dropDownLabel, textField, defaultDatas, datas, onUpdate} = props;
  const [msg, setMsg] = React.useState({visible:false});
  const [itemList, setItemList] = React.useState([]);
  const [addItem, setaddItem] = React.useState("");
  const [selectItem, setSelectItem] = React.useState(null);
  const inputRef = React.useRef(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [previewModal, setPreviewModal] = React.useState({visible: false, url: '', title: ''});

  /* listbox 형태의 데이터 생성 */
  React.useEffect(() => {
    if(datas) {
      //datas 데이터에 selected 필드 추가
      const newData = datas.map((item,index ) => (
        { ...item, selected: false}
      ));		
      setItemList(newData);
    }
  }, [datas]);

  /* 추가 텍스트 변경 */
  const addItemChange = (event) => {
    setaddItem(event.target.value);
  }

  /* 상용구 선택 */
  const addChoiceItem = (value) => {
    if(String(value).trim() === EMPTY_VALUE) {
      return;
    }
    if(!isExistItemObjectArray(datas, "title", value)) {
      onUpdate([...datas,{ title:value, file:null}]);
    } else {
      setMsg({visible: true,title:"항목 추가",msg:"이미 존재하는 항목입니다."});
      return;			
    }
  }

  /* 아이템 추가 */
  const handleaddItemClick = (event) => {
    if(String(addItem).trim() === EMPTY_VALUE) {
      return;
    }
    if(!isExistItemObjectArray(datas, "title", addItem)) {
      onUpdate([...datas,{ title:addItem, file:null}]);
      setaddItem(EMPTY_VALUE); // 입력 필드 초기화
    } else {
      setMsg({visible: true,title:"항목 추가",msg:"이미 존재하는 항목입니다."});
      return;			
    }
  }

  /* 카드 클릭 핸들러 */
  const handleCardClick = (item) => {
    setSelectItem(item);
    setItemList(
      itemList.map((listItem) => {
        // 선택된 아이템 토글
        if (listItem.title === item.title) {
          listItem.selected = !listItem.selected;
        } else {
          // 다른 아이템은 선택 해제
          listItem.selected = false;
        }
        return listItem;
      })
    );
  }

  /* 문서 순서 변경 (위로) */
  const moveItemUp = () => {
    if(!selectItem) return;
    
    const index = itemList.findIndex(item => item.title === selectItem.title);
    if(index <= 0) return;
    
    const result = [...itemList];
    const temp = result[index];
    result[index] = result[index - 1];
    result[index - 1] = temp;
    
    setItemList(result);
    onUpdate(result);
  }
  
  /* 문서 순서 변경 (아래로) */
  const moveItemDown = () => {
    if(!selectItem) return;
    
    const index = itemList.findIndex(item => item.title === selectItem.title);
    if(index >= itemList.length - 1 || index < 0) return;
    
    const result = [...itemList];
    const temp = result[index];
    result[index] = result[index + 1];
    result[index + 1] = temp;
    
    setItemList(result);
    onUpdate(result);
  }
  
  /* 문서 삭제 */
  const removeItem = (item) => {
    if(!item) return;
    
    const result = itemList.filter(i => i.title !== item.title);
    setItemList(result);
    if(selectItem && selectItem.title === item.title) {
      setSelectItem(null);
    }
    onUpdate(result);
  }

  /* 에러 메시지 출력 */
  const setError = (message) => {
    console.error("업로드 오류:", message);
    setMsg({
      visible: true, 
      title: "업로드 오류", 
      msg: message
    });
    return;	
  }

  /* 파일 추가 -> s3에 업로드하고 추가된 파일ID와 함꼐 리스트 전달 */
  const changeFile = async (e) => {
    e.preventDefault();
    const file = e.target.files?.[0];
    if (!file) {
      alert("파일이 없습니다.");
      return;
    }
    
    // 파일 선택 후 input value 초기화 (같은 파일 재선택 가능하도록)
    e.target.value = '';

    try {
      // 업로드 진행 중 상태로 변경
      setIsUploading(true);
      
      // 파일 크기 확인 (10MB 제한)
      if (file.size > 10 * 1024 * 1024) {
        alert("파일 크기는 10MB 이하여야 합니다.");
        setIsUploading(false);
        return;
      }

      // 최대 3번 재시도
      let fileId = null;
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries && !fileId) {
        try {
          fileId = await updateDocument(file, file.name, "public/checkup3/documents", setError);
          if (fileId) break;
        } catch (error) {
          console.error(`업로드 시도 ${retryCount + 1} 실패:`, error);
          retryCount++;
          
          if (retryCount >= maxRetries) {
            throw new Error("최대 재시도 횟수를 초과했습니다.");
          }
          
          // 재시도 전 짧은 대기 시간
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }

      if (onUpdate && fileId) {
        //기존 데이터에 파일ID 추가
        let newFileist = datas.map(item => {
          if (item.title === selectItem?.title) {
            return {...item, file:{...item.file, file_id: fileId, filename: file.name}};
          }
          return item;
        });

        onUpdate(newFileist);
        
        // 성공 메시지 표시
        setMsg({
          visible: true, 
          title: "업로드 완료", 
          msg: "문서가 성공적으로 업로드되었습니다."
        });
        
        // 스크롤 방지를 위해 현재 포커스된 요소의 포커스 제거
        if (document.activeElement) {
          document.activeElement.blur();
        }
      } else {
        throw new Error("파일 ID를 받지 못했습니다.");
      }
    } catch (error) {
      console.error("파일 업로드 오류:", error);
      setError(error.message || "파일 업로드 중 오류가 발생했습니다.");
    } finally {
      // 업로드 완료 상태로 변경
      setIsUploading(false);
    }
  };

  const handleClick = () => {
    if (inputRef?.current) {
      inputRef.current.click();
    }
  };

  // FileListBoxItem 컴포넌트에서 handleUpload 함수 추가 및 CardItem에 전달
  const handleUpload = (item) => {
    setSelectItem(item);
    setItemList(
      itemList.map((listItem) => {
        if (listItem.title === item.title) {
          listItem.selected = true;
        } else {
          listItem.selected = false;
        }
        return listItem;
      })
    );
    // 파일 선택창 열기
    handleClick();
  };

  return  (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      <input 
          ref={inputRef} 
          type="file" 
          accept=".pdf" 
          onChange={changeFile} 
          style={{ display: "none" }}
        />

      <div className="document-controls d-flex flex-row mb-3">
        <div className="document-inputs d-flex flex-row flex-wrap align-items-end">
          {defaultDatas && defaultDatas.length > 0 && (
            <div className="dropdown-container mr-2">
              <DropDownList 
                className='document-dropdown'
                label={dropDownLabel??"선택"}
                style={{width: '180px', height: '40px'}} 
                data={defaultDatas.filter(defaultItem => 
                  !datas.some(existingItem => existingItem.title === defaultItem)
                )} 
                value={null}
                skipDisabledItems={true} 
                onChange={(e) => {addChoiceItem(e.value)}}
              />
            </div>
          )}
          <div className='direct-input-wrapper d-flex align-items-end'>
            <div className='direct-input-container'>
              <TextBox 
                  className='direct-input-textbox'
                  style={{height: '40px'}} 
                  value={addItem} 
                  onChange={addItemChange}
                  placeholder="발급서류 이름 직접 입력"
                  suffix={() => (					
                    <>
                      {addItem !== EMPTY_VALUE && (
                        <InputClearValue onClick={()=>{setaddItem(EMPTY_VALUE);}} >
                        <SvgIcon icon={cancelIcon} />
                        </InputClearValue>
                      )}
                    </>
                  )}
              />
            </div>
            <Button 
              className="add-document-btn ml-2"
              themeColor='primary' 
              fillMode={'solid'} 
              size={'medium'}
              onClick={handleaddItemClick}
              disabled={addItem === EMPTY_VALUE}
              style={{
                height: '35px',
                minWidth: '70px',
                marginLeft: '8px'
              }}
            >
              추가
            </Button>
          </div>
        </div>
      </div>
      
      <div className="document-card-container">
        {itemList.map((item, index) => (
          <CardItem 
            key={index} 
            dataItem={item} 
            onClick={handleCardClick}
            isSelected={item.selected}
            onDelete={removeItem}
            onUpload={handleUpload}
            isUploading={isUploading}
            selectedItem={selectItem}
            onPreviewPDF={setPreviewModal}
          />
        ))}
      </div>
      
      <style>
      {`
        .document-controls {
          margin-bottom: 15px;
          padding-left: 10px;
          padding-right: 20px;
        }
        
        .document-inputs {
          width: 100%;
          gap: 15px;
        }
        
        .dropdown-container {
          min-width: 180px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          margin-right: 15px;
          padding-left: 10px;
        }
        
        .direct-input-wrapper {
          display: flex;
          flex-direction: row;
          align-items: flex-end;
          flex: 1;
          min-width: 230px;
        }
        
        .direct-input-container {
          flex: 1;
          min-width: 170px;
          max-width: 100%;
          padding-left: 10px;
        }
        
        .direct-input-textbox {
          width: 100% !important;
        }
        
        .add-document-btn {
          flex-shrink: 0;
          z-index: 1;
        }
        
        /* 반응형 스타일 */
        @media (max-width: 576px) {
          .document-inputs {
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
            padding: 0 10px;
          }
          
          .dropdown-container, 
          .direct-input-wrapper {
            width: 100%;
            max-width: 100%;
            margin-right: 0;
            padding-right: 0;
          }
          
          .direct-input-wrapper {
            width: 100%;
          }
          
          .dropdown-container, 
          .direct-input-container {
            padding-left: 10px;
            padding-right: 10px;
          }
        }

        /* 기존 스타일 유지 */
        .document-card-container {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 16px;
          padding: 10px;
          max-height: 400px;
          overflow-y: auto;
        }
        
        .document-card {
          border-radius: 8px;
          background-color: #fff;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          overflow: hidden;
          transition: all 0.2s ease;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          border: 1px solid #e0e0e0;
          height: 120px;
        }
        
        .document-card:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
          transform: translateY(-2px);
        }
        
        .document-card.selected {
          border: 2px solid #2196f3;
          box-shadow: 0 4px 12px rgba(33, 150, 243, 0.2);
        }
        
        .document-card.has-file {
          background-color: #f8f9fa;
        }
        
        .document-card.no-file {
          background-color: #fff;
        }
        
        .card-header {
          padding: 8px 12px;
          background-color: #f5f5f5;
          border-bottom: 1px solid #eee;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .card-body {
          padding: 8px 12px;
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        
        .document-title {
          font-weight: bold;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 150px;
        }
        
        .file-status {
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }
        
        .file-status.uploaded {
          background-color: #e3f2fd;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .file-status.uploaded:hover {
          background-color: #bbdefb;
          transform: scale(1.1);
        }
        
        .file-status.not-uploaded {
          background-color: #f5f5f5;
          opacity: 0.5;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .file-status.not-uploaded:hover {
          background-color: #e3f2fd;
          opacity: 0.8;
        }
        
        .file-info {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        
        .file-name {
          font-size: 12px;
          color: #666;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .file-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 8px;
          width: 100%;
        }
        
        .view-document-btn {
          background-color: transparent;
          color: #1976d2;
          padding: 4px 0;
          font-size: 12px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          transition: all 0.2s ease;
          text-align: left;
          flex-grow: 1;
          margin-right: 8px;
          border: none;
        }
        
        .view-document-btn:hover {
          background-color: transparent;
          color: #0d47a1;
          text-decoration: underline;
        }
        
        .view-document-btn.disabled-btn {
          color: #bdbdbd;
          cursor: not-allowed;
          pointer-events: none;
        }
        
        .view-document-btn.disabled-btn:hover {
          text-decoration: none;
          color: #bdbdbd;
        }
        
        .file-upload-notice {
          color: #999;
          font-style: italic;
          font-size: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 100%;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .file-upload-notice:hover .upload-text {
          color: #2196f3;
          text-decoration: underline;
        }
        
        .delete-btn {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background-color: #f5f5f5;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer !important;
          transition: all 0.2s ease;
          color: #757575;
          opacity: 0.7;
          z-index: 10;
          position: relative;
        }
        
        .delete-btn:hover {
          background-color: #ffebee;
          color: #e53935;
          opacity: 1;
        }

        .upload-loading-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(255, 255, 255, 0.8);
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          z-index: 20;
          border-radius: 8px;
        }
        
        .upload-spinner {
          width: 24px;
          height: 24px;
          border: 3px solid #f3f3f3;
          border-top: 3px solid #3498db;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 8px;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}
      </style>
      
      {/* PDF 미리보기 모달 */}
      {previewModal.visible && (
        <Window 
          title={previewModal.title}
          onClose={() => setPreviewModal({visible: false, url: '', title: ''})}
          width={Math.min(window.innerWidth * 0.8, 1000)}
          height={Math.min(window.innerHeight * 0.8, 700)}
          draggable={true}
          resizable={true}
        >
          <iframe 
            src={previewModal.url}
            width="100%"
            height="100%"
            style={{
              border: 'none',
              borderRadius: '4px'
            }}
            title="PDF Preview"
          />
        </Window>
      )}
    </>
  );
}