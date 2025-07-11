import React from "react";
import { Routes, Route } from "react-router-dom";

/* 국제화, 현지화를 위한 kendo-react-intl 사용 */
import {
  IntlProvider,
  load,
  LocalizationProvider,
  loadMessages,
} from "@progress/kendo-react-intl";

/* 국제화에 필요한 항목 사용 */
import likelySubtags from "cldr-core/supplemental/likelySubtags.json";
import currencyData from "cldr-core/supplemental/currencyData.json";
import weekData from "cldr-core/supplemental/weekData.json";

//영어
import usNumbers from "cldr-numbers-full/main/en/numbers.json";
import usLocalCurrency from "cldr-numbers-full/main/en/currencies.json";
import usCaGregorian from "cldr-dates-full/main/en/ca-gregorian.json";
import usDateFields from "cldr-dates-full/main/en/dateFields.json";

//한국어
import koNumbers from "cldr-numbers-full/main/ko/numbers.json";
import koLocalCurrency from "cldr-numbers-full/main/ko/currencies.json";
import koCaGregorian from "cldr-dates-full/main/ko/ca-gregorian.json";
import koDateFields from "cldr-dates-full/main/ko/dateFields.json";

/* 메시지 import */
import { enMessages } from "messages/en-US";
import { koMessages } from "messages/ko-KR";

/* 페이지 로드 */
import {
  SignIn,
  SignUp,
  Home,
  Main,
  ChangePW,
  Profile,
  Dashboard,
  Management,
  HospitalManagement,
  Members,
  Patients,
  TreatmentItemManage,
  HospitalManage,
  Hospital,
  MdViewPage,
  OnlineCheckup,
  InHospitalCheckup,
  NationalCheckup,
  Checkup3Report,
  Checkup3TreatmentPlan,
  Checkup3Consultant,
  ConsultReceive,
  ConsultationDetail,
  PatientCRM,
  Test,
  OrthodonticDiary,
  SubscriptionConfirm,
  OrthodonticDiaryDashboard,
  OrthodonticDiaryUpload,
  OrthodonticDiaryCheckup,
  OrthodonticDiaryCompare,
  OrthodonticDiaryView,
  OrthodonticDiarySummary,
  Guide,
  Legal,
  Contact,
  PaymentRedirect,
} from "./pages";
import Questionnaire from "./pages/Questionnaire";
import QuestionnaireComplete from "./pages/QuestionnaireComplete";

import ConfigProvider from "./components/common/ConfigProvider.jsx";
import ProductInfo from "./components/ProductInfo";

/* 사용자 정의 다국어 메시지 로드 */
loadMessages(koMessages, "ko-KR");
loadMessages(enMessages, "en-US");
/* CLDR - 현지화에 필요한 정보 로드 */
load(
  likelySubtags,
  currencyData,
  weekData,
  usNumbers,
  usLocalCurrency,
  usCaGregorian,
  usDateFields,
  koNumbers,
  koLocalCurrency,
  koCaGregorian,
  koDateFields
);

const App = () => {
  return (
    <div className="App">
      <ConfigProvider>
        <Routes>
          <Route path="/test" element={<Test />} />

          <Route path="/" element={<Home />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/subscription-confirm" element={<SubscriptionConfirm />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/legal/:pageId" element={<Legal />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/payment-redirect" element={<PaymentRedirect />} />
          <Route
            path="/questionnaire/:encryptedHospitalId/:questionnaireId"
            element={<Questionnaire />}
          />
          <Route
            path="/questionnaire/complete"
            element={<QuestionnaireComplete />}
          />

          <Route path="/main" element={<Main />}>
            <Route path="/main/profile" element={<Profile />} />
            <Route path="/main/changePasspord" element={<ChangePW />} />
            <Route path="/main/hospital" element={<Hospital />} />
            <Route path="/main/view/:id" element={<MdViewPage />} />
            <Route path="/main/guide" element={<Guide />} />
            <Route path="/main/product-info" element={<ProductInfo />} />

            <Route path="/main/dashboard" element={<Dashboard />} />
            <Route path="/main/management" element={<Management />} />
            <Route path="/main/onlinecheckup" element={<OnlineCheckup />} />
            <Route
              path="/main/inhospitalcheckup"
              element={<InHospitalCheckup />}
            />
            <Route
              path="/main/checkup3report/:reportId"
              element={<Checkup3Report />}
            />
            <Route
              path="/main/checkup3treatmentplan/:reportId"
              element={<Checkup3TreatmentPlan />}
            />
            <Route
              path="/main/checkup3consultant/:reportId"
              element={<Checkup3Consultant />}
            />

            <Route path="/main/nationalcheckup" element={<NationalCheckup />} />
            <Route path="/main/hpmanagement" element={<HospitalManagement />} />

            {/* 교정일기 라우트 */}
            <Route
              path="/main/orthodontic-diary"
              element={<OrthodonticDiary />}
            />
            <Route
              path="/main/orthodontic-diary-dashboard/:patientId"
              element={<OrthodonticDiaryDashboard />}
            />
            <Route
              path="/main/orthodontic-diary-upload/:id"
              element={<OrthodonticDiaryUpload />}
            />
            <Route
              path="/main/orthodontic-diary-checkup/:id"
              element={<OrthodonticDiaryCheckup />}
            />
            <Route
              path="/main/orthodontic-diary-compare/:diaryId"
              element={<OrthodonticDiaryCompare />}
            />
            <Route
              path="/main/orthodontic-diary-view/:diaryId"
              element={<OrthodonticDiaryView />}
            />
            <Route
              path="/main/orthodontic-diary-summary/:diaryId"
              element={<OrthodonticDiarySummary />}
            />

            <Route path="/main/patients" element={<Patients />} />
            <Route path="/main/patientcrm" element={<PatientCRM />} />
            <Route path="/main/members" element={<Members />} />
            <Route path="/main/hospitalmanage" element={<HospitalManage />} />
            <Route
              path="/main/treatmentitemmanage"
              element={<TreatmentItemManage />}
            />

            <Route path="/main/consultReceive" element={<ConsultReceive />} />
            <Route
              path="consultation-detail/:questionnaireAnswerId"
              element={<ConsultationDetail />}
            />
          </Route>
        </Routes>
      </ConfigProvider>
    </div>
  );
};

export default App;
