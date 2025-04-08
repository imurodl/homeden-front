
import { useMutation, useQuery } from '@tanstack/react-query';
//import { useQueryClient } from '@tanstack/react-query';
import { loginGet, loginPost, apiGet, apiPost, apiPut, apiPatch, apiDelete,  s3AapiPut } from './api.js';


/**
 * Api Get
 *-------------------------------------------------------------------------------------------
 * Parameter
 * - sUrl: api(get) 호출 url(string)
 * - aQueryKey: queryKey(array)
 * - iPollingTime: backend 재쿼리 주기 (number), 0이면 자동쿼리 안함
 * - bEnable: 쿼리자동/수동 (bool)
 * - iRetry: 재시도 횟수 (number), false or 0이면 재시도 안함
 * gcTime: 0분 (fresh -> stale 변경에 걸리는 시간)
 * staleTime: 5분 (캐싱된 상태로 남는 시간)
 * enabled: false이면 invalidateQueries 와 refetchQueries 무시
 *-------------------------------------------------------------------------------------------
 */
export const useGet = (sUrl, aQueryKey, iPollingTime, bEnable, iRetry) => {
	const query = useQuery({
		queryFn: () => apiGet(sUrl),
		queryKey: aQueryKey,
		refetchInterval: iPollingTime,																
    refetchIntervalInBackground: (iPollingTime > 0) ? true: false,
		enabled: bEnable,																							
		retry: iRetry,																								
		select: (data) => data,
	});
	return query;
};
/**
 * Api Post
 *-------------------------------------------------------------------------------------------
 * Parameter
 * - aMutationKey: 쿼리키 (array)
 * - aExtKey: 쿼리키 추가 키 (array)
 * - iRetry: 재시도 횟수 (number), false or 0이면 재시도 안함
 * - onSuccess: 성공처리 콜백함수 (fn)
 * - onError: 에러처리 콜백함수 (fn)
 * - input: api(post) 호출 url/body  - {url:string,body:object} (object)
 *-------------------------------------------------------------------------------------------
 */
export const usePost = (aMutationKey, aExtKey, iRetry, onSuccess, onError) => {

	const query =  useMutation({
		mutationFn: (input) => apiPost(input),
		mutationKey: aMutationKey.concat(aExtKey),
		retry: iRetry??0,				
		onSuccess,
		onError,
	});
	return query;
};
/**
 * Api Put
 *-------------------------------------------------------------------------------------------
 * Parameter
 * - aMutationKey: 쿼리키 (array)
 * - aExtKey: 쿼리키 추가 키 (array)
 * - iRetry: 재시도 횟수 (number), false or 0이면 재시도 안함
 * - onSuccess: 성공처리 콜백함수 (fn)
 * - onError: 에러처리 콜백함수 (fn)
 * - input: api(post) 호출 url/body  - {url:string,body:object} (object)
 *-------------------------------------------------------------------------------------------
 */
 export const usePut = (aMutationKey,aExtKey, iRetry, onSuccess, onError) => {

	const query =  useMutation({
		mutationFn: (input) => apiPut(input),
		mutationKey: aMutationKey.concat(aExtKey),
		retry: iRetry??0,				
		onSuccess,
		onError,
	});
	return query;
};
/**
 * Api Delete
 *-------------------------------------------------------------------------------------------
 * Parameter
 * - aMutationKey: 쿼리키 (array)
 * - aExtKey: 쿼리키 추가 키 (array)
 * - iRetry: 재시도 횟수 (number), false or 0이면 재시도 안함
 * - onSuccess: 성공처리 콜백함수 (fn)
 * - onError: 에러처리 콜백함수 (fn)
 * - input: api(post) 호출 url/body  - {url:string,body:object} (object)
 *-------------------------------------------------------------------------------------------
 */
 export const useDelete = (aMutationKey, aExtKey, iRetry, onSuccess, onError) => {

	const query =  useMutation({
		mutationFn: (sUrl) => apiDelete(sUrl),
		mutationKey: aMutationKey.concat(aExtKey),
		retry: iRetry??0,
		onSuccess,
		onError,
	});
	return query;
};




/**
 * S3 Api Put
 *-------------------------------------------------------------------------------------------
 * Parameter
 * - aMutationKey: 쿼리키 (array)
 * - aExtKey: 쿼리키 추가 키 (array)
 * - iRetry: 재시도 횟수 (number), false or 0이면 재시도 안함
 * - onSuccess: 성공처리 콜백함수 (fn)
 * - onError: 에러처리 콜백함수 (fn)
 * - input: api(post) 호출 url/body  - {url:string,body:object} (object)
 *-------------------------------------------------------------------------------------------
 */
 export const useS3Put = (aMutationKey, aExtKey, iRetry, onSuccess, onError) => {

	const query =  useMutation({
		mutationFn: (input) => s3AapiPut(input),
		mutationKey: aMutationKey.concat(aExtKey),
		retry: iRetry??0,
		onSuccess,
		onError,
	});
	return query;
};




/**
 * Login Api Get
 * useLoginCheck (로그인 체크만 별도 처리)
 * response의 결과로 UNAUTHORIZED인 경우 로그인 페이지 자동 이동 
 *-------------------------------------------------------------------------------------------
 * Parameter
 * - aQueryKey: queryKey(array)
 * - iPollingTime: backend 재쿼리 주기 (number), 0이면 자동쿼리 안함
 * - bEnable: 쿼리자동/수동 (bool)
 * - iRetry: 재시도 횟수 (number), false or 0이면 재시도 안함
 * - onSuccess: 성공처리 콜백함수 (fn)
 * - onError: 에러처리 콜백함수 (fn)
 * - input: api(post) 호출 url/body  - {url:string,body:object} (object)
 *-------------------------------------------------------------------------------------------
 */
export const useLoginGet = (sUrl, aQueryKey, iPollingTime, bEnable, iRetry) => {
	const query = useQuery({
		queryFn: () => loginGet(sUrl),
		queryKey: aQueryKey,
		refetchInterval: iPollingTime,																	
    refetchIntervalInBackground: (iPollingTime > 0) ? true: false,
		enabled: bEnable,																								
		retry: iRetry??0,																									
		select: (data) => data,
	});
	return query;
};


/**
 * Login Api Post
 *-------------------------------------------------------------------------------------------
 * Parameter
 * - aMutationKey: 쿼리키 (array)
 * - aExtKey: 쿼리키 추가 키 (array)
 * - iRetry: 재시도 횟수 (number), false or 0이면 재시도 안함
 * - onSuccess: 성공처리 콜백함수 (fn)
 * - onError: 에러처리 콜백함수 (fn)
 * - input: api(post) 호출 url/body  - {url:string,body:object} (object)
 *-------------------------------------------------------------------------------------------
 */
export const useLoginPost = (aMutationKey, aExtKey, iRetry, onSuccess, onError) => {
	const query =  useMutation({
		mutationFn: (input) => loginPost(input),
		mutationKey: aMutationKey.concat(aExtKey),
		retry: iRetry??0,
		onSuccess,
		onError,
	});
	return query;
};

  
  