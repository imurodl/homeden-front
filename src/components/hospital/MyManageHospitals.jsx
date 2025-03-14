/**
 * MyManageHospitals
 *-------------------------------------------------------------------------------------------
 * 나의 관리 의료기관 리스트
 * 
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import { useLocalization } from '@progress/kendo-react-intl';
 import {
	Card,
	CardBody,
  CardFooter
} from "@progress/kendo-react-layout";
 import { useLoginInfoStore,useManageHospitalStore, setHospitalData} from 'libs';
 import { DetailGrid } from 'components/Grid/DetailGrid'
 import { emptyImage, statusDef, hospitalTypeDef} from 'data/defineDatas'
 
 
 const DATA_ITEM_KEY = "id";
 const INITIAL_SORT = [ { field: "name", dir: "acs"}];
 const AUTH = ['A','O','D'];


export const MyManageHospitals = (props) => {
  const {onActionProcess} = props;
  const localizationService = useLocalization();
  const {loginInfo} = useLoginInfoStore();                     //로그인정보
  const {manageHospitals} = useManageHospitalStore();          //관리중인 의료기관리스트

  const gridData = React.useMemo( 
		() => {
			if(manageHospitals) {   
				return setHospitalData(manageHospitals);
      }
			return [];
	}, [manageHospitals]);

  return  (
    <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", padding: '20px', display: 'flex', flex: 1}}>
    <CardBody className='p-0 d-flex flex-wrap justify-content-start'> 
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
          { type: "select", field: "type", title: `${localizationService.toLanguageString(`dbcolumms.type`)}`, width:"160px", editable:false, filterable: true, sortable:true, columnMenu:false, data: Object.values(hospitalTypeDef) },
          { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:false },
          { type: "text", field: "address1", title: `${localizationService.toLanguageString(`dbcolumms.address1`)}`, width:"250px", editable:false, filterable: true, sortable:true, columnMenu:false },
          { type: "text", field: "email", title: `${localizationService.toLanguageString(`dbcolumms.email`)}`, width:"200px", editable:false, filterable: true, sortable:true},		
          { type: "text", field: "phone_number", title: `전화번호`,  width:"150px", editable:false, filterable: true, sortable:true, columnMenu:false },
          { type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:false, data: Object.values(statusDef)},
          { type: "date", field: "created", title: `등록일`,  width:"200px", editable:false, filterable: true, sortable:true , columnMenu:false},   
        ]} 
        onAction={onActionProcess}
        gridData={gridData}
        />
      </CardBody> 
      <CardFooter>
        <section>
          <p className='m-1'>*  의사 권한자에게만 표시됨</p>
          <p className='m-1'>*  관리자 권한이 존재하는 의료기관의 목록 </p>
          <p className='m-1'>*  관리자 권한 & 의료기간 등록자 이면 기관 탈퇴 표시 (정책에 따른 세부 기능 구현 필요) </p>
        </section>
      </CardFooter>
    </Card>
  );
}