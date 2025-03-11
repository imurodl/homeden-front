/**
 * Home
 *-------------------------------------------------------------------------------------------
 * Home 페이지
 * 로그인과 상관 없는 사이트 소개 페이지
 * 로그인 여부에 따라 로그인 체크 후 Main 페이지로 이동
 *-------------------------------------------------------------------------------------------
 */
/**
 * SignUp
 *-------------------------------------------------------------------------------------------
 * SignUp 페이지
 * 멤버타입별 회원가입 페이지
 * 멤버타입에 따라 가입 단계 변경
 *-------------------------------------------------------------------------------------------
 */
 import React from 'react';
 import { useLocalization } from '@progress/kendo-react-intl';
 import { useNavigate } from 'react-router-dom';
 import { AppBar, AppBarSection, AppBarSpacer } from '@progress/kendo-react-layout';
 import { Card, CardHeader, CardTitle, CardBody, CardActions, CardImage, CardSubtitle } from '@progress/kendo-react-layout';
 import { Button, ButtonGroup  } from '@progress/kendo-react-buttons';
 import { Slide,Push  } from '@progress/kendo-react-animation';
 import { logoUrl } from 'data/defineDatas';
 import { useInView } from "react-intersection-observer";
 


 const bgGradient = {
  item1: "#3a55da", //앞-offset 0
  item2: "#282f89", //앞-offset 1
  item3: "#5777ea", //뒤-offset 0
  item4: "#FF6358", //뒤-offset 1
};
 
 export const Home = () => {
  const navigate = useNavigate();

  //const  { ref: ref1, inView: inView1, entry: entry1 } = useInView({threshold: 0.1, rootMargin: '-20px 0px'});
  //const { ref: ref2, inView: inView2, entry: entry2 } = useInView({threshold: 0.1, rootMargin: '-20px 0px'});
  //const { ref: ref3, inView: inView3, entry: entry3 } = useInView({threshold: 0.1, rootMargin: '-50px 0px'});

  const ref1 = React.useRef(null);
  const ref2 = React.useRef(null);
  const ref3 = React.useRef(null);

  const inView1 = true;
  const inView2 = true;
  const inView3 = true;

   React.useEffect(() => {
    console.log(inView3);
   },[inView3]);
 
 
   return (
   <div>
    {/* top bar */}
    <AppBar 
      //themeColor={`inherit`} 
      positionMode={`sticky`}
      style={{backgroundColor: `#ffffff`}}
    >
      <AppBarSection>
        <img src={`${logoUrl}`} alt={'logo'} width={250} />
      </AppBarSection>	
      <AppBarSpacer style={{ width: 100 }} />
      <AppBarSection>
        
      </AppBarSection>
      <AppBarSpacer />
      <AppBarSection>
        <Button className="mx-2" type="button" fillMode={'outline'}themeColor={'primary'} onClick={()=>navigate("/signin")}>로그인</Button>
        <Button className="mx-2" type="button" themeColor={'primary'} onClick={()=>navigate("/signup")}>신규가입 </Button>         
      </AppBarSection>
    </AppBar> 

    {/* top background image */}
    <div className="top-image-wrapper">
            <svg shapeRendering="geometricPrecision" textRendering="geometricPrecision" viewBox="0 0 877 455">
              <defs>
              <linearGradient id="c" x1="-215.96" x2="-193.81" y1="3.9321" y2="481.35" gradientTransform="translate(0)" gradientUnits="userSpaceOnUse">
                <stop stopColor={bgGradient.item1} offset="0"/>
                <stop stopColor={bgGradient.item2} offset="1"/>
              </linearGradient>
              <linearGradient id="b" x1="193" x2="189.69" y1="110.04" y2="467.14" gradientTransform="translate(0)" gradientUnits="userSpaceOnUse">
              <stop stopColor={bgGradient.item3} offset="0"/>
              <stop stopColor={bgGradient.item4} offset="1"/>
              </linearGradient>
              </defs>
              <g clipPath="url(#a)" transform="scale(-1, -1)" style={{transformOrigin: `50% 50%`}}>
                  <path d="m508 252.23c-19.813 7.858-44.698 9.642-67.066 4.808l-372.33-80.47c-7.925-1.743-16.67-2.659-25.545-2.676h-347.11c-11.369-0.043-22.465-1.524-31.943-4.263l-227.01-63.749v349.12h1440v-349.12l-369 146.35z" fill="url(#c)"/>
                  <path transform="translate(0 -1.2096)" d="m614.43 65.522c-21.739-4.7239-45.629-2.7433-64.836 5.3758l-144.06 60.901c-19.56 8.268-43.951 10.162-65.973 5.121l-266.89-61.085c-7.7988-1.8116-16.334-2.7596-24.984-2.775h-341.68c-18.461 0-36.273 4.4105-50.027 12.387l-218.98 127v242.56h1440v-332.44l-262.57-57.043z" fill="url(#b)" opacity=".237"/>
                  <clipPath id="a">
                    <rect width="1000" height="1000" rx="0" ry="0" fill="#fff"/>
                  </clipPath>
              </g>
            </svg>
        </div>

    {/* intro body */}
    <div className='info-page d-flex flex-column align-items-center justify-content-center'>
        <div className='section-1 my-5 text-center'>
          <h1>단골치과와 환자를 잇다.</h1>
        </div>
        
        
          <div ref={ref1} className="my-5 intro-card" >
          <Slide>
          { inView1 ? 
            (
              <Card className="d-flex flex-wrap justify-content-center" orientation="horizontal">
                <div className="d-flex m-3" style={{width:`400px`}}>
                  <CardImage className="k-rounded-xxl" src={`${process.env.PUBLIC_URL}/front_resource/background/intro2.jpeg`} style={{maxWidth:`400px`}}/>
                </div>
                <div className="m-3 k-vbox" style={{width:`500px`}}>
                  <CardHeader>
                  <CardTitle style={{fontSize: `32px`, fontWeight: `bold`, color: `#000000`}}>AI로 간편해진 비대면 구강검진</CardTitle>
                  <CardSubtitle></CardSubtitle>
                  </CardHeader>
                  <CardBody>
                    <span className='intro-ep'><p>한 번의 촬영으로 간편하고 정확하게.</p></span>
                    홈덴의 AI 구강 검진과 치과 전문의 이중 검진으로 빠르고 신뢰할 수 있는 비대면 진료를 경험하세요.
                    (서비스: 국가구강검진 & 비대면 정기검진)
                  </CardBody>
                </div>
              </Card>               
            ) : null
          }
          </Slide>
          </div>
      
          <div ref={ref2} className="my-5 intro-card" >
          <Slide>
          { inView2 ? 
            (
              <Card className="d-flex flex-wrap justify-content-center" orientation="horizontal">
                <div className="m-3 k-vbox" style={{width:`500px`}}>
                  <CardHeader>
                  <CardTitle style={{fontSize: `32px`, fontWeight: `bold`, color: `#000000`}}>공정하고 착한 치과 플랫폼</CardTitle>
                  <CardSubtitle></CardSubtitle>
                  </CardHeader>
                  <CardBody>
                    홈덴은 과도한 홍보 경쟁 대신  <span className='intro-ep'>좋은 진료와 체계적인 관리</span>로 인정받는 동네치과를 공정하게 소개합니다.
                    단골 환자와의 신뢰를 쌓고, 지속 가능한 성장을 함께하세요

                  </CardBody>
                </div>
                <div className="d-flex m-3" style={{width:`400px`}}>
                  <CardImage className="k-rounded-xxl" src={`${process.env.PUBLIC_URL}/front_resource/background/intro3.jpeg`} style={{maxWidth:`400px`}}/>
                </div>
              </Card>               
            ) : null
          }
          </Slide>
          </div>

          <div ref={ref3} className="m-5 intro-card" >
          <Push>
          { inView3 ? 
            (
              <Card className="d-flex flex-wrap justify-content-center" orientation="horizontal">
                <div className="d-flex m-3" style={{width:`400px`}}>
                  <CardImage className="k-rounded-xxl" src={`${process.env.PUBLIC_URL}/front_resource/background/intro4.jpeg`} style={{maxWidth:`400px`}}/>
                </div>                  
                <div className="m-3 k-vbox" style={{width:`500px`}}>
                  <CardHeader>
                  <CardTitle style={{fontSize: `32px`, fontWeight: `bold`, color: `#000000`}}>디지털화로 편리한 소통과 관리</CardTitle>
                  <CardSubtitle></CardSubtitle>
                  </CardHeader>
                  <CardBody>
                    <p>검진부터 상담, 치료계획, 문서 발송까지 모든 과정을 디지털로 통합하여 병원 업무를 간소화하고 환자와의 실시간 소통을 지원합니다.</p>
                    <p>환자의 만족도를 높이고, 꾸준한 재방문을 유도할 수 있습니다.</p>

                  </CardBody>
                </div>

              </Card>               
            ) : null
          }
          </Push>

          </div>


    </div>    

      <style>
      {` 
        .info-page .section-1 {
            z-index: 1;
        }
        .info-page .section-1 h1 {
          font-size: 71px;
          color:#45dbe3;
          font-weight: 500;
          z-index: 1;
        }
        .info-page .section-1 h2 {
          font-size: 38px;
          font-weight: 200;
          margin-bottom: 53px;
        }
        .intro-ep {
          font-weight: bold;
          color: blueviolet;
        }
    
        @media (max-width: 1000px) {
          .info-page .section-1 h1 {
            font-size: 45px;
            font-weight: 400;
          }
          .intro-card {
            width: min-content;
          }
          .intro-card .k-card-title {
            text-align: center;
          }
        }
      
      `}
		</style>
   </div>
   );
 
 }