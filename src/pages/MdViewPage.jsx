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
import { EditorCustom2 } from 'components/common/EditorCustom2';

const PrivacyPolicyContent = () => (
  <div style={{maxWidth: 900}}>
    <p>홈덴 커넥트(이하 "회사")는 이용자의 개인정보를 중요시하며, 관련 법령을 준수하여 개인정보를 안전하게 관리합니다.</p>
    <h4>1. 수집하는 개인정보 항목 및 수집방법</h4>
    <ul>
      <li>필수항목: 이름, 연락처, 이메일, 병원정보, 진단/상담 데이터 등</li>
      <li>수집방법: 회원가입, 서비스 이용, 상담, 이벤트 등</li>
    </ul>
    <h4>2. 개인정보의 수집 및 이용목적</h4>
    <ul>
      <li>회원 관리, 본인확인, 서비스 제공(스마트 검진, AI 진단, CRM 등)</li>
      <li>고객상담, 공지사항 전달, 마케팅 및 이벤트 안내(동의 시)</li>
    </ul>
    <h4>3. 개인정보의 보유 및 이용기간</h4>
    <ul>
      <li>회원 탈퇴 시 또는 법정 보유기간 경과 시까지</li>
    </ul>
    <h4>4. 개인정보의 제3자 제공 및 위탁</h4>
    <ul>
      <li>원칙적으로 외부에 제공하지 않음(단, 법령에 따라 제공 가능)</li>
      <li>서비스 운영을 위한 일부 업무 위탁(예: 클라우드 서버, 문자 발송 등)</li>
    </ul>
    <h4>5. 이용자의 권리와 행사방법</h4>
    <ul>
      <li>개인정보 열람, 정정, 삭제, 처리정지 요청 가능</li>
    </ul>
    <h4>6. 개인정보 보호책임자</h4>
    <ul>
      <li>담당자: 고객센터 (support@iclocorp.com)</li>
    </ul>
    <br />
    <h4>서비스 제공기간, 교환, 환불, 취소 규정</h4>
    <ul>
      <li><b>서비스 제공기간:</b> 유료 결제 시 선택한 기간(월간/연간) 동안 제공</li>
      <li><b>교환/환불정책:</b> 결제 후 7일 이내 미사용 시 전액 환불, 서비스 이용 후 환불은 불가(단, 서비스 장애 등 회사 귀책 시 환불 가능)</li>
      <li><b>취소규정:</b> 취소 및 환불 관련 문의는 고객센터(info@iclocorp.com)로 연락해 주세요.</li>
    </ul>
    <br />
    {/* <p>본 방침은 2024년 6월 1일부터 적용됩니다.</p> */}
  </div>
);

const TermsContent = () => (
  <div style={{maxWidth: 900}}>
    <h2>서비스약관</h2>
    <p>여기에 서비스 약관 내용을 작성하세요.</p>
  </div>
);

const getData = (id) => {
  if(id === "tos") {
    return {
      title: "서비스약관",
      subTitle: "",
      content: <TermsContent />,
      isCustom: true
    }
  } else if(id === "ps") {
    return {
      title: "개인정보처리방침",
      subTitle: "",
      content: <PrivacyPolicyContent />,
      isCustom: true
    }
  }
  return {
    title: "",
    subTitle: "",
    content: "",
    isCustom: false
  }
}

export const MdViewPage = () => {
  const params = useParams();
  const {title,subTitle, content, isCustom } = getData(params?.id);

  return  (
    <Card className='' style={{boxShadow: "0 0 4px rgba(0, 0, 0, -1)", margin: '15px', padding: '20px', display: 'flex', flex: 1}}>
      <CardHeader>
        {title ? <CardTitle style={{width:'800px'}} ><h1>{title}</h1></CardTitle> : null}
        {subTitle ? <CardSubtitle style={{width:'800px'}}>{subTitle}</CardSubtitle> : null}
      </CardHeader>
      <CardBody className='d-flex flex-wrap justify-content-start'>    
        <div style={{maxWidth: 900, margin: '0 auto'}}>
          {isCustom ? (
            content
          ) : (
            <EditorCustom2 
              data={content}
              resizable={false}
              constraints={{width: 1000, height: 1000}}
              editable={false}
              hideToolBar={true}
              showSaveButton={false}
            />
          )}
        </div>
      </CardBody>
    </Card>
  );
}