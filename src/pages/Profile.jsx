/**
 * Profile
 *-------------------------------------------------------------------------------------------
 * Profile 페이지
 * 개인 정보 수정
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardSubtitle,
} from "@progress/kendo-react-layout";
import { useGet } from 'libs';
import { SignUpForm } from 'components/signup/SignUpForm';


export const Profile = () => {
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

  return  (
	  <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
		{/*<CardHeader>
		  <CardTitle>TEST</CardTitle>
		</CardHeader>*/}
		<CardBody className='d-flex flex-wrap justify-content-center'>    
      <SignUpForm isCreate={false} profileData={profile}/>   
		</CardBody>
	  </Card>
  );
}