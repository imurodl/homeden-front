/**
 * HospitalManagement
 *-------------------------------------------------------------------------------------------
 * HospitalManagement 페이지
 * 의료기관의 관리 권한 필요
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import {
  Card,
  CardBody,
} from "@progress/kendo-react-layout";
import { TabStrip, TabStripTab } from "@progress/kendo-react-layout";
import { useLoginInfoStore,useSelectHospitalStore,useSelectHospitalIsAdminStore, FullLoading} from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';
import { PageHeader } from 'components/common/PageHeader';

import { MemberManage } from 'components/management/MemberManage';
import { TreatmentItemManage } from 'components/management/TreatmentItemManage';
import { HospitalConfigManage } from 'components/management/HospitalConfigManage';
import { HospitalIntroManage } from 'components/management/HospitalIntroManage';
import { InviteLinkManage } from 'components/management/InviteLinkManage';

const INI_TAB_ITEMS = [
  { id: 0, title: `소속 멤버 관리`, content:<MemberManage />, auth:["A","O","D","S"]},
  { id: 1, title: `병원 소개 관리`, content:<HospitalIntroManage />, auth:["A","O","D","S"]},
	{ id: 2, title: `치료 항목 및 옵션 관리`, content: <TreatmentItemManage />, auth:["A","O","D","S"]},
  { id: 3, title: `의료기관 설정 관리`, content: <HospitalConfigManage />, auth:["A","O","D","S"]},
  { id: 4, title: `초대 링크 생성`, content: <InviteLinkManage />, auth:["A","O","D","S"]},
];

export const HospitalManagement = () => {
  const {loginInfo} = useLoginInfoStore();            		                    //로그인정보
  const {selectHospital} = useSelectHospitalStore();	                        //선택 작업 의료기관
  const {selectHospitalIsAdmin} = useSelectHospitalIsAdminStore();	          //선택 작업 의료기관의 관리 권한 여부
  const [msg, setMsg] = React.useState({visible:false});
  const [selectedTab, setSelectedTab] = React.useState(0);
  const [tabItems, setTabItems] = React.useState(INI_TAB_ITEMS);


  /* 탭 선택 변경시 탭 인덱스 저장 */
	const handleSelectTab = (e) => {
    setSelectedTab(e.selected);
  };

  return (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <Card className="card-container">
        <PageHeader hospitalName={selectHospital?.name} pageTitle="병원 관리" />
        <CardBody className="d-flex flex-column" >
          {selectHospitalIsAdmin ? (
            <TabStrip 
            className="custom-tabstrip"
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
            <div className="hospital-access-denied">
              <div className="access-denied-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 15H12.01M12 12V9M5.07183 19H18.9282C20.4678 19 21.4301 17.3333 20.6603 16L13.7321 4C12.9623 2.66667 11.0378 2.66667 10.268 4L3.33978 16C2.56998 17.3333 3.53223 19 5.07183 19Z" 
                    stroke="#ff3a5f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h3 className="access-denied-title">병원 관리 권한이 없습니다</h3>
              <p className="access-denied-description">
                이 기능을 사용하기 위해서는 관리자 권한이 필요합니다.<br/>
                관리자에게 권한 설정을 요청해주세요.
              </p>
            </div>
          )}
          
        </CardBody>
        
      </Card>
    </>
  );
  }