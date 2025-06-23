/**
 * TopBar
 *-------------------------------------------------------------------------------------------
 * 메인 상단 바
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { AppBar, AppBarSection, AppBarSpacer, Avatar } from '@progress/kendo-react-layout';
import { Badge, BadgeContainer } from '@progress/kendo-react-indicators';
import { Button } from '@progress/kendo-react-buttons';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
	useLoginInfoStore, useLinkedHospitalStore,
	getLocalStorageItem, useSelectHospitalIdStore,
	useGet
} from 'libs';
import { defaultAvatar } from 'data/defineDatas';
import logoIcon from 'assets/logo.png';
import logoImage from 'assets/homeden_logo_letter.png';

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

	// 드롭다운 스타일 강제 적용
	React.useEffect(() => {
		const applyDropdownStyles = () => {
			const dropdownElements = document.querySelectorAll('.hospital-dropdown, .hospital-dropdown .k-dropdown-wrap, .hospital-dropdown .k-input-inner');
			dropdownElements.forEach(el => {
				if (el) {
					el.style.backgroundColor = '#ffffff';
					el.style.backgroundImage = 'none';
				}
			});
		};
		
		// 초기 적용
		applyDropdownStyles();
		
		// DOM 변경 감지
		const observer = new MutationObserver(applyDropdownStyles);
		const dropdownContainer = document.querySelector('.hospital-section');
		if (dropdownContainer) {
			observer.observe(dropdownContainer, { childList: true, subtree: true });
		}
		
		return () => observer.disconnect();
	}, [linkedHospitals]);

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
		
		// 상담 상태가 1 이상(상담중 또는 상담완료)인 경우 검진하기와 치료계획 페이지로 이동 차단
		if (patientStatus.consultant_status >= 1 && (item.id === 'checkup' || item.id === 'treatment')) {
			alert('상담이 시작된 후에는 상담하기 페이지에서 모든 수정을 진행해주세요.');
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
			// 상담 상태가 1 이상인 경우 검진하기와 치료계획 메뉴 비활성화
			if (patientStatus.consultant_status >= 1 && (item.id === 'checkup' || item.id === 'treatment')) {
				isDisabled = true;
			} else if (item.id === 'treatment') {
				// "treatment" 메뉴에 대한 특별 처리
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

    // 상담 시작 후 검진하기와 치료계획은 시각적으로 비활성
    if (patientStatus.consultant_status >= 1 && (item.id === 'checkup' || item.id === 'treatment')) {
      return false;
    }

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
				<Button type="button" fillMode="flat" onClick={onLeftClick} className="menu-btn">
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
						<path d="M3 7H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
						<path d="M3 12H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
						<path d="M3 17H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
					</svg>
				</Button>
			</AppBarSection>
			<AppBarSpacer style={{width: 4}} />

			<AppBarSection className="logo-section">
				<img 
					src={logoIcon} 
					alt="HomeDen" 
					className="logo-icon"
				/>
				<img 
					src={logoImage} 
					alt="HomeDen Connect" 
					className="logo-image"
				/>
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
					<span className="hospital-label">소속 의료 기관</span>
					<DropDownList
						className="hospital-dropdown"
						textField={'name'}
						dataItemKey={'id'}
						data={linkedHospitals??[]}
						value={selHp}
						onChange={setSelectHospital}
						fillMode="outline"
						rounded="medium"
						style={{
							backgroundColor: '#ffffff',
							border: '1px solid #e2e8f0'
						}}
					/>				
				</AppBarSection>
				: null					
			}

			{/* 알림, 아바타 */}
			<AppBarSection className="actions">
				<Button type="button" fillMode="flat" className="notification-btn">
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
						<path d="M12.02 2.91003C8.71003 2.91003 6.02003 5.60003 6.02003 8.91003V11.8C6.02003 12.41 5.76003 13.34 5.45003 13.86L4.30003 15.77C3.59003 16.95 4.08003 18.26 5.38003 18.7C9.69003 20.14 14.34 20.14 18.65 18.7C19.86 18.3 20.39 16.87 19.73 15.77L18.58 13.86C18.28 13.34 18.02 12.41 18.02 11.8V8.91003C18.02 5.61003 15.32 2.91003 12.02 2.91003Z" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round"/>
						<path d="M13.87 3.19994C13.56 3.10994 13.24 3.03994 12.91 2.99994C11.95 2.87994 11.03 2.94994 10.17 3.19994C10.46 2.45994 11.18 1.93994 12.02 1.93994C12.86 1.93994 13.58 2.45994 13.87 3.19994Z" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
						<path d="M15.02 19.0601C15.02 20.7101 13.67 22.0601 12.02 22.0601C11.2 22.0601 10.44 21.7201 9.90002 21.1801C9.36002 20.6401 9.02002 19.8801 9.02002 19.0601" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10"/>
					</svg>
					<BadgeContainer>
						<Badge rounded="full" themeColor="error" size="small" position="edge" align={{horizontal: "end", vertical: "top"}} />
					</BadgeContainer>
				</Button>
			</AppBarSection>		

			<AppBarSection className="separator-section">
				<span className="k-appbar-separator" />
			</AppBarSection>


			<AppBarSection className="avatar-section">
				<Avatar type="image" size="medium" shape="circle" className="user-avatar">
					<img src={defaultAvatar} alt="User Profile" onClick={onRightClick}/>
				</Avatar>
			</AppBarSection>

		</AppBar>

		<style>
		{`
			/* Kendo 기본 테마 스타일 오버라이드 */
			.k-appbar .hospital-dropdown.k-dropdownlist,
			.k-appbar .hospital-dropdown.k-dropdown,
			.k-appbar .hospital-dropdown .k-dropdown-wrap,
			.k-appbar .hospital-dropdown .k-dropdown-wrap.k-input,
			.k-appbar .hospital-dropdown .k-input-inner {
				background: #ffffff !important;
				background-color: #ffffff !important;
				background-image: none !important;
			}
			
			/* 모든 가능한 Kendo 클래스 조합 */
			.hospital-section .k-dropdownlist,
			.hospital-section .k-dropdown,
			.hospital-section .k-widget.k-dropdown,
			.hospital-section .k-widget.k-dropdownlist,
			.hospital-section .k-dropdown-wrap,
			.hospital-section .k-input,
			.hospital-section .k-input-md,
			.hospital-section .k-rounded-md,
			.hospital-section .k-input-solid {
				background: #ffffff !important;
				background-color: #ffffff !important;
				background-image: none !important;
			}
			
			.title {
				font-size: 18px;
				margin: 0;
			}
			.logo-section {
				display: flex;
				align-items: center;
				gap: 8px;
			}
			.logo-icon {
				height: 32px;
				width: auto;
				display: block;
			}
			.logo-image {
				height: 19.6px;
				width: auto;
				display: block;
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
			
			/* 우측 섹션 스타일 개선 */
			.hospital-section {
				display: flex;
				align-items: center;
				gap: 12px;
			}
			
			.hospital-label {
				font-size: 14px;
				font-weight: 500;
				color: #64748b;
				white-space: nowrap;
			}
			
			.hospital-dropdown {
				min-width: 180px;
			}
			
			.hospital-dropdown.k-dropdown {
				background-color: #ffffff !important;
				border: 1px solid #e2e8f0 !important;
				border-radius: 10px !important;
				transition: all 0.2s ease;
				box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05) !important;
			}
			
			.hospital-dropdown.k-dropdown:hover {
				border-color: #cbd5e1 !important;
				box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08) !important;
			}
			
			.hospital-dropdown.k-dropdown.k-focus,
			.hospital-dropdown.k-dropdown.k-state-focused {
				border-color: var(--kendo-color-primary) !important;
				box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
			}
			
			.hospital-dropdown .k-dropdown-wrap {
				background-color: transparent !important;
				border: none !important;
				padding: 8px 12px !important;
				border-radius: 10px !important;
			}
			
			.hospital-dropdown .k-dropdown-wrap .k-input-inner {
				background-color: transparent !important;
			}
			
			.hospital-dropdown .k-select {
				background-color: transparent !important;
				border-left: 1px solid #e2e8f0 !important;
				padding-left: 8px !important;
				margin-left: 8px !important;
			}
			
			.hospital-dropdown .k-input {
				font-weight: 500 !important;
				color: #1e293b !important;
				background-color: transparent !important;
			}
			
			.hospital-dropdown .k-input-solid {
				background-color: transparent !important;
			}
			
			.hospital-dropdown .k-input-solid.k-focus,
			.hospital-dropdown .k-input-solid:focus {
				background-color: transparent !important;
			}
			
			/* fillMode="outline" 스타일 오버라이드 */
			.hospital-dropdown.k-input-outline,
			.hospital-dropdown .k-input-outline {
				background-color: #ffffff !important;
				background-image: none !important;
			}
			
			/* Kendo DropDown 회색 배경 완전 제거 - 더 구체적인 선택자 */
			body .k-appbar .hospital-section .hospital-dropdown,
			body .k-appbar .hospital-section .hospital-dropdown.k-dropdown,
			body .k-appbar .hospital-section .hospital-dropdown .k-dropdown-wrap,
			body .k-appbar .hospital-section .hospital-dropdown .k-dropdown-wrap.k-state-default,
			body .k-appbar .hospital-section .hospital-dropdown .k-dropdown-wrap.k-state-hover,
			body .k-appbar .hospital-section .hospital-dropdown .k-dropdown-wrap.k-state-focused,
			body .k-appbar .hospital-section .hospital-dropdown .k-dropdown-wrap.k-input-outline {
				background-color: #ffffff !important;
				background-image: none !important;
				-webkit-appearance: none !important;
			}
			
			.hospital-dropdown .k-dropdown-wrap.k-readonly,
			.hospital-dropdown .k-dropdown-wrap.k-state-disabled {
				background-color: #f9fafb !important;
			}
			
			/* 드롭다운 아이콘 스타일 */
			.hospital-dropdown .k-icon,
			.hospital-dropdown .k-svg-icon {
				color: #6b7280 !important;
			}
			
			/* 드롭다운 리스트 스타일 */
			.k-animation-container .k-list-container {
				border-radius: 10px !important;
				box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1) !important;
				border: 1px solid #e2e8f0 !important;
			}
			
			.k-animation-container .k-list {
				background-color: #ffffff !important;
			}
			
			.k-animation-container .k-list-item {
				padding: 10px 16px !important;
				transition: all 0.2s ease;
				background-color: #ffffff !important;
			}
			
			.k-animation-container .k-list-item:hover {
				background-color: #f8fafc !important;
			}
			
			.k-animation-container .k-list-item.k-state-selected {
				background-color: #eff6ff !important;
				color: var(--kendo-color-primary) !important;
			}
			
			/* 메뉴 버튼 스타일 */
			.menu-btn {
				width: 40px;
				height: 40px;
				border-radius: 8px;
				display: flex;
				align-items: center;
				justify-content: center;
				transition: all 0.2s ease;
			}
			
			.menu-btn:hover {
				background-color: #f1f5f9;
			}
			
			.menu-btn svg {
				width: 24px;
				height: 24px;
				color: #475569;
			}
			
			/* 알림 버튼 스타일 */
			.actions {
				display: flex;
				align-items: center;
			}
			
			.notification-btn {
				position: relative;
				width: 40px;
				height: 40px;
				border-radius: 50%;
				display: flex;
				align-items: center;
				justify-content: center;
				background-color: #f8fafc;
				border: 1px solid #e2e8f0;
				transition: all 0.2s ease;
				padding: 0;
			}
			
			.notification-btn:hover {
				background-color: #f1f5f9;
				border-color: #cbd5e1;
				transform: scale(1.05);
			}
			
			.notification-btn:active {
				transform: scale(0.95);
			}
			
			.notification-btn svg {
				width: 20px;
				height: 20px;
				color: #64748b;
			}
			
			.notification-btn:hover svg {
				color: #475569;
			}
			
			/* 배지 위치 조정 */
			.notification-btn .k-badge-container {
				position: absolute;
				top: -2px;
				right: -2px;
			}
			
			.notification-btn .k-badge {
				width: 8px;
				height: 8px;
				min-width: 8px;
				padding: 0;
			}
			
			/* 구분선 스타일 */
			.separator-section .k-appbar-separator {
				height: 32px;
				width: 1px;
				background-color: #e2e8f0;
				margin: 0 16px;
			}
			
			/* 아바타 스타일 */
			.avatar-section {
				display: flex;
				align-items: center;
			}
			
			.user-avatar {
				width: 40px;
				height: 40px;
				border: 2px solid #e2e8f0;
				cursor: pointer;
				transition: all 0.2s ease;
			}
			
			.user-avatar:hover {
				border-color: var(--kendo-color-primary);
				transform: scale(1.05);
			}
			
			.user-avatar img {
				width: 100%;
				height: 100%;
				object-fit: cover;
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
				
				.logo-icon {
					height: 28px;
				}
				
				.logo-image {
					height: 16.8px;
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
				
				.notification-btn {
					width: 38px;
					height: 38px;
				}
				
				.user-avatar {
					width: 38px;
					height: 38px;
				}
				
				.separator-section .k-appbar-separator {
					height: 24px;
					margin: 0 12px;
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
				
				.logo-icon {
					height: 24px;
				}
				
				.logo-image {
					height: 14px;
				}
				
				.logo-section {
					gap: 6px;
				}
				
				/* 의료기관 선택 섹션 */
				.hospital-section {
					display: flex !important;
					align-items: center;
					order: 1;
				}
				
				/* 의료기관 선택 텍스트만 숨김 */
				.hospital-label {
					display: none !important;
				}
				
				.hospital-dropdown {
					min-width: 120px !important;
				}
				
				.hospital-dropdown.k-dropdown {
					font-size: 14px;
				}
				
				/* 알림 섹션 */
				.actions {
					display: flex !important;
					align-items: center;
					order: 2;
				}
				
				.notification-btn {
					width: 36px;
					height: 36px;
				}
				
				.notification-btn svg {
					width: 18px;
					height: 18px;
				}
				
				.menu-btn {
					width: 36px;
					height: 36px;
				}
				
				.menu-btn svg {
					width: 20px;
					height: 20px;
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
				
				.user-avatar {
					width: 36px;
					height: 36px;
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