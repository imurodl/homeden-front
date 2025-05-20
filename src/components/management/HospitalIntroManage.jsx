/**
 * HospitalIntroManage
 *-------------------------------------------------------------------------------------------
 * HospitalIntroManage 페이지
 * 
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  CardBody,
  Card,
  CardHeader,
  CardTitle,
} from "@progress/kendo-react-layout";

import { 
  usePut,
  useSelectHospitalStore,useSelectHospitalIsAdminStore,
} from 'libs';
import { MessageDialog } from 'components/common/MessageDialog';

// 컴포넌트들 임포트
import { LogoUploader } from 'components/hospital/LogoUploader';
import { HospitalImagesUploader } from 'components/hospital/HospitalImagesUploader';
import { IntroContentEditor } from 'components/hospital/IntroContentEditor';
import { ClinicHoursEditor } from 'components/hospital/ClinicHoursEditor';
import { StaffProfileEditor } from 'components/hospital/StaffProfileEditor';
import { LocationMapEditor } from 'components/hospital/LocationMapEditor';
import { FacilityInfoEditor } from 'components/hospital/FacilityInfoEditor';

/* 의료기관 소개 관리 */
export const HospitalIntroManage = () => {
  const queryClient = useQueryClient();
  const [msg, setMsg] = React.useState({visible:false});
  const [config, setConfig] = React.useState({});
  const {selectHospital} = useSelectHospitalStore();                          //선택 작업 의료기관
  const {selectHospitalIsAdmin} = useSelectHospitalIsAdminStore();            //선택 작업 의료기관의 관리 권한 여부

  /* config 초기화 */
  React.useEffect(() => {
    if(selectHospital?.config) {
      setConfig(JSON.parse(selectHospital?.config));
    } else {
      setConfig({});
    }
  }, [selectHospital]);

  /* 의료기관 소개 관리 */
  const introductionConfig = React.useMemo(() => {
    if(config && config?.introduction) {
      return config?.introduction
    } else {
      return {};
    }
  }, [config]);

  /* 의료기관 이미지 관리 */
  const introductionImages = React.useMemo(() => {
    if(config && config?.introduction && config?.introduction?.images) {
      return config?.introduction?.images;
    } else {
      return [];
    }
  }, [config]);
   
  /* 의료기관 로고 관리 */
  const logoImage = React.useMemo(() => {
    if(config && config?.introduction && config?.introduction?.logo) {
      return [config?.introduction?.logo]; // 단일 이미지를 배열로 반환
    } else {
      return [];
    }
  }, [config]);

  /* 병원 config 수정 수정 */
  const { mutate: updateHospitalConfig} = usePut([`updateHospitalConfig`,selectHospital?.id], [], 0, 
    (data) => onSuccess(data), 
    (error) => setMsg({visible: true, title:`항목 수정`,msg:`항목 수정에 실패했습니다`})
  );
  const onSuccess = (data) => {
    if(data?.success) {
      setMsg({visible: true,title:"소개 수정",msg:"소개 수정에 성공했습니다",isSuccess:true});
      queryClient.invalidateQueries({ queryKey: [`my-manage-hospital-list`] }); //요청 리스트 무효화하고 다시 조회
      queryClient.invalidateQueries({ queryKey: [`my-linked-hospital-list`] }); //요청 리스트 무효화하고 다시 조회 (선택 의료기관 결정 요소)
     } else {
      setMsg({visible: true,title:"소개 수정",msg:data?.message});
    }
  } 

  /* 텍스트 소개 컨텐츠 수정 */
  const updateContent = (data) => {
    const body = {
      ...selectHospital,
      config: 
      JSON.stringify(
        {
          ...config,
          introduction: {
            ...config?.introduction,
            content: data.content
          }
        }
      ),
    }
    updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospital?.id}`,body:body});
  }

  /* 병원 소개 이미지 수정 */
  const updateIntroImages = (images) => {
    const processedImages = images.map(img => ({
      name: img.name,
      url: img.url,
      size: img.size,
      type: img.type
    }));

    const body = {
      ...selectHospital,
      config: 
      JSON.stringify(
        {
          ...config,
          introduction: {
            ...config?.introduction,
            images: processedImages
          }
        }
      ),
    }
    updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospital?.id}`,body:body});
  }
  
  /* 병원 로고 이미지 수정 */
  const updateLogoImage = (images) => {
    if (images && images.length > 0) {
      const logoImage = {
        name: images[0].name,
        url: images[0].url,
        size: images[0].size,
        type: images[0].type
      };
      
      const body = {
        ...selectHospital,
        config: 
        JSON.stringify(
          {
            ...config,
            introduction: {
              ...config?.introduction,
              logo: logoImage
            }
          }
        ),
      }
      updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospital?.id}`,body:body});
    }
  }
  
  /* 진료 시간 업데이트 */
  const updateClinicHours = (hoursData) => {
    const body = {
      ...selectHospital,
      config: JSON.stringify({
        ...config,
        clinic_hours: hoursData
      }),
    };
    updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospital?.id}`, body:body});
  };
  
  /* 의료진 정보 업데이트 */
  const updateStaffProfiles = (staffData) => {
    const body = {
      ...selectHospital,
      config: JSON.stringify({
        ...config,
        staff_profiles: staffData
      }),
    };
    updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospital?.id}`, body:body});
  };
  
  /* 위치 정보 업데이트 */
  const updateLocation = (locationData) => {
    const body = {
      ...selectHospital,
      config: JSON.stringify({
        ...config,
        location: locationData
      }),
    };
    updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospital?.id}`, body:body});
  };
  
  /* 시설 정보 업데이트 */
  const updateFacilities = (facilitiesData) => {
    const body = {
      ...selectHospital,
      config: JSON.stringify({
        ...config,
        facilities: facilitiesData
      }),
    };
    updateHospitalConfig({url:`/v1/dentist/hospital/update/${selectHospital?.id}`, body:body});
  };

  return (
    <>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})} />
      
      <div className="hospital-intro-container">
        <div className="intro-header">
          <h3 className="intro-title">병원 소개 관리</h3>
          <p className="intro-description">
            병원 소개 페이지에 표시될 내용을 관리합니다.
            전문적이고 신뢰감을 주는 콘텐츠를 등록하여 환자들에게 병원을 효과적으로 소개하세요.
          </p>
        </div>
        
        <div className="section-container">
          <h3 className="section-header">기본 소개</h3>
          <div className="basic-info-container">
            <div className="images-row">
              <LogoUploader 
                logoImage={logoImage} 
                onUpdate={updateLogoImage} 
              />
              
              <HospitalImagesUploader 
                images={introductionImages} 
                onUpdate={updateIntroImages}
              />
            </div>

            <IntroContentEditor 
              data={introductionConfig} 
              onUpdate={updateContent}
            />
          </div>
        </div>

        <div className="section-container">
          <h3 className="section-header">진료 시간</h3>
          <ClinicHoursEditor 
            data={config} 
            onUpdate={updateClinicHours} 
          />
        </div>
        
        <div className="section-container">
          <h3 className="section-header">의료진 소개</h3>
          <StaffProfileEditor 
            data={config} 
            onUpdate={updateStaffProfiles} 
          />
        </div>
        
        <div className="section-container">
          <h3 className="section-header">위치 및 교통 정보</h3>
          <LocationMapEditor 
            data={config} 
            onUpdate={updateLocation} 
          />
        </div>
        
        <div className="section-container">
          <h3 className="section-header">시설 안내</h3>
          <FacilityInfoEditor 
            data={config} 
            onUpdate={updateFacilities} 
          />
        </div>
      </div>
      
      <style>
        {`
          .hospital-intro-container {
            padding: 10px;
            max-width: 100%;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          }
          
          .intro-header {
            margin-bottom: 20px;
            border-bottom: 1px solid #e6effd;
            padding-bottom: 16px;
          }
          
          .intro-title {
            font-size: 24px;
            font-weight: 600;
            color: #333;
            margin-bottom: 8px;
          }
          
          .intro-description {
            color: #666;
            font-size: 15px;
            line-height: 1.5;
          }
          
          .section-container {
            margin-bottom: 40px;
            background-color: #fff;
            border-radius: 12px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
            overflow: hidden;
            transition: all 0.3s ease;
          }
          
          .section-container:hover {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          }
          
          .section-header {
            background-color: #f0f7ff;
            color: #1976d2;
            padding: 16px 20px;
            margin: 0;
            font-size: 18px;
            font-weight: 600;
            border-left: 4px solid #1976d2;
          }
          
          .basic-info-container {
            display: flex;
            flex-direction: column;
            gap: 24px;
            padding: 20px;
          }
          
          .images-row {
            display: flex;
            gap: 24px;
            margin-bottom: 8px;
          }
          
          /* Responsive */
          @media (max-width: 992px) {
            .images-row {
              flex-direction: column;
            }
          }
          
          @media (max-width: 768px) {
            .hospital-intro-container {
              padding: 8px;
            }
            
            .section-header {
              padding: 12px 16px;
            }
            
            .basic-info-container {
              padding: 16px;
            }
          }
        `}
      </style>
    </>
  );
}