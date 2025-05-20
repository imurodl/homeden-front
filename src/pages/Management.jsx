/**
 * Management
 *-------------------------------------------------------------------------------------------
 * Management 페이지
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
} from "@progress/kendo-react-layout";
import { TabStrip, TabStripTab } from "@progress/kendo-react-layout";

import { 
  useLoginInfoStore,useSelectHospitalIdStore,
} from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';
import { MyManageHospitals } from 'components/management/MyManageHospitals';
import { TreatmentItemManage } from 'components/management/TreatmentItemManage';


const INI_TAB_ITEMS = [
  { id: 0, title: `의료기관 및 소속 멤버 관리`, content:<MyManageHospitals />, auth:["A","O","D","S"]},
	{ id: 1, title: `치료 항목 및 옵션 관리`, content: <TreatmentItemManage />, auth:["A","O","D","S"]},
];

export const Management = () => {
  const {loginInfo} = useLoginInfoStore();            		//로그인정보
  const [msg, setMsg] = React.useState({visible:false});
  const [selectedTab, setSelectedTab] = React.useState(0);
  const [tabItems, setTabItems] = React.useState(INI_TAB_ITEMS);
  const {selectHospitalId} = useSelectHospitalIdStore(state => state);	//선택 작업 의료기관


  console.log("selectHospitalId",selectHospitalId);

	const handleSelectTab = (e) => {
    setSelectedTab(e.selected);
  };

  return loginInfo?.member_type ? (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
        <CardHeader>
          <CardTitle><h4>관리</h4></CardTitle>
        </CardHeader>
        <CardBody className="d-flex flex-column" >
          <TabStrip 
            style={{height: '100%'}}
            selected={selectedTab}
            onSelect={handleSelectTab}
            keepTabsMounted={true}
            className="custom-tabstrip"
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
        </CardBody>
        
      </Card>
    </>
  ) : null;
  }