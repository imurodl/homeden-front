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
  CardFooter,
} from "@progress/kendo-react-layout";
import { Stepper } from "@progress/kendo-react-layout";
import { checkCircleIcon, xOutlineIcon } from '@progress/kendo-svg-icons';
import { Toolbar, Button, ButtonGroup } from '@progress/kendo-react-buttons';
import { Badge, BadgeContainer, BadgeThemeColor} from '@progress/kendo-react-indicators';

import { useMachine, useActor } from '@xstate/react';
import { useLoginInfoStore, useLinkedHospitalStore, useCheckupDataStore, signUpStepMachine, signUpOtherStepMachine } from 'libs';
import { testCheckupReport } from 'data/testData';
import { accountInfoDef } from 'data/defineDatas';
import { SignUpStep1 } from './Step1';
import { SignUpStep2 } from './Step2';
import { SignUpStep3 } from './Step3';
import { SignUpStepFinal } from './StepFinal';


export const SignUpForm = (props) => {
  console.log("SignUpForm 랜더링");

  let [state, send] = useMachine(signUpStepMachine);                               
  let {
    memberType,
    currentStepIndex, 
    isLastStep, 
    lastStepIndex, 
    steps,
    agreeTos,
    agreePs,
    accountInfoValidated,
    extInfoValidated,
    accountInfo
   } = state.context;
 

  /* 단계 이동 */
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
        alert("회원등록 처리 하고 결과 리턴");
        // 회원등록 처리 하고 결과 리턴
      } else {

        if(currentStepIndex === 0)
        {
          send({ type: "SET_VALID", value: (agreeTos && agreePs)});
        } 
        else if(currentStepIndex === 1) {
          send({ type: "SET_VALID", value: accountInfoValidated});
        } 
        else if(currentStepIndex === 2) {
          send({ type: "SET_VALID", value: extInfoValidated});
        }
        send({ type: "NEXT" }); 
      }
  };



  console.log(">>>>>",state.context);

  //로그인되면 표시
  return (   
        <Card className="m-3" style={{width: `1000px`, height: `800px`}}>
          <CardHeader style={{background:`var(--kendo-color-surface) !important`, borderColor: `var(--kendo-color-border)`}}>
              <Stepper 
                value={currentStepIndex} 
                items={steps} 
                linear={true}
                onChange={handleStepChange}
                mode={'steps'} //steps, labels
                successSVGIcon={checkCircleIcon} errorSVGIcon={xOutlineIcon}
                className="my-3"
                style={{width:"100%"}}
              />
          </CardHeader>

          {/*<CardBody className="p-0" style={{width: `100%`, height: `100%`, overflowY: `auto`}}>*/}
          <CardBody>
          {             
              (isLastStep) ? (
                <SignUpStepFinal accountInfo={accountInfo}/>
              ) : (currentStepIndex === 0) ? (
                <SignUpStep1 memberType={memberType} agreeTos={agreeTos} agreePs={agreePs} state={state} send={send}/>
              ) : (currentStepIndex === 1) ? (
                <SignUpStep2 accountInfo={accountInfo} send={send}/>
              ) : (currentStepIndex === 2) ? (
                <SignUpStep3 accountInfo={accountInfo} send={send}/>
              ) : null
          }
          </CardBody>

          <CardFooter>
            <div style={{display: "flex",justifyContent: "space-between",alignContent: "center", margin: `10px`}}>
              {/* 2-2-1 왼편 단계 표시 */}
              <span style={{ alignSelf: "center" }}> 단계 {currentStepIndex} of 3 </span>
              {/* 2-2-2 오른편 버튼 표시 */}
              <div>
                {/* 이전 버튼 */}
                { (currentStepIndex !== 0 && currentStepIndex !== lastStepIndex)? (<Button style={{ marginRight: "16px" }}  onClick={onPrevClick} > 이전 단계 </Button>) : undefined}
                {/* 다음 버튼 */}
                <Button themeColor={"primary"} disabled={false} onClick={onNextClick}>{lastStepIndex === currentStepIndex ? "완료" : "다음 단계"}</Button>
              </div>
            </div>
          </CardFooter>
        </Card>       
  );
}