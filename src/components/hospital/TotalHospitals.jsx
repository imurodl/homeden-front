/**
 * totalHospitals
 *-------------------------------------------------------------------------------------------
 * 전체 의료기관 리스트
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocalization } from '@progress/kendo-react-intl';
import { 
  useGet, usePut,
  useLinkedHospitalStore, 
  useRequestHospitalStore, 
  useLoginInfoStore, 
  setHospitalData 
} from 'libs';
import {
	Card,
	CardBody,
	CardImage,
	CardActions,
  CardHeader,
  CardTitle,
  CardFooter
} from "@progress/kendo-react-layout";
import { Button } from "@progress/kendo-react-buttons";
import { DetailGrid } from 'components/Grid/DetailGrid'
import { statusDef, hospitalTypeDef, linkTypeDef} from 'data/defineDatas'
import { CreateHospitalDlg } from 'components/hospital/CreateHospitalDlg'
import { MessageDialog } from 'components/common/MessageDialog';


const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "created", dir: "asc"}]; //가입대기 부터
const AUTH = ['A','O','D'];
const ACTION_NAME = '소속 요청';



export const TotalHospitals = (props) => {
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const {loginInfo} = useLoginInfoStore();                                //로그인정보
  const {linkedHospitals} = useLinkedHospitalStore();                     //연결 의료기관리스트
  const {requestHospitals} = useRequestHospitalStore();  	                //등록 의료기관리스트
  const [msg, setMsg] = React.useState({visible:false});                   //에러 메시지 다이얼로그 상태
  const [visibleCreateDlg, setVisibleCreateDlg] = React.useState(false);

  /* 의료기관 전체 조회 */
	const { data } = useGet(`/v1/dentist/hospital/list/all`,[`dentist-all-hospital-list`],0,true,false);
  const totalList = React.useMemo( 
		() => {
			if(data?.success && data?.data) {   
				let newDatas = setHospitalData(data?.data);
				return newDatas.map((data) => {
					return {
						...data,
						isLinked: (linkedHospitals.find((item)=> item.id === data?.id)) ? 2: (requestHospitals.find((item)=> item.id === data?.id)) ? 1: 0  //0: '미소속', 1: '소속 요청', 2: '소속'
					}
				});
			}
			return [];
	}, [data,linkedHospitals,requestHospitals]);

  
  React.useEffect(() => {
    //console.log(totalList);
  }, [totalList]);

  /* 의료기관 소속 가입 요청 */
  const { mutate: requestHospital} = usePut([`requestHospital`], [`${loginInfo?.member_id}`], 0, 
    (data) => requestSuccess(data), 
    (error) => setMsg({visible: true, title:`의료기관 가입`,msg:`요청 실패했습니다`})
  );
  const requestSuccess = (data) => {
    if(data?.success) {
      queryClient.invalidateQueries({ queryKey: [`my-request-hospital-list`] }); //요청 리스트 무효화하고 다시 조회
      setMsg({visible: true,success:true, title:"의료기관 가입",msg:`성공`});
    } else {
      setMsg({visible: true,title:"의료기관 가입",msg:data?.message});
    }
  }


  const actionProcess = (name,id) => {
    //console.log(name,id);
    if(name === ACTION_NAME) {
      requestHospital({url:`/v1/dentist/hospital/join/request/${id}`,body:{}});
    }
  }

  /* 의료기관 등록 윈도우 */
	const onToggleCreate = () => {
		setVisibleCreateDlg(!visibleCreateDlg);
	}

  return  (
	  <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", padding: '20px', display: 'flex', flex: 1}}>

      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <CardHeader>
        {/* 의료기관 등록 */}
        {visibleCreateDlg && (<CreateHospitalDlg title={"의료기관 신규 등록"} toggleDialog={onToggleCreate}/>)}
        { 
          (AUTH.includes(loginInfo?.member_type)) &&
            <Card className="mb-3" orientation="horizontal" style={{width:'450px'}} type="primary">
              <CardImage src={`${process.env.PUBLIC_URL}/front_resource/background/base4.jpg`} />
              <div className="k-vbox">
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
                <CardActions layout="end">
                  <Button fillMode="solid" themeColor={"primary"} type="button" onClick={onToggleCreate}>신규등록</Button>
                </CardActions>
              </div>
            </Card> 
        }
      </CardHeader>
      
       <CardBody className='p-0 d-flex flex-wrap justify-content-start'> 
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
            //{ type: "select", field: "type", title: `${localizationService.toLanguageString(`dbcolumms.type`)}`, width:"160px", editable:false, filterable: true, sortable:true, columnMenu:false, data: Object.values(hospitalTypeDef) },
            { type: "text", field: "name", title: `${localizationService.toLanguageString(`dbcolumms.name`)}`, width:"200px", editable:false, filterable: true, sortable:true, columnMenu:false },
            { type: "text", field: "address1", title: `${localizationService.toLanguageString(`dbcolumms.address1`)}`, width:"250px", editable:false, filterable: true, sortable:true, columnMenu:false },
            { type: "text", field: "email", title: `${localizationService.toLanguageString(`dbcolumms.email`)}`, width:"200px", editable:false, filterable: true, sortable:true},		
            { type: "text", field: "phone_number", title: `전화번호`,  width:"150px", editable:false, filterable: true, sortable:true, columnMenu:false },
            { type: "select", field: "status", title: `${localizationService.toLanguageString(`dbcolumms.status`)}`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:false, data: Object.values(statusDef)},
            
            //{ type: "text", field: "registration_number", title: `${localizationService.toLanguageString(`dbcolumms.registration_number`)}`,  width:"150px", editable:false, filterable: true, sortable:true },
            //{ type: "text", field: "facility_number", title: `${localizationService.toLanguageString(`dbcolumms.facility_number`)}`,  width:"150px", editable:false, filterable: true, sortable:true },
            //{ type: "image", field: "registration_file_id", title: `${localizationService.toLanguageString(`dbcolumms.registration_file_id`)}`, width:"80px", editable:false, filterable: true, sortable:false },
            //{ type: "date", field: "updated", title: `${localizationService.toLanguageString(`dbcolumms.updated`)}`,  width:"200px", editable:false, filterable: true, sortable:true },
            { type: "date", field: "created", title: `등록일`,  width:"200px", editable:false, filterable: true, sortable:true , columnMenu:false},   
            { type: "action-button2", field: "isLinked", title: `소속여부`, width:"150px", editable:false, filterable: false, sortable:true, 
              btname:`${ACTION_NAME}`, bgcolor:`primary`, showCondition: 0, data: linkTypeDef }, 
          ]} 
          onAction={actionProcess}
          gridData={totalList}
          />
      </CardBody>
      <CardFooter>
        <section>
          <p className='m-1'>* 의사 권한이면 의료기관 신규 등록 메뉴 표시</p>
          <p className='m-1'>* 전체 의료기관 리스트 조회 </p>
          <p className='m-1'>* 소속여부에 따라 가입신청 버튼 표시 (소속/등록대기중/미소속 -> 가입신청 버튼 )</p>
          <p className='m-1'>* 특정 의료기관을 선택하고 가입신청 할수 있음</p>
        </section>        
      </CardFooter>


    </Card>
  );
}