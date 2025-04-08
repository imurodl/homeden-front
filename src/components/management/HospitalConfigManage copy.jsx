/**
 * HospitalConfigManage
 *-------------------------------------------------------------------------------------------
 * HospitalConfigManage 페이지
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import Enumerable from "linq";
import { useQueryClient } from '@tanstack/react-query';
import { useLocalization } from '@progress/kendo-react-intl';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardActions,
  CardFooter,
} from "@progress/kendo-react-layout";
import { InputSeparator, InputSuffix, TextBox,InputClearValue } from '@progress/kendo-react-inputs';
import { SvgIcon } from '@progress/kendo-react-common';
import { cancelIcon,plusIcon,trashIcon } from "@progress/kendo-svg-icons";
import { Button } from '@progress/kendo-react-buttons';
import { ListBox, ListBoxToolbar, processListBoxData } from '@progress/kendo-react-listbox';

import { 
  usePut,
  useManageHospitalStore,useSelectHospitalIdStore,
  isExistItemArray,isEmptyObject
} from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';

const EMPTY_VALUE = "";
const SELECTED_FIELD = 'selected';


/* 치료 항목 리스트 정보 */
export const HospitalConfigManage = () => {
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	      //선택 작업 의료기관
  const {manageHospitals} = useManageHospitalStore();                         //관리중인 의료기관리스트
  const [selectHospital, setSelectHospital] = React.useState(null);
  const [config, setConfig] = React.useState({});
  const [messagesList, setMessagesList] = React.useState([]);
  const [addMessage, setAddMessage] = React.useState("");

  /* 권한이 있는 선택 의료기관  */
  React.useEffect(() => {
    if(manageHospitals?.length > 0 && selectHospitalId) {
      const manageHospital = manageHospitals.find(x => x.id === selectHospitalId);
      if(manageHospital) {
        setSelectHospital(manageHospital);
      } else {
        setSelectHospital(null);
      }
    } else {
      setSelectHospital(null);
    }
  }, [selectHospitalId, manageHospitals ]);

  /* config 초기화 */
  React.useEffect(() => {
    if(selectHospital?.config) {
      setConfig(JSON.parse(selectHospital?.config));
    } else {
      setConfig({});
    }
  }, [selectHospital]);

  /* 상담 전달 체크 항목 */
  const messagesConfigs = React.useMemo(() => {
    if(config && config?.consultant_messages) {
      return config?.consultant_messages
    } else {
      return [];
    }
  }, [config]);







  React.useEffect(() => {
    if(messagesConfigs) {
      setMessagesList(Enumerable.from(messagesConfigs)
      .select((item) => ({ name: item,selected: false})).toArray());
    }
  }, [messagesConfigs]);

 


  /* 아이템 항목 수정 */
  const { mutate: updateHospitalConfig} = usePut([`updateHospitalConfig`,selectHospitalId], [], 0, 
    (data) => onSuccess(data), 
    (error) => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
  );
  const onSuccess = (data) => {
    if(data?.success) {
      queryClient.invalidateQueries({ queryKey: [`my-manage-hospital-list`] }); //요청 리스트 무효화하고 다시 조회
     } else {
      setMsg({visible: true,title:"항목 수정",msg:data?.message});
    }
  } 


	/* 상담 전달 체크 추가 텍스트 변경 */
	const addMessageChange = (event) => {
    console.log("addMessageChange",event.target.value);
		setAddMessage(event.target.value);
	}

  /* 상담 전달 체크 항목 추가 */
	const handleAddMessageClick = (event) => {
		//중복체크 후 저장
		if(!isExistItemArray(messagesConfigs, addMessage)) {
     
      const body = {
          ...selectHospital,
          config: 
          JSON.stringify(
            {
              ...config,
              consultant_messages: [...messagesConfigs,addMessage]
            }
          ),
        }
        console.log("body",body);
        updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospitalId}`,body:body});

		} else {
			setMsg({visible: true,title:"항목 추가",msg:"이미 존재하는 항목입니다."});
			return;			
		}
	}

  /* list item 선택 */
	const handleItemClick = (event, target) => {
		//선택 설정
		if(target === "messages") {
			setMessagesList(
				messagesList.map((item) => {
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
			let result = processListBoxData(messagesList, [], e.toolName, SELECTED_FIELD);

      const consultant_messages = Enumerable.from(result.listBoxOneData)
      .select((item) => (item.name))
      .toArray();

      const body = {
        ...selectHospital,
        config: 
        JSON.stringify(
          {
            ...config,
            consultant_messages: [...consultant_messages]
          }
        ),
      }
      console.log("body",body);
      updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospitalId}`,body:body});

  };


  return  (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      <CardBody className='d-flex flex-row p-0 m-0'>   
        
        <div className='d-flex flex-column m-1'> 
          {/* 상당 전달 사항 관리 */}
          <Card className='my-2' >
          <CardHeader style={{backgroundColor: "var(--light) !important"}}>
            <CardTitle> 상담 전달사항 체크박스 관리 </CardTitle>
          </CardHeader>
          <CardBody className='pt-0 d-flex flex-column'>
             <TextBox 
                className='mt-5 mb-2'
                style={{width: 300, marginLeft: 10}} 
                value={addMessage} 
                onChange={addMessageChange}
                suffix={() => (					
                  <>
                    {addMessage !== EMPTY_VALUE && (
                      <InputClearValue onClick={()=>{setAddMessage(EMPTY_VALUE);}} >
                      <SvgIcon icon={cancelIcon} />
                      </InputClearValue>
                    )}
                    <InputSeparator />
                    <InputSuffix>
                      <Button themeColor='primary' fillMode={"flat"} rounded={null} onClick={handleAddMessageClick}>추가</Button>
                    </InputSuffix>
                  </>
                )}
              />
              <ListBox
                style={{ height: 165, width: 300, marginLeft: 10 }}
                data={messagesList}
                textField="name"
                selectedField={SELECTED_FIELD}  
                onItemClick={(e) => {handleItemClick(e, "messages")}}		
                toolbar={() => (
                  <ListBoxToolbar
                    tools={['moveUp', 'moveDown','remove']}
                    data={messagesList}
                    dataConnected={[]}
                    onToolClick={handleToolBarClick}
                  />
                )}     	
              />	
          </CardBody>
          </Card>

          <Card className='my-2' >
          <CardHeader style={{backgroundColor: "var(--light) !important"}}>
            <CardTitle> 상담 전달사항 상용구 관리</CardTitle>
          </CardHeader>
          <CardBody className='pt-0 d-flex flex-wrap justify-content-start'>
            
          </CardBody>
          </Card>
         
        </div>

        <div className='m-1'> 
          {/* 계약상 주의사항 관리 */}
          
        </div> 

      </CardBody>

	  </>
  );
}