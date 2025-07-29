import React, { useState, lazy, Suspense } from "react";
import "../styles/Guide.scss";

// Dynamically import all guide components
const guideComponents = {
  "start-intro": lazy(() =>
    import("../components/guide/IntroContent").then((module) => ({
      default: module.IntroContent,
    }))
  ),
  "start-signup": lazy(() =>
    import("../components/guide/StartSignup").then((module) => ({
      default: module.StartSignup,
    }))
  ),
  "management-members": lazy(() =>
    import("../components/guide/ManagementMembers").then((module) => ({
      default: module.ManagementMembers,
    }))
  ),
  "management-hospital": lazy(() =>
    import("../components/guide/ManagementHospital").then((module) => ({
      default: module.ManagementHospital,
    }))
  ),
  "management-treatment": lazy(() =>
    import("../components/guide/ManagementTreatment").then((module) => ({
      default: module.ManagementTreatment,
    }))
  ),
  "management-settings": lazy(() =>
    import("../components/guide/ManagementSettings").then((module) => ({
      default: module.ManagementSettings,
    }))
  ),
  questionnaire: lazy(() =>
    import("../components/guide/QuestionnaireGuide").then((module) => ({
      default: module.QuestionnaireGuide,
    }))
  ),
  consultation: lazy(() =>
    import("../components/guide/DentalConsultGuide").then((module) => ({
      default: module.default,
    }))
  ),
  "smart-checkup-upload": lazy(() =>
    import("../components/guide/SmartCheckupUpload").then((module) => ({
      default: module.default,
    }))
  ),
  "smart-checkup-list": lazy(() =>
    import("../components/guide/SmartCheckupList").then((module) => ({
      default: module.default,
    }))
  ),
  "smart-checkup-edit": lazy(() =>
    import("../components/guide/SmartCheckupEdit").then((module) => ({
      default: module.default,
    }))
  ),
  "smart-checkup-plan": lazy(() =>
    import("../components/guide/TreatmentPlanGuide").then((module) => ({
      default: module.default,
    }))
  ),
  "smart-checkup-notes": lazy(() =>
    import("../components/guide/CounselingNotice").then((module) => ({
      default: module.default,
    }))
  ),
  "smart-checkup-consult": lazy(() =>
    import("../components/guide/ConsultationGuide").then((module) => ({
      default: module.default,
    }))
  ),
  "smart-checkup-payment": lazy(() =>
    import("../components/guide/PaymentScheduleGuide").then((module) => ({
      default: module.default,
    }))
  ),
  "smart-checkup-end-date": lazy(() =>
    import("../components/guide/TreatmentEndDateGuide").then((module) => ({
      default: module.default,
    }))
  ),
  "smart-checkup-contract": lazy(() =>
    import("../components/guide/ContractualNotesGuide").then((module) => ({
      default: module.default,
    }))
  ),
  "smart-checkup-warranty": lazy(() =>
    import("../components/guide/TreatmentWarrantyGuide").then((module) => ({
      default: module.default,
    }))
  ),
  "smart-checkup-complete": lazy(() =>
    import("../components/guide/ConsultationCompleteGuide").then((module) => ({
      default: module.default,
    }))
  ),
};

// Guide menu data structure
const guideMenuData = [
  {
    id: "start",
    title: "설치/시작",
    children: [
      { id: "start-intro", title: "홈덴 커넥트 소개" },
      { id: "start-signup", title: "회원가입 안내" },
    ],
  },
  {
    id: "management",
    title: "관리",
    children: [
      { id: "management-members", title: "소속멤버관리" },
      { id: "management-hospital", title: "병원 소개 관리" },
      { id: "management-treatment", title: "치료 항목 및 옵션 관리" },
      { id: "management-settings", title: "의료기관 설정 관리" },
    ],
  },
  { id: "questionnaire", title: "문진접수" },
  { id: "consultation", title: "치아 상담" },
  {
    id: "smart-checkup",
    title: "스마트 검진",
    children: [
      { id: "smart-checkup-upload", title: "1. 사진 업로드" },
      { id: "smart-checkup-list", title: "2. 스마트검진 환자목록 확인" },
      { id: "smart-checkup-edit", title: "3. 검진수정" },
      { id: "smart-checkup-plan", title: "4. 치료계획 설정" },
      { id: "smart-checkup-notes", title: "5. 상담 전달 사항" },
      { id: "smart-checkup-consult", title: "6. 상담하기" },
      { id: "smart-checkup-payment", title: "7. 수납 일정" },
      { id: "smart-checkup-end-date", title: "8. 예상 치료 종료 시기" },
      { id: "smart-checkup-contract", title: "9. 계약상 주의사항" },
      { id: "smart-checkup-warranty", title: "10. 치료보증 안내 및 발급" },
      { id: "smart-checkup-complete", title: "11. 상담완료·계약서 전송" },
    ],
  },
];

// Main Guide Component
export const Guide = () => {
  const [activeItem, setActiveItem] = useState("start-intro");
  const [expandedItems, setExpandedItems] = useState([
    "start",
    "management",
    "smart-checkup",
  ]);

  const handleItemClick = (id) => {
    setActiveItem(id);
  };

  const handleParentClick = (id) => {
    setExpandedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const renderContent = () => {
    const Component = guideComponents[activeItem];
    return Component ? (
      <Component />
    ) : (
      <div>
        <h1>Welcome to the User Guide</h1>
        <p>Please select a topic from the menu.</p>
      </div>
    );
  };

  return (
    <div className="guide-page">
      <div className="guide-header">
        <img
          src={`${process.env.PUBLIC_URL}/front_resource/static/homeden_connect.png`}
          alt="HomeDen Connect"
          className="guide-logo"
        />
      </div>
      <div className="guide-container">
        <div className="guide-content">
          {/* Left: Menu */}
          <aside className="guide-sidebar">
            <div className="sidebar-header">
              <h2>가이드 목록</h2>
            </div>
            <nav>
              <ul>
                {guideMenuData.map((item) => (
                  <li key={item.id}>
                    <div
                      className={
                        item.children
                          ? "parent-item"
                          : `single-item ${
                              activeItem === item.id ? "active" : ""
                            }`
                      }
                      onClick={() =>
                        item.children
                          ? handleParentClick(item.id)
                          : handleItemClick(item.id)
                      }
                    >
                      <span>{item.title}</span>
                      {item.children && (
                        <span
                          className={`arrow ${
                            expandedItems.includes(item.id)
                              ? "arrow-expanded"
                              : "arrow-collapsed"
                          }`}
                        >
                          ▼
                        </span>
                      )}
                    </div>
                    {item.children && expandedItems.includes(item.id) && (
                      <ul className="nested-nav">
                        {item.children.map((child) => (
                          <li
                            key={child.id}
                            className={activeItem === child.id ? "active" : ""}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleItemClick(child.id);
                            }}
                          >
                            {child.title}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
          {/* Center: Content */}
          <main className="guide-main-content">
            <div className="content-wrapper">
              <Suspense fallback={<div className="loading">Loading...</div>}>
                {renderContent()}
              </Suspense>
            </div>
          </main>
        </div>
      </div>
      <div className="guide-footer-bar">
        <p>&copy; 2024 HomeDen Connect. All rights reserved.</p>
      </div>
    </div>
  );
};
