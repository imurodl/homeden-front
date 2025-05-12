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
  setHospitalData2,
  BadgeSpan,
  FullLoading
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
import { InlineEditGrid } from 'components/Grid/InlineEditGrid'
import { statusDef, hospitalTypeDef, linkTypeDef} from 'data/defineDatas'
import { CreateHospitalDlg } from 'components/hospital/CreateHospitalDlg'
import { MessageDialog } from 'components/common/MessageDialog';
import { HighlightCell } from 'components/Grid/CommandCell';

const DATA_ITEM_KEY = "id";
const INITIAL_SORT = [ { field: "created", dir: "asc"}]; //가입대기 부터
const AUTH = ['A','O','D','S'];



/* 상태 표시 Cell */
const StatusCustomCell = props => {
  const {dataItem} = props;
  const getBadgeStyle = (status) => {
    switch(status) {
      case '가입대기':
      case '활성':
        return { backgroundColor: '#e8f5e9', color: '#388e3c' };
      case '비활성':
      case '탈퇴':
        return { backgroundColor: '#ffd3cc', color: '#c72600' };
      default:
        return { backgroundColor: '#c5c5c5', color: '#4f4e4f' };
    }
  };
  return (
    <td {...props.tdProps} colSpan={1} style={{textAlign: 'center'}}>
     <BadgeSpan colorStyle={getBadgeStyle(dataItem?.status_name)} text={dataItem?.status_name} />
    </td>
  );
};


/* 작업수행 Cell */
const CommandCell = props => {
  const { dataItem } = props;
  const queryClient = useQueryClient();
  const {loginInfo} = useLoginInfoStore();                                //로그인정보
  const [msg, setMsg] = React.useState({visible:false});

 
  /* 소속 신청 API */
  const { mutate: requestHospital} = usePut([`requestHospital`], [`${loginInfo?.member_id}`], 0, 
    (data) => {
      if(data?.success) {
        queryClient.invalidateQueries({ queryKey: [`my-request-hospital-list`] }); //요청 리스트 무효화하고 다시 조회
        setMsg({visible: true,title:"의료기관 소속 신청",msg:`성공`, isSuccess:true});
      } else {
        setMsg({visible: true,title:"의료기관 소속 신청",msg:data?.message});
      }     
    }, 
    (error) => setMsg({visible: true, title:`의료기관 소속 신청`,msg:`요청 실패했습니다`})
  );

  const requestLink = () => {
    requestHospital({url:`/v1/dentist/hospital/join/request/${dataItem?.id}`,body:{}});
  }

  return (
    <td className="k-command-cell">
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
    {/* 가입대기 상태이고 병원이 활성 상태인 경우 소속요청 버튼 표시 */}
    { dataItem?.isLinked === 0 && dataItem?.status === 1 ? (
        <Button fillMode={'solid'} themeColor={'primary'} onClick={requestLink}>소속요청</Button>
      ) : (
        <span style={{fontWeight: 'bold', color: 'cornflowerblue'}}>{linkTypeDef[dataItem?.isLinked]}</span>
      )
    }
    </td>

  );
};

export const TotalHospitals = (props) => {
  const localizationService = useLocalization();
  const queryClient = useQueryClient();
  const {loginInfo} = useLoginInfoStore();                                //로그인정보
  const {linkedHospitals} = useLinkedHospitalStore();                     //연결 의료기관리스트
  const {requestHospitals} = useRequestHospitalStore();  	                //등록 의료기관리스트
  const [msg, setMsg] = React.useState({visible:false});                   //에러 메시지 다이얼로그 상태
  const [visibleCreateDlg, setVisibleCreateDlg] = React.useState(false);

  /* 의료기관 전체 조회 */
	const { data, isLoading } = useGet(`/v1/dentist/hospital/list/all`,[`dentist-all-hospital-list`],0,true,false);
  const totalList = React.useMemo( 
		() => {
			if(data?.success && data?.data) {   
				let newDatas = setHospitalData2(data?.data);
				return newDatas.map((data) => {
					return {
						...data,
						isLinked: (linkedHospitals.find((item)=> item.id === data?.id)) ? 2: (requestHospitals.find((item)=> item.id === data?.id)) ? 1: 0  //0: '미소속', 1: '소속 요청', 2: '소속'
					}
				});
			}
			return [];
	}, [data,linkedHospitals,requestHospitals]);


  /* 의료기관 등록 윈도우 */
	const onToggleCreate = () => {
		setVisibleCreateDlg(!visibleCreateDlg);
	}

  if(isLoading) {
    return (
      <FullLoading />
    );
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
        <InlineEditGrid 
          customClassName="reduce-text-cell-grid"
          dataItemKey={DATA_ITEM_KEY}
          width={"auto"}
          isShowToolBar={false}
          initialSort={INITIAL_SORT}
          isVisiableCommandCell={false}
          detailComponent={null}
          totalFilterable={false}
          totalPageable={true}
          columns={[
            { type: "text", field: "name", title: `치과명`, width:"150px", editable:false, filterable: true, sortable:true, columnMenu:true,
              cells:{data:(props) => <HighlightCell {...props} fontcolor={'lightcoral'} targetValue={''}/>}
            },
            { type: "text", field: "address1", title: `주소`, width:"250px", editable:false, filterable: true, sortable:true, columnMenu:true },
            { type: "text", field: "email", title: `이메일`, width:"200px", editable:false, filterable: true, sortable:true},		
            { type: "text", field: "phone_number", title: `전화번호`,  width:"150px", editable:false, filterable: true, sortable:true, columnMenu:true },
            { type: "text", field: "status_name", title: `상태`, width:"120px", editable:false, filterable: true, sortable:true, columnMenu:true,
              cells:{data:(props) => <StatusCustomCell {...props} />}
            },
            { type: "date", field: "created", title: `등록일`,  width:"200px", editable:false, filterable: true, sortable:true , columnMenu:true},   
            { type: "text", field: "isLinked", title: `소속여부`, width:"150px", editable:false, filterable: false, sortable:true, columnMenu:true, 
              cells:{data:(props) =><CommandCell {...props}/>}
            }
          ]} 
          gridData={totalList}
          />
      </CardBody>
    </Card>
  );
}