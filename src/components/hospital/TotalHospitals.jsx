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
            <div className="hospital-registration-section">
              <div className="registration-card">
                <div className="card-icon">
                  <div className="icon-wrapper">
                    <span className="hospital-icon">🏥</span>
                  </div>
                </div>
                <div className="card-content">
                  <h3 className="card-title">새로운 의료기관 등록</h3>
                  <p className="card-description">
                    새로운 의료기관을 시스템에 등록하여 홈덴 플랫폼의 다양한 서비스를 이용하실 수 있습니다.
                  </p>
                  <div className="card-actions">
                    <Button 
                      fillMode="solid" 
                      themeColor="primary" 
                      size="large"
                      className="registration-button"
                      onClick={onToggleCreate}
                    >
                      <span className="button-content">
                        <span className="button-icon">➕</span>
                        신규 등록하기
                      </span>
                    </Button>
                  </div>
                </div>
              </div>
              
              <style>{`
                .hospital-registration-section {
                  margin-bottom: 24px;
                  width: 100%;
                  max-width: 800px;
                }
                
                .registration-card {
                  background: linear-gradient(135deg, #ffffff 0%, #f8faff 100%);
                  border-radius: 16px;
                  padding: 32px;
                  box-shadow: 0 8px 32px rgba(25, 118, 210, 0.08);
                  border: 1px solid rgba(25, 118, 210, 0.1);
                  position: relative;
                  overflow: hidden;
                  transition: all 0.3s ease;
                  display: flex;
                  align-items: center;
                  gap: 24px;
                }
                
                .registration-card:hover {
                  transform: translateY(-2px);
                  box-shadow: 0 12px 40px rgba(25, 118, 210, 0.12);
                }
                
                .registration-card::before {
                  content: '';
                  position: absolute;
                  top: 0;
                  left: 0;
                  right: 0;
                  height: 4px;
                  background: linear-gradient(90deg, #1976d2, #42a5f5, #26c6da);
                  border-radius: 16px 16px 0 0;
                }
                
                .card-icon {
                  flex-shrink: 0;
                }
                
                .icon-wrapper {
                  width: 80px;
                  height: 80px;
                  background: linear-gradient(135deg, #1976d2, #42a5f5);
                  border-radius: 20px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  box-shadow: 0 8px 24px rgba(25, 118, 210, 0.2);
                  position: relative;
                }
                
                .icon-wrapper::after {
                  content: '';
                  position: absolute;
                  inset: 2px;
                  background: linear-gradient(135deg, rgba(255,255,255,0.2), rgba(255,255,255,0.05));
                  border-radius: 18px;
                  pointer-events: none;
                }
                
                .hospital-icon {
                  font-size: 36px;
                  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));
                }
                
                .card-content {
                  flex: 1;
                }
                
                .card-title {
                  font-size: 24px;
                  font-weight: 700;
                  color: #1a202c;
                  margin: 0 0 8px 0;
                  letter-spacing: -0.025em;
                  font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
                }
                
                .card-description {
                  font-size: 16px;
                  color: #4a5568;
                  line-height: 1.6;
                  margin: 0 0 20px 0;
                  font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
                }
                
                .features-list {
                  display: flex;
                  flex-direction: column;
                  gap: 8px;
                  margin-bottom: 24px;
                }
                
                .feature-item {
                  display: flex;
                  align-items: center;
                  gap: 8px;
                  font-size: 14px;
                  color: #2d3748;
                  font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
                }
                
                .feature-icon {
                  width: 16px;
                  height: 16px;
                  background: linear-gradient(135deg, #10b981, #34d399);
                  color: white;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-size: 10px;
                  font-weight: bold;
                  flex-shrink: 0;
                }
                
                .card-actions {
                  margin-top: 24px;
                }
                
                .registration-button {
                  background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%) !important;
                  border: none !important;
                  border-radius: 12px !important;
                  padding: 12px 24px !important;
                  font-weight: 600 !important;
                  font-size: 16px !important;
                  box-shadow: 0 4px 16px rgba(25, 118, 210, 0.3) !important;
                  transition: all 0.3s ease !important;
                  position: relative !important;
                  overflow: hidden !important;
                }
                
                .registration-button:hover {
                  transform: translateY(-2px) !important;
                  box-shadow: 0 6px 20px rgba(25, 118, 210, 0.4) !important;
                }
                
                .registration-button:active {
                  transform: translateY(0) !important;
                }
                
                .button-content {
                  display: flex;
                  align-items: center;
                  gap: 8px;
                }
                
                .button-icon {
                  font-size: 18px;
                  line-height: 1;
                }
                
                /* 반응형 디자인 */
                @media (max-width: 768px) {
                  .registration-card {
                    flex-direction: column;
                    text-align: center;
                    padding: 24px;
                    gap: 20px;
                  }
                  
                  .card-title {
                    font-size: 20px;
                  }
                  
                  .card-description {
                    font-size: 14px;
                  }
                  
                  .icon-wrapper {
                    width: 64px;
                    height: 64px;
                  }
                  
                  .hospital-icon {
                    font-size: 28px;
                  }
                }
                
                @media (max-width: 480px) {
                  .hospital-registration-section {
                    margin-bottom: 16px;
                  }
                  
                  .registration-card {
                    padding: 20px;
                    margin: 0 8px;
                  }
                  
                  .features-list {
                    align-items: flex-start;
                  }
                  
                  .feature-item {
                    font-size: 13px;
                  }
                }
              `}</style>
            </div>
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