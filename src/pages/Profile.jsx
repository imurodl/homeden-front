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
} from "@progress/kendo-react-layout";
import { useMyProfileStore } from 'libs';
import { SignUpForm } from 'components/common/SignUpForm';


export const Profile = () => {
  const {myProfileInfo} = useMyProfileStore();    //내프로필

  return  (
	  <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
		<CardHeader>
		  <CardTitle><h4>프로필 정보</h4></CardTitle>
		</CardHeader>
		<CardBody className='pt-0 d-flex flex-wrap justify-content-center'>    
      <SignUpForm isCreate={false} profileData={myProfileInfo}/>   
		</CardBody>
	  </Card>
  );
}