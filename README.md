# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).



## 전제조건

### 개발환경

NVM(NodeJS Version Manager) 설치
node 버전 18.18.2


### 필수 추가 라이브러리
| 항목										| 설치											  															|												|
|-------------------------|-----------------------------------------------------------|-----------------------|
|  jwt-decode							| npm i jwt-decode																					| JWT 토큰 Decode				|
|  react-query						| npm install @tanstack/react-query													| API 호출							|
|  kendoUI								| 각컴포넌트 메뉴얼 참조																		| 컴포넌트 UI						|
|  zustand								| npm i zustand # or yarn add zustand												| 상태관리   						|
|  xstate									| npm i xstate @xstate/react  															| 시나리오 스탭관리			|
|  sass										| npm i sass -g																							| sass									|
|  kendo bootstrap				| npm i --save @progress/kendo-theme-bootstrap							| kendo bootstrap				|
|  konva									| npm i --save react-konva konva														| konva									|
|  use-image							| npm i use-image																						| use-image							|
|  Linq										| npm i linq																								| 											|
|  CLDR										| npm i --save cldr-core cldr-numbers-full cldr-dates-full	| 국제화								|
|  prosemirror-markdown		| npm i prosemirror-markdown																| 마크다운 편집					|
|  tesseract							| npm i tesseract.js@4.1.1																	| OCR										|
|  buffer									| npm i buffer																							| buffer								|
|  daum-postcod						| npm i react-daum-postcode																	| 주소검색							|
|  clipboard-polyfill			| npm i clipboard-polyfill																	| 클립보드							|
|  image-file-resizer			| npm i react-image-file-resizer														| 이미지 리사이즈				|
|  react-youtube					| npm i react-youtube																				| 유튜브 동영상					|






### 프로젝트 폴더 구조
```
├─build          --> react 빌드 결과 파일
├─node_modules   --> react 모듈 (kendoUI 포함)
├─public         --> single 페이지의 공용데이터 (아이콘, 바로가기, header meta 설정 등)   
├─src            
│  ├─assets      --> 소스내 이미지등의 자원
│  ├─components  --> UI콤포넌트 모음 (확장 콤포넌트)
│  ├─lib         --> 공통 라이브러리
│  │   ├─apis    --> api 호출  
│  │   ├─stores  --> zustand 상태 저장  
│  │   └─utils
│  ├─messages    --> 다국어 지원을위한 모든 메지지 정의 파일
│  │   ├─en-US.js
│  │   └─ko-KR.js
│  │
│  ├─pages       --> Page
│  ├─resources   --> 데이터 소스 (대부분 DB에서 가져올것임)
│  ├─styles      --> 스타일(scss)
│  │   └─css
│  │   └─scss
│  │   └─fonts
│  ├─validators  --> 입력에 대한 검증관련 함수 모음
│  │
│  │
│  ├─App.jsx
│  ├─App.scss
│  ├─index.js	 --> 초기 진입 파일
│  └─serviceWorker.js
│
├─package.json
├─package-lock.json
└─README.md

```


## 사용 가능한 스크립트

프로젝트 디렉토리에서 실행할 수 있는 스크립트들:

### `npm install`

package.json 기준으로 node modules 설치.<br />
package 의 버전에 따른 의존성 체크 방법
ncu (npm-check-updates) 설치

```
npm i -g npm-check-updates
ncu -u
npm install
```

### 개발 환경
```bash
npm start                # 개발 환경으로 시작
npm start:staging       # staging 환경으로 시작
```

개발 모드에서 앱을 실행합니다.<br />
http://localhost:3000을 열어 브라우저에서 확인.<br />
수정하면 페이지가 다시 로드되고 콘솔에도 린트 오류가 표시.

port 변경은 package.json의 script에서 start 부분 수정
```
예) "start": "set PORT=3002 && react-scripts start"
```

### `npm test`

대화형 감시 모드에서 테스트 실행기를 시작합니다.<br />
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### 빌드
```bash
npm run build           # 기본 빌드 (development)
npm run build:staging   # staging 환경 빌드  
npm run build:production # production 환경 빌드
```

배포를 위한 빌드 <br />
build 폴더에 배포할 결과물 생성

## 🏗️ 환경 구성

프로젝트는 3개의 환경으로 분리되어 있습니다:

- **Development**: 로컬 개발 환경
- **Staging**: 테스트 및 검증 환경 (develop 브랜치)
- **Production**: 실제 서비스 환경 (main 브랜치)

자세한 환경 설정은 [배포 가이드](docs/DEPLOYMENT_GUIDE.md)를 참고하세요.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
# KSB
# KSB

## 환자 컴포넌트 사용 방법

### 1. 환자 필터 컴포넌트 사용하기

```jsx
import { PatientFilters } from 'components/common';

// 컴포넌트 사용 예시
<PatientFilters 
  filterOptions={filterOptions}
  handleFilterChange={handleFilterChange}
  resetFilters={resetFilters}
  setQuickDateFilter={setQuickDateFilter}
  openNewPatientDialog={() => setIsPatientDialogOpen(true)}
  consultantOptions={consultantOptions}
  dateFilterOptions={dateFilterOptions}
  referralOptions={referralOptions}
  ageGroupOptions={ageGroupOptions}
  consultResultOptions={consultResultOptions}
  treatmentStatusOptions={treatmentStatusOptions}
/>
```

### 2. 환자 상세 정보 카드 사용하기

```jsx
import { PatientDetailCards } from 'components/common';

// 컴포넌트 사용 예시
<PatientDetailCards patient={selectedPatient} />
```

### 3. 그리드 셀 컴포넌트 사용하기

```jsx
import { 
  DateCell, 
  NameCell, 
  VisitStatusCell, 
  InsuranceCell, 
  CautionCell, 
  ConsultResultCell, 
  StatusCell 
} from 'components/common';

// Grid 컴포넌트 내에서 사용
<GridColumn field="name" title="이름" width="90px" cell={NameCell} />
<GridColumn field="created_at" title="등록일" width="110px" cell={DateCell} />
```

### 4. 환자 행 확장 기능 사용하기

```jsx
import { patientRowRender, DetailButtonCell } from 'components/common';

// rowRender 함수를 Grid 컴포넌트의 속성으로 전달
<Grid
  rowRender={(trElement, props) => 
    patientRowRender(
      trElement, 
      props, 
      expandedPatientId, 
      selectedPatient, 
      setExpandedPatientId, 
      setSelectedPatient
    )
  }
>
  {/* DetailButtonCell 컴포넌트를 사용한 Grid 컬럼 */}
  <GridColumn title="상세" width="70px" cell={(props) => 
    <DetailButtonCell 
      {...props} 
      expandedPatientId={expandedPatientId}
      setExpandedPatientId={setExpandedPatientId}
      setSelectedPatient={setSelectedPatient}
    />
  } />
</Grid>
```

### 5. 상담 액션 셀 컴포넌트 사용하기

```jsx
import { ActionCell } from 'components/common';

// GridColumn 컴포넌트에서 사용
<GridColumn title="상담" width="150px" cell={(props) => 
  <ActionCell {...props} setSelectedPatient={setSelectedPatient} />
} />
```
