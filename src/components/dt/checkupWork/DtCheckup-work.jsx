/**
 * DtCheckupWork
 *-------------------------------------------------------------------------------------------
 * dentist 검진 작업 페이지 ( 검진데이터 배정 및 진행 관련 )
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
import { Stepper } from "@progress/kendo-react-layout";
import { checkCircleIcon, xOutlineIcon } from '@progress/kendo-svg-icons';
import { Toolbar, Button, ButtonGroup } from '@progress/kendo-react-buttons';
import { Badge, BadgeContainer, BadgeThemeColor} from '@progress/kendo-react-indicators';

import { useMachine, useActor } from '@xstate/react';
import { useLoginInfoStore, useLinkedHospitalStore, useCheckupDataStore, checkupStepMachine } from 'libs';
import { testCheckupReport } from 'data/testData';
import { DtQuestionnaireView } from '../questionnaireView/DtQuestionnaireView';
import { DtCheckupDrawBoard } from '../checkupDraw/DtCheckupDrawBoard';


/*
const getStepPage = (index, data)  => {
  console.log("getStepPage");
  switch(index)
  {
    case 0:
      return <DtQuestionnaireView data={data} editMode={true} onChangeQuestionnaire/>;
    default:
      return <DtQuestionnaireView />;	
  }
};*/


//200|900|300
const workerWidth = 1500;
const workerContentHidth =  620;

//청구 작업
export const DtCheckupWork = () => {
  const {loginInfo} = useLoginInfoStore();                                            //로그인정보
  const {linkedHospitals} = useLinkedHospitalStore();                                 //연결의료기관리스트
  const {currentCheckupData, setCurrentCheckupData} = useCheckupDataStore();          //검진작업 데이터 저장
  const [checkupData, setCheckupData] = React.useState(testCheckupReport);            //DB로 부터 요청하고 배정 받을 데이터 (향후 수정)
  const [isAssigned, setIsAssigned] = React.useState(false);


  //검진단계 상태 머신
  const [state, send] = useMachine(checkupStepMachine);                               
  const {
    currentStepIndex, 
    isLastStep, 
    lastStepIndex, 
    checkupSteps, 
    questionnaire,
    checkupImages,
    aiReport,
   } = state.context;
 



  //초기작업
  React.useEffect(() => {
    //send({ type: 'SET_STEP', questionnaire: testCheckupReport?.questionnaire});
  },[]);


  //배정 요청
  const onAssignRequest =  () => {
      console.log(testCheckupReport?.questionnaire);
      send({ type: 'SET_DATA', value: testCheckupReport});
      setIsAssigned(true);
  };
  const onCancelAssign =  () => {
    console.log(testCheckupReport?.questionnaire);
    send({ type: 'SET_INIT' });
    setIsAssigned(false);
};

  //단계 이동 -------------------------------------------------
  //step 직접 클릭
  const handleStepChange = e => {
    if(currentStepIndex < e.value) {
      onNextClick();
    } else {
      onPrevClick();
    }
  };

  //이전단계 클릭
  const onPrevClick = () => {
    send({ type: "PREV" }); 
  };

  //다음단계 클릭
  const onNextClick = () => {  
      if(isLastStep) {
        alert("last");
      } else {
        if(currentStepIndex < 3)
        {
          send({ type: "SET_VALID", value: true});
        } else {
          send({ type: "SET_VALID", value: true});
        }
        
        send({ type: "NEXT" }); 
      }
  };
  //-------------------------------------------------
 
  //문진답안 변경
  const changeQuestionnaire = (oData) => {
    console.log("changeQuestionnaire",oData);
    send({ type: "SET_QUESTIONNAIRE", value: oData});  
  };
  const changeCheckkupData= (oData) => {
    console.log("changeCheckkupData",oData);
    send({ type: "SET_CHECKUPDATA", value: oData});  
  };

  console.log(checkupImages,aiReport);

  //로그인되면 표시
  return loginInfo? (
    <>
    <Toolbar className="mb-2" size={'large'} style={{width:`${workerWidth}px`}}>
      <Button disabled={isAssigned} size={'large'} themeColor={'primary'} fillMode={'solid'} rounded={'medium'} onClick={onAssignRequest}>
        검진 배정 요청
      </Button>
      <Button disabled={!isAssigned} size={'large'} themeColor={'error'} fillMode={'solid'} rounded={'medium'} onClick={onCancelAssign}>
        배정 취소
      </Button>
     
        {
          isAssigned ? (
            <BadgeContainer style={{width:`200px`}}>
              <span>배정 만료일: 2025.10.11</span>
              <Badge themeColor={'error'} position={'edge'}>1일남음</Badge>
            </BadgeContainer>
          ) : (
            <BadgeContainer style={{width:`200px`}}>
              <span></span>
            </BadgeContainer>
          )
          
        }

    </Toolbar>
    {
      isAssigned ? (
      <div style={{display: "flex",flexDirection: "column",justifyContent: "center" }}>
          
          {/* 1. TOP STEP BAR */}
          <Stepper 
            value={currentStepIndex} 
            items={checkupSteps} 
            linear={true}
            onChange={handleStepChange}
            mode={'steps'} //steps, labels
            successSVGIcon={checkCircleIcon} errorSVGIcon={xOutlineIcon}
            className="my-4"
            style={{width:"300px"}}
          />
          {/* 2. DODY STEP CONTENT */}
          <div className="mt-2" style={{ alignSelf: "center", width:`${workerWidth}px` }}>
            
            {/* 2-1 각 STEP content */}
            <Card style={{width: `100%`, height: `${workerContentHidth}px`}}>
              <CardBody style={{width: `100%`, height: `100%`, background: "var(--kendo-color-primary-subtle)"}}>
              {
                (currentStepIndex === 1) ? (
                    <DtQuestionnaireView data={questionnaire} editMode={false} onChangeQuestionnaire={changeQuestionnaire}/>
                ) : 
                (currentStepIndex === 2) ? ( 
                    <DtCheckupDrawBoard images={checkupImages} data={aiReport} editMode={true} onChangeCheckkupData={changeCheckkupData}/>
                ) : null
              
              
              }
              </CardBody>
            </Card>



            {/* 2-2 하단 영역 */}
            <span className="k-form-separator"/>            
            <div style={{display: "flex",justifyContent: "space-between",alignContent: "center", margin: `10px`}}>
              {/* 2-2-1 왼편 단계 표시 */}
              <span style={{ alignSelf: "center" }}> 단계 {currentStepIndex} of 3 </span>
              {/* 2-2-2 오른편 버튼 표시 */}
              <div>
                {/* 이전 버튼 */}
                { currentStepIndex !== 0 ? (<Button style={{ marginRight: "16px" }}  onClick={onPrevClick} > 이전 단계 </Button>) : undefined}
                {/* 다음 버튼 */}
                <Button themeColor={"primary"} disabled={false} onClick={onNextClick}>{lastStepIndex === currentStepIndex ? "완료" : "다음 단계"}</Button>
              </div>
            </div>
            
          </div>
        
      </div> 
      ) : null
    }



    </>
  ) : null;
}