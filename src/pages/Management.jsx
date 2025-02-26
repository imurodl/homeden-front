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
  CardSubtitle,
} from "@progress/kendo-react-layout";
import { TabStrip, TabStripTab } from "@progress/kendo-react-layout";

import { 
  useLoginInfoStore,useManageHospitalStore,
  getFormatToDate 
} from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';
import { emptyImage, statusDef,hospitalTypeDef} from 'data/defineDatas';
import { MyManageHospitals } from 'components/management/MyManageHospitals';


const INI_TAB_ITEMS = [
  { id: 0, title: `의료기관 관리`, content: null , auth:["A","O","D"]},
	{ id: 1, title: `소속 멤버 관리`, content: null},
];

/* 의료기관 데이터 가공 */
function setHospitalData(datas) {
  return datas?.map((data) => {
    const {config,...rest } = data;
     const obExtinfo = (config === "" || !config) ? {} : JSON.parse(config);
    const newData = Object.assign(
      {
        ...rest, 
        status: statusDef[rest?.status], 
        type: hospitalTypeDef[rest?.type],
        updated: getFormatToDate(rest?.updated,"yyyy/MM/dd"),
        created: getFormatToDate(rest?.created,"yyyy/MM/dd"),
      }, 
      obExtinfo);
    return {...newData};
 });	  
}



export const Management = () => {
  const {loginInfo} = useLoginInfoStore();            		//로그인정보
  const {manageHospitals} = useManageHospitalStore();     //관리중인 의료기관리스트

  const [msg, setMsg] = React.useState({visible:false});
  const [selectedTab, setSelectedTab] = React.useState(0);
  const [tabItems, setTabItems] = React.useState(INI_TAB_ITEMS);

  const data4List = React.useMemo( 
    () => {
      if(manageHospitals) {   
        return setHospitalData(manageHospitals);
      }
      return [];
  }, [manageHospitals]);


/* action */
const actionProcess = (name,id) => {
  console.log(name,id);
 

}


  /* 데이터 변경에 따른 탭에 전달할 데이터 변경 */
  React.useEffect(() => {
    let newItems = [
      { id: 0, title: `의료기관 관리`, content:<MyManageHospitals gridData={data4List} onActionProcess={actionProcess} />, auth:["A","O","D"]},
      { id: 1, title: `소속 멤버 관리`, content: null},    ];
    setTabItems([...newItems]);
  }, [data4List]);


	const handleSelectTab = (e) => {
    setSelectedTab(e.selected);
  };

  return loginInfo?.member_type ? (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} />
      <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
        <CardHeader>
          <CardTitle>관리</CardTitle>
        </CardHeader>
        <CardBody className="d-flex flex-column" >
          <TabStrip 
              style={{height: '100%'}}
              selected={selectedTab}
              onSelect={handleSelectTab}
              keepTabsMounted={true}
          >
            {
              tabItems.map((item) => 
                (!item?.auth || item?.auth.includes(loginInfo?.member_type)) && 
                  <TabStripTab title={item.title} key={item.id}>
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