/**
 * Main
 *-------------------------------------------------------------------------------------------
 * 메인 페이지
 * 로그인 성공한 경우만 사용가능
 * 1. 로그인 체크
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import Enumerable from "linq";
import { useNavigate } from 'react-router-dom';
import { Outlet } from 'react-router-dom';
import { DrawerRouterContainer } from 'components/common/DrawerRouterContainer'
import { 
  useLoginInfoStore, useLinkedHospitalStore, useRequestHospitalStore, useManageHospitalStore, 
  useGet 
} from 'libs';



export const Main = () => {
  const navigate = useNavigate();
  const {loginInfo, setLoginInfo} = useLoginInfoStore();                      //로그인정보
  const {linkedHospitals, setlinkedHospitals} = useLinkedHospitalStore();     //연결 의료기관리스트
  const {requestHospitals, setRequestHospitals} = useRequestHospitalStore();  //등록요청중인 의료기관리스트
  const {manageHospitals, setManageHospitals} = useManageHospitalStore();     //관리중인 의료기관리스트


  React.useEffect(() => {
    //console.log("DTMAIN",loginInfo);
  },[loginInfo]);


  /* 로그인 체크  */
  const { data: data1 } = useGet(`/v1/member/auth/islogin`,[`loginInfo`],0,!loginInfo,false);
  React.useEffect(() => {
    if(data1?.success) {
      setLoginInfo(data1?.data);
      getData2();
      getData3();
    }
  },[data1]);	

  /* 소속 의료기관 조회 */
  const { data: data2, refetch: getData2 } = useGet(`/v1/dentist/hospital/list`,[`my-linked-hospital-list`],0,false,false); 
  React.useEffect(() => {
    if(data2?.success && data2?.data) {   
      //setlinkedHospitals(Enumerable.from(data2?.data).select((item) => { return {id:item?.id, name:item?.name} }).toArray());
      setlinkedHospitals(data2?.data); //전체 데이터
    } 
  },[data2]);	
  
  /* 요청 의료기관 조회 */
  const { data: data3, refetch: getData3 } = useGet(`/v1/dentist/hospital/request/list`,[`my-request-hospital-list`],0,false,false);
  React.useEffect(() => {
    if(data3?.success && data3?.data) {   
      //setlinkedHospitals(Enumerable.from(myHospitals?.data).select((item) => { return {id:item?.id, name:item?.name} }).toArray());
      setRequestHospitals(data3?.data); //전체 데이터
    } 
  },[data3]);	

  /* 요청 의료기관 조회 */
  const { data: data4, refetch: getData4 } = useGet(`/v1/dentist/hospital/admin/list`,[`my-manage-hospital-list`],0,true,false);
  React.useEffect(() => {
    if(data4?.success && data4?.data) {   
      console.log("관리",data4?.data);
      //setlinkedHospitals(Enumerable.from(myHospitals?.data).select((item) => { return {id:item?.id, name:item?.name} }).toArray());
      setManageHospitals(data4?.data); //전체 데이터
    } 
  },[data4]);	






  //로그인되면 표시
  return loginInfo?.member_type ? (
    <div>
        <DrawerRouterContainer/>
    </div>
  ) : null ;

}