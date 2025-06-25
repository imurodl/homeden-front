/**
 * Api
 *-------------------------------------------------------------------------------------------
 * Backend Api common function
 * axilos 사용
 * 공용화를 위해 Get/Post/Put/Patch/Delete 5개의 함수만 사용
 * input {
 * 	url:string,
 *  body: object
 * }
 *-------------------------------------------------------------------------------------------
 */

 import axios from "axios";
 import { jwtDecode, JwtPayload } from 'jwt-decode';
 import { getLocalStorageItem, Log } from 'libs';
 import config from '../../config/env';



 /**
 * 일반 Api 
 *-------------------------------------------------------------------------------------------
 * interceptors를 통해  토큰 자동 갱신 및 request 토큰 헤더 포함 처리
 * interceptors를 통해 response 응답 사전처리
 *-------------------------------------------------------------------------------------------
 */
const api = axios.create({
	baseURL: `${config.API_BASE_URL}/common`,
	//baseURL: `http://192.168.50.14:8080/common`, // 개발용 로컬 서버
	// withCredentials: false,
	headers: {
		'Content-Type': 'application/json',
		'Access-Control-Allow-Origin': '*',
		accept: 'application/json',
	},
});
const api2 = axios.create({
	baseURL: `${config.API_BASE_URL}/common`,
	//baseURL: `http://192.168.50.14:8080/common`, // 개발용 로컬 서버
	// withCredentials: false,
	headers: {
		'Content-Type': 'application/json',
		'Access-Control-Allow-Origin': '*',
		accept: 'application/json',
	},
});


const onRejected = (err) => {return Promise.reject(err)};

const onComonRequest = async (config) => {
	config.headers['Content-Type'] = 'application/json';
	config.headers['Access-Control-Allow-Origin'] = '*';			
	const accessToken = localStorage.getItem('HOMEDEN_ACCESS_TOKEN');
	if (accessToken) {
			config.headers['Authorization'] = `Bearer ${accessToken}`;
	} 
	return config;
};

const onCommonResponse = async (response) => {	
		if (response.status !== 200) {
			throw new Error('failed' + response.status);
		}
		if(response.data.code === "0000") {
			return {success:true, code: response.data.code, message: response.data.message, data: response.data.data};
		} else if(response.data.code === "CX1002") {
			//인증실패 (UNAUTHORIZED) 
			window.location.replace('/#/signin');//로그인 페이지로 이동
			return {success:false, code: response.data.code, message: response.data.message, data: null};
		} else if(response.data.code === "CM1100") {
			//토큰만료 (EXPIRED_ACCESS)
			window.location.replace('/#/signin');//로그인 페이지로 이동
			return {success:false, code: response.data.code, message: response.data.message, data: null};
		} else {
			return {success:false, code: response.data.code, message: response.data.message, data: null};
		}
};

const checkTokenExpired = async (config) => {
	config.headers['Content-Type'] = 'application/json';
	config.headers['Access-Control-Allow-Origin'] = '*';			
	const accessToken = localStorage.getItem('HOMEDEN_ACCESS_TOKEN');
	if (accessToken) {
		let newToken = accessToken;


		const decodedToken = jwtDecode(accessToken);
		const expTime = decodedToken?.exp - (1*60);//1분전
		const currentTime = Date.now()/1000;

		if (decodedToken?.exp !== undefined && expTime < currentTime) {
			Log('토큰 갱신 필요');
			const result = await api2.post(`/v1/member/auth/refresh`,{}); 
			if(result.data.code === "0000") {
				newToken = result?.data?.data?.token;
				localStorage.removeItem('HOMEDEN_ACCESS_TOKEN');
				localStorage.setItem('HOMEDEN_ACCESS_TOKEN', newToken);
			}
		}
		config.headers['Authorization'] = `Bearer ${newToken}`;
	} 
	return config;
};


/**
 * -------------------------------------------------------------------------------------------
 * 일반 로그인 상태에서의 호출 API
 * 요청/응답 선처리
 *-------------------------------------------------------------------------------------------
 */
 	api.interceptors.request.use(checkTokenExpired,onRejected);
	api.interceptors.response.use(onCommonResponse,onRejected);
	api2.interceptors.request.use(onComonRequest,onRejected);

/**
 *-------------------------------------------------------------------------------------------
 * apiGet
 *-------------------------------------------------------------------------------------------
 */
	export const apiGet = async (url) => {
	try {
		Log('get param =======>', url);
		const result = await api.get(url); 
		Log('get result =======>',result );
		return result;

	} catch (e) {
		throw new Error();
	}   
};

/**
 *-------------------------------------------------------------------------------------------
 * apiPost
 *-------------------------------------------------------------------------------------------
 */
export const apiPost = async (input) => {
	try {
		Log('post param =======>',input.url, input.body);
		const result = await api.post(input.url, input.body); 
		Log('post result =======>',result);
		return result;

	} catch (e) {
		throw new Error();
	}   
};

/**
 *-------------------------------------------------------------------------------------------
 * apiPatch
 *-------------------------------------------------------------------------------------------
 */
export const apiPatch = async (input) => {
	try {
		Log('patch param =======>',input.url, input.body);
		const { result } = await api.patch(input.url, input.body); 
		Log('patch result =======>',result );
		return result;

	} catch (e) {
		throw new Error();
	}   
};


/**
 *-------------------------------------------------------------------------------------------
 * apiPut
 *-------------------------------------------------------------------------------------------
 */
