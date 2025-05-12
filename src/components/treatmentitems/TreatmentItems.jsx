/**
 * TreatmentItems
 *-------------------------------------------------------------------------------------------
 * TreatmentItems 페이지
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

import { 
  useLoginInfoStore, useSelectHospitalIdStore,
  useGet,usePost,useDelete,usePut,
  getFormatDate,
  isEmptyObject
 } from 'libs';
import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { statusDef, treatmentUnitDef, treatmentUnitArray, emptyImage, defaultAvatar  } from 'data/defineDatas'
import { MessageDialog } from 'components/common/MessageDialog';
import { TreatmentOptions } from './TreatmentOptions';

const emptyItem = {
  name: "",
  type: 0,
  image_info: null,
  info: null,
  video_info: null,
}


const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "name", dir: "desc"}];
const INITIAL_DATA_STATE = {
	sort: INITIAL_SORT,
	take: 50,
	skip: 0,
};

const COLUMNS = [
  { type: "text", field: "ai_key", title: `키`, width:"150px", editable:true, filterable: false, sortable:true, columnMenu:false},
  { type: "text", field: "name", title: `항목명`, width:"250px", editable:true, filterable: false, sortable:true, columnMenu:false},
  { type: "select", field: "type", title: `치료단위`, width:"130px", editable:true, filterable: true, sortable:true, columnMenu:false,
    data: treatmentUnitArray, dataDef: {dataItemKey: "key", textField: "value"}},
]


/* 치료 항목 리스트 정보 */
export const TreatmentItems = (props) => {
  const {selectedItem, setSelectedItem, totalItemList, totalOptionList, updateItem, addEnable, editEnable, adminMode, onlyEditCommand} = props;
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});
  const {loginInfo} = useLoginInfoStore();   
  const [gridData, setGridData] = React.useState([]);
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	//선택 작업 의료기관

  console.log("loginInfo",adminMode, loginInfo, selectHospitalId);


  /* 치료 항목 리스트 데이터 조회 후 기존 선택 항목 있다면 select 처리 */
  React.useEffect(() => {
    
    if(totalItemList) {
      const newData = totalItemList.map((item) => (item?.code  === selectedItem?.code) ? 
      {...item, selected: true} : {...item, selected: false});
      setGridData(newData);
    } else {
      setGridData([]);
    }
  }, [totalItemList,selectedItem]);


  /* 항목 추가 */
  const { mutate: insertItem} = usePost([`insertItem`], [], 0, 
    (data) => onSuccess(data), 
    (error) => setMsg({visible: true,title:"항목 추가",msg:"항목 추가에 실패했습니다."})
  );
  const onSuccess = (data) => {
    if(data?.success && data?.code === "0000") {    
      queryClient.invalidateQueries({ queryKey: [`treatmentitemlist`] }); //요청 리스트 무효화하고 다시 조회
    } else {
      setMsg({visible: true,title:"항목 추가",msg:data?.message});
    }
  }
  
  /* 항목 삭제 */
  const { mutate: deleteItem} = useDelete([`deleteItem`], [], 0, 
    (data) =>deleteSuccess(data), 
    (error) => setMsg({visible: true, title:`항목 1삭제`,msg:`항목 삭제에 실패했습니다`})
  );
  const deleteSuccess = (data) => {
    if(data?.success) {
      queryClient.invalidateQueries({ queryKey: [`treatmentitemlist`] }); //요청 리스트 무효화하고 다시 조회
    } else {
      setMsg({visible: true,title:"항목 삭제",msg:data?.message});
    }
  }




  // 항목 추가 (api 호출)
  const onInsert = (data) => {
    console.log("onInsert",data);
    if(!addEnable) return;
    
    //공백제거
    data.name = data.name.trim();
    data.ai_key = data.ai_key.trim();

    if(data?.name === "" ) {
      setMsg({visible: true,title:"항목 추가",msg:"항목 이름을 입력해주세요."});
      return;
    }
    insertItem({url:`/v1/admin/checkup-report3/treatment-item`,body:data});
  }

  // 항목 삭제 (api 호출)
  const onDelete = (data) => {
    if(!addEnable) return;

    deleteItem(`/v1/admin/checkup-report3/treatment-item/${data?.code}`);
  }

  
  // 항목 수정 (api 호출) 
  const onUpdate = (data) => {
    console.log("onUpdate",data);
    if(data?.ai_key === "" && data?.name === "") {
      setMsg({visible: true,title:"항목 추가",msg:"빈 항목이 존재합니다."});
      return;
    }
  
    if(adminMode) {
      const body = {
        default_option_code: data?.default_option_code, //변경 대상
        ai_key: data?.ai_key,
        name: data?.name,
        type: data?.type,
        info: isEmptyObject(data?.info) ? null : JSON.stringify(data?.info),
        image_info: JSON.stringify(data?.image_info),
        //video_info: JSON.stringify(data?.video_info),
      }
      updateItem({url:`/v1/admin/checkup-report3/treatment-item/${data?.code}`,body:body});

    } else {     
      const body = {
        default_option_code: data?.default_option_code, //변경 대상
        hospital_id: selectHospitalId, //
        info: isEmptyObject(data?.info) ? null : JSON.stringify(data?.info),
        image_info: JSON.stringify(data?.image_info),
        //video_info: JSON.stringify(data?.video_info),
      }
      updateItem({url:`/v1/dentist/checkup-report3/hospital-treatment-item/${data?.code}`,body:body});
    }
  }



  return  (
      <div>    
        <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
        {/* 치료 항목 리스트 */}
        <Card className='my-2' >
          <CardHeader style={{backgroundColor: "var(--light) !important"}}>
            <CardTitle>치료 항목</CardTitle>
          </CardHeader>

          <CardBody className='pt-0 d-flex flex-wrap justify-content-start'>
            <InlineEditGrid 
              dataItemKey={DATA_ITEM_KEY}
              width={"auto"}
              height={"400px"}
              isShowToolBar={addEnable??false}
              initialDataState={INITIAL_DATA_STATE}
              initialSort={INITIAL_SORT}
              isVisiableCommandCell={false}
              detailComponent={null}
              totalFilterable={false}
              totalPageable={false}
              columns={(editEnable) ? [
                ...COLUMNS,
                { type: "command", field: "", title: ``, editable:false, filterable: false, sortable:false, onlyEdit:onlyEditCommand??false}
              ] : COLUMNS} 
              //onAction={null}
              gridData={gridData}
              selectable={{
                enabled: true,
                mode: 'single'
              }}
              emptyItem={emptyItem}
              onInsert={onInsert}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onSelectionChange={(data) => setSelectedItem(data)}
            />          
          </CardBody>
        </Card>
        
          
      </div>

  );
}