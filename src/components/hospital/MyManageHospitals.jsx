/**
 * MyManageHospitals
 *-------------------------------------------------------------------------------------------
 * 나의 관리 의료기관 리스트
 * 
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import { useLocalization } from '@progress/kendo-react-intl';
 import { useLoginInfoStore } from 'libs';
 import { DetailGrid } from 'components/Grid/DetailGrid'
 import { emptyImage, statusDef, hospitalTypeDef} from 'data/defineDatas'
 
 
 const DATA_ITEM_KEY = "id";
 const INITIAL_SORT = [ { field: "name", dir: "acs"}];
 const AUTH = ['A','O','D'];


export const MyManageHospitals = (props) => {
 const {gridData,onActionProcess} = props;
  const {loginInfo} = useLoginInfoStore();            //로그인정보
  const localizationService = useLocalization();

  console.log(gridData);

  return  (
    <>
    {/* 소속 의료기관 리스트 */}
      <DetailGrid 
        dataItemKey={DATA_ITEM_KEY}
        width={"auto"}
        isShowToolBar={false}
        initialSort={INITIAL_SORT}
        isVisiableCommandCell={false}
        detailComponent={null}
        totalFilterable={true}
        columns={[
          { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"150px", editable:false, filterable: true, sortable:true },
          { type: "text", field: "address1", title: `${localizationService.toLanguageString(`dbcolumms.address1`)}`, width:"250px", editable:false, filterable: true, sortable:true },
          //{ type: "text", field: "email", title: `${localizationService.toLanguageString(`dbcolumms.email`)}`, width:"200px", editable:false, filterable: true, sortable:true},		
          { type: "text", field: "phone_number", title: `전화번호`,  width:"150px", editable:false, filterable: true, sortable:true },
          { type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"150px", editable:false, filterable: true, sortable:true, data: Object.values(statusDef)},
          
          //{ type: "text", field: "registration_number", title: `${localizationService.toLanguageString(`dbcolumms.registration_number`)}`,  width:"150px", editable:false, filterable: true, sortable:true },
          //{ type: "text", field: "facility_number", title: `${localizationService.toLanguageString(`dbcolumms.facility_number`)}`,  width:"150px", editable:false, filterable: true, sortable:true },
          //{ type: "image", field: "registration_file_id", title: `${localizationService.toLanguageString(`dbcolumms.registration_file_id`)}`, width:"80px", editable:false, filterable: true, sortable:false },
          //{ type: "date", field: "updated", title: `${localizationService.toLanguageString(`dbcolumms.updated`)}`,  width:"200px", editable:false, filterable: true, sortable:true },
          { type: "date", field: "created", title: `등록일`,  width:"200px", editable:false, filterable: true, sortable:true },   
          { type: "action-button2", field: "isCreator", title: ` `, name:`기관 탈퇴`, bgcolor:`error`,  width:"150px", editable:false, filterable: false, sortable:true, showCondition:'창조자' }, 
         
         
        ]} 
        onAction={onActionProcess}
        gridData={gridData}
        />

    <section className='my-3' style={{backgroundColor: `lightgray`}}>
      <p className='m-2'>* 기능 </p>
      <p className='m-2'>- 의사 권한자에게만 표시됨</p>
      <p className='m-2'>- 관리자 권한이 존재하는 의료기관의 목록 </p>
      <p className='m-2'>- 관리자 권한 & 의료기간 등록자 이면 기관 탈퇴 표시 (정책에 따른 세부 기능 구현 필요) </p>
      <p className='m-2'>*</p>
    </section>
    </>
  );
}