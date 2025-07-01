import React, { useState, useEffect } from 'react';
import { Dialog } from '@progress/kendo-react-dialogs';
import { Button } from '@progress/kendo-react-buttons';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { HiUserGroup } from 'react-icons/hi2';
import { FaHandsClapping } from 'react-icons/fa6';
import { useGet, getFormatDate } from 'libs';

export const StaffIntroModal = ({ isOpen, onClose, hospitalId, patientName }) => {
  const [selectedDoctorIndex, setSelectedDoctorIndex] = useState(0);
  const [selectedStaffIndex, setSelectedStaffIndex] = useState(0);

  // 의료진 정보 조회
  const { data: staffData, isLoading } = useGet(
    `/v1/member/staff/${hospitalId}`,
    [`getStaffProfiles`, hospitalId],
    0,
    isOpen && !!hospitalId,
    false
  );

  // 의료진 데이터 정렬 및 분류
  const categorizeStaff = (staffList) => {
    if (!staffList || !Array.isArray(staffList)) return { doctors: [], staff: [] };

    const doctors = staffList.filter(
      (person) => person.position === '대표원장' || person.position === '원장'
    );
    const staff = staffList.filter(
      (person) => person.position !== '대표원장' && person.position !== '원장'
    );

    // 직책 순서대로 정렬
    const positionOrder = ['대표원장', '원장', '치과위생사', '간호사', '코디네이터', '행정직원'];
    
    doctors.sort((a, b) => {
      return positionOrder.indexOf(a.position) - positionOrder.indexOf(b.position);
    });
    
    staff.sort((a, b) => {
      return positionOrder.indexOf(a.position) - positionOrder.indexOf(b.position);
    });

    return { doctors, staff };
  };

  const { doctors, staff } = categorizeStaff(staffData?.data);

  // 모달이 열릴 때마다 인덱스 초기화
  useEffect(() => {
    if (isOpen) {
      setSelectedDoctorIndex(0);
      setSelectedStaffIndex(0);
    }
  }, [isOpen]);

  // 기본 프로필 이미지 URL
  const getDefaultProfileImage = (position) => {
    if (position === '대표원장' || position === '원장') {
      return `${process.env.PUBLIC_URL}/front_resource/svg-icons/dentist_avatar.svg`;
    }
    return `${process.env.PUBLIC_URL}/front_resource/svg-icons/staff_avatar.svg`;
  };

  // 변경 버튼 핸들러
  const handleDoctorChange = () => {
    if (doctors.length > 1) {
      setSelectedDoctorIndex((prevIndex) => (prevIndex + 1) % doctors.length);
    }
  };

  const handleStaffChange = () => {
    if (staff.length > 1) {
      setSelectedStaffIndex((prevIndex) => (prevIndex + 1) % staff.length);
    }
  };

  // 소개 문구에서 첫 줄(모토) 추출
  const getMottoFromIntroduction = (introduction) => {
    if (!introduction) return '';
    const lines = introduction.split('\n');
    return lines[0].trim();
  };

  // 소개 문구에서 나머지 내용 추출
  const getRemainingIntroduction = (introduction) => {
    if (!introduction) return '';
    const lines = introduction.split('\n');
    // 첫 줄 이후의 내용들을 합침 (빈 줄 제거)
    const remainingLines = lines.slice(1).filter(line => line.trim() !== '');
    return remainingLines.join('\n').trim();
  };

  if (!isOpen) return null;

  const currentDoctor = doctors[selectedDoctorIndex];
  const currentStaff = staff[selectedStaffIndex];
  const today = getFormatDate(new Date(), 'yyyy년 MM월 dd일');

  return (
    <Dialog
      title=""
      onClose={onClose}
      width="90vw"
      height="85vh"
      className="staff-intro-modal"
    >
      <div className="modal-content">
        {/* 닫기 버튼 */}
        <button className="close-button" onClick={onClose}>
          ✕
        </button>
        
        {/* 헤더 섹션 */}
        <div className="modal-header">
          <h1 className="header-title">
            <HiUserGroup className="header-icon team-icon" />
            <span>{patientName || '고객'}님과 오늘 함께할 진료팀을 소개합니다</span>
            <FaHandsClapping className="header-icon hand-icon" />
          </h1>
          <p className="header-subtitle">
            진료팀 소개 | {today}
          </p>
         
        </div>

        {isLoading ? (
          <div className="loading-container">
            <span>의료진 정보를 불러오는 중...</span>
          </div>
        ) : (
          <div className="staff-container">
            {/* 의료진 섹션 (65%) */}
            <div className="doctor-section">
              <div className="staff-card doctor-card">
                {currentDoctor ? (
                  <>
                    <div className="doctor-photo-section">
                      <img 
                        className="doctor-photo"
                        src={currentDoctor.profile_image_url || getDefaultProfileImage(currentDoctor.position)} 
                        alt={currentDoctor.name}
                        onError={(e) => {
                          e.target.src = getDefaultProfileImage(currentDoctor.position);
                        }}
                      />
                      <div className="doctor-gradient-overlay"></div>
                    </div>
                    <div className="staff-details">
                      <h2 className="staff-name">{currentDoctor.name} {currentDoctor.position}</h2>
                      {currentDoctor.specialty && (
                        <p className="staff-specialty">{currentDoctor.specialty}</p>
                      )}
                      {currentDoctor.introduction && (
                        <div className="staff-introduction-wrapper">
                          <div className="motto-container">
                            <p className="staff-motto">{getMottoFromIntroduction(currentDoctor.introduction)}</p>
                          </div>
                          {getRemainingIntroduction(currentDoctor.introduction) && (
                            <p className="staff-introduction">{getRemainingIntroduction(currentDoctor.introduction)}</p>
                          )}
                        </div>
                      )}
                      {currentDoctor.education && (
                        <div className="staff-education">
                          <h4>학력 및 경력</h4>
                          <p>{currentDoctor.education}</p>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="no-staff-message">등록된 의료진이 없습니다.</p>
                )}
                {doctors.length > 1 && (
                  <Button 
                    className="change-button"
                    onClick={handleDoctorChange}
                  >
                    변경
                  </Button>
                )}
              </div>
            </div>

            {/* 직원 섹션 (35%) */}
            <div className="staff-section">
              <div className="staff-card staff-member-card">
                {currentStaff ? (
                  <>
                    <div className="staff-member-photo-section">
                      <img 
                        className="staff-member-photo"
                        src={currentStaff.profile_image_url || getDefaultProfileImage(currentStaff.position)} 
                        alt={currentStaff.name}
                        onError={(e) => {
                          e.target.src = getDefaultProfileImage(currentStaff.position);
                        }}
                      />
                      <div className="photo-gradient-overlay"></div>
                    </div>
                    <div className="staff-member-details">
                      <h3 className="staff-member-name">{currentStaff.name} {currentStaff.position}</h3>
                      {currentStaff.introduction && (
                        <div className="staff-member-introduction-wrapper">
                          <div className="motto-container">
                            <p className="staff-member-motto">{getMottoFromIntroduction(currentStaff.introduction)}</p>
                          </div>
                          {getRemainingIntroduction(currentStaff.introduction) && (
                            <p className="staff-member-introduction">{getRemainingIntroduction(currentStaff.introduction)}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="no-staff-message">등록된 직원이 없습니다.</p>
                )}
                {staff.length > 1 && (
                  <div className="staff-controls">
                    <DropDownList
                      className="staff-dropdown"
                      data={staff}
                      textField="name"
                      dataItemKey="id"
                      value={currentStaff}
                      onChange={(e) => {
                        const index = staff.findIndex(s => s.id === e.value.id);
                        if (index !== -1) {
                          setSelectedStaffIndex(index);
                        }
                      }}
                      itemRender={(li, itemProps) => {
                        const item = itemProps.dataItem;
                        return React.cloneElement(li, li.props, (
                          <span>
                            {item.name} <span style={{color: '#64748b', fontSize: '13px'}}>({item.position})</span>
                          </span>
                        ));
                      }}
                    />
                    <Button 
                      className="change-button"
                      onClick={handleStaffChange}
                    >
                      변경
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .staff-intro-modal {
          z-index: 10002;
        }

        .staff-intro-modal .k-dialog {
          display: flex;
          flex-direction: column;
          max-height: 85vh;
          border-radius: 16px;
          overflow: hidden;
        }

        .staff-intro-modal .k-dialog-titlebar {
          display: none;
        }

        .staff-intro-modal .k-dialog-content {
          padding: 0;
          overflow: hidden;
          flex: 1;
        }

        .modal-content {
          height: 100%;
          display: flex;
          flex-direction: column;
          background: linear-gradient(135deg, #f0f4f8 0%, #e2e8f0 100%);
          position: relative;
        }

        /* 닫기 버튼 */
        .close-button {
          position: absolute;
          top: 20px;
          right: 20px;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: white;
          border: none;
          font-size: 20px;
          color: #64748b;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          transition: all 0.2s ease;
          z-index: 10;
        }

        .close-button:hover {
          background: #f1f5f9;
          color: #1e293b;
          transform: scale(1.1);
        }

        /* 헤더 섹션 */
        .modal-header {
          padding: 30px 80px 30px 40px;
          text-align: center;
          background: white;
          border-bottom: 1px solid #e2e8f0;
          position: relative;
        }

        .header-title {
          font-size: 28px;
          font-weight: 700;
          color: #1e293b;
          margin: 0 0 8px 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }

        .header-icon {
          width: 36px;
          height: 36px;
          font-size: 36px;
        }

        .team-icon {
          color: #3b82f6;
          animation: fadeIn 0.6s ease-in-out;
        }

        .hand-icon {
          color: #f59e0b;
          animation: clap 1s ease-in-out infinite;
        }

        @keyframes fadeIn {
          0% { opacity: 0; transform: scale(0.8); }
          100% { opacity: 1; transform: scale(1); }
        }

        @keyframes clap {
          0%, 100% { transform: scale(1) rotate(0deg); }
          25% { transform: scale(1.1) rotate(-5deg); }
          75% { transform: scale(1.1) rotate(5deg); }
        }

        .header-subtitle {
          font-size: 14px;
          color: #64748b;
          margin: 0 0 16px 0;
          padding-right: 60px;
        }

        .header-message {
          font-size: 18px;
          color: #475569;
          margin: 0;
          font-weight: 500;
        }

        /* 로딩 */
        .loading-container {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          color: #64748b;
        }

        /* 메인 컨테이너 */
        .staff-container {
          flex: 1;
          display: flex;
          padding: 30px;
          gap: 30px;
          overflow: hidden;
          min-height: 0;
        }

        /* 의료진 섹션 (65%) */
        .doctor-section {
          flex: 6.5;
          display: flex;
        }

        /* 직원 섹션 (35%) */
        .staff-section {
          flex: 3.5;
          display: flex;
        }

        /* 공통 카드 스타일 */
        .staff-card {
          width: 100%;
          height: 100%;
          background: white;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
          position: relative;
          overflow-y: auto;
          overflow-x: hidden;
        }
        
        /* 스크롤바 스타일링 */
        .staff-card::-webkit-scrollbar {
          width: 8px;
        }
        
        .staff-card::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 4px;
        }
        
        .staff-card::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }
        
        .staff-card::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }

        /* 의료진 카드 */
        .doctor-card {
          display: flex;
          padding: 0;
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.03) 0%, rgba(147, 51, 234, 0.03) 100%);
          overflow: hidden;
        }

        .doctor-photo-section {
          position: relative;
          width: 50%;
          height: 100%;
          overflow: hidden;
        }

        .doctor-photo {
          width: 100%;
          height: 100%;
          object-fit: cover;
          image-rendering: -webkit-optimize-contrast;
          image-rendering: crisp-edges;
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
          transform: translateZ(0);
        }

        .doctor-gradient-overlay {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(to right, transparent 0%, transparent 60%, rgba(255, 255, 255, 0.4) 80%, rgba(255, 255, 255, 0.9) 95%, white 100%);
          pointer-events: none;
        }

        .staff-details {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          gap: 20px;
          padding: 30px 40px;
          overflow: visible;
          position: relative;
          min-height: 0;
        }

        .staff-name {
          font-size: 36px;
          font-weight: 800;
          color: #1e293b;
          margin: 0;
          line-height: 1.2;
          flex-shrink: 0;
        }

        .staff-specialty {
          font-size: 20px;
          color: #3b82f6;
          margin: 0;
          font-weight: 600;
          flex-shrink: 0;
        }

        .staff-introduction-wrapper {
          display: flex;
          flex-direction: column;
          gap: 16px;
          flex-shrink: 0;
        }

        .motto-container {
          position: relative;
          padding-left: 10px;
        }

        .staff-motto {
          font-size: 18px;
          font-weight: 800;
          color: #1e40af;
          line-height: 1.4;
          margin: 0;
          padding: 14px 18px;
          background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
          border-left: 6px solid #3b82f6;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
          position: relative;
          font-style: italic;
        }

        .staff-motto::before {
          content: '"';
          position: absolute;
          top: 10px;
          left: 20px;
          font-size: 40px;
          color: #3b82f6;
          opacity: 0.3;
          font-weight: 900;
        }

        .staff-introduction {
          font-size: 16px;
          color: #475569;
          line-height: 1.8;
          margin: 0;
          white-space: pre-line;
        }

        .staff-education {
          margin-top: auto;
          padding: 20px;
          background: rgba(241, 245, 249, 0.8);
          border-radius: 12px;
          border-left: 4px solid #3b82f6;
          flex-shrink: 0;
          overflow: visible;
          max-height: none;
        }

        .staff-education h4 {
          font-size: 16px;
          font-weight: 700;
          color: #334155;
          margin: 0 0 12px 0;
        }

        .staff-education p {
          font-size: 14px;
          color: #64748b;
          line-height: 1.7;
          margin: 0;
          white-space: pre-line;
          overflow: visible;
          display: block;
        }

        /* 직원 카드 */
        .staff-member-card {
          display: flex;
          flex-direction: column;
          padding: 0;
          background: linear-gradient(135deg, rgba(139, 92, 246, 0.03) 0%, rgba(236, 72, 153, 0.03) 100%);
          overflow: hidden;
        }

        .staff-member-photo-section {
          position: relative;
          height: 50%;
          width: 100%;
          overflow: hidden;
        }

        .staff-member-photo {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top center;
          image-rendering: -webkit-optimize-contrast;
          image-rendering: crisp-edges;
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
          transform: translateZ(0);
        }

        .photo-gradient-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 40%;
          background: linear-gradient(to bottom, transparent 0%, transparent 20%, rgba(255, 255, 255, 0.6) 60%, rgba(255, 255, 255, 0.95) 90%, white 100%);
          pointer-events: none;
        }

        .staff-member-details {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          align-items: flex-start;
          text-align: left;
          width: 100%;
          padding: 20px 30px 30px;
          gap: 16px;
        }

        .staff-member-name {
          font-size: 26px;
          font-weight: 700;
          color: #1e293b;
          margin: 0;
        }

        .staff-member-introduction-wrapper {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
          flex: 1;
        }

        .staff-member-motto {
          font-size: 18px;
          font-weight: 800;
          color: #9333ea;
          line-height: 1.4;
          margin: 0;
          padding: 14px 18px;
          background: linear-gradient(135deg, #fae8ff 0%, #f3e8ff 100%);
          border-left: 5px solid #a855f7;
          border-radius: 10px;
          box-shadow: 0 4px 12px rgba(168, 85, 247, 0.15);
          position: relative;
          font-style: italic;
        }

        .staff-member-motto::before {
          content: '"';
          position: absolute;
          top: 8px;
          left: 16px;
          font-size: 32px;
          color: #a855f7;
          opacity: 0.3;
          font-weight: 900;
        }

        .staff-member-introduction {
          font-size: 16px;
          color: #475569;
          line-height: 1.7;
          margin: 0;
          white-space: pre-line;
        }

        /* 변경 버튼 */
        .change-button {
          position: absolute;
          bottom: 20px;
          right: 20px;
          padding: 8px 20px;
          font-size: 14px;
          font-weight: 600;
          color: white;
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        .change-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
        }

        /* 직원 컨트롤 */
        .staff-controls {
          position: absolute;
          bottom: 20px;
          right: 20px;
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .staff-dropdown {
          width: 200px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 8px 12px;
          font-size: 14px;
          font-weight: 500;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .staff-dropdown:hover {
          border-color: #a855f7;
        }

        .staff-dropdown.k-state-focused {
          border-color: #a855f7;
          box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1);
        }

        .staff-controls .change-button {
          position: static;
        }

        .no-staff-message {
          text-align: center;
          color: #94a3b8;
          font-size: 16px;
          padding: 40px;
          margin: auto;
        }

        /* 작은 화면을 위한 스크롤 개선 */
        @media (max-height: 800px) {
          .staff-container {
            padding: 20px;
            gap: 20px;
          }
          
          .staff-details {
            padding: 20px 30px;
            gap: 16px;
          }
          
          .staff-education {
            padding: 16px;
          }
          
          .staff-motto {
            font-size: 16px;
            padding: 12px 16px;
          }
          
          .staff-name {
            font-size: 32px;
          }
        }
        
        /* 반응형 디자인 */
        @media (max-width: 1400px) {
          .staff-details {
            padding: 25px 35px;
          }

          .staff-name {
            font-size: 32px;
          }

          .staff-photo-wrapper {
            width: 45%;
          }
        }

        @media (max-width: 1200px) {
          .staff-container {
            flex-direction: column;
            gap: 30px;
            padding: 30px;
          }

          .doctor-section,
          .staff-section {
            flex: 1;
          }

          .doctor-card {
            flex-direction: column;
            text-align: center;
            padding: 40px;
            gap: 30px;
          }

          .staff-photo-wrapper {
            width: 100%;
            max-width: 300px;
            margin: 0 auto;
          }

          .staff-details {
            align-items: center;
          }

          .staff-education {
            text-align: left;
            max-width: 600px;
          }
        }

        @media (max-width: 768px) {
          .modal-header {
            padding: 20px;
          }

          .header-title {
            font-size: 20px;
          }

          .header-message {
            font-size: 16px;
          }

          .staff-container {
            padding: 20px;
            gap: 20px;
          }

          .doctor-card,
          .staff-member-card {
            padding: 30px 20px;
          }

          .staff-name {
            font-size: 24px;
          }

          .staff-member-name {
            font-size: 20px;
          }

          .staff-intro-modal {
            width: 100vw !important;
            height: 100vh !important;
            margin: 0 !important;
          }
        }
      `}</style>
    </Dialog>
  );
};