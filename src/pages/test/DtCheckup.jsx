/**
 * DtCheckup
 *-------------------------------------------------------------------------------------------
 * dentist 검진 페이지
 * 로그인 성공후 진입가능
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardSubtitle,
} from "@progress/kendo-react-layout";
import { TabStrip, TabStripTab } from "@progress/kendo-react-layout";
import { useLoginInfoStore,useisLoginedStore,useLinkedHospitalStore } from 'libs';
import { DtCheckupWork } from 'components/dt/checkupWork/DtCheckup-work';

export const checkupTabItems = [
	{ id: 0, title: `a`, content: <DtCheckupWork />},
	{ id: 1, title: `b`, content: null},
];

export const DtCheckup = () => {
  const {loginInfo} = useLoginInfoStore();            //로그인정보
  const {linkedHospitals} = useLinkedHospitalStore(); //연결의료기관리스트
  const [selectedTab, setSelectedTab] = React.useState(0);

  /*const {isLogined,setIsLogined} = useisLoginedStore();            //test

  React.useEffect(() => {
    console.log("CKECK",isLogined);
  }, [isLogined]);*/

  React.useEffect(() => {
  
  },[loginInfo]);

  React.useEffect(() => {

  },[loginInfo,linkedHospitals]);


  const handleSelectTab = (e) => {
    setSelectedTab(e.selected);
  };

  //로그인되면 표시
  return  (
      <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
        {/*<CardHeader>
          <CardTitle>TEST</CardTitle>
        </CardHeader>*/}
        <CardBody style={{display: 'flex', flex: 1, overflow: 'auto'}}>
          <TabStrip 
              style={{height: '100%'}}
              selected={selectedTab}
              onSelect={handleSelectTab}
              keepTabsMounted={true}
          >
            {checkupTabItems.map((item) => (
              <TabStripTab title={item.title} key={item.id}>
                  {item.content}
              </TabStripTab>
            ))}
          </TabStrip>
        </CardBody>
      </Card>
  );
}