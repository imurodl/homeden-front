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

 import { useInView } from "react-intersection-observer";
 

 
 export const Home = () => {
  const navigate = useNavigate();

  const { ref: ref1, inView: inView1, entry: entry1 } = useInView({threshold: 0.1});
  const { ref: ref2, inView: inView2, entry: entry2 } = useInView({threshold: 0.1});
  const { ref: ref3, inView: inView3, entry: entry3 } = useInView({threshold: 0.1});


   React.useEffect(() => {
    console.log(inView1,entry1?.target?.innerText    );
    console.log(inView2,entry2?.target?.innerText    );
    console.log(inView3,entry3?.target?.innerText    );
   },[inView1,inView2,inView3]);
 
 
   return (
   <div>
    {/* top bar */}
      <AppBar 
        //themeColor={`inherit`} 
        positionMode={`sticky`}
        style={{backgroundColor: `#ffffff`}}
      >
        {/*<img src={`${logoUrl}`} alt={'kendoka'} width={250}/>*/}
        <AppBarSpacer style={{ width: 100 }} />
        <AppBarSection>
          인트로 페이지로 로그인하지 않아도 보이며 서비스 설명등...
        </AppBarSection>
        <AppBarSpacer />
        <AppBarSection>
          <Button className="mx-2" type="button" fillMode={'outline'}themeColor={'primary'} onClick={()=>navigate("/signin")}>로그인</Button>
          <Button className="mx-2" type="button" themeColor={'primary'} onClick={()=>navigate("/signup")}>신규가입 </Button>         
        </AppBarSection>
      </AppBar> 

      {/* intro body */}
      <div className='d-flex flex-column align-items-center justify-content-center'>
          
            <div ref={ref1} className="my-5" >
            <Slide>
            { inView1 ? 
              (
                <Card className="d-flex flex-wrap justify-content-center" orientation="horizontal">
                  <div className="d-flex m-3" style={{width:`400px`}}>
                    <CardImage className="k-rounded-xxl" src={`${process.env.PUBLIC_URL}/front_resource/background/intro1.jpeg`} style={{maxWidth:`400px`}}/>
                  </div>
                  <div className="m-3 k-vbox" style={{width:`500px`}}>
                    <CardHeader>
                    <CardTitle style={{fontSize: `32px`, fontWeight: `bold`, color: `#000000`}}>서비스 1</CardTitle>
                    <CardSubtitle></CardSubtitle>
                    </CardHeader>
                    <CardBody>
                    서비스1 에 대한 상세 설명
                    </CardBody>
                  </div>
                </Card>               
              ) : null
            }
            </Slide>
            </div>
        
            <div ref={ref2} className="my-5" >
            <Slide>
            { inView2 ? 
              (
                <Card className="d-flex flex-wrap justify-content-center" orientation="horizontal">
                  <div className="m-3 k-vbox" style={{width:`500px`}}>
                    <CardHeader>
                    <CardTitle style={{fontSize: `32px`, fontWeight: `bold`, color: `#000000`}}>서비스 2</CardTitle>
                    <CardSubtitle></CardSubtitle>
                    </CardHeader>
                    <CardBody>
                    서비스2 에 대한 상세 설명
                    </CardBody>
                  </div>
                  <div className="d-flex m-3" style={{width:`400px`}}>
                    <CardImage className="k-rounded-xxl" src={`${process.env.PUBLIC_URL}/front_resource/background/intro1.jpeg`} style={{maxWidth:`400px`}}/>
                  </div>
                </Card>               
              ) : null
            }
            </Slide>
            </div>

            <div ref={ref3} className="my-5" >
            <Push>
            { inView3 ? 
              (
                <Card className="d-flex flex-wrap justify-content-center" orientation="horizontal">
                  <div className="d-flex m-3" style={{width:`400px`}}>
                    <CardImage className="k-rounded-xxl" src={`${process.env.PUBLIC_URL}/front_resource/background/intro1.jpeg`} style={{maxWidth:`400px`}}/>
                  </div>                  
                  <div className="m-3 k-vbox" style={{width:`500px`}}>
                    <CardHeader>
                    <CardTitle style={{fontSize: `32px`, fontWeight: `bold`, color: `#000000`}}>서비스 3</CardTitle>
                    <CardSubtitle></CardSubtitle>
                    </CardHeader>
                    <CardBody>
                    서비스3에 대한 상세 설명
                    </CardBody>
                  </div>

                </Card>               
              ) : null
            }
            </Push>
            
            </div>
      
      </div>    

    
   </div>
   );
 
 }