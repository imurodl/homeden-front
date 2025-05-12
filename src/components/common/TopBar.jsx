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
 import { 
	useLoginInfoStore,useLinkedHospitalStore,
	getLocalStorageItem,useSelectHospitalIdStore
  } from 'libs';
 import { defaultAvatar } from 'data/defineDatas';
 


 
export const TopBar = (props) => {
	const {onLeftClick, onRightClick} = props;
	const {loginInfo} = useLoginInfoStore(state => state);								//로그인정보
	const {linkedHospitals} = useLinkedHospitalStore(state => state);			//연결의료기관리스트
	const {setSelectHospitalId} = useSelectHospitalIdStore(state => state);	//선택 작업 의료기관
	const [selHp, setSelHp] = React.useState(null);


	React.useEffect(() => {	
		const hospitalId = getLocalStorageItem('HOMEDEN_SELECT_HOSPITAL_ID');
		if(hospitalId && linkedHospitals) {
			const data = linkedHospitals.find((element) =>  element?.id === Number(hospitalId));
			setSelHp(data);
		}
	}, [linkedHospitals]);

	
	const setSelectHospital = (e) => {
		console.log(e.value);
		setSelectHospitalId(Number(e.value?.id));
		setSelHp(e.value);
		localStorage.setItem('HOMEDEN_SELECT_HOSPITAL_ID', e.value?.id);
	}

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
		`}
		</style>

		</>
	)
  };