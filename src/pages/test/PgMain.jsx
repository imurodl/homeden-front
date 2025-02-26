/**
 * PgMain
 *-------------------------------------------------------------------------------------------
 * photographers common page
 * 로그인 성공후 진입가능
 * 1. 로그인 체크 -> 사용자 정보(로그인 타입 포함)
 * 2. 의사 로그인 성공 -> 소속 의료기관 정보 체크
 * 4. 소속 의료기관 서비스 이용여부 체크 (과금)
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { DrawerRouterContainer } from 'components/common/DrawerRouterContainer'
import { useLoginInfoStore } from 'libs';
import { testPgLoginInfo } from 'data/testData';

export const PgMain = () => {
  const {loginInfo, setLoginInfo} = useLoginInfoStore();            //로그인정보
  

  React.useEffect(() => {
    console.log("PgMain");
    setLoginInfo(testPgLoginInfo);
  },[]);

  React.useEffect(() => {
    console.log(loginInfo);
  },[loginInfo]);


  //로그인되면 표시
  return loginInfo? (
    <div>
        <DrawerRouterContainer/>
    </div>
  ) : null;
}