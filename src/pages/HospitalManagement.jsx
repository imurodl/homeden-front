/**
 * HospitalManagement
 *-------------------------------------------------------------------------------------------
 * HospitalManagement 페이지
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import Enumerable from "linq";
import {
  Card,
  CardHeader,
  CardTitle,
  CardSubtitle,
  CardBody,
} from "@progress/kendo-react-layout";
import { TabStrip, TabStripTab } from "@progress/kendo-react-layout";
import { 
  useLoginInfoStore,useSelectHospitalIdStore,useLinkedHospitalStore,useManageHospitalStore,
} from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';
//import { MyManageHospitals } from 'components/management/MyManageHospitals';
import { MemberManage } from 'components/management/MemberManage';
import { TreatmentItemManage } from 'components/management/TreatmentItemManage';
import { HospitalConfigManage } from 'components/management/HospitalConfigManage';

const INI_TAB_ITEMS = [
  { id: 0, title: `소속 멤버 관리`, content:<MemberManage />, auth:["A","O","D","S"]},
  { id: 1, title: `병원 소개 관리`, content:null, auth:["A","O","D","S"]},
	{ id: 2, title: `치료 항목 및 옵션 관리`, content: <TreatmentItemManage />, auth:["A","O","D","S"]},
  { id: 3, title: `의료기관 설정 관리`, content: <HospitalConfigManage />, auth:["A","O","D","S"]},
];

export const HospitalManagement = () => {
  const {loginInfo} = useLoginInfoStore();            		                    //로그인정보
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	      //선택 작업 의료기관
  //const {linkedHospitals} = useLinkedHospitalStore(state => state);			      //연결의료기관리스트
  const {manageHospitals} = useManageHospitalStore();                         //관리중인 의료기관리스트

  const [msg, setMsg] = React.useState({visible:false});
  const [selectedTab, setSelectedTab] = React.useState(0);
  const [tabItems, setTabItems] = React.useState(INI_TAB_ITEMS);
  const [selectHospital, setSelectHospital] = React.useState(null);
  const [isAdmin, setIsAdmin] = React.useState(false);

  console.log("manageHospitals",manageHospitals,selectHospitalId);
 
  /* 의료기관 선택 변경시 의료기관 정보 조회 ;
  React.useEffect(() => {
    setSelectHospital(Enumerable.from(linkedHospitals).firstOrDefault(x => x.id === Number(selectHospitalId)));
  }, [selectHospitalId,linkedHospitals])*/

  /* 의료기관 관리 권한 여부 확인 */
  React.useEffect(() => {
    if(manageHospitals?.length > 0 && selectHospitalId) {  
      const manageHospital = manageHospitals.find(x => (x.id === selectHospitalId));

      if(manageHospital) {
        setSelectHospital(manageHospital);
        setIsAdmin(true);
      } else {
        setSelectHospital(null);
        setIsAdmin(false);
      }

    } else {
      setSelectHospital(null);
      setIsAdmin(false);
    }
  }, [manageHospitals, selectHospitalId ]);

  React.useEffect(() => {
    console.log("selectHospital",selectHospital);
  }, [selectHospital]);

  /* 탭 선택 변경시 탭 인덱스 저장 */
	const handleSelectTab = (e) => {
    setSelectedTab(e.selected);
  };



  return (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
        <CardHeader>
          <CardTitle>
            <h4>
              <span className="mr-3 span-label align-middle" style={{width:'auto', height:'40px', backgroundColor: 'var(--green)'}}>
              {selectHospital?.name} 
              </span>
              관리
            </h4>
          </CardTitle>
        </CardHeader>

        <CardBody className="d-flex flex-column" >
          {isAdmin ? (
            <TabStrip 
            style={{height: '100%'}}
            selected={selectedTab}
            onSelect={handleSelectTab}
            keepTabsMounted={true}
          >
          {
            tabItems.map((item,index) => 
              (!item?.auth || item?.auth.includes(loginInfo?.member_type)) && 
                <TabStripTab title={item.title} key={item.id} aria-hidden={item.id === index}>
                {item.content}
                </TabStripTab>
            )
            }
            </TabStrip>
          ):(
            <div>
              <h4>관리자 권한이 없습니다.</h4>
            </div>
          )}
          
        </CardBody>
        
      </Card>
    </>
  );
  }