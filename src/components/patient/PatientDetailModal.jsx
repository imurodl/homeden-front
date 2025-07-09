import React from 'react';
import { Window } from '@progress/kendo-react-dialogs';
import { Button } from '@progress/kendo-react-buttons';
import { Card, CardHeader, CardTitle, CardBody } from '@progress/kendo-react-layout';

const PatientDetailModal = ({ patient, onClose }) => {
  if (!patient) return null;

  const InfoCard = ({ title, icon, children, bgColor = '#f8f9fa' }) => (
    <Card style={{ 
      marginBottom: '16px', 
      backgroundColor: bgColor, 
      border: '1px solid #dee2e6', 
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
      borderRadius: '8px'
    }}>
      <CardHeader style={{ 
        backgroundColor: 'white', 
        borderBottom: '1px solid #e9ecef',
        padding: '12px 16px'
      }}>
        <CardTitle style={{ 
          fontSize: '1rem', 
          fontWeight: '600', 
          color: '#2c3e50', 
          margin: '0',
          display: 'flex',
          alignItems: 'center'
        }}>
          <i className={`k-icon k-i-${icon}`} style={{ 
            marginRight: '8px', 
            color: '#3498db', 
            fontSize: '1rem' 
          }}></i>
          {title}
        </CardTitle>
      </CardHeader>
      <CardBody style={{ padding: '16px' }}>
        {children}
      </CardBody>
    </Card>
  );

  const InfoItem = ({ label, value, icon }) => (
    <div className="mb-3 d-flex align-items-start">
      <div style={{ 
        minWidth: '120px', 
        fontSize: '0.9rem', 
        color: '#6c757d', 
        fontWeight: '500',
        display: 'flex',
        alignItems: 'center'
      }}>
        {icon && <i className={`k-icon k-i-${icon}`} style={{ marginRight: '6px', fontSize: '0.8rem' }}></i>}
        {label}:
      </div>
      <div style={{ 
        fontSize: '0.95rem', 
        color: '#2c3e50',
        fontWeight: '400',
        flex: 1
      }}>
        {value || '-'}
      </div>
    </div>
  );

  return (
    <Window
      title={`${patient.chartNumber} ${patient.name} 환자 정보`}
      onClose={onClose}
      width={900}
      height={700}
      modal={true}
      style={{
        borderRadius: '12px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
      }}
    >
      <div style={{ 
        padding: '24px',
        backgroundColor: '#f8f9fa',
        minHeight: '100%'
      }}>
        {/* 환자 헤더 정보 */}
        <Card style={{ 
          marginBottom: '20px', 
          backgroundColor: 'white',
          border: '1px solid #dee2e6',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          borderRadius: '8px'
        }}>
          <CardBody style={{ 
            padding: '20px',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px'
          }}>
            <div className="d-flex align-items-center">
              <div>
                <h3 style={{ 
                  fontSize: '1.5rem', 
                  fontWeight: 'bold', 
                  margin: '0 0 8px 0',
                  color: '#2c3e50',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  <i className="k-icon k-i-user" style={{ 
                    marginRight: '10px', 
                    color: '#3498db',
                    fontSize: '1.3rem'
                  }}></i>
                  {patient.name}
                </h3>
                <div style={{ 
                  fontSize: '1rem', 
                  color: '#6c757d',
                  fontWeight: '500'
                }}>
                  차트번호: {patient.chartNumber} • {patient.gender} • {patient.age}세
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        <div className="row">
          <div className="col-md-6">
            {/* 기본 정보 */}
            <InfoCard title="기본 정보" icon="user">
              <InfoItem label="환자명" value={patient.name} icon="user" />
              <InfoItem label="차트번호" value={patient.chartNumber} icon="barcode" />
              <InfoItem label="연령" value={`${patient.age}세`} icon="clock" />
              <InfoItem label="생년월일" value={patient.birthday} icon="calendar" />
              <InfoItem label="성별" value={patient.gender} icon="gender" />
              <InfoItem label="전화번호" value={patient.phone} icon="phone" />
              <InfoItem label="주소" value={patient.address} icon="marker-pin" />
            </InfoCard>

            {/* 내원 정보 */}
            <InfoCard title="내원 정보" icon="calendar-date">
              <InfoItem label="최초내원일" value={patient.firstVisitDate} icon="calendar-date" />
              <InfoItem label="최근내원일" value={patient.recentVisitDate} icon="calendar" />
              <InfoItem label="최근진료내용" value={patient.lastTreatment} icon="stethoscope" />
              <InfoItem label="예약일" value={patient.nextAppointment} icon="calendar-clock" />
              <InfoItem label="리콜 설정" value={patient.hasNextRecall ? '설정됨' : '설정 안됨'} icon="bell" />
              <div style={{ fontSize: '0.8rem', color: '#e74c3c', fontStyle: 'italic' }}>
                * 리콜일 정보는 백엔드에서 제공되지 않음
              </div>
            </InfoCard>
          </div>
          
          <div className="col-md-6">
            {/* 분류 정보 */}
            <InfoCard title="분류 정보" icon="tag">
              <InfoItem label="환자유형" value={patient.patientType} icon="tag" />
              <InfoItem label="환자유형2" value={patient.patientType2} icon="tag" />
              <InfoItem label="내원경로" value={patient.visitPath} icon="arrow-right" />
              <InfoItem label="담당의" value={patient.doctor} icon="user-md" />
              <InfoItem label="담당위생사" value={patient.dentalhygienist} icon="user" />
              <InfoItem label="보험종류" value={patient.insuranceType} icon="credit-card" />
              <InfoItem label="VIP 여부" value={patient.isVIP ? 'VIP 환자' : '일반 환자'} icon="star" />
            </InfoCard>

            {/* 추가 정보 */}
            <InfoCard title="추가 정보" icon="info-circle">
              <InfoItem label="메디컬얼럿" value="백엔드에서 제공되지 않음" icon="warning" />
              <InfoItem label="환자태그" value={patient.patientTags} icon="tag" />
              <InfoItem label="자동리콜" value={patient.hasNextRecall ? '설정됨' : '설정 안됨'} icon="bell" />
              <InfoItem 
                label="개인정보동의" 
                value={patient.privacyConsent ? '동의' : '비동의'} 
                icon={patient.privacyConsent ? 'check' : 'close'} 
              />
              <InfoItem 
                label="SMS동의" 
                value={patient.smsConsent ? '동의' : '비동의'} 
                icon={patient.smsConsent ? 'check' : 'close'} 
              />
            </InfoCard>
          </div>
        </div>

        <div className="text-end mt-4">
          <Button
            themeColor="primary"
            onClick={onClose}
            style={{
              backgroundColor: '#3498db',
              borderColor: '#2980b9',
              padding: '8px 24px',
              fontSize: '0.95rem',
              fontWeight: '500'
            }}
          >
            <i className="k-icon k-i-close" style={{ marginRight: '6px' }}></i>
            닫기
          </Button>
        </div>
      </div>
    </Window>
  );
};

export default PatientDetailModal; 