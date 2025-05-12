/**
 * MdViewPage
 *-------------------------------------------------------------------------------------------
 * MdViewPage 페이지
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useParams } from "react-router-dom";
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  CardSubtitle,
} from "@progress/kendo-react-layout";
import { Editor} from '@progress/kendo-react-editor';
import { EditorCustom2 } from 'components/common/EditorCustom2';
import { tosMD } from 'data/termsOfService';
import { psMD } from 'data/privacyStatement';

const getData = (id) => {
  if(id === "tos") {
    return {
      title: "서비스약관",
      subTitle: "",
      content: tosMD
    }
  } else if(id === "ps") {
    return {
      title: "개인정보처리방침",
      subTitle: "",
      content: psMD
    }
  }
  return {
    title: "",
    subTitle: "",
    content: ""
  }
}


export const MdViewPage = () => {
  const params = useParams();
  const {title,subTitle, content } = getData(params?.id);
  console.log(params);

  return  (
	  <Card className='' style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
		<CardHeader>
      {title ? <CardTitle style={{width:'800px'}} ><h1>{title}</h1></CardTitle> : null}
      {subTitle ? <CardSubtitle style={{width:'800px'}}>{subTitle}</CardSubtitle> : null}
		</CardHeader>
		<CardBody className='d-flex flex-wrap justify-content-start'>    
        <EditorCustom2 
          data={content}
          resizable={false}
          constraints={{width: 1000, height: 1000}}
          editable={false}
          hideToolBar={true}
          showSaveButton={false}
        /> 

		</CardBody>
	  </Card>
  );
}