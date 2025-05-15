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
import { cancelIcon, clipboardTextIcon } from "@progress/kendo-svg-icons";
import { Button } from '@progress/kendo-react-buttons';
import { ListBox, ListBoxToolbar, processListBoxData } from '@progress/kendo-react-listbox';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { updateDocument,isEmptyObject, isExistItemObjectArray} from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';

const EMPTY_VALUE = "";
const SELECTED_FIELD = 'selected';

const CustomItem = props => {
  let {
    dataItem,
    ...others
  } = props;

  const handleFileClick = () => {
  
    if (!props?.dataItem?.file?.file_url) return;
    
    // 파일 확장자 확인
    const fileExtension = props?.dataItem?.file?.filename.split('.').pop().toLowerCase();
    
    if (fileExtension === 'pdf') {
      // PDF인 경우 새 탭에서 열기
      window.open(props?.dataItem?.file?.file_url, '_blank');
    } else {
      // 그 외 파일은 다운로드
      const link = document.createElement('a');
      link.href = props?.dataItem?.file?.file_url;
      link.download = props?.dataItem?.file?.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };


  return <li {...others}>
            <div className='w-100'>
                <div className='w-100 d-flex flex-row justify-content-start align-items-center'>
                  <span style={{fontWeight: 'bold'}}>{props?.dataItem?.title}</span>
                  {props?.dataItem?.file?.file_id && (
                    <SvgIcon className='ml-2' icon={clipboardTextIcon} themeColor={'error'} onClick={handleFileClick} />
                  )}
                </div>
            </div>
        </li>;
};



/* 치료 항목 리스트 정보 */
export const FileListBoxItem = (props) => {
  const {dropDownLabel, textField, defaultDatas, datas, onUpdate} = props;
  const [msg, setMsg] = React.useState({visible:false});
  const [itemList, setItemList] = React.useState([]);
  const [addItem, setaddItem] = React.useState("");
  const [selectItem, setSelectItem] = React.useState(null);
  const inputRef = React.useRef(null);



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
		} else {
			setMsg({visible: true,title:"항목 추가",msg:"이미 존재하는 항목입니다."});
			return;			
		}
  }


  /* listbox item 선택 */
	const handleItemClick = (event, target) => {
		//선택 설정
		if(target === "messages") {
      setSelectItem(event.dataItem);
			setItemList(
				itemList.map((item) => {
					if (item.title === event.dataItem.title) {
						item[SELECTED_FIELD] = !item[SELECTED_FIELD];
					} else if (!event.nativeEvent.ctrlKey) {
						item[SELECTED_FIELD] = false;
					}
					return item;
				}),
			);
    }
	}

  /* 툴바 클릭 */
  const handleToolBarClick = (e) => { 
			let result = processListBoxData(itemList, [], e.toolName, SELECTED_FIELD);
      onUpdate(result.listBoxOneData);
  };



   /* 에러 메시지 출력 */
   const setError = (message) => {
    alert(message);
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

    //S3에 업로드
    const fileId = await updateDocument(file, file.name, "public/checkup3/documents", setError);
    if(onUpdate && fileId){

      //기존 데이터에 파일ID 추가
      let newFileist = datas.map(item => {
        if(item.title === selectItem?.title) {
          return {...item, file:{...item.file, file_id: fileId, filename: file.name}};
        }
        return item;
      });

      onUpdate(newFileist); 
    }

  };


  const handleClick = () => {
		if (inputRef?.current) {
			inputRef.current.click();
		}
	};

  React.useEffect(() => {
    if(selectItem) {

    }
  }, [selectItem]);


  return  (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
        <input 
            ref={inputRef} 
            type="file" 
            accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.ppt,.pptx" 
            onChange={changeFile} 
            style={{ display: "none" }}
          />


        {defaultDatas && defaultDatas.length > 0 && (
          <DropDownList 
            className='ml-2'
            label={dropDownLabel??"선택"}
            style={{width: '95%', height: '35px'}} 
            data={defaultDatas} 
            value={null}
            skipDisabledItems={true} 
            onChange={(e) => {addChoiceItem(e.value)}}
          />
        )}
        <div className='w-100 d-flex flex-row justify-content-start align-items-center'>
            <TextBox 
                className='mt-2 mb-2'
                style={{width: '300px',marginLeft: 10}} 
                value={addItem} 
                onChange={addItemChange}
                suffix={() => (					
                  <>
                    {addItem !== EMPTY_VALUE && (
                      <InputClearValue onClick={()=>{setaddItem(EMPTY_VALUE);}} >
                      <SvgIcon icon={cancelIcon} />
                      </InputClearValue>
                    )}
                    <InputSeparator />
                    <InputSuffix>
                      <Button themeColor='primary' fillMode={"flat"} rounded={null} onClick={handleaddItemClick}>직접추가</Button>
                    </InputSuffix>
                  </>
                )}
            />
            <Button className='ml-2' type="button" themeColor='primary' fillMode={'solid'} size={'small'} onClick={handleClick} disabled={!selectItem}>선택항목 문서변경</Button>
        </div>
        <ListBox
          style={{ height: 165, width: `95%`, marginLeft: 10 }}
          data={itemList}
          textField={textField??"title"}
          selectedField={SELECTED_FIELD}  
          onItemClick={(e) => {handleItemClick(e, "messages")}}		
          item={(props) => CustomItem(props)} 
          toolbar={() => (
            <ListBoxToolbar
              tools={['moveUp', 'moveDown','remove']}
              data={itemList}
              dataConnected={[]}
              onToolClick={handleToolBarClick}
            />
          )}     	
        />	
    </>
  );
}