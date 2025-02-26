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
import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { emptyImage, statusDef, memberTypeDef, roleTypeDef} from 'data/defineDatas'


const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "name", dir: "acs"}];
const AUTH = ['A','O','D'];



export const JoinMembers = (props) => {
  const {gridData,onActionProcess} = props;
  const {loginInfo} = useLoginInfoStore();            //로그인정보
  const localizationService = useLocalization();

  return  (
    <>
    {/* 소속 의료기관 리스트 */}
      <InlineEditGrid 
        dataItemKey={DATA_ITEM_KEY}
        width={"auto"}
        isShowToolBar={false}
        initialSort={INITIAL_SORT}
        isVisiableCommandCell={false}
        detailComponent={null}
        totalFilterable={false}
        totalPageable={true}
        columns={[
                { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"100px", editable:false, filterable: false, sortable:true },		
                { type: "text", field: "email", title: `${localizationService.toLanguageString(`dbcolumms.email`)}`, width:"150px", editable:false, filterable: false, sortable:true},		
                { type: "text", field: "member_type", title: `${localizationService.toLanguageString(`dbcolumms.member_type`)}`, width:"100px", editable:false, filterable: false, sortable:true, data: Object.values(memberTypeDef), editable:true  },
                { type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"100px", editable:false, filterable: false, sortable:true, data: Object.values(statusDef), editable:true},
                { type: "text", field: "phone_number", title: `${localizationService.toLanguageString(`dbcolumms.phone_number`)}`,  width:"150px", editable:false, filterable: false, sortable:true },
                { type: "text", field: "role", title: `${localizationService.toLanguageString(`dbcolumms.role`)}`,  width:"100px", editable:false, filterable: false, sortable:true },
                 
                //{  type: "text", field: "rrn", title: `${localizationService.toLanguageString(`dbcolumms.rrn`)}`, width:"150px", editable:false, filterable: true, sortable:true },
                //{  type: "text", field: "license_number", title: `${localizationService.toLanguageString(`dbcolumms.license_number`)}`, width:"100px", editable:false, filterable: true, sortable:true },
                //{  type: "image", field: "license_file_url", title: `${localizationService.toLanguageString(`dbcolumms.license_file_url`)}`, width:"80px", editable:false, filterable: false, sortable:false },
                //{  type: "image", field: "signature_file_url", title: `${localizationService.toLanguageString(`dbcolumms.signature_file_url`)}`, width:"80px", editable:false, filterable: false, sortable:false },
                //{  type: "image", field: "photo_file_url", title: `${localizationService.toLanguageString(`dbcolumms.photo_file_url`)}`, width:"80px", editable:false, filterable: false, sortable:false },

                //{ type: "date", field: "updated", title: `${localizationService.toLanguageString(`dbcolumms.updated`)}`, width:"150px", editable:false, filterable: true, sortable:true },
                { type: "date", field: "created", title: `${localizationService.toLanguageString(`dbcolumms.created`)}`, width:"150px", editable:false, filterable: true, sortable:true },
                { type:"approveCommand",  targetField:"status"}
    
        ]} 
        onAction={onActionProcess}
        gridData={gridData}
      />
            
    </>
  );
}