import React from 'react';
import { Routes, Route } from 'react-router-dom';

/* 국제화, 현지화를 위한 kendo-react-intl 사용 */
import { IntlProvider, load, LocalizationProvider, loadMessages } from '@progress/kendo-react-intl';

/* 국제화에 필요한 항목 사용 */
import likelySubtags from 'cldr-core/supplemental/likelySubtags.json';
import currencyData from 'cldr-core/supplemental/currencyData.json';
import weekData from 'cldr-core/supplemental/weekData.json';

//영어
import usNumbers from 'cldr-numbers-full/main/en/numbers.json';
import usLocalCurrency from 'cldr-numbers-full/main/en/currencies.json';
import usCaGregorian from 'cldr-dates-full/main/en/ca-gregorian.json';
import usDateFields from 'cldr-dates-full/main/en/dateFields.json';

//한국어
import koNumbers from 'cldr-numbers-full/main/ko/numbers.json';
import koLocalCurrency from 'cldr-numbers-full/main/ko/currencies.json';
import koCaGregorian from 'cldr-dates-full/main/ko/ca-gregorian.json';
import koDateFields from 'cldr-dates-full/main/ko/dateFields.json';


/* 메시지 import */
import { enMessages } from 'messages/en-US';
import { koMessages } from 'messages/ko-KR';




/* page */
//import { Home } from './pages/test/Home.jsx';
//import { SignUpOld } from './pages/SignUp_old.jsx';
//import { HomeOld } from './pages/test/Home_old.jsx'
//import { Dashboard } from './pages/Dashboard.jsx'
//import { About } from './pages/test/About.jsx'
//import { PerformanceAndSales } from './pages/test/PerformanceAndSales.jsx'
//import { Products } from './pages/Products.jsx';
//import { Settings } from './pages/Settings.jsx';
//import { Account } from './components/settings/Account.jsx';
//import { Billing } from './components/settings/Billing.jsx';
//import { Notifications } from './components/settings/Notifications.jsx';

/* new */

import { SignIn } from './pages/SignIn.jsx';
import { SignUp } from './pages/SignUp.jsx';
import { Home } from './pages/Home.jsx'
import { Main } from './pages/Main.jsx'
//import { DtCheckup } from './pages/test/DtCheckup.jsx'

import { ChangePW } from './pages/ChangePW.jsx'
import { Profile } from './pages/Profile.jsx'
import { Dashboard } from './pages/Dashboard.jsx'
import { Management } from './pages/Management.jsx'
import { HospitalManagement } from './pages/HospitalManagement.jsx'

import { Members } from './pages/Admin/Members.jsx'
import { Patients } from './pages/Admin/Patients.jsx'
import { TreatmentItemManage } from './pages/Admin/TreatmentItemManage.jsx'
import { HospitalManage } from './pages/Admin/HospitalManage.jsx'
import { Hospital } from './pages/Hospital.jsx'
import { MdViewPage } from './pages/MdViewPage.jsx'
import { OnlineCheckup } from './pages/OnlineCheckup.jsx'
import { InHospitalCheckup } from './pages/InHospitalCheckup.jsx'
import { NationalCheckup } from './pages/NationalCheckup.jsx'
import { Test } from './pages/test.jsx'

/* 사용자 정의 다국어 메시지 로드 */
loadMessages(koMessages, 'ko-KR');
loadMessages(enMessages, 'en-US');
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
    koDateFields,
);



const App = () => {

    return ( 
        <div className="App">
            <LocalizationProvider language={'ko-KR'}>
                <IntlProvider locale={'ko-KR'}>

                        <Routes>
                            <Route path="/test" element={<Test/>}/>

                            <Route path="/" element={<Home/>}/>
                            <Route path="/signin" element={<SignIn/>}/>
                            <Route path="/signup" element={<SignUp/>}/>
                            
                            <Route path="/main" element={<Main/>}>
                                <Route path="/main/profile" element={<Profile/>}/>
                                <Route path="/main/changePasspord" element={<ChangePW/>}/>
                                <Route path="/main/hospital" element={<Hospital/>}/>
                                <Route path="/main/view/:id" element={<MdViewPage />} />    



                                <Route path="/main/dashboard" element={<Dashboard/>}/>                                
                                <Route path="/main/management" element={<Management/>}/>
                                <Route path="/main/onlinecheckup" element={<OnlineCheckup/>}/>
                                <Route path="/main/inhospitalcheckup" element={<InHospitalCheckup/>}/>
                                <Route path="/main/nationalcheckup" element={<NationalCheckup/>}/>
                                <Route path="/main/hpmanagement" element={<HospitalManagement/>}/>


                                <Route path="/main/patients" element={<Patients/>}/>
                                <Route path="/main/members" element={<Members/>}/>
                                <Route path="/main/hospitalmanage" element={<HospitalManage/>}/>
                                <Route path="/main/treatmentitemmanage" element={<TreatmentItemManage/>}/>

                               

                                {/*<Route path="/main/checkup" element={<DtCheckup/>}/>*/}
                            </Route>

                            {/*<Route path="/old" element={<HomeOld/>}>
                                    <Route path="/old/dashboard" element={<Dashboard/>}/>
                                    <Route path="/old/about" element={<About/>}/>
                                    <Route path="/old/performance-and-sales" element={<PerformanceAndSales/>}/>
                                    <Route path="/old/account" element={<Account/>}/>
                                    <Route path="/old/billing" element={<Billing/>}/>
                                    <Route path="/old/notifications" element={<Notifications/>}/>
                            </Route>*/}
                        </Routes>

                </IntlProvider>
            </LocalizationProvider>
        </div>
    );
}

export default App;
