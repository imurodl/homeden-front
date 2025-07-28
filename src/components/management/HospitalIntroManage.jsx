/**
 * HospitalIntroManage
 *-------------------------------------------------------------------------------------------
 * HospitalIntroManage 페이지
 *
 *-------------------------------------------------------------------------------------------
 */
import React, { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CardBody, Card } from "@progress/kendo-react-layout";
import { Button } from "@progress/kendo-react-buttons";
import {
  usePut,
  useGet,
  useSelectHospitalStore,
  useSelectHospitalIsAdminStore,
  updateImage,
} from "libs";
import { MessageDialog } from "components/common/MessageDialog";
import { PageHeader } from "components/common/PageHeader";

// 컴포넌트들 임포트
import { LogoUploader } from "components/hospital/LogoUploader";
import { HospitalImagesUploader } from "components/hospital/HospitalImagesUploader";
import { IntroContentEditor } from "components/hospital/IntroContentEditor";
import { ClinicHoursEditor } from "components/hospital/ClinicHoursEditor";
import { StaffProfileEditor } from "components/hospital/StaffProfileEditor";
import { LocationMapEditor } from "components/hospital/LocationMapEditor";
import { HospitalHomepageEditor } from "components/hospital/HospitalHomepageEditor";

/* 의료기관 소개 관리 */
export const HospitalIntroManage = () => {
  const queryClient = useQueryClient();
  const [msg, setMsg] = useState({ visible: false });
  const [config, setConfig] = useState({});
  const { selectHospital } = useSelectHospitalStore(); //선택 작업 의료기관
  const { selectHospitalIsAdmin } = useSelectHospitalIsAdminStore(); //선택 작업 의료기관의 관리 권한 여부

  /* 기본 소개 정보 조회 */
  const {
    data: profileData,
    isLoading,
    error,
    refetch: refetchProfile,
  } = useGet(
    `/v1/member/profile/${selectHospital?.id}`,
    [`getHospitalProfile`, selectHospital?.id],
    0,
    !!selectHospital?.id,
    false
  );

  /* 위치 및 교통 정보 조회 */
  const { data: directionData, refetch: refetchDirection } = useGet(
    `/v1/member/direction-guide/${selectHospital?.id}`,
    [`getDirectionGuide`, selectHospital?.id],
    0,
    !!selectHospital?.id,
    false
  );

  /* 기본 소개 정보 조회 응답 처리 */
  useEffect(() => {
    if (profileData?.success && profileData?.data) {
      const newConfig = {
        introduction: {
          content: profileData.data.introduction_text || "",
          images:
            profileData.data.introduction_images?.map((img) => {
              const mappedImg = {
                file_id: img.file_id,
                url: img.image_url || img.url, // API 응답에 따라 유연하게 처리
                image_url: img.image_url || img.url, // ImageUpload가 찾는 필드 추가
                filename: img.filename || "",
                size: img.size || 0,
                type: img.type || "",
                name: img.filename || `image_${img.file_id}`, // ImageUpload가 기대하는 name 속성
              };
              return mappedImg;
            }) || [],
          logo:
            profileData.data.logo_file_id && profileData.data.logo_image_url
              ? {
                  file_id: profileData.data.logo_file_id,
                  url: profileData.data.logo_image_url,
                  image_url: profileData.data.logo_image_url, // ImageUpload가 찾는 필드 추가
                  filename: "logo",
                  size: 0,
                  type: "",
                  name: "logo", // ImageUpload가 기대하는 name 속성
                }
              : null,
        },
      };

      setConfig((prevConfig) => {
        console.log("이전 config:", prevConfig);
        console.log("새 config:", newConfig);
        return newConfig;
      });
    }
  }, [profileData]);

  /* 의료기관 소개 관리 */
  const introductionConfig = useMemo(() => {
    const result = config?.introduction || {
      content: "",
      images: [],
      logo: null,
    };

    return result;
  }, [config]);

  /* 의료기관 이미지 관리 */
  const introductionImages = useMemo(() => {
    const images = config?.introduction?.images || [];
    return images;
  }, [config]);

  /* 의료기관 로고 관리 */
  const logoImage = useMemo(() => {
    if (config?.introduction?.logo) {
      const logoArray = [config.introduction.logo];
      return logoArray; // 단일 이미지를 배열로 반환
    } else {
      return [];
    }
  }, [config]);

  /* 병원 config 수정 수정 */
  const { mutate: updateHospitalConfig } = usePut(
    [`updateHospitalConfig`, selectHospital?.id],
    [],
    0,
    (data, variables) => onSuccess(data, variables),
    (error) => {
      console.error("업데이트 에러:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        `항목 수정에 실패했습니다`;
      setMsg({ visible: true, title: `항목 수정`, msg: errorMessage });
    }
  );
  const onSuccess = (data, variables) => {
    if (data?.success) {
      // variables.url로 어떤 API가 호출되었는지 확인하여 적절한 메시지 표시
      const currentUrl = variables?.url;
      let successMessage = "수정에 성공했습니다";

      if (currentUrl?.includes("/v1/member/profile")) {
        // 프로필 API는 body 내용으로 구분
        if (
          variables?.body?.logoFileId !== undefined ||
          (variables?.body?.introductionImageIds &&
            !variables?.body?.introductionText)
        ) {
          successMessage = "이미지가 자동 저장되었습니다";
        } else if (variables?.body?.introductionText !== undefined) {
          successMessage = "소개 내용이 저장되었습니다";
        }
        // 프로필 데이터 즉시 재조회
        queryClient.invalidateQueries({
          queryKey: [`getHospitalProfile`, selectHospital?.id],
        });
        refetchProfile();
      } else if (currentUrl?.includes("/v1/member/direction-guide")) {
        successMessage = "위치 정보가 저장되었습니다";
        // 위치 정보 즉시 재조회
        queryClient.invalidateQueries({
          queryKey: [`getDirectionGuide`, selectHospital?.id],
        });
        refetchDirection();
      } else if (currentUrl?.includes("/v1/member/operation-hours")) {
        successMessage = "진료 시간이 저장되었습니다";
        // 진료시간은 ClinicHoursEditor 내부에서 재조회
        queryClient.invalidateQueries({
          queryKey: [`getOperationHours`, selectHospital?.id],
        });
      } else if (currentUrl?.includes("/v1/member/staff")) {
        successMessage = "의료진 정보가 저장되었습니다";
      }

      setMsg({
        visible: true,
        title: "저장 완료",
        msg: successMessage,
        isSuccess: true,
      });
    } else {
      setMsg({
        visible: true,
        title: "수정",
        msg: data?.message || "수정에 실패했습니다",
      });
    }
  };

  /* 텍스트 소개 컨텐츠 수정 */
  const updateContent = (content) => {
    console.log("[updateContent] 새로운 content:", content);
    setConfig((prev) => {
      const newConfig = {
        ...prev,
        introduction: {
          ...prev?.introduction,
          content: content,
        },
      };
      return newConfig;
    });
  };

  /* 에러 메시지 출력 */
  const setError = (message) => {
    setMsg({ visible: true, title: "이미지 업로드", msg: message });
    return;
  };

  /* 병원 로고 이미지 수정 */
  const updateLogoImage = async (images) => {
    if (images && images.length > 0) {
      const image = images[0];

      // 기존 이미지인지 확인 (file_id가 있으면 기존 이미지)
      if (image.file_id) {
        // 기존 이미지는 그대로 유지
        const existingImage = {
          ...image,
          url: image.url || image.image_url, // url 필드 보장
          image_url: image.image_url || image.url, // image_url 필드 보장
        };
        setConfig((prevConfig) => ({
          ...prevConfig,
          introduction: {
            ...prevConfig?.introduction,
            logo: existingImage,
          },
        }));
        return;
      }

      // 새로운 파일인 경우에만 업로드
      let imageData;
      let imageName = image.name || image.filename || `logo_${Date.now()}`;

      if (image.file) {
        // ImageUpload에서 온 새 파일인 경우 - base64로 변환
        imageData = await new Promise((resolve) => {
          const fileReader = new FileReader();
          fileReader.onload = () => resolve(fileReader.result);
          fileReader.readAsDataURL(image.file);
        });
      } else {
        // 기존 이미지인 경우
        imageData = image.url || image.file_url || image;
      }

      const fileId = await updateImage(
        imageData,
        imageName,
        "hospital/logo",
        setError
      );

      if (fileId) {
        const newLogo = {
          file_id: fileId,
          url: image.url || imageData, // url 속성 추가
          image_url: image.url || imageData, // image_url도 추가
          filename: imageName,
          size: image.size || 0,
          type: image.type || "",
          name: imageName, // ImageUpload가 기대하는 name 속성
        };

        setConfig((prevConfig) => {
          const newConfig = {
            ...prevConfig,
            introduction: {
              ...prevConfig?.introduction,
              logo: newLogo,
            },
          };

          // 로고 변경 후 자동 저장
          const body = {
            hospitalId: selectHospital?.id,
            introductionImageIds:
              prevConfig?.introduction?.images?.map((img) => img.file_id) || [],
            introductionText: prevConfig?.introduction?.content || "",
            logoFileId: fileId,
          };
          updateHospitalConfig({ url: `/v1/member/profile`, body: body });

          return newConfig;
        });
      }
    } else {
      // 이미지가 삭제된 경우 (빈 배열)
      setConfig((prevConfig) => {
        const newConfig = {
          ...prevConfig,
          introduction: {
            ...prevConfig?.introduction,
            logo: null,
          },
        };

        // 로고 삭제 후 자동 저장
        const body = {
          hospitalId: selectHospital?.id,
          introductionImageIds:
            prevConfig?.introduction?.images?.map((img) => img.file_id) || [],
          introductionText: prevConfig?.introduction?.content || "",
          logoFileId: null,
        };
        updateHospitalConfig({ url: `/v1/member/profile`, body: body });

        return newConfig;
      });
    }
  };

  /* 병원 소개 이미지 수정 */
  const updateIntroImages = async (images) => {
    if (images && images.length > 0) {
      const processedImages = await Promise.all(
        images.map(async (image, index) => {
          // 기존 이미지인지 확인 (file_id가 있으면 기존 이미지)
          if (image.file_id) {
            // 기존 이미지는 url 필드를 보장하고 반환
            return {
              ...image,
              url: image.url || image.image_url,
              image_url: image.image_url || image.url,
            };
          }

          // 새로운 파일인 경우에만 업로드
          let imageData;
          let imageName =
            image.name || image.filename || `intro_${Date.now()}_${index}`;

          if (image.file) {
            // ImageUpload에서 온 새 파일인 경우 - base64로 변환
            imageData = await new Promise((resolve) => {
              const fileReader = new FileReader();
              fileReader.onload = () => resolve(fileReader.result);
              fileReader.readAsDataURL(image.file);
            });
          } else {
            // 기존 이미지인 경우
            imageData = image.url || image.file_url || image;
          }

          const fileId = await updateImage(
            imageData,
            imageName,
            "hospital/intro",
            setError
          );

          if (fileId) {
            return {
              file_id: fileId,
              url: image.url || imageData, // url 속성 추가
              filename: imageName,
              size: image.size || 0,
              type: image.type || "",
              name: imageName, // ImageUpload가 기대하는 name 속성
            };
          }
          return null;
        })
      );

      const validImages = processedImages.filter((img) => img !== null);

      setConfig((prevConfig) => {
        const newConfig = {
          ...prevConfig,
          introduction: {
            ...prevConfig?.introduction,
            images: validImages,
          },
        };

        // 소개 이미지 변경 후 자동 저장
        const body = {
          hospitalId: selectHospital?.id,
          introductionImageIds: validImages.map((img) => img.file_id),
          introductionText: prevConfig?.introduction?.content || "",
          logoFileId: prevConfig?.introduction?.logo?.file_id || null,
        };
        updateHospitalConfig({ url: `/v1/member/profile`, body: body });

        return newConfig;
      });
    } else {
      // 이미지가 모두 삭제된 경우 (빈 배열)
      setConfig((prevConfig) => {
        const newConfig = {
          ...prevConfig,
          introduction: {
            ...prevConfig?.introduction,
            images: [],
          },
        };

        // 소개 이미지 모두 삭제 후 자동 저장
        const body = {
          hospitalId: selectHospital?.id,
          introductionImageIds: [],
          introductionText: prevConfig?.introduction?.content || "",
          logoFileId: prevConfig?.introduction?.logo?.file_id || null,
        };
        updateHospitalConfig({ url: `/v1/member/profile`, body: body });

        return newConfig;
      });
    }
  };

  /* 진료 시간 업데이트 */
  const updateClinicHours = (hoursData) => {
    const dayToNumber = {
      monday: 1,
      tuesday: 2,
      wednesday: 3,
      thursday: 4,
      friday: 5,
      saturday: 6,
      sunday: 7,
    };

    const operationHours = Object.entries(hoursData).map(([day, data]) => ({
      dayOfWeek: dayToNumber[day],
      hospitalId: selectHospital?.id,
      isClosed: data.isOpen ? 0 : 1,
      openTime: data.start || null,
      closeTime: data.end || null,
      breakStartTime: data.breakStart || null,
      breakEndTime: data.breakEnd || null,
    }));

    const body = operationHours;
    updateHospitalConfig({ url: `/v1/member/operation-hours`, body: body });
  };

  /* 의료진 정보 업데이트 */
  const updateStaffProfiles = async (staffData) => {
    // 이미지 업로드 처리
    const processedStaffData = await Promise.all(
      staffData.map(async (staff) => {
        let photoFileId = null;
        if (staff.photo && staff.photo.file_id) {
          photoFileId = staff.photo.file_id;
        }

        return {
          hospitalId: selectHospital?.id,
          name: staff.name,
          position: staff.position,
          specialty: staff.specialties,
          education: staff.education,
          introduction: staff.introduction,
          profileImageId: photoFileId,
        };
      })
    );

    updateHospitalConfig({ url: `/v1/member/staff`, body: processedStaffData });
  };

  /* 위치 및 교통 정보 데이터 */
  const locationConfig = React.useMemo(() => {
    if (directionData?.success && directionData?.data) {
      const config = {
        location: {
          directions: directionData.data.direction_guide || "",
          hospitalId: selectHospital?.id,
        },
      };
      return config;
    }
    const defaultConfig = {
      location: {
        directions: "",
        hospitalId: selectHospital?.id,
      },
    };
    return defaultConfig;
  }, [directionData, selectHospital?.id]);

  /* 위치 정보 업데이트 */
  const updateLocation = (locationData) => {
    const body = {
      directionGuide: locationData.directions,
      hospitalId: selectHospital?.id,
    };
    updateHospitalConfig({ url: `/v1/member/direction-guide`, body: body });
  };

  /* 기본 소개 섹션 저장 */
  const saveBasicInfo = () => {
    const body = {
      hospitalId: selectHospital?.id,
      introductionImageIds:
        config?.introduction?.images?.map((img) => img.file_id) || [],
      introductionText: config?.introduction?.content || "",
      logoFileId: config?.introduction?.logo?.file_id || null,
    };

    updateHospitalConfig({ url: `/v1/member/profile`, body: body });
  };

  return (
    <>
      <MessageDialog
        msg={msg}
        setMsg={setMsg}
        onOk={() => setMsg({ visible: false })}
      />

      <Card className="card-container hospital-intro-card">
        <PageHeader
          hospitalName={selectHospital?.name}
          pageTitle="병원 소개 관리"
        />

        <CardBody className="hospital-intro-body">
          <div className="intro-overview">
            <div className="overview-content">
              <p className="overview-description">
                홈덴 앱에서 단골치과 소개페이지에 보여지는 병원정보를
                등록해주세요. 환자들에게 보여질 병원 소개 페이지의 모든 콘텐츠를
                관리할 수 있습니다. 전문적이고 신뢰감을 주는 내용으로 병원의
                브랜드 가치를 높여보세요.
              </p>
            </div>
            <div className="overview-icon">
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"
                  fill="#1976d2"
                />
              </svg>
            </div>
          </div>

          <div className="management-sections">
            <HospitalHomepageEditor hospitalId={selectHospital?.id} />
          </div>

          <div className="management-sections">
            {/* 기본 소개 섹션 */}
            <div className="section-card basic-info-section">
              <div className="section-header">
                <div className="section-title">
                  <div className="section-icon basic-icon">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1L9 7V9H21ZM21 10H9V21H21V10Z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                  <h4>기본 소개</h4>
                </div>
                <div className="section-status">
                  <span className="status-badge active">활성</span>
                </div>
              </div>

              <div className="section-content">
                <div className="content-row images-section">
                  <LogoUploader
                    logoImage={logoImage}
                    onUpdate={updateLogoImage}
                  />

                  <HospitalImagesUploader
                    images={introductionImages}
                    onUpdate={updateIntroImages}
                  />
                </div>

                <div className="content-row editor-section">
                  <IntroContentEditor
                    data={introductionConfig}
                    onUpdate={updateContent}
                  />
                </div>

                <div className="section-actions">
                  <Button
                    themeColor="primary"
                    size="large"
                    onClick={saveBasicInfo}
                    className="save-button"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      style={{ marginRight: "8px" }}
                    >
                      <path
                        d="M19 21H5C3.89 21 3 20.1 3 19V5C3 3.9 3.89 3 5 3H16L21 8V19C21 20.1 20.1 21 19 21ZM17 21V12H7V21H17ZM17 10V7H5V19H5V10H17Z"
                        fill="currentColor"
                      />
                    </svg>
                    소개 내용 저장
                  </Button>
                </div>
              </div>
            </div>

            {/* 진료 시간 섹션 */}
            <div className="section-card">
              <div className="section-header">
                <div className="section-title">
                  <div className="section-icon hours-icon">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2ZM17 13H11V7H12.5V11.5H17V13Z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                  <h4>진료 시간</h4>
                </div>
                <div className="section-status">
                  <span className="status-badge active">활성</span>
                </div>
              </div>

              <div className="section-content">
                <ClinicHoursEditor
                  hospitalId={selectHospital?.id}
                  onUpdate={updateClinicHours}
                />
              </div>
            </div>

            {/* 의료진 소개 섹션 */}
            <div className="section-card">
              <div className="section-header">
                <div className="section-title">
                  <div className="section-icon staff-icon">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M16 4C16 6.21 14.21 8 12 8C9.79 8 8 6.21 8 4C8 1.79 9.79 0 12 0C14.21 0 16 1.79 16 4ZM12 10C16.42 10 20 11.79 20 14V16H4V14C4 11.79 7.58 10 12 10Z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                  <h4>의료진 소개</h4>
                </div>
                <div className="section-status">
                  <span className="status-badge active">활성</span>
                </div>
              </div>

              <div className="section-content">
                <StaffProfileEditor
                  data={config}
                  onUpdate={updateStaffProfiles}
                />
              </div>
            </div>

            {/* 위치 정보 섹션 */}
            <div className="section-card">
              <div className="section-header">
                <div className="section-title">
                  <div className="section-icon location-icon">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22S19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9S10.62 6.5 12 6.5 14.5 7.62 14.5 9 13.38 11.5 12 11.5Z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                  <h4>위치 및 교통 정보</h4>
                </div>
                <div className="section-status">
                  <span className="status-badge active">활성</span>
                </div>
              </div>

              <div className="section-content">
                <LocationMapEditor
                  data={locationConfig}
                  onUpdate={updateLocation}
                />
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      <style>
        {`
          .hospital-intro-card {
            min-height: calc(100vh - 40px);
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
          }
          
          .hospital-intro-body {
            padding: 0;
            background: transparent;
          }
          
          .intro-overview {
            display: flex;
            align-items: center;
            justify-content: space-between;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 32px;
            margin: -20px -20px 32px -20px;
            border-radius: 0 0 24px 24px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
          }
          
          .overview-content {
            flex: 1;
          }
          
          .overview-title {
            font-size: 28px;
            font-weight: 700;
            margin: 0 0 12px 0;
            color: white;
          }
          
          .overview-description {
            font-size: 16px;
            line-height: 1.6;
            margin: 0;
            color: rgba(255, 255, 255, 0.9);
            max-width: 600px;
          }
          
          .overview-icon {
            margin-left: 32px;
            opacity: 0.8;
          }
          
          .management-sections {
            display: flex;
            flex-direction: column;
            gap: 24px;
            padding: 0 32px 32px;
          }
          
          .section-card {
            background: white;
            border-radius: 16px;
            box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
            overflow: hidden;
            border: 1px solid rgba(0, 0, 0, 0.04);
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }
          
          .section-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 40px rgba(0, 0, 0, 0.12);
          }
          
          .section-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 24px 32px;
            background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
            border-bottom: 1px solid rgba(0, 0, 0, 0.06);
          }
          
          .section-title {
            display: flex;
            align-items: center;
            gap: 12px;
          }
          
          .section-title h4 {
            font-size: 20px;
            font-weight: 600;
            margin: 0;
            color: #1e293b;
          }
          
          .section-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 40px;
            height: 40px;
            border-radius: 12px;
            color: white;
          }
          
          .basic-icon {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
          
          .hours-icon {
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          }
          
          .staff-icon {
            background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          }
          
          .location-icon {
            background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
          }
          
          .section-status {
            display: flex;
            align-items: center;
          }
          
          .status-badge {
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          
          .status-badge.active {
            background: linear-gradient(135deg, #10b981, #059669);
            color: white;
          }
          
          .section-content {
            padding: 32px;
          }
          
          .content-row {
            margin-bottom: 32px;
          }
          
          .content-row:last-child {
            margin-bottom: 0;
          }
          
          .images-section {
            display: flex;
            gap: 32px;
          }
          
          .editor-section {
            background: #f8fafc;
            border-radius: 12px;
            padding: 24px;
            border: 1px solid #e2e8f0;
          }
          
          .section-actions {
            display: flex;
            justify-content: flex-end;
            margin-top: 32px;
            padding-top: 24px;
            border-top: 1px solid #e2e8f0;
          }
          
          .save-button {
            display: flex;
            align-items: center;
            padding: 12px 24px;
            font-size: 16px;
            font-weight: 600;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(25, 118, 210, 0.3);
            transition: all 0.3s ease;
          }
          
          .save-button:hover {
            transform: translateY(-1px);
            box-shadow: 0 6px 20px rgba(25, 118, 210, 0.4);
          }
          
          /* 반응형 디자인 */
          @media (max-width: 1200px) {
            .intro-overview {
              padding: 24px;
              margin: -20px -20px 24px -20px;
            }
            
            .management-sections {
              padding: 0 24px 24px;
            }
            
            .section-content {
              padding: 24px;
            }
          }
          
          @media (max-width: 768px) {
            .intro-overview {
              flex-direction: column;
              text-align: center;
              padding: 24px 20px;
            }
            
            .overview-icon {
              margin: 16px 0 0 0;
            }
            
            .overview-title {
              font-size: 24px;
            }
            
            .overview-description {
              font-size: 14px;
            }
            
            .management-sections {
              padding: 0 16px 16px;
              gap: 16px;
            }
            
            .section-header {
              padding: 20px 24px;
              flex-direction: column;
              gap: 12px;
              align-items: flex-start;
            }
            
            .section-title h4 {
              font-size: 18px;
            }
            
            .section-content {
              padding: 20px;
            }
            
            .images-section {
              flex-direction: column;
              gap: 20px;
            }
            
            .content-row {
              margin-bottom: 20px;
            }
          }
          
          @media (max-width: 480px) {
            .section-header {
              padding: 16px 20px;
            }
            
            .section-content {
              padding: 16px;
            }
            
            .section-actions {
              margin-top: 20px;
              padding-top: 16px;
            }
            
            .save-button {
              width: 100%;
              justify-content: center;
            }
          }
        `}
      </style>
    </>
  );
};
