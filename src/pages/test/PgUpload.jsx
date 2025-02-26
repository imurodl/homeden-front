/**
 * PgUpload
 *-------------------------------------------------------------------------------------------
 * photographers 이미지 업로드 페이지
 * 로그인 성공후 진입가능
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
import { useLoginInfoStore } from 'libs';




export const PgUpload = () => {
  const {loginInfo} = useLoginInfoStore();            //로그인정보

  React.useEffect(() => {

  },[]);

  React.useEffect(() => {

  },[loginInfo]);


  //로그인되면 표시
  return loginInfo? (
      <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
        <CardHeader>
        <CardTitle>TEST2</CardTitle>
        </CardHeader>
      </Card>
  ) : null;
}