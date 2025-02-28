/**
 * ChangePW
 *-------------------------------------------------------------------------------------------
 * 비번 번경 페이지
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



export const ChangePW = () => {
  const {myProfileInfo} = useMyProfileStore();    //내프로필

  return  (
	  <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
		<CardHeader>
		  <CardTitle>비밀번호 변경</CardTitle>
		</CardHeader>
		<CardBody className='d-flex flex-wrap justify-content-center'>    
      
		</CardBody>
	  </Card>
  );
}