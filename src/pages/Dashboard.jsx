/**
 * Dashboard
 *-------------------------------------------------------------------------------------------
 * Dashboard 페이지
 * 
 *-------------------------------------------------------------------------------------------
 */
import React, { useState, useEffect } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody
} from "@progress/kendo-react-layout";
import { MessageDialog } from 'components/common/MessageDialog';
import { useLoginInfoStore,useSelectHospitalStore,useSelectHospitalIdStore,FullLoading,useMyProfileStore } from 'libs';
import { Button } from '@progress/kendo-react-buttons';
import { useNavigate } from 'react-router-dom';
import { FaUserEdit, FaTooth, FaLaptopMedical, FaChartBar, FaChartPie, FaChartLine } from 'react-icons/fa';
import { getQuestionnaireAnswers } from 'libs/apis/api';
import { useGet } from 'libs';
import dashboardImage from 'assets/dashboard_image.png';



export const Dashboard = () => {
  const {loginInfo} = useLoginInfoStore();            		                    //로그인정보
  const {myProfileInfo} = useMyProfileStore();                                //내 프로필 정보
  const {selectHospital} = useSelectHospitalStore();	                        //선택 작업 의료기관
  const {selectHospitalId} = useSelectHospitalIdStore();                      //선택 작업 의료기관 ID
  const [msg, setMsg] = React.useState({visible:false});
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [patients, setPatients] = useState([]);
  
  // 프로필 정보 확인
  console.log('myProfileInfo:', myProfileInfo);
  
  // 치아상담 데이터 조회
  const { data: checkup2Data } = useGet(
    `/v1/member/checkup-report2/list/${selectHospitalId}`,
    [`Checkup2ReportList`, selectHospitalId],
    0,
    !!selectHospitalId,
    false
  );
  
  // 스마트검진 데이터 조회
  const { data: checkup3Data } = useGet(
    `/v1/dentist/checkup3-report/report-list-summary1/${selectHospitalId}`,
    [`getcheckup3ReportSummary`, selectHospitalId],
    0,
    !!selectHospitalId,
    false
  );

  // 문진접수 데이터 가져오기
  useEffect(() => {
    const loadPatients = async () => {
      if (!selectHospitalId) return;
      
      setIsLoading(true);
      try {
        const response = await getQuestionnaireAnswers(selectHospitalId);
        if (response?.code === '0000' && response?.data) {
          // ConsultReceive와 동일한 데이터 변환 로직 적용
          const transformedData = response.data.map(patient => ({
            id: patient.id,
            name: patient.name,
            phone_number: patient.phoneNumber,
            gender: patient.gender === 1 ? '남성' : '여성',
            birth_date: new Date(patient.birthday),
            status: patient.consultStatus ? '3' : '2', // 상담연결: 3, 작성완료: 2
            created_at: new Date(patient.created),
            consultant: patient.consultantName,
            has_consultation: !!patient.consultantId,
            consultation_id: patient.consultantId,
          }));
          
          setPatients(transformedData);
        }
      } catch (error) {
        console.error('Error loading patients:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPatients();
  }, [selectHospitalId]);

  // 치아상담 데이터 처리
  const checkup2ProcessedData = React.useMemo(() => {
    if (!checkup2Data?.success || checkup2Data?.code !== "0000" || !checkup2Data?.data) {
      return [];
    }
    return checkup2Data.data;
  }, [checkup2Data]);

  // 스마트검진 데이터 처리
  const checkup3ProcessedData = React.useMemo(() => {
    if (!checkup3Data?.success || !checkup3Data?.data) {
      return [];
    }
    // 데이터 구조 확인을 위한 로그
    if (checkup3Data.data.length > 0) {
      console.log('Checkup3 data sample:', checkup3Data.data[0]);
      console.log('Available fields:', Object.keys(checkup3Data.data[0]));
    }
    return checkup3Data.data;
  }, [checkup3Data]);

  // 통계 데이터 계산
  const stats = React.useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // 치아상담 통계 계산
    const todayCheckup2 = checkup2ProcessedData.filter(item => {
      const created = new Date(item.created);
      return created >= today && created < tomorrow;
    }).length;
    
    const waitingCheckup2 = checkup2ProcessedData.filter(item => item.status === 0).length;
    
    // 스마트검진 통계 계산
    const todayCheckup3 = checkup3ProcessedData.filter(item => {
      const created = new Date(item.created);
      return created >= today && created < tomorrow;
    }).length;
    
    // 상담예정: checkup_status === 2 && consultant_status < 2
    const consultScheduled = checkup3ProcessedData.filter(item => 
      item.checkup_status === 2 && item.consultant_status < 2
    ).length;
    
    return {
      todayRegistered: patients.filter(p => {
        const createdDate = new Date(p.created_at);
        return createdDate >= today && createdDate < tomorrow;
      }).length,
      consultWaiting: patients.filter(p => p.status === '2' && !p.has_consultation).length,
      todayReceived: todayCheckup2,        // 치아상담 - 오늘접수
      answerWaiting: waitingCheckup2,      // 치아상담 - 답변대기
      todayCheckups: todayCheckup3,        // 스마트검진 - 오늘검진
      consultScheduled: consultScheduled   // 스마트검진 - 상담예정
    };
  }, [patients, checkup2ProcessedData, checkup3ProcessedData]);

  // 최근 활동 데이터 (API에서 가져올 데이터)
  const recentActivities = [];

  // 스마트 검진 통계 계산
  const checkup3Statistics = React.useMemo(() => {
    if (!checkup3ProcessedData.length) {
      return {
        totalDiagnosisPrice: 0,
        totalFinalPrice: 0,
        averageDiagnosisPrice: 0,
        averageFinalPrice: 0,
        agreeStatusCounts: { 0: 0, 1: 0, 2: 0 },
        agreeStatusAmounts: { 
          0: { count: 0, totalAmount: 0, avgAmount: 0 }, 
          1: { count: 0, totalAmount: 0, avgAmount: 0 }, 
          2: { count: 0, totalAmount: 0, avgAmount: 0 } 
        },
        consultantStats: {},
        doctorStats: {},
        monthlyTrend: []
      };
    }

    // 현재 월의 시작과 끝 날짜 계산
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // 현재 월의 데이터만 필터링
    const currentMonthData = checkup3ProcessedData.filter(item => {
      const itemDate = new Date(item.created || item.createdAt || item.created_at);
      return itemDate >= currentMonthStart && itemDate <= currentMonthEnd;
    });

    // 필터링된 데이터가 없으면 초기값 반환
    if (!currentMonthData.length) {
      return {
        totalDiagnosisPrice: 0,
        totalFinalPrice: 0,
        averageDiagnosisPrice: 0,
        averageFinalPrice: 0,
        agreeStatusCounts: { 0: 0, 1: 0, 2: 0 },
        agreeStatusAmounts: { 
          0: { count: 0, totalAmount: 0, avgAmount: 0 }, 
          1: { count: 0, totalAmount: 0, avgAmount: 0 }, 
          2: { count: 0, totalAmount: 0, avgAmount: 0 } 
        },
        consultantStats: {},
        doctorStats: {},
        monthlyTrend: []
      };
    }

    // 총 진단금액 및 최종비용
    const totalDiagnosisPrice = currentMonthData.reduce((sum, item) => 
      sum + (item.treatment_plan_total_price || 0), 0
    );
    const totalFinalPrice = currentMonthData.reduce((sum, item) => 
      sum + (item.treatment_plan_final_price || 0), 0
    );

    // 평균 계산
    const averageDiagnosisPrice = Math.round(totalDiagnosisPrice / currentMonthData.length);
    const averageFinalPrice = Math.round(totalFinalPrice / currentMonthData.length);

    // 상담동의 상태별 통계 (0:미동의, 1:부분동의, 2:전체동의)
    const agreeStatusCounts = currentMonthData.reduce((acc, item) => {
      const status = item.agree_status || 0;
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, { 0: 0, 1: 0, 2: 0 });

    // 상담동의 상태별 금액 통계
    const agreeStatusAmounts = currentMonthData.reduce((acc, item) => {
      const status = item.agree_status || 0;
      if (!acc[status]) {
        acc[status] = {
          count: 0,
          totalAmount: 0,
          avgAmount: 0
        };
      }
      acc[status].count += 1;
      acc[status].totalAmount += item.treatment_plan_price || 0;
      return acc;
    }, { 0: { count: 0, totalAmount: 0, avgAmount: 0 }, 
         1: { count: 0, totalAmount: 0, avgAmount: 0 }, 
         2: { count: 0, totalAmount: 0, avgAmount: 0 } });
    
    // 평균 계산
    Object.keys(agreeStatusAmounts).forEach(status => {
      if (agreeStatusAmounts[status].count > 0) {
        agreeStatusAmounts[status].avgAmount = 
          Math.round(agreeStatusAmounts[status].totalAmount / agreeStatusAmounts[status].count);
      }
    });

    // 상담사별 통계
    const consultantStats = currentMonthData.reduce((acc, item) => {
      // 상담사 이름 확인 (consultant_name 또는 consultantName)
      const consultantName = item.consultant_name || item.consultantName || item.consultant;
      if (consultantName) {
        if (!acc[consultantName]) {
          acc[consultantName] = {
            count: 0,
            totalPrice: 0,
            agreeCount: 0
          };
        }
        acc[consultantName].count += 1;
        acc[consultantName].totalPrice += item.treatment_plan_price || 0;
        if (item.agree_status === 2) {
          acc[consultantName].agreeCount += 1;
        }
      }
      return acc;
    }, {});

    // 진단원장별 통계
    const doctorStats = currentMonthData.reduce((acc, item) => {
      // 진단원장 이름 확인 (dentist_name 또는 dentistName)
      const dentistName = item.dentist_name || item.dentistName || item.dentist;
      if (dentistName) {
        if (!acc[dentistName]) {
          acc[dentistName] = {
            count: 0,
            totalDiagnosisPrice: 0,
            avgDiagnosisPrice: 0
          };
        }
        acc[dentistName].count += 1;
        acc[dentistName].totalDiagnosisPrice += item.treatment_plan_total_price || 0;
      }
      return acc;
    }, {});

    // 평균 계산
    Object.keys(doctorStats).forEach(doctor => {
      doctorStats[doctor].avgDiagnosisPrice = 
        Math.round(doctorStats[doctor].totalDiagnosisPrice / doctorStats[doctor].count);
    });

    return {
      totalDiagnosisPrice,
      totalFinalPrice,
      averageDiagnosisPrice,
      averageFinalPrice,
      agreeStatusCounts,
      agreeStatusAmounts,
      consultantStats,
      doctorStats,
      totalCount: currentMonthData.length
    };
  }, [checkup3ProcessedData]);

  const menuCards = [
    {
      title: '문진접수',
      description: '환자의 기본 정보와 주요 증상을 접수하고 관리합니다',
      icon: <FaUserEdit size={40} />,
      color: '#3498db',
      bgColor: '#e3f2fd',
      route: '/main/consultReceive',
      stats: [
        { label: '오늘 등록', count: stats.todayRegistered },
        { label: '상담대기', count: stats.consultWaiting }
      ]
    },
    {
      title: '치아상담', 
      description: '환자의 치아 상태를 진단하고 치료 계획을 수립합니다',
      icon: <FaTooth size={40} />,
      color: '#2ecc71',
      bgColor: '#e8f5e9',
      route: '/main/onlinecheckup',
      stats: [
        { label: '오늘접수', count: stats.todayReceived },
        { label: '답변대기', count: stats.answerWaiting }
      ]
    },
    {
      title: '스마트 검진',
      description: 'AI 기반 스마트 진단으로 정확한 검진을 수행합니다',
      icon: <FaLaptopMedical size={40} />,
      color: '#9b59b6',
      bgColor: '#f3e5f5',
      route: '/main/inhospitalcheckup',
      stats: [
        { label: '오늘검진', count: stats.todayCheckups },
        { label: '상담예정', count: stats.consultScheduled }
      ]
    }
  ];

  const handleCardClick = (route) => {
    navigate(route);
  };

  if (isLoading) {
    return <FullLoading />;
  }

  return  (
    <div style={{ backgroundColor: '#f5f6fa', minHeight: '100vh', padding: '20px' }}>
      <MessageDialog msg={msg} setMsg={setMsg} onOk={()=>setMsg({visible: false})}/>
      
      {/* 헤더 배너 */}
      <div className="dashboard-banner" style={{
        background: 'linear-gradient(135deg, #20b2aa 0%, #48d1cc 100%)',
        borderRadius: '20px',
        padding: '60px',
        marginBottom: '30px',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: '350px'
      }}>
        <div style={{ position: 'relative', zIndex: 1, flex: 1, maxWidth: '50%' }}>
          <h1 style={{ fontSize: '3rem', marginBottom: '15px', fontWeight: 'bold' }}>
            안녕하세요, {myProfileInfo?.name || myProfileInfo?.userName || ''}님!
          </h1>
          <p style={{ fontSize: '1.5rem', opacity: 0.9, lineHeight: 1.6 }}>
            {selectHospital?.name} 대시보드에 오신 것을 환영합니다
          </p>
        </div>
        <div style={{
          position: 'absolute',
          right: '50%',
          top: '50%',
          transform: 'translate(100%, -50%)',
          zIndex: 1
        }}>
          <img 
            src={dashboardImage} 
            alt="Dashboard" 
            style={{
              height: '320px',
              width: 'auto',
              objectFit: 'contain',
              filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.15))',
              opacity: 0.95
            }}
          />
        </div>
        <div style={{
          position: 'absolute',
          right: '-100px',
          top: '-100px',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.1)'
        }} />
      </div>


      {/* 메인 메뉴 카드 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        {menuCards.map((card, index) => (
          <Card
            key={index}
            className="menu-card"
            style={{
              boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
              border: 'none',
              borderRadius: '15px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              ':hover': {
                transform: 'translateY(-5px)',
                boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
              }
            }}
            onClick={() => handleCardClick(card.route)}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.08)';
            }}
          >
            <CardBody style={{ padding: '30px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px' }}>
                <div style={{
                  backgroundColor: card.bgColor,
                  padding: '20px',
                  borderRadius: '15px',
                  color: card.color
                }}>
                  {card.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ marginBottom: '10px', color: '#2c3e50' }}>{card.title}</h3>
                  <p style={{ color: '#718093', marginBottom: '15px', lineHeight: '1.5' }}>
                    {card.description}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', flex: '1 1 auto' }}>
                      {card.stats.map((stat, idx) => (
                        <span key={idx} style={{ 
                          backgroundColor: card.bgColor, 
                          color: card.color, 
                          padding: '5px 12px', 
                          borderRadius: '15px',
                          fontSize: '0.85rem',
                          fontWeight: 'bold',
                          whiteSpace: 'nowrap',
                          minWidth: 'fit-content'
                        }}>
                          {stat.label}: {stat.count}
                        </span>
                      ))}
                    </div>
                    <Button
                      style={{
                        backgroundColor: card.color,
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 16px',
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}
                    >
                      바로가기 →
                    </Button>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* 스마트 검진 통계 섹션 */}
      <h2 style={{ marginTop: '40px', marginBottom: '20px', color: '#2c3e50' }}>
        스마트 검진 통계 ({new Date().getFullYear()}년 {new Date().getMonth() + 1}월)
      </h2>
      
      {/* 금액 통계 카드 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <Card className="amount-stat-card" style={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          border: 'none',
          borderRadius: '15px',
          color: 'white'
        }}>
          <CardBody style={{ padding: '25px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '14px', opacity: 0.9, marginBottom: '5px' }}>총 진단금액</p>
                <h3 style={{ fontSize: '1.8rem', margin: 0 }}>
                  {checkup3Statistics.totalDiagnosisPrice.toLocaleString()}원
                </h3>
                <p style={{ fontSize: '12px', opacity: 0.8, marginTop: '5px' }}>
                  평균: {checkup3Statistics.averageDiagnosisPrice.toLocaleString()}원
                </p>
              </div>
              <FaChartBar size={35} style={{ opacity: 0.8 }} />
            </div>
          </CardBody>
        </Card>

        <Card className="amount-stat-card" style={{ 
          background: 'linear-gradient(135deg, #20b2aa 0%, #48d1cc 100%)',
          border: 'none',
          borderRadius: '15px',
          color: 'white'
        }}>
          <CardBody style={{ padding: '25px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '14px', opacity: 0.9, marginBottom: '5px' }}>총 상담동의 금액</p>
                <h3 style={{ fontSize: '1.8rem', margin: 0 }}>
                  {((checkup3Statistics.agreeStatusAmounts?.['1']?.totalAmount || 0) + 
                    (checkup3Statistics.agreeStatusAmounts?.['2']?.totalAmount || 0)).toLocaleString()}원
                </h3>
                <p style={{ fontSize: '12px', opacity: 0.8, marginTop: '5px' }}>
                  부분+전체동의: {(checkup3Statistics.agreeStatusCounts?.['1'] || 0) + (checkup3Statistics.agreeStatusCounts?.['2'] || 0)}건
                </p>
              </div>
              <FaChartLine size={35} style={{ opacity: 0.8 }} />
            </div>
          </CardBody>
        </Card>

        <Card className="amount-stat-card" style={{ 
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          border: 'none',
          borderRadius: '15px',
          color: 'white'
        }}>
          <CardBody style={{ padding: '25px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '14px', opacity: 0.9, marginBottom: '5px' }}>전체 최종비용</p>
                <h3 style={{ fontSize: '1.8rem', margin: 0 }}>
                  {checkup3Statistics.totalFinalPrice.toLocaleString()}원
                </h3>
                <p style={{ fontSize: '12px', opacity: 0.8, marginTop: '5px' }}>
                  전체 {checkup3Statistics.totalCount}건
                </p>
              </div>
              <FaChartLine size={35} style={{ opacity: 0.8 }} />
            </div>
          </CardBody>
        </Card>

        <Card className="amount-stat-card" style={{ 
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
          border: 'none',
          borderRadius: '15px',
          color: 'white'
        }}>
          <CardBody style={{ padding: '25px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '14px', opacity: 0.9, marginBottom: '5px' }}>상담율 / 할인율</p>
                <div style={{ display: 'flex', gap: '15px', alignItems: 'baseline' }}>
                  <div>
                    <h3 style={{ fontSize: '1.8rem', margin: 0 }}>
                      {checkup3Statistics.totalDiagnosisPrice > 0 
                        ? Math.round((((checkup3Statistics.agreeStatusAmounts[1]?.totalAmount || 0) + 
                          (checkup3Statistics.agreeStatusAmounts[2]?.totalAmount || 0)) / checkup3Statistics.totalDiagnosisPrice) * 100)
                        : 0}%
                    </h3>
                    <p style={{ fontSize: '10px', opacity: 0.7, marginTop: '2px' }}>상담율</p>
                  </div>
                  <div style={{ borderLeft: '1px solid rgba(255,255,255,0.3)', paddingLeft: '15px' }}>
                    <h3 style={{ fontSize: '1.8rem', margin: 0 }}>
                      {((checkup3Statistics.agreeStatusAmounts[1]?.totalAmount || 0) + 
                        (checkup3Statistics.agreeStatusAmounts[2]?.totalAmount || 0)) > 0 
                        ? Math.round((1 - checkup3Statistics.totalFinalPrice / 
                          ((checkup3Statistics.agreeStatusAmounts[1]?.totalAmount || 0) + 
                          (checkup3Statistics.agreeStatusAmounts[2]?.totalAmount || 0))) * 100)
                        : 0}%
                    </h3>
                    <p style={{ fontSize: '10px', opacity: 0.7, marginTop: '2px' }}>할인율</p>
                  </div>
                </div>
                <p style={{ fontSize: '12px', opacity: 0.8, marginTop: '8px' }}>
                  상담동의금액 대비 할인: {(((checkup3Statistics.agreeStatusAmounts[1]?.totalAmount || 0) + 
                    (checkup3Statistics.agreeStatusAmounts[2]?.totalAmount || 0)) - checkup3Statistics.totalFinalPrice).toLocaleString()}원
                </p>
              </div>
              <FaChartPie size={35} style={{ opacity: 0.8 }} />
            </div>
          </CardBody>
        </Card>
      </div>

      {/* 상담동의 상태 통계 */}
      <Card style={{ marginBottom: '20px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)', border: 'none', borderRadius: '15px' }}>
        <CardHeader>
          <CardTitle>
            <h3 style={{ color: '#2c3e50' }}>상담동의 상태별 통계</h3>
          </CardTitle>
        </CardHeader>
        <CardBody>
          <div className="consent-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '15px' }}>
            {/* 미동의 */}
            <div className="consent-stat-card" style={{ 
              backgroundColor: '#ffebee', 
              borderRadius: '12px',
              padding: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '15px',
              minWidth: '280px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: '0 0 auto' }}>
                <div className="stat-circle" style={{ 
                  backgroundColor: '#fff',
                  borderRadius: '50%',
                  width: '60px',
                  height: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <span className="stat-number" style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#d32f2f' }}>
                    {checkup3Statistics.agreeStatusCounts[0] || 0}
                  </span>
                </div>
                <h3 className="stat-title" style={{ color: '#c62828', margin: 0, fontSize: '1.1rem', fontWeight: 'bold', whiteSpace: 'nowrap' }}>미동의</h3>
              </div>
              <div className="stat-amount" style={{ textAlign: 'right', minWidth: '100px' }}>
                <p style={{ fontSize: '0.9rem', color: '#c62828', margin: '0 0 4px 0', fontWeight: '500', whiteSpace: 'nowrap' }}>
                  {(checkup3Statistics.agreeStatusAmounts[0]?.totalAmount || 0).toLocaleString()}원
                </p>
                <p className="stat-avg" style={{ fontSize: '0.75rem', color: '#ef5350', margin: 0, whiteSpace: 'nowrap' }}>
                  평균 {(checkup3Statistics.agreeStatusAmounts[0]?.avgAmount || 0).toLocaleString()}원
                </p>
              </div>
            </div>

            {/* 부분동의 */}
            <div className="consent-stat-card" style={{ 
              backgroundColor: '#fff3e0', 
              borderRadius: '12px',
              padding: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '15px',
              minWidth: '280px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: '0 0 auto' }}>
                <div className="stat-circle" style={{ 
                  backgroundColor: '#fff',
                  borderRadius: '50%',
                  width: '60px',
                  height: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <span className="stat-number" style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f57c00' }}>
                    {checkup3Statistics.agreeStatusCounts[1] || 0}
                  </span>
                </div>
                <h3 className="stat-title" style={{ color: '#ef6c00', margin: 0, fontSize: '1.1rem', fontWeight: 'bold', whiteSpace: 'nowrap' }}>부분동의</h3>
              </div>
              <div className="stat-amount" style={{ textAlign: 'right', minWidth: '100px' }}>
                <p style={{ fontSize: '0.9rem', color: '#ef6c00', margin: '0 0 4px 0', fontWeight: '500', whiteSpace: 'nowrap' }}>
                  {(checkup3Statistics.agreeStatusAmounts[1]?.totalAmount || 0).toLocaleString()}원
                </p>
                <p className="stat-avg" style={{ fontSize: '0.75rem', color: '#ff8a65', margin: 0, whiteSpace: 'nowrap' }}>
                  평균 {(checkup3Statistics.agreeStatusAmounts[1]?.avgAmount || 0).toLocaleString()}원
                </p>
              </div>
            </div>

            {/* 전체동의 */}
            <div className="consent-stat-card" style={{ 
              backgroundColor: '#e8f5e9', 
              borderRadius: '12px',
              padding: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '15px',
              minWidth: '280px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: '0 0 auto' }}>
                <div className="stat-circle" style={{ 
                  backgroundColor: '#fff',
                  borderRadius: '50%',
                  width: '60px',
                  height: '60px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <span className="stat-number" style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#388e3c' }}>
                    {checkup3Statistics.agreeStatusCounts[2] || 0}
                  </span>
                </div>
                <h3 className="stat-title" style={{ color: '#2e7d32', margin: 0, fontSize: '1.1rem', fontWeight: 'bold', whiteSpace: 'nowrap' }}>전체동의</h3>
              </div>
              <div className="stat-amount" style={{ textAlign: 'right', minWidth: '100px' }}>
                <p style={{ fontSize: '0.9rem', color: '#2e7d32', margin: '0 0 4px 0', fontWeight: '500', whiteSpace: 'nowrap' }}>
                  {(checkup3Statistics.agreeStatusAmounts[2]?.totalAmount || 0).toLocaleString()}원
                </p>
                <p className="stat-avg" style={{ fontSize: '0.75rem', color: '#4caf50', margin: 0, whiteSpace: 'nowrap' }}>
                  평균 {(checkup3Statistics.agreeStatusAmounts[2]?.avgAmount || 0).toLocaleString()}원
                </p>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* 상담사별/진단원장별 통계 */}
      <div className="consultant-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <Card style={{ boxShadow: '0 2px 10px rgba(0,0,0,0.08)', border: 'none', borderRadius: '15px' }}>
          <CardHeader>
            <CardTitle>
              <h3 style={{ color: '#2c3e50' }}>상담사별 실적</h3>
            </CardTitle>
          </CardHeader>
          <CardBody>
            {Object.keys(checkup3Statistics.consultantStats).length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {Object.entries(checkup3Statistics.consultantStats).map(([name, stats]) => (
                  <div key={name} style={{ 
                    padding: '15px', 
                    backgroundColor: '#f8f9fa', 
                    borderRadius: '10px',
                    border: '1px solid #e5e7eb'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <h4 style={{ margin: 0, color: '#1f2937' }}>{name}</h4>
                      <span style={{ 
                        backgroundColor: '#e3f2fd', 
                        color: '#1565c0', 
                        padding: '4px 12px', 
                        borderRadius: '12px',
                        fontSize: '0.85rem'
                      }}>
                        {stats.count}건
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.9rem' }}>
                      <div>
                        <p style={{ color: '#6b7280', margin: '5px 0' }}>총 금액</p>
                        <p style={{ fontWeight: 'bold', color: '#111827' }}>
                          {stats.totalPrice.toLocaleString()}원
                        </p>
                      </div>
                      <div>
                        <p style={{ color: '#6b7280', margin: '5px 0' }}>전체동의율</p>
                        <p style={{ fontWeight: 'bold', color: '#059669' }}>
                          {stats.count > 0 ? Math.round((stats.agreeCount / stats.count) * 100) : 0}%
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: '#718093' }}>상담사 데이터가 없습니다</p>
            )}
          </CardBody>
        </Card>

        <Card style={{ boxShadow: '0 2px 10px rgba(0,0,0,0.08)', border: 'none', borderRadius: '15px' }}>
          <CardHeader>
            <CardTitle>
              <h3 style={{ color: '#2c3e50' }}>진단원장별 실적</h3>
            </CardTitle>
          </CardHeader>
          <CardBody>
            {Object.keys(checkup3Statistics.doctorStats).length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {Object.entries(checkup3Statistics.doctorStats).map(([name, stats]) => (
                  <div key={name} style={{ 
                    padding: '15px', 
                    backgroundColor: '#f8f9fa', 
                    borderRadius: '10px',
                    border: '1px solid #e5e7eb'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <h4 style={{ margin: 0, color: '#1f2937' }}>{name}</h4>
                      <span style={{ 
                        backgroundColor: '#f3e5f5', 
                        color: '#7c3aed', 
                        padding: '4px 12px', 
                        borderRadius: '12px',
                        fontSize: '0.85rem'
                      }}>
                        {stats.count}건
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.9rem' }}>
                      <div>
                        <p style={{ color: '#6b7280', margin: '5px 0' }}>총 진단금액</p>
                        <p style={{ fontWeight: 'bold', color: '#111827' }}>
                          {stats.totalDiagnosisPrice.toLocaleString()}원
                        </p>
                      </div>
                      <div>
                        <p style={{ color: '#6b7280', margin: '5px 0' }}>평균 진단금액</p>
                        <p style={{ fontWeight: 'bold', color: '#7c3aed' }}>
                          {stats.avgDiagnosisPrice.toLocaleString()}원
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: '#718093' }}>진단원장 데이터가 없습니다</p>
            )}
          </CardBody>
        </Card>
      </div>

      {/* 최근 활동 - 하단으로 이동 */}
      <Card style={{ boxShadow: '0 2px 10px rgba(0,0,0,0.08)', border: 'none', borderRadius: '15px' }}>
        <CardHeader>
          <CardTitle>
            <h3 style={{ color: '#2c3e50' }}>최근 활동</h3>
          </CardTitle>
        </CardHeader>
        <CardBody>
          {recentActivities.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '15px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '10px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      backgroundColor: activity.status === '완료' ? '#2ecc71' : 
                                       activity.status === '진행중' ? '#3498db' : '#f39c12'
                    }} />
                    <div>
                      <p style={{ fontWeight: 'bold', marginBottom: '3px' }}>{activity.type}</p>
                      <p style={{ color: '#718093', fontSize: '0.9rem' }}>
                        {activity.patient} · {activity.time}
                      </p>
                    </div>
                  </div>
                  <span style={{
                    padding: '5px 12px',
                    borderRadius: '15px',
                    fontSize: '0.85rem',
                    backgroundColor: activity.status === '완료' ? '#e8f5e9' : 
                                     activity.status === '진행중' ? '#e3f2fd' : '#fff3cd',
                    color: activity.status === '완료' ? '#2e7d32' : 
                           activity.status === '진행중' ? '#1565c0' : '#f57c00'
                  }}>
                    {activity.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px', 
              color: '#718093' 
            }}>
              <p>최근 활동이 없습니다</p>
            </div>
          )}
        </CardBody>
      </Card>
      
      {/* 반응형 스타일 */}
      <style jsx>{`
        /* 태블릿 (577px - 992px) */
        @media (max-width: 992px) {
          /* 헤더 배너 조정 */
          .dashboard-banner {
            padding: 40px !important;
            min-height: 250px !important;
          }
          
          .dashboard-banner h1 {
            font-size: 2rem !important;
          }
          
          .dashboard-banner p {
            font-size: 1.2rem !important;
          }
          
          .dashboard-banner img {
            height: 250px !important;
          }
          
          /* 상담동의 통계 카드 조정 */
          .consent-stats-grid {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
          }
          
          .consent-stat-card {
            padding: 15px !important;
          }
          
          .stat-circle {
            width: 50px !important;
            height: 50px !important;
          }
          
          .stat-number {
            font-size: 1.3rem !important;
          }
          
          .stat-title {
            font-size: 1rem !important;
          }
          
          /* 상담사/진단원장 통계 */
          .consultant-stats-grid {
            grid-template-columns: 1fr !important;
            gap: 15px !important;
          }
        }
        
        /* 모바일 (576px 이하) */
        @media (max-width: 576px) {
          /* 헤더 배너 모바일 최적화 */
          .dashboard-banner {
            padding: 30px 20px !important;
            min-height: 200px !important;
            flex-direction: column !important;
            text-align: center !important;
          }
          
          .dashboard-banner h1 {
            font-size: 1.5rem !important;
            margin-bottom: 10px !important;
          }
          
          .dashboard-banner p {
            font-size: 1rem !important;
          }
          
          .dashboard-banner img {
            display: none !important;
          }
          
          .dashboard-banner > div:first-child {
            max-width: 100% !important;
          }
          
          /* 메인 메뉴 카드 */
          .menu-card {
            padding: 20px !important;
          }
          
          .menu-card h3 {
            font-size: 1.1rem !important;
          }
          
          .menu-card p {
            font-size: 0.85rem !important;
          }
          
          /* 금액 통계 카드 */
          .amount-stat-card {
            padding: 20px !important;
          }
          
          .amount-stat-card h3 {
            font-size: 1.5rem !important;
          }
          
          .amount-stat-card p {
            font-size: 12px !important;
          }
          
          /* 상담동의 통계 조정 */
          .consent-stat-card {
            padding: 12px !important;
            gap: 10px !important;
            min-width: unset !important;
            flex-direction: column !important;
            align-items: flex-start !important;
          }
          
          .consent-stat-card > div:first-child {
            gap: 10px !important;
          }
          
          .stat-circle {
            width: 45px !important;
            height: 45px !important;
          }
          
          .stat-number {
            font-size: 1.2rem !important;
          }
          
          .stat-title {
            font-size: 0.95rem !important;
          }
          
          .stat-amount {
            text-align: left !important;
            width: 100% !important;
            margin-top: 8px !important;
            padding-left: 55px !important;
          }
          
          .stat-amount p {
            font-size: 0.8rem !important;
          }
          
          .stat-avg {
            font-size: 0.7rem !important;
          }
          
          /* 차트 섹션 */
          .chart-section h3 {
            font-size: 1rem !important;
          }
          
          .chart-section p {
            font-size: 0.85rem !important;
          }
        }
        
        /* 아주 작은 화면 (400px 이하) */
        @media (max-width: 400px) {
          .consent-stats-grid {
            gap: 10px !important;
          }
          
          .consent-stat-card {
            padding: 10px !important;
          }
          
          .stat-circle {
            width: 40px !important;
            height: 40px !important;
          }
          
          .stat-number {
            font-size: 1rem !important;
          }
          
          .stat-title {
            font-size: 0.85rem !important;
          }
          
          .stat-amount {
            padding-left: 50px !important;
          }
          
          .stat-amount p {
            font-size: 0.75rem !important;
          }
          
          .stat-avg {
            font-size: 0.65rem !important;
          }
        }
      `}</style>
    </div>
  );
}