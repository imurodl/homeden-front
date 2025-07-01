import React from 'react';

const Placeholder = ({ title }) => (
  <div>
    <h1>{title}</h1>
    <p>Content for {title} goes here...</p>
  </div>
);

export const ManagementMembers = () => <Placeholder title="소속멤버관리" />;
export const ManagementHospital = () => <Placeholder title="병원 소개 관리" />;
export const ManagementTreatment = () => <Placeholder title="치료 항목 및 옵션 관리" />;
export const ManagementSettings = () => <Placeholder title="의료기관 설정 관리" />;
export const Questionnaire = () => <Placeholder title="문진" />;
export const Consultation = () => <Placeholder title="치아 상담" />;
export const SmartCheckupUpload = () => <Placeholder title="사진 업로드" />;
export const SmartCheckupList = () => <Placeholder title="스마트검진 환자목록 확인" />;
export const SmartCheckupEdit = () => <Placeholder title="검진수정" />;
export const SmartCheckupPlan = () => <Placeholder title="치료계획 설정" />;
export const SmartCheckupNotes = () => <Placeholder title="상담 전달 사항" />;
export const SmartCheckupConsult = () => <Placeholder title="상담하기" />;
export const SmartCheckupPayment = () => <Placeholder title="수납 일정" />;
export const SmartCheckupEndDate = () => <Placeholder title="예상 치료 종료 시기" />;
export const SmartCheckupContract = () => <Placeholder title="계약상 주의사항" />;
export const SmartCheckupWarranty = () => <Placeholder title="치료보증 안내 및 발급" />;
export const SmartCheckupComplete = () => <Placeholder title="상담완료·계약서 전송" />; 