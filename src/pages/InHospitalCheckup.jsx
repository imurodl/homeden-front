/**
 * InHospitalCheckup
 *-------------------------------------------------------------------------------------------
 * InHospitalCheckup 페이지 (원내검진)
 * 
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



export const InHospitalCheckup = () => {

  //로그인되면 표시
  return  (
	  <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
		<CardHeader>
		  <CardTitle><h4>원내 검진</h4></CardTitle>
		</CardHeader>
		<CardBody className='d-flex flex-wrap justify-content-center flex-wrap'>    
      
		</CardBody>
	  </Card>
  );
}