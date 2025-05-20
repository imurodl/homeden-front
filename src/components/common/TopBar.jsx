/**
 * TopBar
 *-------------------------------------------------------------------------------------------
 * 메인 상단 바
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import { AppBar, AppBarSection, AppBarSpacer, Avatar } from '@progress/kendo-react-layout';
 import { Badge, BadgeContainer } from '@progress/kendo-react-indicators';
 import { bellIcon, menuIcon } from '@progress/kendo-svg-icons';
 import { Button } from '@progress/kendo-react-buttons';
 import { DropDownList } from '@progress/kendo-react-dropdowns';
 import { useNavigate, useLocation, useParams } from 'react-router-dom';
 import { 
	useLoginInfoStore,useLinkedHospitalStore,
	getLocalStorageItem,useSelectHospitalIdStore,
	useGet
  } from 'libs';
 import { defaultAvatar } from 'data/defineDatas';
 


 
export const TopBar = (props) => {
	const {onLeftClick, onRightClick} = props;
	const {loginInfo} = useLoginInfoStore(state => state);								//로그인정보
	const {linkedHospitals} = useLinkedHospitalStore(state => state);			//연결의료기관리스트
	const {setSelectHospitalId} = useSelectHospitalIdStore(state => state);	//선택 작업 의료기관
	const [selHp, setSelHp] = React.useState(null);
	const navigate = useNavigate();
	const location = useLocation();
	const params = useParams();

	// 선택된 환자 ID 추적
	const [selectedPatientId, setSelectedPatientId] = React.useState(null);
	// 선택된 환자의 검진 상태 추적
	const [patientStatus, setPatientStatus] = React.useState({
		checkup_status: null,
		consultant_status: null,
		treatment_status: null,
		total_status: null
	});

	React.useEffect(() => {	
		const hospitalId = getLocalStorageItem('HOMEDEN_SELECT_HOSPITAL_ID');
		if(hospitalId && linkedHospitals) {
			const data = linkedHospitals.find((element) =>  element?.id === Number(hospitalId));
			setSelHp(data);
		}
	}, [linkedHospitals]);

	// URL에서 환자 ID 추출
	React.useEffect(() => {
		// 모든 가능한 경로 패턴을 검사 (대소문자 구분 없이)
		const pathSegments = location.pathname.toLowerCase().split('/');
		const reportIdIndex = pathSegments.findIndex(segment => 
			segment === 'checkup3report' || 
			segment === 'checkup3treatmentplan' || 
			segment === 'checkup3consultant'
		);
		
		if (reportIdIndex !== -1 && pathSegments[reportIdIndex + 1]) {
			const patientId = pathSegments[reportIdIndex + 1];
			setSelectedPatientId(patientId);
		} else {
			setSelectedPatientId(null);
		}
	}, [location.pathname]);

	// 선택된 환자의 상태 정보 가져오기
	const { data: patientData } = useGet(
		selectedPatientId ? `/v1/dentist/checkup3-report/report/${selectedPatientId}` : null,
		[`getCheckup3ReportStatus`, selectedPatientId],
		0,
		!!selectedPatientId
	);

	// 환자 상태 데이터 설정
	React.useEffect(() => {
		if (patientData?.success && patientData?.data) {
			const data = patientData.data;
			const statusValues = {
				checkup_status: data.checkup_status ?? 0,
				consultant_status: data.consultant_status ?? 0,
				treatment_status: data.treatment_status ?? 0,
				total_status: (data.checkup_status ?? 0) + (data.consultant_status ?? 0) * 10 + (data.treatment_status ?? 0) * 100
			};
			
			setPatientStatus(statusValues);
		}
	}, [patientData]);
	
	const setSelectHospital = (e) => {
		console.log(e.value);
		setSelectHospitalId(Number(e.value?.id));
		setSelHp(e.value);
		localStorage.setItem('HOMEDEN_SELECT_HOSPITAL_ID', e.value?.id);
	}

	// 상담 상태에 따른 메뉴 라벨 결정
	const getMenuLabel = (menuId) => {
		// 환자가 선택되지 않았거나 데이터가 없으면 기본 라벨 사용
		if (!selectedPatientId || !patientStatus) {
			switch (menuId) {
				case 'checkup': return '검진하기';
				case 'treatment': return '치료계획';
				case 'consultation': return '상담하기';
				default: return '스마트검진목록';
			}
		}

		// 상담 중이거나 상담 완료 상태
		if (patientStatus.consultant_status === 1 || patientStatus.consultant_status === 2) {
			switch (menuId) {
				case 'checkup': return '검진수정';
				case 'treatment': return '치료계획수정';
				case 'consultation': return '상담하기';
				default: return '스마트검진목록';
			}
		}

		// 기본 라벨
		switch (menuId) {
			case 'checkup': return '검진하기';
			case 'treatment': return '치료계획';
			case 'consultation': return '상담하기';
			default: return '스마트검진목록';
		}
	};

	// 메인 메뉴 아이템 - 경로는 소문자로 통일
	const mainMenuItems = [
		{ id: 'patients', label: getMenuLabel('patients'), path: '/main/inhospitalcheckup' },
		{ id: 'checkup', label: getMenuLabel('checkup'), path: '/main/checkup3report', needsPatient: true, 
			activeStatus: { checkup_status: [0, 1, 2] } },
		{ id: 'treatment', label: getMenuLabel('treatment'), path: '/main/checkup3treatmentplan', needsPatient: true, 
			activeStatus: { checkup_status: [1, 2] } },
		{ id: 'consultation', label: getMenuLabel('consultation'), path: '/main/checkup3consultant', needsPatient: true, 
			activeStatus: { checkup_status: [2], consultant_status: [0, 1, 2] } }
	];

	// 현재 경로가 메뉴의 경로와 일치하는지 확인 (대소문자 무시)
	const isPathMatching = (menuPath) => {
		const currentPathLower = location.pathname.toLowerCase();
		const menuPathLower = menuPath.toLowerCase();
		
		// 정확한 경로 매칭을 위해 구체적으로 확인
		if (menuPath === '/main/inhospitalcheckup') {
			return currentPathLower.startsWith('/main/inhospitalcheckup');
		}
		
		// 검진하기 메뉴는 checkup3report가 포함된 모든 경로에서 활성화
		if (menuPath === '/main/checkup3report') {
			return currentPathLower.includes('checkup3report');
		}
		
		// 치료계획 메뉴는 checkup3treatmentplan이 포함된 모든 경로에서 활성화
		if (menuPath === '/main/checkup3treatmentplan') {
			return currentPathLower.includes('checkup3treatmentplan');
		}
		
		// 상담하기 메뉴는 checkup3consultant가 포함된 모든 경로에서 활성화 (대소문자 구분 무시)
		if (menuPath === '/main/checkup3consultant') {
			return currentPathLower.includes('checkup3consultant');
		}
		
		return currentPathLower.includes(menuPathLower);
	};

	// 현재 활성화된 메뉴 확인
	const isActiveMenu = (item) => {
		// 스마트검진목록은 항상 접근 가능
		if (item.id === 'patients') {
			return location.pathname.toLowerCase().startsWith('/main/inhospitalcheckup');
		}
		
		// 현재 경로에 있는 메뉴는 항상 활성화
		if (isPathMatching(item.path)) {
			return true;
		}
		
		// 환자 ID가 필요한 메뉴인데 선택된 환자가 없으면 비활성화
		if (item.needsPatient && !selectedPatientId) {
			return false;
		}
		
		// 특정 상태에 따른 활성화 조건 확인
		if (item.activeStatus) {
			const isActiveByStatus = Object.entries(item.activeStatus).every(([statusKey, validValues]) => {
				return validValues.includes(patientStatus[statusKey]);
			});
			
			if (!isActiveByStatus) {
				return false;
			}
		}
		
		// 경로에 기반한 활성화 확인
		return false;
	};

	// 메뉴 클릭 핸들러
	const handleMenuClick = (item) => {
		// 스마트검진목록은 항상 이동 가능
		if (item.id === 'patients') {
			navigate(item.path);
			return;
		}
		
		// 현재 경로에 있는 메뉴는 클릭해도 아무 동작 안함
		if (isPathMatching(item.path)) {
			return;
		}
		
		// 환자가 선택되지 않았으면 이동하지 않음
		if (item.needsPatient && !selectedPatientId) {
			alert('환자를 먼저 선택해주세요.');
			return;
		}
		
		// 상태 확인
		if (item.activeStatus) {
			const isActiveByStatus = Object.entries(item.activeStatus).every(([statusKey, validValues]) => {
				return validValues.includes(patientStatus[statusKey]);
			});
			
			if (!isActiveByStatus) {
				let message = '해당 기능을 사용할 수 없는 상태입니다.';
				if (item.id === 'checkup') {
					message = '검진 신청 또는 검진중 상태에서만 사용 가능합니다.';
				} else if (item.id === 'treatment') {
					message = '검진중 또는 검진완료 상태에서만 사용 가능합니다.';
				} else if (item.id === 'consultation') {
					message = '검진완료 상태에서만 사용 가능합니다.';
				}
				alert(message);
				return;
			}
		}
		
		// 환자 ID가 있는 경로로 이동
		navigate(`${item.path}/${selectedPatientId}`);
	};

	// 각 메뉴 항목의 버튼 스타일 결정
	const getMenuButtonStyle = (item) => {
		let isActive = isActiveMenu(item);
		let isDisabled = false;
		
		// 현재 경로에 있는 메뉴는 항상 활성화
		if (isPathMatching(item.path)) {
			return {
				className: `menu-button active`,
				disabled: false
			};
		}
		
		// 환자 ID가 필요한데 선택되지 않은 경우
		if (item.needsPatient && !selectedPatientId) {
			isDisabled = true;
		}
		// 상태 조건에 맞지 않는 경우
		else if (item.activeStatus && !Object.entries(item.activeStatus).every(([statusKey, validValues]) => {
			return validValues.includes(patientStatus[statusKey]);
		})) {
			isDisabled = true;
		}
		
		return {
			className: `menu-button ${isActive ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`,
			disabled: isDisabled
		};
	};

	return (
		<>
		<AppBar themeColor={`inherit`} positionMode={`static`}>
			{/* 메뉴아이콘, 타이틀 */}
			<AppBarSection>
				<Button type="button" fillMode="flat" svgIcon={menuIcon} onClick={onLeftClick}/>
			</AppBarSection>
			<AppBarSpacer style={{width: 4}} />

			<AppBarSection>
				<h1 className="title">HomeDen Connect</h1>
			</AppBarSection>	

			
			<AppBarSpacer />

			{/* 중앙 고정 메뉴 */}
			<AppBarSection className="center-menu">
				{mainMenuItems.map((item) => {
					const buttonStyle = getMenuButtonStyle(item);
					return (
						<Button 
							key={item.id}
							type="button" 
							fillMode="flat" 
							{...buttonStyle}
							onClick={() => handleMenuClick(item)}
						>
							{item.label}
							{isActiveMenu(item) && <span className="active-indicator"></span>}
						</Button>
					);
				})}
			</AppBarSection>

			<AppBarSpacer />

			{/* 의료기관 선택 (의사 로그인 경우) */}
			{	
				(loginInfo?.member_type === "A" || loginInfo?.member_type === "D" || loginInfo?.member_type === "S") ?
				<AppBarSection>
					<span style={{marginRight:`var(--kendo-spacing-2)`}}>소속 의료 기관</span>
					<DropDownList
						textField={'name'}
						dataItemKey={'id'}
						data={linkedHospitals??[]}
						value={selHp}
						onChange={setSelectHospital}
					/>				
				</AppBarSection>
				: null					
			}

			{/* 알림, 아바타 */}
			<AppBarSection className="actions">
				<Button type="button" fillMode="flat" svgIcon={bellIcon}>
					<BadgeContainer>
						<Badge rounded="full" themeColor="info" size="small" position="inside" />
					</BadgeContainer>
				</Button>
			</AppBarSection>		

			<AppBarSection>
				<span className="k-appbar-separator" />
			</AppBarSection>


			<AppBarSection>
				<Avatar type="image" border={true} fillMode={'outline'}>
					<img src={defaultAvatar} alt=""  onClick={onRightClick}/>
				</Avatar>
			</AppBarSection>

		</AppBar>

		<style>
		{`
			.title {
				font-size: 18px;
				margin: 0;
			}
			//.k-badge-container {
				//margin-right: 8px;
			//}
			.center-menu {
				display: flex;
				justify-content: center;
				align-items: center;
				height: 100%;
			}
			.menu-button {
				padding: 0 16px;
				margin: 0 10px;
				height: 100%;
				font-weight: 500;
				position: relative;
				display: flex;
				align-items: center;
			}
			.menu-button.active {
				color: var(--kendo-color-primary);
				font-weight: 600;
			}
			.menu-button.disabled {
				color: #bbb;
				cursor: not-allowed;
				opacity: 0.7;
			}
			.menu-button.disabled:hover {
				color: #bbb;
				background-color: transparent;
				transform: none;
			}
			.active-indicator {
				position: absolute;
				bottom: 0;
				left: 0;
				width: 100%;
				height: 3px;
				background-color: var(--kendo-color-primary);
			}
		`}
		</style>

		</>
	)
  };