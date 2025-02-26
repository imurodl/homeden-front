import React from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useQueryClient } from '@tanstack/react-query';
import { loginGet, loginPost, apiGet, apiPost, apiPut, apiPatch, apiDelete,  s3AapiPut } from './api.js';


//stale상태 -> inactive -> fetching -> fresh -> stale
//Polling  -> refetchInterval
/**
 * Api Get
 *-------------------------------------------------------------------------------------------
 * Parameter
 * - sUrl: api(get) 호출 url(string)
 * - aUueryKey: queryKey(array)
 * - iStaleTime: backend 변경 체크 주기 (number)
 * - bEnable: 쿼리자동/수동 (bool)
 * gcTime: 0분 (fresh -> stale 변경에 걸리는 시간)
 * staleTime: 5분 (캐싱된 상태로 남는 시간)
 * enabled: false이면 invalidateQueries 와 refetchQueries 무시
 *-------------------------------------------------------------------------------------------
 */
export const useGet = (sUrl, aUueryKey, iPollingTime, bEnable, iRetry) => {
	const query = useQuery({
		queryFn: () => apiGet(sUrl),
		queryKey: aUueryKey,
		refetchInterval: iPollingTime,																//주기적으로 back에서  재쿼리 (ms)
    refetchIntervalInBackground: (iPollingTime > 0) ? true: false,
		enabled: bEnable,																							//자동쿼리 여부
		retry: iRetry,																								//재시도 횟수
		select: (data) => data,
	});
	return query;
};
/**
 * Api Post
 *-------------------------------------------------------------------------------------------
 * Parameter
 * - aMutationKey: 쿼리키 (array)
 * - onSuccess: 성공처리 콜백함수 (fn)
 * - onError: 에러처리 콜백함수 (fn)
 * - input: api(post) 호출 url/body  - {url:string,body:object} (object)
 *-------------------------------------------------------------------------------------------
 */
export const usePost = (aMutationKey, aExtKey, iretry, onSuccess, onError) => {

	const query =  useMutation({
		mutationFn: (input) => apiPost(input),
		mutationKey: aMutationKey.concat(aExtKey),
		retry: iretry??0,				//실패시 재시도 횟수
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
 * - onSuccess: 성공처리 콜백함수 (fn)
 * - onError: 에러처리 콜백함수 (fn)
 * - input: api(post) 호출 url/body  - {url:string,body:object} (object)
 *-------------------------------------------------------------------------------------------
 */
 export const usePut = (aMutationKey,aExtKey, iretry,onSuccess, onError) => {

	const query =  useMutation({
		mutationFn: (input) => apiPut(input),
		mutationKey: aMutationKey.concat(aExtKey),
		retry: iretry??0,				//실패시 재시도 횟수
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
 * - onSuccess: 성공처리 콜백함수 (fn)
 * - onError: 에러처리 콜백함수 (fn)
 * - input: api(post) 호출 url/body  - {url:string,body:object} (object)
 *-------------------------------------------------------------------------------------------
 */
 export const useDelete = (aMutationKey,aExtKey, iretry,onSuccess, onError) => {

	const query =  useMutation({
		mutationFn: (sUrl) => apiDelete(sUrl),
		mutationKey: aMutationKey.concat(aExtKey),
		retry: iretry??0,				//실패시 재시도 횟수
		onSuccess,
		onError,
	});
	return query;
};




/**
 * S3Api Put
 *-------------------------------------------------------------------------------------------
 * Parameter
 * - aMutationKey: 쿼리키 (array)
 * - onSuccess: 성공처리 콜백함수 (fn)
 * - onError: 에러처리 콜백함수 (fn)
 * - input: api(post) 호출 url/body  - {url:string,body:object} (object)
 *-------------------------------------------------------------------------------------------
 */
 export const useS3Put = (aMutationKey,aExtKey, iretry,onSuccess, onError) => {

	const query =  useMutation({
		mutationFn: (input) => s3AapiPut(input),
		mutationKey: aMutationKey.concat(aExtKey),
		retry: iretry??0,				//실패시 재시도 횟수
		onSuccess,
		onError,
	});
	return query;
};




/**
 * useLoginCheck (로그인 체크만 별도 처리)
 * response의 결과로 UNAUTHORIZED인 경우 로그인 페이지 자동 이동 
 *-------------------------------------------------------------------------------------------
 * Parameter
 * - aMutationKey: 쿼리키 (array)
 * - onSuccess: 성공처리 콜백함수 (fn)
 * - onError: 에러처리 콜백함수 (fn)
 * - input: api(post) 호출 url/body  - {url:string,body:object} (object)
 *-------------------------------------------------------------------------------------------
 */
export const useLoginGet = (sUrl, aUueryKey, iPollingTime, bEnable, iRetry) => {
	const query = useQuery({
		queryFn: () => loginGet(sUrl),
		queryKey: aUueryKey,
		refetchInterval: iPollingTime,																	//주기적으로 back에서  재쿼리 (ms)
    refetchIntervalInBackground: (iPollingTime > 0) ? true: false,
		enabled: bEnable,																								//자동쿼리 여부
		retry: iRetry,																									//재시도 횟수
		select: (data) => data,
	});
	return query;
};
export const useLoginPost = (aMutationKey, aExtKey, iretry, onSuccess, onError) => {

	const query =  useMutation({
		mutationFn: (input) => loginPost(input),
		mutationKey: aMutationKey.concat(aExtKey),
		retry: iretry??0,				//실패시 재시도 횟수
		onSuccess,
		onError,
	});
	return query;
};

  
  