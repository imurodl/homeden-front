/**
 * MyLinkedHospitals
 *-------------------------------------------------------------------------------------------
 * 나의 소속 의료기관 리스트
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



export const MyLinkedHospitals = (props) => {
  const {gridData,onActionProcess} = props;
  const {loginInfo} = useLoginInfoStore();            //로그인정보
  const localizationService = useLocalization();

  const ActionClick = (name,id) => {
    console.log(name,id);
  }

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
          { type: "action-button", field: "", name: `소속 탈퇴`, bgcolor:`error`, width:"150px", editable:false, filterable: false, sortable:true }, 
        ]} 
        onAction={onActionProcess}
        gridData={gridData}
      />
            
    <section className='my-3' style={{backgroundColor: `lightgray`}}>
      <p className='m-2'>* 기능 </p>
      <p className='m-2'>- 소속된 의료기관 리스트</p>
      <p className='m-2'>- 탈퇴기능 (탈퇴 정책에 따른 세부 기능 필요) </p>
      <p className='m-2'>*</p>
    </section>
    </>
  );
}