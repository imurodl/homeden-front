/**
 * ConfigProvider
 *-------------------------------------------------------------------------------------------
 * ConfigProvider
 * 전역 설정값 처리
 * 로그인 상태 처리
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { IntlProvider, LocalizationProvider } from '@progress/kendo-react-intl';
import { useLoginGet, useLoginInfoStore} from 'libs';
import { useNavigate,useLocation  } from 'react-router-dom';

export default function ConfigProvider (props) {
	const navigate = useNavigate();
	const location = useLocation();
	const { loginInfo, setLoginInfo } = useLoginInfoStore();

	/* 로그인 체크  */
	const { data, isSuccess} = useLoginGet(`/v1/member/auth/islogin`,[`getLoginInfo`],0,true,false);
	React.useEffect(() => {
		if(isSuccess) {
			if(data?.success && data?.code === '0000') {
				setLoginInfo(data?.data);
			} else {	
				setLoginInfo(null);
				if(location?.pathname !== '/' && 
				   location?.pathname !== '/signin' && 
				   location?.pathname !== '/signup' && 
				   location?.pathname !== '/subscription-confirm' &&
				   location?.pathname !== '/guide' &&
				   location?.pathname !== '/questionnaire/complete' &&
				   !(location?.pathname.includes('/hospital/') && location?.pathname.includes('/questionnaire/')) &&
				   !location?.pathname.startsWith('/questionnaire/') &&
				   !location?.pathname.startsWith('/legal/')) {
					navigate('/signin');
				}
			}
		}
	},[isSuccess]);	

	return (
		<LocalizationProvider language={'ko-KR'}>
			<IntlProvider locale={'ko-KR'}>
				{props.children}
			</IntlProvider>
		</LocalizationProvider>
	) 
}