export const apiPut = async (input) => {
	try {
		Log('put param =======>',input.url, input.body);
		const result = await api.put(input.url, input.body); 
		Log('put result =======>',result);
		return result;
		
	} catch (e) {
		throw new Error();
	}   
};


/**
 *-------------------------------------------------------------------------------------------
 * apiDelete
 *-------------------------------------------------------------------------------------------
 */
 export const apiDelete = async (url) => {
	try {
		console.log('delete param  =======>', url);
		const result = await api.delete(url); 
		console.log('delete result =======>',result );
		return result;

	} catch (e) {
		throw new Error();
	}   
};

/**
 *-------------------------------------------------------------------------------------------
 * getQuestionnaireAnswers
 *-------------------------------------------------------------------------------------------
 */
export const getQuestionnaireAnswers = async (hospitalId) => {
	try {
		const result = await apiGet(`/v1/member/questionnaire/1/hospital/${hospitalId}/answers`);
		return result;
	} catch (e) {
		throw new Error();
	}
};

/**
 *-------------------------------------------------------------------------------------------
 * getConsultationHistory
 *-------------------------------------------------------------------------------------------
 */
export const getConsultationHistory = async (questionnaireAnswerId) => {
	try {
		const result = await apiGet(`/v1/member/consultant/questionnaire-answer/${questionnaireAnswerId}`);
		return result;
	} catch (e) {
		throw new Error();
	}
};

/**
 *-------------------------------------------------------------------------------------------
 * getPatientInfo
 *-------------------------------------------------------------------------------------------
 */
export const getPatientInfo = async (questionnaireAnswerId, hospitalId) => {
	try {
		const result = await apiGet(`/v1/member/questionnaire/answer/${questionnaireAnswerId}/hospital/${hospitalId}`);
		return result;
	} catch (e) {
		throw new Error();
	}
};

/**
 *-------------------------------------------------------------------------------------------
 * getDentists
 *-------------------------------------------------------------------------------------------
 */
export const getDentists = async (hospitalId) => {
	try {
		const result = await apiGet(`/v1/member/staff/dentists/${hospitalId}`);
		return result;
	} catch (e) {
		throw new Error();
	}
};

/**
 *-------------------------------------------------------------------------------------------
 * getConsultants
 *-------------------------------------------------------------------------------------------
 */
export const getConsultants = async (hospitalId) => {
	try {
		const result = await apiGet(`/v1/member/staff/staff/${hospitalId}`);
		return result;
	} catch (e) {
		throw new Error();
	}
};

/**
 *-------------------------------------------------------------------------------------------
 * saveConsultation
 *-------------------------------------------------------------------------------------------
 */
export const saveConsultation = async (data) => {
	try {
		console.log('saveConsultation data =======>', data);
		const result = await apiPost({
			url: '/v1/member/consultant',
			body: data
		});
		return result;
	} catch (e) {
		throw new Error();
	}
};

/**
 *-------------------------------------------------------------------------------------------
 * isLogin 별도 처리
 *-------------------------------------------------------------------------------------------
 */
const loginApi = axios.create({
	baseURL: `${process.env.REACT_APP_BACK_END_API_URL}/common`,
	//baseURL: `http://192.168.50.14:8080/common`,
	// withCredentials: false,
	headers: {
		'Content-Type': 'application/json',
		'Access-Control-Allow-Origin': '*',
		accept: 'application/json',
	},
});

export const onLoginResponse = async (response) => {	
	if (response.status !== 200) {
		throw new Error('failed' + response.status);
	}
	if(response.data.code === "0000") {
		return {success:true, code: response.data.code, message: response.data.message, data: response.data.data};
	} else {
		return {success:false, code: response.data.code, message: response.data.message, data: null};
	}
};
loginApi.interceptors.request.use(onComonRequest,onRejected);
loginApi.interceptors.response.use(onLoginResponse,onRejected);


export const loginGet = async (url) => {
	try {
		Log('get param =======>', url);
		const result = await loginApi.get(url); 
		Log('get result =======>',result );
		return result;
	} catch (e) {
		throw new Error();
	}   
};
export const loginPost = async (input) => {
	try {
		Log('post param =======>',input.url, input.body);
		const result = await api.post(input.url, input.body); 
		Log('post result =======>',result);
		return result;

	} catch (e) {
		throw new Error();
	}   
};

/**
 *-------------------------------------------------------------------------------------------
 * s3AapiPut
 *-------------------------------------------------------------------------------------------
 */
 export const s3AapiPut = async (input) => {
	try {
		Log('input =======>',input.url, input.body);
		const { status } = await axios.put(input.url, input.body,
			{
				//withCredentials: true,
				headers: {
				  'Content-Type': input.body.type,
				  'Access-Control-Allow-Origin': '*',
				},
			}
		); 
		console.log('s3AapiPut result =======>',status );
		if (status !== 200) {
			throw new Error('failed' + status);
		}
		return true;
	} catch (e) {
		throw new Error();
	}   
};

/**
 *-------------------------------------------------------------------------------------------
 * deleteConsultation
 *-------------------------------------------------------------------------------------------
 */
export const deleteConsultation = async (id) => {
	try {
		const result = await apiDelete(`/v1/member/consultant/${id}`);
		return result;
	} catch (e) {
		throw new Error();
	}
};

export const updateConsultation = async (id, data) => {
	try {
		const result = await apiPut({
			url: `/v1/member/consultant/${id}`,
			body: data
		});
		return result;
	} catch (error) {
		console.error('Error updating consultation:', error);
		throw error;
	}
};
