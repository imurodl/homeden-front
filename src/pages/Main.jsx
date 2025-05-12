/**
 * Main
 *-------------------------------------------------------------------------------------------
 * 메인 페이지
 * 로그인 성공한 경우만 사용가능
 * 1. 로그인 체크 및 접속자 관련 의료기관 조회 및 상태 관리
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { DrawerRouterContainer } from 'components/common/DrawerRouterContainer'
import { 
  useLoginInfoStore, useLinkedHospitalStore, 
  useRequestHospitalStore, useManageHospitalStore, 
  useMyProfileStore,
  useSelectHospitalIdStore,useSelectHospitalStore,useSelectHospitalIsAdminStore,useSelectHospitalIsLinkedStore,
  useGet,getLocalStorageItem
} from 'libs';
import { linkMemberTypes } from 'data/defineDatas';


export const Main = () => {
  const {loginInfo, setLoginInfo} = useLoginInfoStore();                          //로그인정보
  const {linkedHospitals,setlinkedHospitals} = useLinkedHospitalStore();          //연결 의료기관리스트
  const {setRequestHospitals} = useRequestHospitalStore();                        //등록요청중인 의료기관리스트
  const {manageHospitals, setManageHospitals} = useManageHospitalStore();         //관리중인 의료기관리스트
  const {setMyProfileInfo} = useMyProfileStore();                                 //내프로필
  const {selectHospitalId, setSelectHospitalId} = useSelectHospitalIdStore();	    //선택 작업 의료기관 ID
  const {setSelectHospital} = useSelectHospitalStore();	                          //선택 작업 의료기관
  const {setSelectHospitalIsAdmin} = useSelectHospitalIsAdminStore();	            //선택 작업 의료기관의 관리 권한 여부
  const {setSelectHospitalIsLinked} = useSelectHospitalIsLinkedStore();	          //선택 작업 의료기관의 소속 여부

  React.useEffect(() => {
    setSelectHospitalId(Number(getLocalStorageItem('HOMEDEN_SELECT_HOSPITAL_ID')));
  },[]);


  /* 로그인 체크  */
  const { data: data1 } = useGet(`/v1/member/auth/islogin`,[`loginInfo`],0,!loginInfo,false);
  React.useEffect(() => {
    if(data1?.success) {
      setLoginInfo(data1?.data);
    }
  },[data1]);	

  /* 소속 의료기관 조회 */
  const { data: data2, refetch: getData2 } = useGet(`/v1/dentist/hospital/list`,[`my-linked-hospital-list`],1000*60,linkMemberTypes.includes(loginInfo?.member_type),false); 
  React.useEffect(() => {
    if(data2?.success && data2?.data) {  
      setlinkedHospitals(data2?.data);
    } 
  },[data2]);	
  
  /* 요청 의료기관 조회 */
  const { data: data3, refetch: getData3 } = useGet(`/v1/dentist/hospital/request/list`,[`my-request-hospital-list`],1000*60,linkMemberTypes.includes(loginInfo?.member_type),false);
  React.useEffect(() => {
    if(data3?.success && data3?.data) {   
      setRequestHospitals(data3?.data);
    } 
  },[data3]);	

  /* 관리가능한 의료기관 조회 */
  const { data: data4, refetch: getData4 } = useGet(`/v1/dentist/hospital/admin/list/with-count`,[`my-manage-hospital-list`],0,linkMemberTypes.includes(loginInfo?.member_type),false);
  React.useEffect(() => {
    if(data4?.success && data4?.data) {   
      setManageHospitals(data4?.data);
    } 
  },[data4]);	

  /* 내프로필 */
  const { data: data5 } = useGet(`/v1/member/info`,[`myProfile`, `${loginInfo?.member_id}`],0,true,false);
  React.useEffect(() => {
    if(data5?.success && data5?.data) {   
      let newProfile = Object.assign({},data5?.data);
      newProfile = {...newProfile, ext_info: (newProfile?.ext_info === "" || !newProfile?.ext_info) ? {} : JSON.parse(newProfile?.ext_info) };
      setMyProfileInfo(newProfile);
    } 
  },[data5]);	



  /* 선택 의료기관 관리 권한 여부 확인 */
  React.useEffect(() => {
    if(manageHospitals?.length > 0 && selectHospitalId) {  
      const manageHospital = manageHospitals.find(x => (x.id === selectHospitalId));
      setSelectHospitalIsAdmin(manageHospital ? true : false);
    } else {
      setSelectHospitalIsAdmin(false);
    }
  }, [manageHospitals, selectHospitalId ]);

  /* 선택 의료기관 소속 여부 확인 */
  React.useEffect(() => {
    if(linkedHospitals?.length > 0 && selectHospitalId) {  
      const linkedHospital = linkedHospitals.find(x => (x.id === selectHospitalId));
      setSelectHospital(linkedHospital??null);   
      setSelectHospitalIsLinked(linkedHospital ? true : false);
    } else {
      setSelectHospital(null);
      setSelectHospitalIsLinked(false);
    }
  }, [linkedHospitals, selectHospitalId]);




  //로그인되면 표시
  return loginInfo?.member_type ? (
    <div>
        <DrawerRouterContainer/>
    </div>
  ) : null ;

}