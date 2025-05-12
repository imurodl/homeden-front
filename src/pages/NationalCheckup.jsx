/**
 * NationalCheckup
 *-------------------------------------------------------------------------------------------
 * NationalCheckup 페이지 (국가 검진)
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
import { MessageDialog } from 'components/common/MessageDialog';
import { useLoginInfoStore,useSelectHospitalStore,useSelectHospitalIsAdminStore,FullLoading} from 'libs';



export const NationalCheckup = () => {
  const {loginInfo} = useLoginInfoStore();            		                    //로그인정보
  const {selectHospital} = useSelectHospitalStore();	                        //선택 작업 의료기관
  const {selectHospitalIsAdmin} = useSelectHospitalIsAdminStore();	          //선택 작업 의료기관의 관리 권한 여부
  const [msg, setMsg] = React.useState({visible:false});

  if (loginInfo?.member_type !== "A" && !selectHospital) {return (<FullLoading />)} 

  return  (
    <>
     <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      <Card style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
      <CardHeader>
        <CardTitle>
          <h4>
            <span className="mr-3 span-label align-middle" style={{width:'auto', height:'40px', backgroundColor: 'var(--green)'}}>
            {selectHospital?.name}
            </span>
            국가 검진
          </h4>
        </CardTitle>
      </CardHeader>		
      <CardBody className='d-flex flex-wrap justify-content-center flex-wrap'>    
      {selectHospitalIsAdmin ? (
          <div>
            <h4>관리자 권한이 있습니다.</h4>
          </div>
      ) : (
          <div>
            <h4>관리자 권한이 없습니다.</h4>
          </div>
      )}
      </CardBody>
      </Card>
    </>
  );
}