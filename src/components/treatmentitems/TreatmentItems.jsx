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
import { Button } from "@progress/kendo-react-buttons";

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

const categoryArray = [
  { key: 0, value: "일반" },
  { key: 1, value: "교정" }
];

const emptyItem = {
  ai_key: "",
  name: "",
  type: 0,
  category: 0,
  image_info: null,
  info: null,
  video_info: null,
}


const DATA_ITEM_KEY = "code";
const EDIT_FIELD = "inEdit";
const INITIAL_SORT = [ { field: "ai_key", dir: "desc"}];
const INITIAL_DATA_STATE = {
	sort: INITIAL_SORT,
	take: 50,
	skip: 0,
};

// Move COLUMNS definition inside the component to access categoryFilter
// const COLUMNS = [...] // Removed from here


/* 치료 항목 리스트 정보 */
export const TreatmentItems = (props) => {
  const {selectedItem, setSelectedItem, totalItemList, totalOptionList, updateItem, addEnable, editEnable, adminMode, onlyEditCommand} = props;
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});
  const {loginInfo} = useLoginInfoStore();   
  const [gridData, setGridData] = React.useState([]);
  const [categoryFilter, setCategoryFilter] = React.useState(0); // Default to 일반 (0)
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	//선택 작업 의료기관
  
  // Dynamic columns based on category filter
  const COLUMNS = React.useMemo(() => {
    const baseColumns = [
      { type: "text", field: "ai_key", title: `키 (AI항목)`, width:"120px", editable:true, filterable: false, sortable:true, columnMenu:false},
      { type: "text", field: "name", title: `항목명`, width:"150px", editable:true, filterable: false, sortable:true, columnMenu:false},
    ];
    
    // Only add type column for general category (0)
    if (categoryFilter === 0) {
      baseColumns.push({ 
        type: "select", field: "type", title: `치료단위`, width:"100px", editable:true, filterable: true, sortable:true, columnMenu:false,
        data: treatmentUnitArray, dataDef: {dataItemKey: "key", textField: "value"}
      });
    }
    
    return baseColumns;
  }, [categoryFilter]);



  /* 치료 항목 리스트 데이터 조회 후 기존 선택 항목 있다면 select 처리 */
  React.useEffect(() => {
    
    if(totalItemList) {
      // Always filter by category (no 'all' option)
      const filteredData = totalItemList.filter(item => item.category === categoryFilter);
      
      const newData = filteredData.map((item) => (item?.code  === selectedItem?.code) ? 
      {...item, selected: true} : {...item, selected: false});
      setGridData(newData);
    } else {
      setGridData([]);
    }
  }, [totalItemList,selectedItem,categoryFilter]);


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
    if(!addEnable) return;
    
    // 입력값이 유효한지 확인 - 이름만 필수로 변경
    if(!data.name) {
      setMsg({visible: true, title:"항목 추가", msg:"항목 이름을 입력해주세요."});
      return;
    }
    
    try {
      // 공백제거
      const cleanedName = data.name.trim();
      // ai_key는 선택 사항이므로 존재할 경우에만 처리
      const cleanedAiKey = data.ai_key ? data.ai_key.trim() : "";
      
      // 정제된 값으로 데이터 업데이트
      const updatedData = {
        ...data,
        name: cleanedName,
        ai_key: cleanedAiKey,
        category: data.category !== undefined ? data.category : categoryFilter
      };

      if(cleanedName === "") {
        setMsg({visible: true, title:"항목 추가", msg:"항목 이름을 입력해주세요."});
        return;
      }
      
      // API 호출
      insertItem({
        url:`/v1/admin/checkup-report3/treatment-item`,
        body: updatedData
      });
    } catch (error) {
      console.error("항목 추가 중 오류:", error);
      setMsg({visible: true, title:"항목 추가", msg:"항목 추가 중 오류가 발생했습니다."});
    }
  }

  // 항목 삭제 (api 호출)
  const onDelete = (data) => {
    if(!addEnable) return;

    deleteItem(`/v1/admin/checkup-report3/treatment-item/${data?.code}`);
  }

  
  // 항목 수정 (api 호출) 
  const onUpdate = (data) => {
    // 항목명이 비어있는 경우 검증
    if(data?.name === "") {
      setMsg({visible: true, title:"항목 수정", msg:"항목 이름을 입력해주세요."});
      return;
    }
  
    if(adminMode) {
      // 기존 데이터를 찾아서 누락된 필드 보존
      const originalItem = totalItemList.find(item => item.code === data.code);
      
      const body = {
        default_option_code: data?.default_option_code, //변경 대상
        ai_key: data?.ai_key !== undefined ? data.ai_key : (originalItem?.ai_key || ""), // 기존 값 보존
        name: data?.name,
        type: data?.type,
        category: data?.category !== undefined ? data.category : (originalItem?.category || 0),
        info: (isEmptyObject(data?.info) || data?.info?.content?.replace(/<p>|<\/p>/g, '').trim() === "") ? null : JSON.stringify(data?.info),
        image_info: (isEmptyObject(data?.image_info) || data?.image_info.length === 0) ? null : JSON.stringify(data?.image_info),
        video_info: (data?.video_info === "") ? null : data?.video_info,
      }
      updateItem({url:`/v1/admin/checkup-report3/treatment-item/${data?.code}`,body:body});

    } else {     
      const body = {
        default_option_code: data?.default_option_code, //변경 대상
        hospital_id: selectHospitalId, //
        info: (isEmptyObject(data?.info) || data?.info?.content?.replace(/<p>|<\/p>/g, '').trim() === "") ? null : JSON.stringify(data?.info),
        image_info: (isEmptyObject(data?.image_info) || data?.image_info.length === 0) ? null : JSON.stringify(data?.image_info),
        video_info: (data?.video_info === "") ? null : data?.video_info,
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

          <CardBody className='pt-0 d-flex flex-column'>
            {/* Custom toolbar with category filters and add button */}
            <div className='p-0 m-0' style={{display: 'flex', gap: '8px', marginBottom: '10px'}}>
              <Button 
                themeColor={categoryFilter === 0 ? 'primary' : undefined}
                onClick={() => setCategoryFilter(0)}
                type="button"
              >
                일반
              </Button>
              <Button 
                themeColor={categoryFilter === 1 ? 'primary' : undefined}
                onClick={() => setCategoryFilter(1)}
                type="button"
              >
                교정
              </Button>
              {addEnable && (
                <Button 
                  title="Add new" 
                  themeColor={'primary'} 
                  onClick={() => {
                    // Check if already editing
                    const isEditing = gridData.some(item => item[EDIT_FIELD]);
                    if (isEditing) {
                      setMsg({visible: true, title:"추가", msg:"이미 추가 작업 항목이 있습니다."});
                      return;
                    }
                    
                    // Trigger grid's add functionality
                    const newItem = {
                      ...emptyItem,
                      category: categoryFilter,
                      [EDIT_FIELD]: true,
                      id: null,
                      _isNew: true
                    };
                    const newData = [newItem, ...gridData];
                    setGridData(newData);
                  }}
                  type="button"
                  disabled={gridData.some(item => item[EDIT_FIELD])}
                >
                  항목추가
                </Button>
              )}
            </div>
            <InlineEditGrid 
              className="modern-table"
              dataItemKey={DATA_ITEM_KEY}
              width={"auto"}
              height={"400px"}
              isShowToolBar={false}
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