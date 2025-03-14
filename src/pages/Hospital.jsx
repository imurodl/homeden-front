/**
 * DtCheckup
 *-------------------------------------------------------------------------------------------
 * dentist 검진 페이지
 * 로그인 성공후 진입가능
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
	Card,
	CardHeader,
	CardTitle,
	CardBody,
	CardSubtitle,
	CardImage,
	CardActions
} from "@progress/kendo-react-layout";
import { TabStrip, TabStripTab } from "@progress/kendo-react-layout";
import { useLoginInfoStore } from 'libs';
import { 
	useLinkedHospitalStore, useRequestHospitalStore, useManageHospitalStore,
	getFormatToDate 
} from 'libs';
import { statusDef,hospitalTypeDef, linkTypeDef} from 'data/defineDatas';
import { MessageDialog } from 'components/common/MessageDialog';
import { TotalHospitals } from 'components/hospital/TotalHospitals';
import { MyLinkedHospitals } from 'components/hospital/MyLinkedHospitals';
import { MyManageHospitals } from 'components/hospital/MyManageHospitals';

const INI_TAB_ITEMS = [
	{ id: 0, title: `전체 의료기관`, content: <TotalHospitals />},
	{ id: 1, title: `소속 의료기관`, content: <MyLinkedHospitals />},
	{ id: 2, title: `관리 의료기관`, content: <MyManageHospitals /> , auth:["A","O","D"]},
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


export const Hospital = () => {
	const {loginInfo} = useLoginInfoStore();            		//로그인정보
	const {linkedHospitals} = useLinkedHospitalStore();     //연결 의료기관리스트
	const {requestHospitals} = useRequestHospitalStore();  	//등록 의료기관리스트
	const {manageHospitals} = useManageHospitalStore();     //관리중인 의료기관리스트

	const queryClient = useQueryClient();
	const [selectedTab, setSelectedTab] = React.useState(0);
	const [msg, setMsg] = React.useState({visible:false}); //에러 메시지 다이얼로그 상태
	const [tabItems, setTabItems] = React.useState(INI_TAB_ITEMS);

	const handleSelectTab = (e) => {
    setSelectedTab(e.selected);
  };

	return loginInfo?.member_type ? (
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