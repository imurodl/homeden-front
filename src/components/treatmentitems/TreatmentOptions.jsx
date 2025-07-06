/**
 * TreatmentOptions
 *-------------------------------------------------------------------------------------------
 * TreatmentOptions 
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


import { Button } from '@progress/kendo-react-buttons';
import { 
  useLoginInfoStore, useSelectHospitalIdStore,
  useGet,usePost,useDelete,usePut,
  getFormatDate,
  isEmptyObject
 } from 'libs';
import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { defaultTypeDef } from 'data/defineDatas'
import { MessageDialog } from 'components/common/MessageDialog';



const DATA_ITEM_KEY = "code";
const INITIAL_SORT = [ { field: "name", dir: "acs"}];
const INITIAL_DATA_STATE = {
	sort: INITIAL_SORT,
	take: 50,
	skip: 0
};




/* 치료 항목 리스트 정보 */
export const TreatmentOptions = (props) => {
  const {selectedItem, addEnable,editEnable, setSelectedItem, totalItemList, totalOptionList, optionDatas, updateItem, updateOption, adminMode, onlyEditCommand} = props;
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	//선택 작업 의료기관
  const [currentOptionDatas, setCurrentOptionDatas] = React.useState([]);
  const [deleteConfirm, setDeleteConfirm] = React.useState({visible: false, data: null});


  /* 선택 아이템의 옵션만 필터링 */
  React.useEffect(() => {
   if(selectedItem && optionDatas) {
    const newDatas = optionDatas.map((data) => {
      return {
        ...data, 
        default: (selectedItem?.default_option_code === data?.code) ? true : false
      }
    });
    setCurrentOptionDatas(newDatas);
   }
   
  }, [selectedItem, optionDatas])

  /* 옵션 추가 */
  const { mutate: insertOption} = usePost([`insertOption`], [], 0, 
    (data) => onSuccess(data), 
    (error) => setMsg({visible: true,title:"옵션 추가",msg:"옵션 추가에 실패했습니다."})
  );
  const onSuccess = (data) => {
    if(data?.success && data?.code === "0000") {    
      queryClient.invalidateQueries({ queryKey: [`treatmentoptionlist`] }); //요청 리스트 무효화하고 다시 조회
    } else {
      setMsg({visible: true,title:"항목 추가",msg:data?.message});
    }
  }
  
  /* 옵션 삭제 */
  const { mutate: deleteOption} = useDelete([`deleteOption`], [], 0, 
    (data) =>deleteSuccess(data), 
    (error) => {
      // 외래 키 제약 조건 에러 체크
      if(error?.response?.data?.message?.includes("foreign key constraint")) {
        setMsg({
          visible: true, 
          title: `옵션 삭제 불가`,
          msg: `이 옵션은 병원에서 사용 중이므로 삭제할 수 없습니다.\n먼저 병원에서 해당 옵션을 제거한 후 삭제해 주세요.`
        });
      } else {
        setMsg({visible: true, title:`옵션 삭제`,msg:`옵션 삭제에 실패했습니다`});
      }
    }
  );
  const deleteSuccess = (data) => {
    if(data?.success) {
      queryClient.invalidateQueries({ queryKey: [`treatmentoptionlist`] }); //요청 리스트 무효화하고 다시 조회
      setMsg({visible: true, title:"옵션 삭제", msg:"옵션이 성공적으로 삭제되었습니다.", isSuccess: true});
    } else {
      // 백엔드에서 에러 메시지로 응답하는 경우
      if(data?.message?.includes("foreign key constraint")) {
        setMsg({
          visible: true,
          title: "옵션 삭제 불가",
          msg: "이 옵션은 병원에서 사용 중이므로 삭제할 수 없습니다.\n먼저 병원에서 해당 옵션을 제거한 후 삭제해 주세요."
        });
      } else {
        setMsg({visible: true,title:"옵션 삭제",msg:data?.message});
      }
    }
  }


  // 항목 추가 (api 호출)
  const onInsert = (data) => {
    //공백제거
    data.name = data.name.trim();


    if(data?.name === "" ) {
      setMsg({visible: true,title:"항목 추가",msg:"항목 이름을 입력해주세요."});
      return;
    }
    
    const body = {
      item_code: data?.item_code,
      name: data?.name,
      price: data?.price,
      image_info: data?.image_info,
      info: data?.info,
      video_info: data?.video_info,
    };
    
    insertOption({url:`/v1/admin/checkup-report3/treatment-option`,body:body});
  }

  // 항목 삭제 (api 호출)
  const onDelete = (data) => {
    // 삭제 확인 다이얼로그 표시
    setDeleteConfirm({
      visible: true,
      data: data
    });
  }

  // 삭제 확인 후 실제 삭제 수행
  const confirmDelete = () => {
    if(deleteConfirm.data) {
      deleteOption(`/v1/admin/checkup-report3/treatment-option/${deleteConfirm.data?.code}`);
    }
    setDeleteConfirm({visible: false, data: null});
  }

  // 항목 수정 (api 호출)
  const onUpdate = (data) => {
    if(data?.name === "" ) {
      setMsg({visible: true,title:"항목 추가",msg:"항목 이름을 입력해주세요."});
      return;
    }
    if(adminMode) {
      const body = {
        name: data?.name,
        price: data?.price,
        info: isEmptyObject(data?.info) ? null : JSON.stringify(data?.info),
        image_info: JSON.stringify(data?.image_info),
        video_info: (data?.video_info === "") ? null : data?.video_info,
      }
      updateOption({url:`/v1/admin/checkup-report3/treatment-option/${data?.code}`,body:body});
    } else {
      const body = {
        hospital_id: selectHospitalId, 
        name: data?.name,
        option_code: data?.code,
        price: data?.price,
        info: isEmptyObject(data?.info) ? null : JSON.stringify(data?.info),
        image_info: JSON.stringify(data?.image_info),
        video_info: (data?.video_info === "") ? null : data?.video_info,
      }

      updateOption({url:`/v1/dentist/checkup-report3/hospital-treatment-option/${data?.code}`,body:body});
    } 
  }


  // 아이템의 기본 옵션 변경
  const changeDefault = (option, value) => {

    /* 기본이 아닌 항목을 클릭하면 기본 항목 변경 */
    if(!option?.default && value ) {

      if(adminMode) {
        /* 관리자 모드 */
        const body = {
		  ai_key: selectedItem?.ai_key,
          default_option_code: (value) ? option?.code : null,
          name: selectedItem?.name,
          type: selectedItem?.type,
          info: isEmptyObject(selectedItem?.info) ? null : JSON.stringify(selectedItem?.info),
          image_info: JSON.stringify(selectedItem?.image_info),
          video_info: (selectedItem?.video_info === "") ? null : selectedItem?.video_info,
        }
        updateItem({url:`/v1/admin/checkup-report3/treatment-item/${option?.item_code}`,body:body});
        
      } else {     
        /* 일반 모드 */
        const body = {
          default_option_code: (value) ? option?.code : null,
          hospital_id: selectHospitalId, //
          item_code: selectedItem?.code,
          info: isEmptyObject(selectedItem?.info) ? null : JSON.stringify(selectedItem?.info),
          image_info: JSON.stringify(selectedItem?.image_info),
          video_info: (selectedItem?.video_info === "") ? null : selectedItem?.video_info,
        }
        console.log("body",body);
        updateItem({url:`/v1/dentist/checkup-report3/hospital-treatment-item/${option?.item_code}`,body:body});
  
      }
    }

  }

  const COLUMNS = [
    { type: "action-switch", field: "default", title: `기본`, width:"80px", editable:false, filterable: false, sortable:false, targetField:`default`},              
    { type: "text", field: "name", title: `옵션명`, width:"130px", editable:adminMode, filterable: false, sortable:true, columnMenu:false},
    { type: "text", field: "price", title: `비용`, width:"160px", editable:true, filterable: false, sortable:false, columnMenu:false, editor:"numeric"},
  ]


  //return selectedItem && selectedItem?.id !== null && (
  return  (
    <div> 
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      <MessageDialog 
        msg={{
          visible: deleteConfirm.visible,
          title: "옵션 삭제 확인",
          msg: `"${deleteConfirm.data?.name}" 옵션을 삭제하시겠습니까?\n\n⚠️ 주의: 병원에서 사용 중인 옵션은 삭제할 수 없습니다.`,
          isConfirm: true
        }}
        setMsg={(newMsg) => setDeleteConfirm({...deleteConfirm, visible: newMsg.visible})}
        onOk={confirmDelete}
        onCancel={() => setDeleteConfirm({visible: false, data: null})}
      />
      {/* 치료 옵션 리스트 */}
      <Card className='my-2' >
        <CardHeader style={{backgroundColor: "var(--light) !important"}}>
          <CardTitle>{selectedItem?.name??""} 옵션</CardTitle>
        </CardHeader>
        <CardBody className='pt-0 d-flex flex-wrap justify-content-start'>
          {
            (selectedItem && selectedItem?.id !== null) ? (
              <InlineEditGrid 
                className="treatment-options-table modern-table"
                dataItemKey={DATA_ITEM_KEY}
                width={"auto"}
                height={"300px"}
                isShowToolBar={addEnable??false}
                initialDataState={INITIAL_DATA_STATE}
                initialSort={INITIAL_SORT}
                isVisiableCommandCell={false}
                //detailComponent={null}
                totalFilterable={false}
                totalPageable={false}
                columns={(editEnable) ? [
                  ...COLUMNS,
                  { type: "command", field: "", title: ``, width:"150px", editable:false, filterable: false, sortable:false, onlyEdit:onlyEditCommand??false}
                ] : COLUMNS} 
                onAction={changeDefault}
                gridData={currentOptionDatas}
                emptyItem={
                  {
                    item_code:selectedItem?.code,
                    name: "",
                    price: 0,
                    image_info: null,
                    info: null,
                    video_info: null,
                  }
                }
                onInsert={onInsert}
                onUpdate={onUpdate}
                onDelete={onDelete}
                //selectable={{
                //  enabled: true,
                //  mode: 'single'
                //}}
                addButtonName={`옵션 추가`}
              />          

            ): (
              <div className="mt-3"><h5>선택한 치료 항목이 없습니다.</h5></div>
            )
          }
          
        </CardBody>
      </Card>
        
          
      </div>

  );
}