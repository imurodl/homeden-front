import PatientCRM from "./PatientCRM";

export * from "./SignIn";
export * from "./SignUp";
export * from "./Home";
export * from "./Main";

export * from "./ChangePW";
export * from "./Profile";
export * from "./Dashboard";
export * from "./Management";
export * from "./HospitalManagement";

export * from "./Hospital";
export * from "./MdViewPage";
export { PatientCRM };

export * from "./report3/InHospitalCheckup";
export * from "./report3/Checkup3Report";
export * from "./report3/Checkup3TreatmentPlan";
export * from "./report3/Checkup3Consultant";
export * from "./report3/Checkup3Report";

export * from "./report2/OnlineCheckup";

export * from "./NationalCheckup";

export * from "./Admin/Members";
export * from "./Admin/Patients";
export * from "./Admin/TreatmentItemManage";
export * from "./Admin/HospitalManage";
export * from "./Guide";

export * from "./ConsultReceive";
export { default as ConsultationDetail } from "./ConsultationDetail";

export * from "./test";

// 교정일기 관련 페이지
export * from "./orthodontic";

// 구독 확인 페이지
export { default as SubscriptionConfirm } from "./SubscriptionConfirm";

// 법적 페이지 (약관, 개인정보처리방침)
export * from "./Legal";

// 문의 페이지
export { default as Contact } from "./Contact";

// 결제 리다이렉트 페이지
export { default as PaymentRedirect } from "./PaymentRedirect";
