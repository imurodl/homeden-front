/**
 * totalHospitals
 *-------------------------------------------------------------------------------------------
 * 전체 의료기관 리스트
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';
import { useLoginInfoStore } from 'libs';
import {
	Card,
	CardHeader,
	CardTitle,
	CardBody,
	CardSubtitle,
	CardImage,
	CardActions
} from "@progress/kendo-react-layout";
import { Button } from "@progress/kendo-react-buttons";
import { DetailGrid } from 'components/Grid/DetailGrid'
import { emptyImage, statusDef, hospitalTypeDef} from 'data/defineDatas'
import { CreateHospitalDlg } from 'components/hospital/CreateHospitalDlg'



const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "created", dir: "asc"}]; //가입대기 부터
const AUTH = ['A','O','D'];


export const TotalHospitals = (props) => {
  const {gridData, onActionProcess} = props;
  const {loginInfo} = useLoginInfoStore();            //로그인정보
  const localizationService = useLocalization();
  const [visibleCreateDlg, setVisibleCreateDlg] = React.useState(false);

  /* 의료기관 등록 윈도우 */
	const onToggleCreate = () => {
		setVisibleCreateDlg(!visibleCreateDlg);
	}

  const ActionClick = (name,id) => {
    console.log(name,id);
  }


  return  (
    <>
      {/* 의료기관 등록 */}
      {visibleCreateDlg && (<CreateHospitalDlg title={"의료기관 신규 등록"} toggleDialog={onToggleCreate}/>)}
      { 
        (AUTH.includes(loginInfo?.member_type)) &&
          <Card className="mb-3" orientation="horizontal" style={{width:'600px'}}>
            <CardImage src={`${process.env.PUBLIC_URL}/front_resource/background/base3.jpg`} />
            <div className="k-vbox" style={{width:'500px'}}>
              {/*<CardHeader className='border'>
                <CardTitle>등록</CardTitle>
                <CardSubtitle>
                </CardSubtitle>
              </CardHeader>*/}
              <CardBody>
                <p>
                  의료기관 신규 등록에 대한 간략 설명
                </p>
              </CardBody>
              <CardActions className='d-flex flex-row-reverse'>
                <Button fillMode="solid" themeColor={"primary"} type="button" onClick={onToggleCreate}>신규등록</Button>
              </CardActions>
            </div>
          </Card> 
      }
      {/* 전체 의료기관 리스트 */}
      <DetailGrid 
        dataItemKey={DATA_ITEM_KEY}
        width={"auto"}
        isShowToolBar={false}
        initialSort={INITIAL_SORT}
        isVisiableCommandCell={false}
        detailComponent={null}
        totalFilterable={true}
        totalPageable={true}
        columns={[
          { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:false },
          { type: "text", field: "address1", title: `${localizationService.toLanguageString(`dbcolumms.address1`)}`, width:"250px", editable:false, filterable: true, sortable:true, columnMenu:false },
          //{ type: "text", field: "email", title: `${localizationService.toLanguageString(`dbcolumms.email`)}`, width:"200px", editable:false, filterable: true, sortable:true},		
          { type: "text", field: "phone_number", title: `전화번호`,  width:"150px", editable:false, filterable: true, sortable:true, columnMenu:false },
          { type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:false,
             data: Object.values(statusDef)
          },
          
          //{ type: "text", field: "registration_number", title: `${localizationService.toLanguageString(`dbcolumms.registration_number`)}`,  width:"150px", editable:false, filterable: true, sortable:true },
          //{ type: "text", field: "facility_number", title: `${localizationService.toLanguageString(`dbcolumms.facility_number`)}`,  width:"150px", editable:false, filterable: true, sortable:true },
          //{ type: "image", field: "registration_file_id", title: `${localizationService.toLanguageString(`dbcolumms.registration_file_id`)}`, width:"80px", editable:false, filterable: true, sortable:false },
          //{ type: "date", field: "updated", title: `${localizationService.toLanguageString(`dbcolumms.updated`)}`,  width:"200px", editable:false, filterable: true, sortable:true },
          { type: "date", field: "created", title: `등록일`,  width:"200px", editable:false, filterable: true, sortable:true , columnMenu:false},   
          { type: "action-button2", field: "isLinked", title: `소속여부`, name:`소속 요청`, bgcolor:`primary`,  width:"150px", editable:false, filterable: false, sortable:true, showCondition:'승인대기중' }, 
        ]} 
        onAction={onActionProcess}
        gridData={gridData}
        />

    <section className='my-3' style={{backgroundColor: `lightgray`}}>
      <p className='m-2'>* 기능 </p>
      <p className='m-2'>- 의사 권한이면 의료기관 신규 등록 메뉴 표시</p>
      <p className='m-2'>- 전체 의료기관 리스트 조회 </p>
      <p className='m-2'>- 소속여부에 따라 가입신청 버튼 표시 (소속/등록대기중/미소속 -> 가입신청 버튼 )</p>
      <p className='m-2'>- 특정 의료기관을 선택하고 가입신청 할수 있음</p>
      <p className='m-2'>*</p>
    </section>
    </>
  );
}