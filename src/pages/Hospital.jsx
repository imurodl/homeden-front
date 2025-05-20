/**
 * Hospital
 *-------------------------------------------------------------------------------------------
 * Hospital 페이지
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import {
	Card,
	CardHeader,
	CardTitle,
	CardBody
} from "@progress/kendo-react-layout";
import { TabStrip, TabStripTab } from "@progress/kendo-react-layout";
import { useLoginInfoStore } from 'libs';

import { MessageDialog } from 'components/common/MessageDialog';
import { TotalHospitals } from 'components/hospital/TotalHospitals';
import { MyLinkedHospitals } from 'components/hospital/MyLinkedHospitals';
import { MyManageHospitals } from 'components/hospital/MyManageHospitals';

const INI_TAB_ITEMS = [
	{ id: 0, title: `전체 의료기관`, content: <TotalHospitals />},
	{ id: 1, title: `소속 의료기관`, content: <MyLinkedHospitals />},
	{ id: 2, title: `관리 의료기관`, content: <MyManageHospitals /> , auth:["A","O","D"]},
];


export const Hospital = () => {
	const {loginInfo} = useLoginInfoStore();            		//로그인정보
	const [selectedTab, setSelectedTab] = React.useState(0);
	const [msg, setMsg] = React.useState({visible:false}); //에러 메시지 다이얼로그 상태
	const [tabItems, setTabItems] = React.useState(INI_TAB_ITEMS);

	const handleSelectTab = (e) => {
    setSelectedTab(e.selected);
  };

	return (
		<>
		  <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: true})}/>
			<Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
				<CardHeader>
					<CardTitle><h4>의료기관</h4></CardTitle>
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
							tabItems.map((item) => 
							  (!item?.auth || item?.auth.includes(loginInfo?.member_type)) && 
									<TabStripTab title={item?.title} key={item?.id}>
									{item.content}
									</TabStripTab>
							)
						}
					</TabStrip>
				</CardBody>
				
			</Card>
		</>
	);
}