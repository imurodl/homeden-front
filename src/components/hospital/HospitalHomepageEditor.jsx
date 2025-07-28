/**
 * HospitalHomepageEditor
 *-------------------------------------------------------------------------------------------
 * 병원 홈페이지 설정 관리 컴포넌트
 * - 홈페이지 사용 여부 설정
 * - URL 슬러그 설정 및 중복 확인
 * - 소셜 미디어 링크 관리
 *-------------------------------------------------------------------------------------------
 */
import React, { useState } from "react";
import { Button } from "@progress/kendo-react-buttons";
import { Input } from "@progress/kendo-react-inputs";
import { Switch } from "@progress/kendo-react-inputs";
import { Loader } from "@progress/kendo-react-indicators";
import { useGet, usePut, usePost } from "libs";
import { MessageDialog } from "components/common/MessageDialog";
import { FaLaptopMedical } from "react-icons/fa";

export const HospitalHomepageEditor = ({ hospitalId }) => {
  const [msg, setMsg] = useState({ visible: false });
  const [useHomepage, setUseHomepage] = useState(false);
  const [homepageLoading, setHomepageLoading] = useState(false);
  const [urlSlug, setUrlSlug] = useState("");
  const [urlSlugAvailable, setUrlSlugAvailable] = useState(null);
  const [checkingSlug, setCheckingSlug] = useState(false);
  const [savingSlug, setSavingSlug] = useState(false);
  const [socialLinks, setSocialLinks] = useState({
    kakaoLinkUrl: "",
    naverLinkUrl: "",
    instaLinkUrl: "",
  });
  const [savingLinks, setSavingLinks] = useState(false);

  // 홈페이지 사용 여부 변경 API
  const { mutate: updateHomepageUse } = usePut(
    ["updateHomepageUse", hospitalId],
    [],
    0,
    (response) => {
      setHomepageLoading(false);
      if (response?.success && response?.data) {
        // API 응답에서 데이터 추출하여 상태 업데이트 (toggle 상태는 제외)
        const data = response.data;

        if (data.url_slug) {
          setUrlSlug(data.url_slug);
        }
        setSocialLinks({
          kakaoLinkUrl: data.kakao_link_url || "",
          naverLinkUrl: data.naver_link_url || "",
          instaLinkUrl: data.insta_link_url || "",
        });

        setMsg({
          visible: true,
          title: "성공",
          msg: "홈페이지 사용 설정이 변경되었습니다.",
        });
      } else if (response?.success) {
        // 데이터가 없어도 성공 메시지는 표시
        setMsg({
          visible: true,
          title: "성공",
          msg: "홈페이지 사용 설정이 변경되었습니다.",
        });
      }
    },
    (error) => {
      setHomepageLoading(false);
      setMsg({
        visible: true,
        title: "오류",
        msg: "홈페이지 사용 설정 변경에 실패했습니다.",
      });
    }
  );

  // URL 슬러그 저장 API
  const { mutate: saveUrlSlug } = usePost(
    ["saveUrlSlug", hospitalId],
    [],
    0,
    (response) => {
      setSavingSlug(false);
      if (response?.success) {
        setMsg({
          visible: true,
          title: "성공",
          msg: "URL이 저장되었습니다.",
        });
      }
    },
    (error) => {
      setSavingSlug(false);
      setMsg({
        visible: true,
        title: "오류",
        msg: "URL 저장에 실패했습니다.",
      });
    }
  );

  // 소셜 미디어 링크 저장 API
  const { mutate: saveSocialLinks } = usePut(
    ["saveSocialLinks", hospitalId],
    [],
    0,
    (response) => {
      setSavingLinks(false);
      if (response?.success) {
        setMsg({
          visible: true,
          title: "성공",
          msg: "소셜 미디어 링크가 저장되었습니다.",
        });
      }
    },
    (error) => {
      setSavingLinks(false);
      setMsg({
        visible: true,
        title: "오류",
        msg: "소셜 미디어 링크 저장에 실패했습니다.",
      });
    }
  );

  const handleHomepageToggle = (e) => {
    const newValue = e.value;
    setUseHomepage(newValue);
    setHomepageLoading(true);

    updateHomepageUse({
      url: `/v1/member/homepage-use/${hospitalId}`,
      body: { useHomepage: newValue }, // boolean 값 그대로 전송
    });
  };

  // URL 슬러그 중복 확인
  const checkUrlSlugAvailability = async () => {
    if (!urlSlug.trim()) {
      setMsg({
        visible: true,
        title: "입력 오류",
        msg: "URL을 입력해주세요.",
      });
      return;
    }

    // 이미 확인 중이면 무시
    if (checkingSlug) {
      return;
    }

    setCheckingSlug(true);

    try {
      const baseUrl = process.env.REACT_APP_BACK_END_API_URL;
      const response = await fetch(
        `${baseUrl}/common/v1/member/url-slug/${hospitalId}/check/${urlSlug}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem(
              "HOMEDEN_ACCESS_TOKEN"
            )}`,
          },
        }
      );

      const data = await response.json();
      setCheckingSlug(false);

      if (data?.code === "0000") {
        if (data?.data === false) {
          setUrlSlugAvailable(true);
          setMsg({
            visible: true,
            title: "확인",
            msg: "사용 가능한 URL입니다.",
          });
        } else {
          setUrlSlugAvailable(false);
          setMsg({
            visible: true,
            title: "확인",
            msg: "이미 사용 중인 URL입니다.",
          });
        }
      } else {
        // Handle API error
        setMsg({
          visible: true,
          title: "오류",
          msg: data?.message || "URL 확인 중 오류가 발생했습니다.",
        });
      }
    } catch (error) {
      console.error("URL check error:", error);
      setCheckingSlug(false);
      setMsg({
        visible: true,
        title: "오류",
        msg: "URL 확인 중 오류가 발생했습니다.",
      });
    }
  };

  const handleSaveUrlSlug = () => {
    if (!urlSlugAvailable) {
      setMsg({
        visible: true,
        title: "저장 불가",
        msg: "먼저 URL 사용 가능 여부를 확인해주세요.",
      });
      return;
    }

    setSavingSlug(true);
    saveUrlSlug({
      url: `/v1/member/url-slug/${hospitalId}`,
      body: { urlSlug: urlSlug },
    });
  };

  const handleSaveSocialLinks = () => {
    setSavingLinks(true);
    saveSocialLinks({
      url: `/v1/member/link/${hospitalId}`,
      body: socialLinks,
    });
  };

  const areAllSocialLinksEmpty = () => {
    return (
      !socialLinks.kakaoLinkUrl.trim() &&
      !socialLinks.naverLinkUrl.trim() &&
      !socialLinks.instaLinkUrl.trim()
    );
  };

  // URL 슬러그 입력 변경 시 가용성 상태 초기화
  const handleUrlSlugChange = (e) => {
    setUrlSlug(e.value);
    setUrlSlugAvailable(null);
  };

  return (
    <>
      <MessageDialog
        visible={msg.visible}
        title={msg.title}
        message={msg.msg}
        onClose={() => setMsg({ visible: false })}
      />

      <div className="section-card homepage-settings">
        <div className="section-header">
          <div className="section-title">
            <div className="section-icon staff-icon">
              <FaLaptopMedical />
            </div>
            <h4>홈페이지 설정</h4>
          </div>
        </div>

        <div className="section-content">
          {/* 홈페이지 사용 여부 섹션 */}
          <div className="homepage-section">
            <div className="setting-row">
              <label className="setting-label">
                홈페이지를 사용하시겠습니까?
              </label>
              <div className="setting-control">
                <Switch
                  checked={useHomepage}
                  onChange={handleHomepageToggle}
                  disabled={homepageLoading}
                />
                {homepageLoading && <Loader size="small" />}
              </div>
            </div>
          </div>

          {/* URL 슬러그 설정 섹션 - 홈페이지 사용 시에만 표시 */}
          {useHomepage && (
            <div className="homepage-section">
              <div className="url-slug-section">
                <div className="setting-row">
                  <label className="setting-label">홈페이지 URL 설정</label>
                  <div className="url-slug-controls">
                    <div className="url-input-wrapper">
                      <Input
                        value={urlSlug}
                        onChange={handleUrlSlugChange}
                        placeholder="예: my-clinic"
                        disabled={checkingSlug || savingSlug}
                      />
                      {urlSlugAvailable !== null && (
                        <span
                          className={`availability-indicator ${
                            urlSlugAvailable ? "available" : "unavailable"
                          }`}
                        >
                          {urlSlugAvailable ? "✓" : "✗"}
                        </span>
                      )}
                    </div>
                    <div className="url-buttons-group">
                      <Button
                        onClick={checkUrlSlugAvailability}
                        disabled={checkingSlug || !urlSlug.trim()}
                        themeColor="primary"
                      >
                        {checkingSlug ? <Loader size="small" /> : "확인"}
                      </Button>
                      <Button
                        onClick={handleSaveUrlSlug}
                        disabled={savingSlug || !urlSlugAvailable}
                        themeColor={urlSlugAvailable ? "success" : "tertiary"}
                        title={
                          !urlSlugAvailable
                            ? "먼저 URL 확인이 필요합니다"
                            : "URL을 저장합니다"
                        }
                        style={{
                          visibility: "visible",
                          display: "inline-flex",
                          minWidth: "90px",
                        }}
                      >
                        {savingSlug ? <Loader size="small" /> : "URL 저장"}
                      </Button>
                    </div>
                  </div>
                </div>
                {urlSlugAvailable !== null && (
                  <div
                    className={`url-status-message ${
                      urlSlugAvailable ? "available" : "unavailable"
                    }`}
                  >
                    {urlSlugAvailable
                      ? "✓ 사용 가능한 URL입니다"
                      : "✗ 이미 사용 중인 URL입니다"}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 소셜 미디어 링크 섹션 - 홈페이지 사용 시에만 표시 */}
          {useHomepage && (
            <div className="homepage-section">
              <div className="setting-row">
                <label className="setting-label">소셜 미디어 링크</label>
              </div>

              <div className="social-links-grid">
                <div className="social-link-item">
                  <label htmlFor="kakao-input">카카오톡</label>
                  <Input
                    id="kakao-input"
                    value={socialLinks.kakaoLinkUrl}
                    onChange={(e) =>
                      setSocialLinks({ ...socialLinks, kakaoLinkUrl: e.value })
                    }
                    placeholder="카카오톡 채널 URL"
                    disabled={savingLinks}
                  />
                </div>

                <div className="social-link-item">
                  <label htmlFor="naver-input">네이버</label>
                  <Input
                    id="naver-input"
                    value={socialLinks.naverLinkUrl}
                    onChange={(e) =>
                      setSocialLinks({ ...socialLinks, naverLinkUrl: e.value })
                    }
                    placeholder="네이버 플레이스 URL"
                    disabled={savingLinks}
                  />
                </div>

                <div className="social-link-item">
                  <label htmlFor="insta-input">인스타그램</label>
                  <Input
                    id="insta-input"
                    value={socialLinks.instaLinkUrl}
                    onChange={(e) =>
                      setSocialLinks({ ...socialLinks, instaLinkUrl: e.value })
                    }
                    placeholder="인스타그램 URL"
                    disabled={savingLinks}
                  />
                </div>
              </div>

              <div className="social-links-actions">
                <Button
                  onClick={handleSaveSocialLinks}
                  disabled={savingLinks || areAllSocialLinksEmpty()}
                  themeColor="primary"
                  title={
                    areAllSocialLinksEmpty()
                      ? "최소 하나의 소셜 미디어 링크를 입력해주세요"
                      : ""
                  }
                >
                  {savingLinks ? (
                    <Loader size="small" />
                  ) : (
                    "소셜 미디어 링크 저장"
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>
        {`
          .homepage-settings {
            margin-bottom: 24px;
          }
          
          .homepage-section {
            padding: 20px 0;
            border-bottom: 1px solid #f0f0f0;
            transition: all 0.3s ease;
          }
          
          .homepage-section:last-child {
            border-bottom: none;
          }
          
          .homepage-section:first-child:last-child {
            border-bottom: none;
          }
          
          .setting-row {
            display: flex;
            align-items: center;
            gap: 20px;
            margin-bottom: 16px;
          }
          
          .setting-row:last-child {
            margin-bottom: 0;
          }
          
          .setting-label {
            font-size: 15px;
            font-weight: 500;
            color: #2c3e50;
            min-width: 200px;
          }
          
          .setting-control {
            display: flex;
            align-items: center;
            gap: 12px;
          }
          
          .url-slug-controls {
            display: flex;
            align-items: center;
            gap: 12px;
            flex: 1;
          }
          
          .url-slug-controls .k-button {
            min-width: 90px;
            font-weight: 500;
          }
          
          .url-buttons-group {
            display: flex;
            gap: 12px;
            align-items: center;
          }
          
          .url-input-wrapper {
            position: relative;
            flex: 1;
            max-width: 400px;
          }
          
          .url-input-wrapper .k-input {
            width: 100%;
            padding-right: 40px;
          }
          
          .url-slug-section {
            width: 100%;
          }
          
          .availability-indicator {
            position: absolute;
            right: 12px;
            top: 50%;
            transform: translateY(-50%);
            font-size: 18px;
            font-weight: bold;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
          }
          
          .availability-indicator.available {
            color: #fff;
            background-color: #28a745;
          }
          
          .availability-indicator.unavailable {
            color: #fff;
            background-color: #dc3545;
          }
          
          .url-status-message {
            margin-top: 8px;
            margin-left: 220px;
            font-size: 14px;
            font-weight: 500;
            padding: 8px 12px;
            border-radius: 4px;
          }
          
          .url-status-message.available {
            color: #155724;
            background-color: #d4edda;
            border: 1px solid #c3e6cb;
          }
          
          .url-status-message.unavailable {
            color: #721c24;
            background-color: #f8d7da;
            border: 1px solid #f5c6cb;
          }
          
          /* 비활성화된 버튼 스타일 개선 */
          .homepage-settings .k-button:disabled {
            opacity: 0.7;
            cursor: not-allowed;
          }
          
          .homepage-settings .k-button-tertiary {
            background-color: #e9ecef;
            border-color: #dee2e6;
            color: #495057;
          }
          
          .homepage-settings .k-button-tertiary:disabled {
            background-color: #e9ecef !important;
            border-color: #dee2e6 !important;
            color: #6c757d !important;
          }
          
          .social-links-grid {
            display: grid;
            gap: 16px;
            margin-bottom: 24px;
          }
          
          .social-link-item {
            display: grid;
            grid-template-columns: 120px 1fr;
            align-items: center;
            gap: 16px;
          }
          
          .social-link-item label {
            font-size: 14px;
            font-weight: 500;
            color: #495057;
          }
          
          .social-link-item .k-input {
            max-width: 500px;
          }
          
          .social-links-actions {
            display: flex;
            justify-content: center;
            padding-top: 16px;
          }
          
          /* 반응형 디자인 */
          @media (max-width: 768px) {
            .setting-row {
              flex-direction: column;
              align-items: flex-start;
            }
            
            .setting-label {
              min-width: auto;
              margin-bottom: 8px;
            }
            
            .url-slug-controls {
              width: 100%;
              flex-wrap: wrap;
              gap: 8px;
            }
            
            .url-slug-controls .k-button {
              flex: 1;
              min-width: 80px;
            }
            
            .url-input-wrapper {
              width: 100%;
              max-width: none;
            }
            
            .url-status-message {
              margin-left: 0;
              margin-top: 12px;
              text-align: center;
            }
            
            .social-link-item {
              grid-template-columns: 1fr;
            }
            
            .social-link-item label {
              margin-bottom: 4px;
            }
            
            .social-links-actions {
              justify-content: center;
            }
          }
        `}
      </style>
    </>
  );
};
