
/**
 * DrawerRouterContainer
 *-------------------------------------------------------------------------------------------
 * 메인 전체 레이아웃 틀
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import { useNavigate, Outlet } from 'react-router-dom';
 import Enumerable from "linq";
 import { Drawer, DrawerContent, DrawerItem } from '@progress/kendo-react-layout';
 import { Badge, BadgeContainer } from '@progress/kendo-react-indicators';
 import { SvgIcon } from '@progress/kendo-react-common';
 import { DropDownList } from '@progress/kendo-react-dropdowns';
 import { 
  useLoginPost, 
  useGet, 
  useLinkedHospitalStore,
  getLocalStorageItem,
  useLoginInfoStore,
	CustomDrawItem,
} from 'libs';

 import { useLocalization } from "@progress/kendo-react-intl";
 import { TopBar } from 'components/common/TopBar';



 import { leftSideItems, memberTypeDef,userSideItems,defaultAvatar } from 'data/defineDatas';


  /* 사이드 메뉴 커스텀 */
const CustomDrawItem2 = (props) => {
	const {type, myInfo, ...others} = props;

	return (
		<>
			{         
				(type === "profile") ? (
					<DrawerItem {...others} style={{cursor: `default`}}>
						<div className='user-container' > 
							<img src={`${process.env.PUBLIC_URL}/front_resource/svg-icons/default_avatar_icon.svg`} alt="user avatar"/> 
							<h1>{myInfo?.name}</h1> 
							<BadgeContainer><Badge themeColor={'primary'} size={'large'}>{memberTypeDef[myInfo?.member_type]}</Badge></BadgeContainer>
							<div className="user-email">{myInfo?.email}</div> 

						</div>
					</DrawerItem>	
				) : (type === "image") ? (
					<DrawerItem {...others}>
						<span className="k-icon k-svg-icon k-svg-i-grid" aria-hidden="true">
							<img src={`${process.env.PUBLIC_URL}/front_resource/svg-icons/${others?.image}`} alt="" style={{ width: 24, height: 24 }} />
						</span>
						<span className={'k-item-text'}>{others?.text}</span>
					</DrawerItem>
				) : (type === "icon") ? (
					<DrawerItem {...others}>
						<SvgIcon icon={others?.svgIcon} />
						<span className={'k-item-text'}>{others?.text}</span>
					</DrawerItem>	
				) : (type === "text") ? (
					<DrawerItem {...others}>
						<span className={'k-item-text'}>{others?.text}</span>
					</DrawerItem>	
				): (
					<DrawerItem {...others}>
						<span className={'k-item-text'}>{others?.text}</span>
					</DrawerItem>	
				)
			}
		</>
	)
 };



 export const DrawerRouterContainer = (props) => {
	const navigate = useNavigate();
	const {loginInfo, setLoginInfo} = useLoginInfoStore(state => state);			//로그인상태 정보
	const {linkedHospitals} = useLinkedHospitalStore(); 											//연결의료기관리스트
	const [isSmallerScreen, setIsSmallerScreen] = React.useState(window.innerWidth < 768);
	const [leftExpanded, setLeftExpanded] = React.useState(false);
	const [rightExpanded, setRightExpanded] = React.useState(false);
	const [leftItems, setLeftItems] = React.useState([]);
	const [rightItems, setRightItems] = React.useState([]);


	
	/* 로그아웃 API */
	const { mutate: logout} = useLoginPost(
			[`logout`], [], 0, 
			(data) => {
				console.log(data);
				/* 로그아웃 성공 -> 상태변경 -> 토큰 삭제 -> 페이지 이동 */
				setLoginInfo(null); 
				localStorage.removeItem('HOMEDEN_ACCESS_TOKEN');
				navigate("/signin");				
			}, (error) => console.log(error)
	);
	
	const { data: myProfile } = useGet(`/v1/member/info`,[`myProfile`],0,true,false);
	const profile = React.useMemo( 
		() => {
			if(myProfile?.success) {
				let newProfile = Object.assign({},myProfile?.data);
				newProfile = {...newProfile, ext_info: (newProfile?.ext_info === "" || !newProfile?.ext_info) ? {} : JSON.parse(newProfile?.ext_info) };

				return newProfile;
			}     
			return null;
	}, [myProfile]);



	const resizeWindow = () => {
			setIsSmallerScreen(window.innerWidth < 768);
	}

	React.useLayoutEffect(() => {
			window.addEventListener('resize', resizeWindow, false)
			resizeWindow();
			return () => window.removeEventListener('resize',resizeWindow);
	}, []);

    
	/* 접속 멤버 타입에 따른 메뉴 구성 */
	React.useEffect(() => {
		if(loginInfo?.member_type) {
			setLeftItems(Enumerable.from(leftSideItems).where((item) => (!item?.auth || item?.auth.includes(loginInfo?.member_type)) ).toArray());			
			setRightItems(Enumerable.from(userSideItems).where((item) =>  (!item?.auth || item?.auth.includes(loginInfo?.member_type)) ).toArray());			
		}
	},[loginInfo?.member_type]);



	/* 메뉴 토글 */
	const toggleLeft = (e) => {
		setLeftExpanded(prevState => !prevState);
	}
	const toggleRight = (e) => {
		setRightExpanded(prevState => !prevState);
	}
	/* 메뉴 선택 */
	const handleLeftSelect = ev => {
		console.log(ev.itemTarget.props.route);
		const selectMenuProps = ev?.itemTarget?.props;

		if(selectMenuProps?.route !== "" ) {
			navigate(selectMenuProps?.route);
		}


		//navigate(ev.itemTarget.props.route);
	};
	const handleRightSelect = ev => {
		console.log(ev.itemTarget.props);
		const selectMenuProps = ev?.itemTarget?.props;

		/* 로그 아웃 */
		if(selectMenuProps?.name === "signOut" ) {
			logout({url:`/v1/member/auth/logout`,body:{}});
		} 
		if(selectMenuProps?.route !== "" ) {
			navigate(selectMenuProps?.route);
		}

		toggleRight();

	};

	const getMainContentClass = () => {
		if (leftExpanded && rightExpanded) {
		  return "expanded-two-panels";
		} else if (leftExpanded || rightExpanded) {
		  return "expanded-one-panel";
		}
		return "";
	};



	return (
		<>
			{/* TOP Bar */}
			<TopBar onLeftClick={toggleLeft} onRightClick={toggleRight} />
            
			<div className='center'>
				{/* Left sideBar */}
				<Drawer
					className={isSmallerScreen ? 'left-mini' : 'left'}
					expanded={leftExpanded}
					animation={{ duration: 300 }}
					items={
						leftItems.map(
							(item, index) => (
								{
								...item,
								//selected: index  === Number(window.localStorage.getItem("selectPage"))
								}
							)
						)
					}
					item={(props) => <CustomDrawItem2 {...props} myInfo={profile} />}

					position={`start`}
					mode={isSmallerScreen ? 'overlay' : 'push'}
					mini={isSmallerScreen ? false : true}
					//mini={true}
					onOverlayClick={toggleLeft}
					onSelect={handleLeftSelect}
				/>

				{/* Main Contentr */}
				<DrawerContent className={`main-content ${getMainContentClass()}`}>
					{props.children}<Outlet/>
				</DrawerContent>

				{/* Right sideBar */}
				<Drawer
				 	className={"right"}
					expanded={rightExpanded}
					animation={{ duration: 100 }}
					items={
						rightItems.map(
							(item, index) => (
								{
								...item,
								//selected: index  === Number(window.localStorage.getItem("selectPage"))
								}
							)
						)
					}
					item={(props) => <CustomDrawItem2 {...props} myInfo={profile}/>}
					position={`end`}
					mode={'overlay'}
					mini={false}
					onOverlayClick={toggleRight}
					onSelect={handleRightSelect}
				>
				</Drawer>

			</div>

			<style>
			{`
				.center {
					display: flex;
					min-height: calc(100% - 54px);
					padding-top:4px;
					background-color: #fafafa;
				}
				.left {
					flex: 0 0 50px;
					transition: flex 200ms ease 0s;
					overflow: hidden;
				}
				.left-mini,
				.right {
					flex: 0 0 0px;
					transition: flex 200ms ease 0s;
					overflow: hidden;
				}
				.main-content {
					flex-grow: 1;
					transition: flex 200ms ease 0s;
					overflow-y: auto;
				}
				.left-mini.k-drawer-expanded,
				.left.k-drawer-expanded,
				.right.k-drawer-expanded {
					flex: 0 0 240px;
				}
				.main-content.expanded-one-panel {
					flex-basis: calc(100% - 240px);
				}
				.main-content.expanded-two-panels {
					flex-basis: calc(100% - 480px);
				}
			`}
			</style>
		</>
	)
 };