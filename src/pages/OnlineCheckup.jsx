/**
 * OnlineCheckup
 *-------------------------------------------------------------------------------------------
 * OnlineCheckup 페이지 (비대면 온라인 문의 및 답변)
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
  CardSubtitle,
} from "@progress/kendo-react-layout";
import { Button } from '@progress/kendo-react-buttons';
import { 
  isEmptyObject,
  useGet, usePut, 
  getFormatDate,ShowImageButtom, ShowImageImg, maskingRrn, 
  getLocalStorageItem, 
  useSelectHospitalIdStore,useLinkedHospitalStore,
  Loading,
  ReviewRankCell
} from 'libs';
import { DetailGrid } from 'components/Grid/DetailGrid'
import { report2StatusDef, memberTypeDef, emptyExtInfo, emptyImage, defaultAvatar  } from 'data/defineDatas'
import { MessageDialog } from 'components/common/MessageDialog';
import { report2datas} from 'data/testData'



const DetailComponent = (props) => {
  const {dataItem} = props;
  const [msg, setMsg] = React.useState({visible:false});  //에러 메시지 다이얼로그 상태

  return (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: true})}/>
      <Card className='mx-2' style={{width: '95%'}}>
       
        <CardBody className='d-flex flex-wrap justify-content-start flex-wrap'> 
          {/*<EditHospital data={detailInfo}/>*/}
          
        </CardBody>
      </Card>
    </>
  );
 }



const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "modified", dir: "desc"}];


export const OnlineCheckup = () => {
  const localizationService = useLocalization();
  const [msg, setMsg] = React.useState({visible:false});
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	//선택 작업 의료기관
	const {linkedHospitals} = useLinkedHospitalStore(state => state);			//연결의료기관리스트
  const [selectHospital, setSelectHospital] = React.useState(null);
 
  /* 문의 리스트 조회 */
  const { data, refetch: getData } = useGet(`/v1/member/checkup-report2/list/${selectHospitalId}`,[`allOnlineCheckupList`],0,false,false);
  const gridData = React.useMemo( 
    () => {
      if(data?.success && data?.data) {   
        return data?.data.map((data) => {
          const newData = 
            {
              ...data, 
              status: report2StatusDef[data?.status], 
              updated: getFormatDate(data?.updated,"yyyy/MM/dd"),
              created:getFormatDate(data?.created,"yyyy/MM/dd"),
              checkup_image: (data?.checkup_image === "" || !data?.checkup_image) ? {} : JSON.parse(data?.checkup_image),
              ai_report: (data?.ai_report === "" || !data?.ai_report) ? {} : JSON.parse(data?.ai_report),
              answer: (data?.answer === "" || !data?.answer) ? {} : JSON.parse(data?.answer) 
            };
          return {...newData};
        });		
      }     
      return [];
  }, [data]);

  /* 의료기관 선택 변경시 데이터 조회 */
  React.useEffect(() => {
    getData();
  }, [selectHospitalId]);

  /* 의료기관 선택 변경시 의료기관 정보 조회 */
  React.useEffect(() => {
    setSelectHospital(Enumerable.from(linkedHospitals).firstOrDefault(x => x.id === Number(selectHospitalId)));
  }, [selectHospitalId,linkedHospitals]);


  /* 가입 대기 수 컬러 처리 */
  const CustomCell = props => {
    console.log("props >>>",props);
    return (
      <td {...props.tdProps} colSpan={1} >
        {props?.dataItem?.status=== "가입대기" ? (
          <>
          <span>{props.children}</span>
          <span className="ml-2 px-1" style={{color: 'white', backgroundColor: 'var(--kendo-color-error)'}}>신규</span>
          </>
        ) : (props.children)}
      </td>
    )
  };


  if(!data) {
    return (
      <Loading />
    );
  }
  //로그인되면 표시
  return  (
	  <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}} >
		  <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />

      <CardHeader >
        <CardTitle>
        <h1>
          <span className="span-label align-middle" style={{width:'auto', height:'40px', backgroundColor: 'var(--green)'}}>
          {selectHospital?.name}
          </span>
          </h1>
        </CardTitle>
        <CardSubtitle>
          <h4>비대면 정기 검진</h4>
        </CardSubtitle>
      </CardHeader>
      <CardBody className='d-flex flex-wrap justify-content-start'>     
          <DetailGrid 
            customClassName="reduce-text-cell-grid"
            dataItemKey={DATA_ITEM_KEY}
            initialSort={INITIAL_SORT}
            width={"auto"}
            isShowToolBar={false}
            totalFilterable={true}
            totalPageable={true}
            detailComponent={DetailComponent}
            columns={[
              //{ type: "text", field: "id", title: `${localizationService.toLanguageString(`dbcolumms.id`)}`, width:"100px", editable:false, filterable: false, sortable:true },		
              { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"150px", editable:false, filterable: true, sortable:true },		
              { type: "text", field: "question", title: `${localizationService.toLanguageString(`dbcolumms.question`)}`, width:"200px", editable:false, filterable: true, sortable:true},		
              { type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"150px", editable:false, filterable: true, sortable:true, data: Object.values(report2StatusDef), editable:true},
              { type: "date", field: "updated", title: `${localizationService.toLanguageString(`dbcolumms.updated`)}`, width:"200px", editable:false, filterable: true, sortable:true },
              { type: "text", field: "satisfaction", title: `${localizationService.toLanguageString(`dbcolumms.satisfaction`)}`, width:"200px", editable:false, filterable: true, sortable:true, 
                cells:{data:(props) =><ReviewRankCell {...props} totalCount={5}/>}
              } 
            ]} 
            gridData={report2datas}
            />
      </CardBody>
	  </Card>
  );
}