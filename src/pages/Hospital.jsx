/**
 * DtCheckup
 *-------------------------------------------------------------------------------------------
 * dentist 검진 페이지
 * 로그인 성공후 진입가능
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import Enumerable from "linq";
import { useLocalization } from '@progress/kendo-react-intl';
import {
	Card,
	CardHeader,
	CardTitle,
	CardBody,
	CardSubtitle,
	CardImage,
	CardActions
} from "@progress/kendo-react-layout";
import { Button } from "@progress/kendo-react-buttons";
import { TabStrip, TabStripTab } from "@progress/kendo-react-layout";
import { useLoginInfoStore } from 'libs';
import { CreateHospitalDlg } from 'components/hospital/CreateHospitalDlg'
import { 
	useGet, usePut, useDelete,
	useLinkedHospitalStore, useRequestHospitalStore, useManageHospitalStore,
	getFormatToDate 
} from 'libs';
import { emptyImage, statusDef,hospitalTypeDef} from 'data/defineDatas';
import { DetailGrid } from 'components/Grid/DetailGrid'
import { MessageDialog } from 'components/common/MessageDialog';
import { TotalHospitals } from 'components/hospital/TotalHospitals';
import { MyLinkedHospitals } from 'components/hospital/MyLinkedHospitals';
import { MyManageHospitals } from 'components/hospital/MyManageHospitals';

const INI_TAB_ITEMS = [
	{ id: 0, title: `전체 의료기관`, content: null},
	{ id: 1, title: `소속 의료기관`, content: null},
	{ id: 2, title: `관리 의료기관`, content: null , auth:["A","O","D"]},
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

	const localizationService = useLocalization();
	const queryClient = useQueryClient();
	const [visibleCreateDlg, setVisibleCreateDlg] = React.useState(false);
	const [selectedTab, setSelectedTab] = React.useState(0);
	const [msg, setMsg] = React.useState({visible:false}); //에러 메시지 다이얼로그 상태
	const [tabItems, setTabItems] = React.useState(INI_TAB_ITEMS);




	/* 의료기관 전체 조회 */
	const { data: data3, refetch: getData3 } = useGet(`/v1/dentist/hospital/list/all`,[`dentist-all-hospital-list`,`${loginInfo?.member_id}`],0,false,false);
	/* 요청 의료기관 조회 */
	const { data: data2, refetch: getData2 } = useGet(`/v1/dentist/hospital/request/list`,[`my-request-hospital-list`,`${loginInfo?.member_id}`],0,false,false);
	/* 소속 의료기관 조회 */
	const { data: data1 } = useGet(`/v1/dentist/hospital/list`,[`my-linked-hospital-list`,`${loginInfo?.member_id}`],0, true,false); //전체 의료기관의 소속여부에 따른 데이터 가공을 위한 1순위 조회 -> 동기 순차 조회 후 가공


	const data1List = React.useMemo( 
		() => {
			if(data1?.success && data1?.data) {   
				getData2();
				return setHospitalData(data1?.data);
			}   
			return [];
	}, [data1]);
	const data2List = React.useMemo( 
		() => {
			if(data2?.success && data2?.data) {   
				getData3();
				return setHospitalData(data2?.data);
			}   
			return [];
	}, [data2])
	const data3List = React.useMemo( 
		() => {
			if(data3?.success && data3?.data) {   
				let newDatas = setHospitalData(data3?.data);
				return newDatas.map((data) => {
					return {
						...data,
						isLinked: (data1List.find((item)=> item.id === data?.id)) ? '소속': (data2List.find((item)=> item.id === data?.id)) ? '승인대기중': '' //의료기관에 대한 소속 및 기타 상태 추기
					}
				});
			}
			return [];
	}, [data3]);
	const data4List = React.useMemo( 
		() => {
			if(manageHospitals) {   
				let newDatas = setHospitalData(manageHospitals);
				return newDatas.map((data) => {
					return {
						...data,
						isCreator: (loginInfo?.member_id === data?.dentist_id) ? '창조자' : ''
					}
				});
			}
			return [];
	}, [manageHospitals]);



	/* 데이터 변경에 따른 탭에 전달할 데이터 변경 */
	React.useEffect(() => {
		let newItems = [
			{ id: 0, title: `전체 의료기관`, content: <TotalHospitals gridData={data3List} onActionProcess={actionProcess}/>},
			{ id: 1, title: `소속 의료기관`, content: <MyLinkedHospitals gridData={data1List} onActionProcess={actionProcess} />},
			{ id: 2, title: `관리 의료기관`, content: <MyManageHospitals gridData={data4List} onActionProcess={actionProcess} /> , auth:["A","O","D"]},
		];
		setTabItems([...newItems]);
	}, [data1List, data3List, data4List]);


	React.useEffect(() => {
		console.log("탭체크",tabItems);
	}, [tabItems]);




	const handleSelectTab = (e) => {
    setSelectedTab(e.selected);
  };


	/* 의료기관 가입 요청 */
	const { mutate: requestHospital} = usePut(
		[`requestHospital`], [`${loginInfo?.member_id}`], 0, (data) => requestSuccess(data), (error) => fnFailed(error)
	);
	const requestSuccess = (data) => {
		console.log("결과",data);
		if(data?.success) {
			console.log("가입 요청 성공",data);
			queryClient.invalidateQueries({ queryKey: [`my-request-hospital-list`,`${loginInfo?.member_id}`] }); //무효화하고 다시 조회
		} else {
			setMsg({visible: true,title:"의료기관 가입",msg:data?.message});
		}
	}
	const fnFailed = (error) => {
		setMsg({visible: true, title:"의료기관 가입",msg:"요청 실패했습니다."}
		);
	}

	/* 의료기관 탈퇴 요청 */
	const { mutate: withdrawHospital} = useDelete(
		[`withdrawHospital`], [`${loginInfo?.member_id}`], 0, (data) => withdrawSuccess(data), (error) => fnFailed(error)
	);
	const withdrawSuccess = (data) => {
		console.log("결과",data);
		if(data?.success) {
			console.log("탈퇴 요청 성공",data);
			queryClient.invalidateQueries({ queryKey: [`my-linked-hospital-list`,`${loginInfo?.member_id}`] }); //무효화하고 다시 조회
		} else {
			setMsg({visible: true,title:"의료기관 탈퇴",msg:data?.message});
		}
	}


  /* action */
	const actionProcess = (name,id) => {
		console.log(name,id);
		if(name === '소속 요청') {
			requestHospital({url:`/v1/dentist/hospital/join/request/${id}`,body:{}});

		} else if(name === '소속 탈퇴') {
			withdrawHospital(`/v1/dentist/hospital/join/withdraw/${id}`);
		}
	
	}




	return loginInfo?.member_type ? (
		<>
		  <MessageDialog msg={msg} setMsg={setMsg} />
			<Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
				<CardHeader>
					<CardTitle>의료기관</CardTitle>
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