/**
 * ListBoxItem
 *-------------------------------------------------------------------------------------------
 * ListBoxItem 
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import Enumerable from "linq";
import { InputSeparator, InputSuffix, TextBox,InputClearValue } from '@progress/kendo-react-inputs';
import { SvgIcon } from '@progress/kendo-react-common';
import { cancelIcon } from "@progress/kendo-svg-icons";
import { Button } from '@progress/kendo-react-buttons';
import { ListBox, ListBoxToolbar, processListBoxData } from '@progress/kendo-react-listbox';
import { DropDownList } from '@progress/kendo-react-dropdowns';

import { isExistItemArray,isEmptyObject} from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';

const EMPTY_VALUE = "";
const SELECTED_FIELD = 'selected';


/* 치료 항목 리스트 정보 */
export const ListBoxItem = (props) => {
  const {dropDownLabel, textField, defaultDatas, datas, onUpdate} = props;
  const [msg, setMsg] = React.useState({visible:false});
  const [itemList, setItemList] = React.useState([]);
  const [addItem, setaddItem] = React.useState("");


  /* listbox 형태의 데이터 생성 */
  React.useEffect(() => {
    if(datas) {
      setItemList(Enumerable.from(datas)
      .select((item) => ({ name: item, selected: false})).toArray());
    }
  }, [datas]);


	/* 추가 텍스트 변경 */
	const addItemChange = (event) => {
		setaddItem(event.target.value);
	}

  /* 상담 사용구 선택 */
  const addChoiceItem = (value) => {
    if(!isExistItemArray(datas, value)) {
      onUpdate([...datas,value]);
		} else {
			setMsg({visible: true,title:"항목 추가",msg:"이미 존재하는 항목입니다."});
			return;			
		}
  }

  /* 아이템 추가 */
  const handleaddItemClick = (event) => {
    console.log("addItem", addItem);
    if(String(addItem).trim() === EMPTY_VALUE) {
      return;
    }
    if(!isExistItemArray(datas, addItem)) {
      onUpdate([...datas,addItem]);
		} else {
			setMsg({visible: true,title:"항목 추가",msg:"이미 존재하는 항목입니다."});
			return;			
		}
  }


  /* listbox item 선택 */
	const handleItemClick = (event, target) => {
		//선택 설정
		if(target === "messages") {
			setItemList(
				itemList.map((item) => {
					if (item.name === event.dataItem.name) {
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
      const editItems = Enumerable.from(result.listBoxOneData)
      .select((item) => (item.name))
      .toArray();

      onUpdate(editItems);
  };


  return  (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
        {defaultDatas && defaultDatas.length > 0 && (
          <DropDownList 
            className='ml-2 homeden-dropdown'
            label={dropDownLabel??"선택"}
            style={{width: '95%'}} 
            data={defaultDatas} 
            value={null}
            skipDisabledItems={true} 
            onChange={(e) => {addChoiceItem(e.value)}}
          />
        )}

        <TextBox 
          className='mt-2 mb-2 homeden-textbox'
          style={{width: '95%',marginLeft: 10}} 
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
        <ListBox
          className='homeden-listbox'
          style={{ height: 165, width: `95%`, marginLeft: 10 }}
          data={itemList}
          textField={textField??"name"}
          selectedField={SELECTED_FIELD}  
          onItemClick={(e) => {handleItemClick(e, "messages")}}		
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