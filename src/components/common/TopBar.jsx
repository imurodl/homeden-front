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
	useLoginInfoStore, useLinkedHospitalStore,
	getLocalStorageItem, useSelectHospitalIdStore,
	useGet
} from 'libs';
import { defaultAvatar } from 'data/defineDatas';

export const TopBar = (props) => {
	const { onLeftClick, onRightClick } = props;
	const { loginInfo } = useLoginInfoStore(state => state);
	const { linkedHospitals } = useLinkedHospitalStore(state => state);
	const { setSelectHospitalId } = useSelectHospitalIdStore(state => state);
	const [selHp, setSelHp] = React.useState(null);
	const navigate = useNavigate();
	const location = useLocation();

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
      // 환자 ID가 없으면 patientStatus도 초기화
      setPatientStatus({
        checkup_status: null,
        consultant_status: null,
        treatment_status: null,
        total_status: null
      });
		}
	}, [location.pathname]);

	// 선택된 환자의 상태 정보 가져오기
	const { data: patientApiData } = useGet(
		selectedPatientId ? `/v1/dentist/checkup3-report/report/${selectedPatientId}` : null,
		[`getCheckup3ReportStatus`, selectedPatientId],
		0,
		!!selectedPatientId
	);

	// 환자 상태 데이터 설정
	React.useEffect(() => {
		if (patientApiData?.success && patientApiData?.data) {
			const data = patientApiData.data;
			const statusValues = {
				checkup_status: data.checkup_status ?? 0,
				consultant_status: data.consultant_status ?? 0,
				treatment_status: data.treatment_status ?? 0,
				total_status: (data.checkup_status ?? 0) + (data.consultant_status ?? 0) * 10 + (data.treatment_status ?? 0) * 100
			};
			setPatientStatus(statusValues);
		} else if (!selectedPatientId) {
      setPatientStatus({
        checkup_status: null,
        consultant_status: null,
        treatment_status: null,
        total_status: null
      });
    }
	}, [patientApiData, selectedPatientId]);
	
	const setSelectHospital = (e) => {
		console.log(e.value);
		setSelectHospitalId(Number(e.value?.id));
		setSelHp(e.value);
		localStorage.setItem('HOMEDEN_SELECT_HOSPITAL_ID', e.value?.id);
	}

	// 상담 상태에 따른 메뉴 라벨 결정
	const getMenuLabel = (menuId) => {
		if (!selectedPatientId || patientStatus.checkup_status === null) {
			switch (menuId) {
				case 'checkup': return '검진하기';
				case 'treatment': return '치료계획';
				case 'consultation': return '상담하기';
				default: return '스마트검진목록';
			}
		}

		if (patientStatus.consultant_status === 1 || patientStatus.consultant_status === 2) {
			switch (menuId) {
				case 'checkup': return '검진수정';
				case 'treatment': return '치료계획수정';
				case 'consultation': return '상담하기';
				default: return '스마트검진목록';
			}
		}
		
		switch (menuId) {
			case 'checkup': return '검진하기';
			case 'treatment': return '치료계획';
			case 'consultation': return '상담하기';
			default: return '스마트검진목록';
		}
	};

  // "치료계획" 메뉴가 활성화될 수 있는지 확인하는 함수
  const isTreatmentMenuEnabled = () => {
    // 1. 환자 선택 여부
    if (!selectedPatientId) return false;

    // 2. 기본 상태 조건 (checkup_status)
    if (!(patientStatus.checkup_status === 1 || patientStatus.checkup_status === 2)) {
      return false;
    }

    // 3. treatment_plan 존재 여부 확인
    if (patientApiData?.success && patientApiData?.data) {
      const reportDetail = patientApiData.data;
      if (!reportDetail.treatment_plan) {
        return false;
      }
      
      try {
        // JSON 문자열인 경우 파싱
        const parsedTreatmentPlan = 
          typeof reportDetail.treatment_plan === 'string' 
            ? JSON.parse(reportDetail.treatment_plan) 
            : reportDetail.treatment_plan;
            
        // 배열이고 비어있지 않아야 함
        if (!(Array.isArray(parsedTreatmentPlan) && parsedTreatmentPlan.length > 0)) {
          return false;
        }
      } catch (e) {
        console.error("TopBar: 치료계획 JSON 파싱 실패:", e);
        return false;
      }
    } else {
      return false;
    }
    
    return true;
  };

	// 메인 메뉴 아이템
	const mainMenuItems = [
		{ id: 'patients', label: getMenuLabel('patients'), path: '/main/inhospitalcheckup' },
		{ id: 'checkup', label: getMenuLabel('checkup'), path: '/main/checkup3report', needsPatient: true, 
			activeStatus: { checkup_status: [0, 1, 2] } },
		{ id: 'treatment', label: getMenuLabel('treatment'), path: '/main/checkup3treatmentplan', needsPatient: true, 
			activeStatus: { checkup_status: [1, 2] } },
		{ id: 'consultation', label: getMenuLabel('consultation'), path: '/main/checkup3consultant', needsPatient: true, 
			activeStatus: { checkup_status: [2], consultant_status: [0, 1, 2] } }
	];

	// 현재 경로가 메뉴의 경로와 일치하는지 확인
	const isPathMatching = (menuPath) => {
		const currentPathLower = location.pathname.toLowerCase();
		const menuPathLower = menuPath.toLowerCase();
		
		if (menuPath === '/main/inhospitalcheckup') {
			return currentPathLower.startsWith('/main/inhospitalcheckup');
		}
		
		if (menuPath === '/main/checkup3report') {
			return currentPathLower.includes('checkup3report');
		}
		
		if (menuPath === '/main/checkup3treatmentplan') {
			return currentPathLower.includes('checkup3treatmentplan');
		}
		
		if (menuPath === '/main/checkup3consultant') {
			return currentPathLower.includes('checkup3consultant');
		}
		
		return currentPathLower.includes(menuPathLower);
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
		
    // "treatment" 메뉴에 대한 특별 처리
    if (item.id === 'treatment' && !isTreatmentMenuEnabled()) {
      alert('검진 데이터 저장 후 치료계획을 설정할 수 있습니다. 먼저 검진 내용을 저장해주세요.');
      return;
    }
    
		// 상태 확인
		if (item.activeStatus && item.id !== 'treatment') { // treatment는 위에서 이미 처리
			const isActiveByStatus = Object.entries(item.activeStatus).every(([statusKey, validValues]) => {
				return validValues.includes(patientStatus[statusKey]);
			});
			
			if (!isActiveByStatus) {
				let message = '해당 기능을 사용할 수 없는 상태입니다.';
				if (item.id === 'checkup') {
					message = '검진 신청 또는 검진중 상태에서만 사용 가능합니다.';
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
		const isCurrentPage = isPathMatching(item.path);
		let isDisabled = false;
		
		// 환자 ID가 필요한데 선택되지 않은 경우
		if (item.needsPatient && !selectedPatientId) {
			isDisabled = true;
		} else {
      // "treatment" 메뉴에 대한 특별 처리
      if (item.id === 'treatment') {
        isDisabled = !isTreatmentMenuEnabled();
      } else if (item.activeStatus) {
        // 다른 메뉴들의 상태 조건 확인
        const meetsStatusCondition = Object.entries(item.activeStatus).every(([statusKey, validValues]) => {
          return patientStatus[statusKey] !== null && 
                patientStatus[statusKey] !== undefined && 
                validValues.includes(patientStatus[statusKey]);
        });
        
        if (!meetsStatusCondition) {
          isDisabled = true;
        }
      }
    }

		return {
			className: `menu-button ${isCurrentPage && !isDisabled ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`,
			disabled: isDisabled
		};
	};

  // 시각적으로 활성화된 메뉴인지 (밑줄 표시 등)
  const isVisuallyActiveMenu = (item) => {
    // 스마트검진목록은 경로만 일치하면 활성
    if (item.id === 'patients') {
      return isPathMatching(item.path);
    }
    
    // 환자 없으면 시각적으로도 비활성
    if (!selectedPatientId && item.needsPatient) return false;

    // 현재 경로에 해당하면 추가 조건 확인
    if (isPathMatching(item.path)) {
      // 치료계획 메뉴는 treatment plan이 있어야만 시각적으로도 활성
      if (item.id === 'treatment') {
        return isTreatmentMenuEnabled();
      }
      
      // 다른 메뉴들은 기본 상태만 만족하면 됨
      if (item.activeStatus) {
        return Object.entries(item.activeStatus).every(([statusKey, validValues]) => {
          return patientStatus[statusKey] !== null && 
                patientStatus[statusKey] !== undefined && 
                validValues.includes(patientStatus[statusKey]);
        });
      }
      return true;
    }
    return false;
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
          const showActiveIndicator = isVisuallyActiveMenu(item) && !buttonStyle.disabled;
					return (
						<Button 
							key={item.id}
							type="button" 
							fillMode="flat" 
							{...buttonStyle}
							onClick={() => handleMenuClick(item)}
						>
							{item.label}
							{showActiveIndicator && <span className="active-indicator"></span>}
						</Button>
					);
				})}
			</AppBarSection>

			<AppBarSpacer />

			{/* 의료기관 선택 (의사 로그인 경우) */}
			{	
				(loginInfo?.member_type === "A" || loginInfo?.member_type === "D" || loginInfo?.member_type === "S") ?
				<AppBarSection className="hospital-section">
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

			<AppBarSection className="separator-section">
				<span className="k-appbar-separator" />
			</AppBarSection>


			<AppBarSection className="avatar-section">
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
        outline: none;
			}
			.menu-button.active {
				color: var(--kendo-color-primary);
				font-weight: 600;
			}
			.menu-button.disabled {
				color: #bbb !important;
				cursor: not-allowed;
				opacity: 0.7;
        font-weight: 500 !important;
			}
			.menu-button.disabled:hover {
				color: #bbb !important;
				background-color: transparent !important;
				transform: none !important;
			}
			.active-indicator {
				position: absolute;
				bottom: 0;
				left: 0;
				width: 100%;
				height: 3px;
				background-color: var(--kendo-color-primary);
			}
			
			/* 태블릿 반응형 스타일 */
			@media (max-width: 1024px) and (min-width: 769px) {
				.k-appbar {
					flex-wrap: wrap;
					padding: 0.5rem 1rem;
				}
				
				.center-menu {
					order: 3;
					width: 100%;
					justify-content: center;
					margin-top: 0.5rem;
					padding-top: 0.5rem;
					border-top: 1px solid var(--kendo-color-border);
				}
				
				.menu-button {
					padding: 0 12px;
					margin: 0 8px;
					font-size: 0.9rem;
				}
				
				.title {
					font-size: 16px;
				}
				
				/* 우측 요소들을 끝으로 이동 */
				.k-appbar > .k-appbar-section:last-child,
				.k-appbar > .k-appbar-section:nth-last-child(2),
				.k-appbar > .k-appbar-section:nth-last-child(3),
				.k-appbar > .k-appbar-section:nth-last-child(4) {
					margin-left: auto;
				}
				
				.actions {
					margin-left: 0 !important;
				}
			}
			
			/* 모바일 반응형 스타일 */
			@media (max-width: 768px) {
				.k-appbar {
					flex-wrap: wrap;
					padding: 0.5rem;
				}
				
				.center-menu {
					order: 3;
					width: 100%;
					justify-content: flex-start;
					margin-top: 0.5rem;
					padding-top: 0.5rem;
					border-top: 1px solid var(--kendo-color-border);
					overflow-x: auto;
					white-space: nowrap;
					display: flex !important;
				}
				
				.menu-button {
					padding: 0 10px;
					margin: 0 5px;
					font-size: 0.85rem;
					flex-shrink: 0;
					white-space: nowrap;
				}
				
				.title {
					font-size: 14px;
				}
				
				/* 의료기관 선택 섹션 */
				.hospital-section {
					display: flex !important;
					align-items: center;
					order: 1;
				}
				
				/* 의료기관 선택 텍스트만 숨김 */
				.hospital-section > span:first-child {
					display: none !important;
				}
				
				.hospital-section .k-dropdown {
					min-width: 100px;
					display: block !important;
				}
				
				/* 알림 섹션 */
				.actions {
					display: flex !important;
					align-items: center;
					order: 2;
				}
				
				.actions .k-button {
					padding: 0.25rem;
				}
				
				/* 구분선 숨김 */
				.separator-section {
					display: none !important;
				}
				
				/* 아바타 섹션 */
				.avatar-section {
					display: flex !important;
					align-items: center;
					order: 2;
				}
				
				.k-avatar {
					width: 32px;
					height: 32px;
				}
				
				.k-avatar img {
					width: 100%;
					height: 100%;
				}
				
				/* AppBarSpacer 숨김 */
				.k-appbar-spacer {
					display: none !important;
				}
			}
		`}
		</style>
		</>
	)
};