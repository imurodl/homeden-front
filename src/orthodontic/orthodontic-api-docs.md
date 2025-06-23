# 교정일기 API 문서

## 기본 정보
- Base URL: `http://localhost:9081`
- 인증: JWT Token (Header: `Authorization: Bearer {token}`)

## 환자용 API

### 1. 내 교정일기 목록 조회
```
GET /patient/orthodontic/diaries
```

Query Parameters:
- `page`: 페이지 번호 (default: 0)
- `size`: 페이지 크기 (default: 20)
- `sort`: 정렬 기준 (default: recordDate,desc)

Response:
```json
{
  "content": [
    {
      "id": 1,
      "patientId": 123,
      "patientName": "홍길동",
      "treatmentPhase": "치료중",
      "recordDate": "2024-01-15T10:00:00",
      "diaryType": "REGULAR",
      "dentistName": "김의사",
      "isVisibleToPatient": true,
      "thumbnailUrl": "https://s3-url...",
      "photoCount": 7,
      "commentCount": 2,
      "created": "2024-01-15T09:30:00"
    }
  ],
  "totalElements": 25,
  "totalPages": 2,
  "size": 20,
  "number": 0
}
```

### 2. 교정일기 상세 조회
```
GET /patient/orthodontic/diaries/{diaryId}
```

Response:
```json
{
  "id": 1,
  "patientId": 123,
  "patientName": "홍길동",
  "hospitalId": 456,
  "dentistId": "dentist001",
  "dentistName": "김의사",
  "treatmentPhase": "치료중",
  "recordDate": "2024-01-15T10:00:00",
  "diaryType": "REGULAR",
  "isVisibleToPatient": true,
  "notificationSent": true,
  "photos": [
    {
      "id": 1,
      "fileId": 789,
      "fileUrl": "https://s3-signed-url...",
      "photoType": "정면",
      "photoCategory": "INTRAORAL",
      "photoOrder": 1,
      "caption": "치료 3개월차 정면 사진",
      "aiCavityResult": {
        "detected": false,
        "confidence": 0.95
      },
      "aiCavityModified": null
    }
  ],
  "comments": [
    {
      "id": 1,
      "commentText": "치료 경과가 매우 좋습니다.",
      "commentType": "CUSTOM",
      "createdBy": "dentist001",
      "createdByName": "김의사",
      "created": "2024-01-15T10:30:00"
    }
  ],
  "comparisons": [],
  "created": "2024-01-15T09:30:00",
  "updated": "2024-01-15T10:30:00"
}
```

### 3. AI 분석 결과 조회
```
GET /patient/orthodontic/photos/{photoId}/ai-analysis
```

Response:
```json
{
  "photoId": 123,
  "photoType": "상악교합면",
  "originalResult": {
    "detected": true,
    "cavityCount": 2,
    "locations": [
      {"tooth": "16", "surface": "occlusal", "confidence": 0.87},
      {"tooth": "26", "surface": "occlusal", "confidence": 0.92}
    ]
  },
  "modifiedResult": {
    "detected": true,
    "cavityCount": 1,
    "locations": [
      {"tooth": "16", "surface": "occlusal", "confidence": 0.87}
    ],
    "doctorNote": "26번 치아는 착색으로 판단됨"
  },
  "hasModification": true
}
```

### 4. 치료 단계별 조회
```
GET /patient/orthodontic/diaries/phase/{treatmentPhase}
```

Path Parameters:
- `treatmentPhase`: 치료전 | 치료중 | 치료후

## 의료진용 API

### 1. 교정일기 생성
```
POST /member/orthodontic/diaries
```

Request Body:
```json
{
  "patientId": 123,
  "treatmentPhase": "치료중",
  "recordDate": "2024-01-15T10:00:00",
  "diaryType": "REGULAR",
  "isVisibleToPatient": true,
  "photos": [
    {
      "fileId": 789,
      "photoType": "정면",
      "photoCategory": "INTRAORAL",
      "photoOrder": 1,
      "caption": "치료 3개월차"
    }
  ],
  "comments": [
    {
      "commentText": "치료 경과가 좋습니다.",
      "commentType": "CUSTOM",
      "templateId": null
    }
  ],
  "comparisons": []
}
```

### 2. 교정일기 수정
```
PUT /member/orthodontic/diaries/{diaryId}
```

Request Body: (생성과 동일)

### 3. 교정일기 삭제
```
DELETE /member/orthodontic/diaries/{diaryId}
```

### 4. 교정일기 검색
```
GET /member/orthodontic/diaries
```

Query Parameters:
- `patientName`: 환자명 (optional)
- `treatmentPhase`: 치료단계 (optional)
- `startDate`: 시작일 (optional, ISO format)
- `endDate`: 종료일 (optional, ISO format)
- `isVisibleToPatient`: 환자 공개 여부 (optional)
- `page`, `size`, `sort`: 페이징 파라미터

### 5. AI 충치 분석 요청
```
POST /member/orthodontic/photos/{photoId}/ai-analysis
```

Response:
```json
{
  "status": "ACCEPTED",
  "message": "AI 분석이 시작되었습니다."
}
```

### 6. AI 분석 결과 수정
```
PUT /member/orthodontic/photos/{photoId}/ai-analysis
```

Request Body:
```json
{
  "detected": true,
  "cavityCount": 1,
  "locations": [
    {"tooth": "16", "surface": "occlusal", "confidence": 0.87}
  ],
  "doctorNote": "26번 치아는 착색으로 판단됨"
}
```

### 7. 일괄 AI 분석
```
POST /member/orthodontic/diaries/{diaryId}/ai-analysis/batch
```

### 8. 병원 통계 조회
```
GET /member/orthodontic/statistics?startDate=2024-01-01T00:00:00&endDate=2024-12-31T23:59:59
```

Response:
```json
{
  "totalDiaries": 150,
  "byPhase": {
    "치료전": 30,
    "치료중": 100,
    "치료후": 20
  },
  "byType": {
    "REGULAR": 120,
    "COMPARISON": 30
  },
  "photoStats": {
    "totalPhotos": 1050,
    "aiAnalyzed": 200,
    "cavityDetected": 45
  }
}
```

### 9. 코멘트 템플릿 생성
```
POST /member/orthodontic/templates
```

Query Parameters:
- `templateName`: 템플릿명
- `templateText`: 템플릿 내용
- `category`: 카테고리 (optional)

### 10. 템플릿 목록 조회
```
GET /member/orthodontic/templates?category=치료중
```

### 11. 템플릿 수정
```
PUT /member/orthodontic/templates/{templateId}
```

### 12. 템플릿 삭제
```
DELETE /member/orthodontic/templates/{templateId}
```

### 13. 템플릿 카테고리 목록
```
GET /member/orthodontic/templates/categories
```

## 공통 에러 응답

```json
{
  "error": "UNKNOWN",
  "message": "환자를 찾을 수 없습니다.",
  "timestamp": "2024-01-15T10:00:00"
}
```

## 파일 업로드 (별도 API)

교정일기 생성 전에 파일을 먼저 업로드해야 합니다:

```
POST /file/upload
Content-Type: multipart/form-data

Form Data:
- file: (binary)
```

Response:
```json
{
  "fileId": 789,
  "fileName": "photo.jpg",
  "fileUrl": "https://s3-url..."
}
```

## 인증 관련

### 환자 로그인
```
POST /patient/auth/login
```

### 의료진 로그인
```
POST /member/auth/login
```



⏺ Summary

  I've successfully implemented the orthodontic diary
  functionality for your backend repository. Here's what was
  accomplished:

  1. Database Schema ✅

  - Created 5 tables for orthodontic diary management
  - Includes diary, photos, comments, comparisons, and
  templates

  2. Entity Classes ✅

  - HdOrthodonticDiaryEntity
  - HdOrthodonticDiaryPhotoEntity
  - HdOrthodonticDiaryCommentEntity
  - HdOrthodonticDiaryComparisonEntity
  - HdOrthodonticCommentTemplateEntity

  3. DTOs ✅

  - HdOrthodonticDiaryDto (detailed view)
  - HdOrthodonticDiaryListDto (list view)
  - HdOrthodonticDiaryRequestDto (create/update requests)

  4. Repositories ✅

  - Main repositories with JPA methods
  - Custom QueryDSL implementation for complex queries

  5. Services ✅

  - HdOrthodonticDiaryService (core business logic)
  - HdOrthodonticTemplateService (template management)
  - HdOrthodonticAiAnalysisService (AI cavity detection)

  6. Controllers ✅

  - HdPatientOrthodonticController (patient endpoints)
  - HdMemberOrthodonticController (medical staff endpoints)

  7. Key Features Implemented ✅

  - Photo uploads with S3 integration
  - AI cavity detection for occlusal photos
  - Before/after photo comparisons
  - Medical staff comments with templates
  - Patient visibility controls
  - Hospital-based access control

  The application is now running on port 9081 with the database
   on port 3306. All compilation issues have been resolved and
  the Docker containers are running successfully.

> 각각이 어떤 역할을 하는건지 한글로 자세히 설명해줘

⏺ 교정일기 기능 구현 상세 설명

  1. 데이터베이스 스키마 (Database Schema)

  테이블 구조:

  - orthodontic_diary (교정일기 메인 테이블)
    - 환자의 교정 치료 과정을 기록하는 핵심 테이블
    - 환자 ID, 병원 ID, 담당의사 ID, 치료단계, 기록일시 등 저장
    - 환자 공개 여부, 알림 발송 여부 관리
  - orthodontic_diary_photo (교정일기 사진 테이블)
    - 구강 내 사진 5장(정면, 좌측, 우측, 상악교합면, 하악교합면)과 X-ray 2장 저장
    - AI 충치 분석 결과를 JSON 형태로 저장 (원본 결과 + 의료진 수정 결과)
    - 사진 순서, 캡션, 카테고리 관리
  - orthodontic_diary_comment (교정일기 코멘트 테이블)
    - 의료진이 작성하는 소견과 코멘트 저장
    - 일반 코멘트와 템플릿 기반 코멘트 구분
    - 작성자, 작성시간 추적
  - orthodontic_diary_comparison (사진 비교 테이블)
    - 치료 전후 사진 비교 기능
    - 이전 사진 ID와 현재 사진 ID 연결
    - 비교 유형(전후비교, 진행상황 등)과 비교 소견 저장
  - orthodontic_comment_template (코멘트 템플릿 테이블)
    - 병원별로 자주 사용하는 코멘트 템플릿 관리
    - 카테고리별 분류 (치료단계별, 상황별 등)
    - 활성/비활성 상태 관리

  2. 엔티티 클래스 (Entity Classes)

  각 엔티티는 JPA를 사용해 데이터베이스 테이블과 매핑됩니다:

  - HdOrthodonticDiaryEntity
    - 교정일기의 기본 정보를 담는 엔티티
    - @OneToMany 관계로 사진, 코멘트, 비교 정보와 연결
    - 생성/수정 시간 자동 관리 (@CreationTimestamp, @UpdateTimestamp)
  - HdOrthodonticDiaryPhotoEntity
    - S3에 저장된 파일과 연결 (fileId)
    - AI 분석 결과를 JSON 타입으로 저장
    - 사진 타입별 분류 (구강내사진, X-ray 등)
  - HdOrthodonticDiaryCommentEntity
    - 의료진 코멘트 저장
    - 템플릿 참조 가능 (templateId)
    - 작성자 정보 추적
  - HdOrthodonticDiaryComparisonEntity
    - 두 사진 간의 비교 정보 저장
    - 비교 타입과 소견 관리
  - HdOrthodonticCommentTemplateEntity
    - 병원별 코멘트 템플릿 관리
    - 카테고리별 분류 지원

  3. DTO 클래스 (Data Transfer Objects)

  API 요청/응답에 사용되는 데이터 전송 객체:

  - HdOrthodonticDiaryDto
    - 교정일기 상세 조회 시 사용
    - 중첩 DTO 포함:
        - DiaryPhotoDto: 사진 정보 + S3 서명된 URL
      - DiaryCommentDto: 코멘트 + 작성자 정보
      - DiaryComparisonDto: 비교 정보 + 전후 사진
    - 환자명, 의사명 등 조인된 정보 포함
  - HdOrthodonticDiaryListDto
    - 목록 조회용 간략한 정보
    - 썸네일 URL, 사진 개수, 코멘트 개수 포함
    - 페이징 처리 지원
  - HdOrthodonticDiaryRequestDto
    - 생성/수정 요청용 DTO
    - 중첩 DTO:
        - PhotoUploadDto: 사진 업로드 정보
      - CommentDto: 코멘트 작성 정보
      - ComparisonDto: 비교 설정 정보

  4. Repository 계층

  기본 Repository:

  - HdOrthodonticDiaryRepository
    - JPA 기본 CRUD 기능
    - 커스텀 QueryDSL 인터페이스 상속
  - HdOrthodonticDiaryPhotoRepository
    - 사진별 조회, 교합면 사진 필터링
    - AI 분석 결과 조회
  - HdOrthodonticDiaryCommentRepository
    - 일기별 코멘트 조회 (최신순)
  - HdOrthodonticDiaryComparisonRepository
    - 비교 정보 조회
  - HdOrthodonticCommentTemplateRepository
    - 병원별, 카테고리별 템플릿 조회
    - 사용 빈도 통계

  QueryDSL 구현:

  - HdOrthodonticDiaryRepositoryImpl
    - 복잡한 검색 조건 처리 (환자명, 치료단계, 날짜 범위 등)
    - 서브쿼리로 사진/코멘트 개수 계산
    - 동적 쿼리 생성으로 유연한 검색

  5. Service 계층

  비즈니스 로직을 처리하는 서비스:

  HdOrthodonticDiaryService (핵심 서비스)

  주요 기능:
  - createDiary: 교정일기 생성
    - 환자/의료진 정보 검증
    - 병원 소속 확인 (HospitalDentist 연결)
    - 사진, 코멘트, 비교 정보 저장
    - 환자 알림 발송 (공개 설정 시)
  - updateDiary: 교정일기 수정
    - 권한 검증 (작성자만 수정 가능)
    - 기존 데이터 삭제 후 재저장
  - getDiaryDetail: 상세 조회
    - 관련 정보 조인 (환자명, 의사명)
    - S3 서명된 URL 생성
    - AI 분석 결과 포함
  - searchDiaries: 검색/필터링
    - 병원별, 환자명, 치료단계, 날짜 범위 검색
    - 페이징 처리
  - deleteDiary: 삭제
    - Cascade 설정으로 관련 데이터 자동 삭제

  HdOrthodonticTemplateService (템플릿 관리)

  - createTemplate: 템플릿 생성
  - updateTemplate: 템플릿 수정
  - getTemplatesByCategory: 카테고리별 조회
  - getMostUsedTemplates: 사용 빈도 통계

  HdOrthodonticAiAnalysisService (AI 분석)

  - analyzeOcclusalPhoto: 단일 교합면 사진 분석
    - WebClient로 AI 서버에 비동기 요청
    - 파일 바이너리를 MultipartBodyBuilder로 전송
    - 30초 타임아웃 설정
    - 분석 결과 저장
  - analyzeBatchOcclusalPhotos: 일괄 분석
    - 여러 교합면 사진 동시 분석
    - CompletableFuture로 비동기 처리
  - updateAiAnalysisResult: 의료진 수정
    - AI 결과를 의료진이 검토/수정
    - 원본과 수정본 별도 저장

  6. Controller 계층

  REST API 엔드포인트 제공:

  HdPatientOrthodonticController (환자용)

  - GET /patient/orthodontic/diaries - 내 교정일기 목록
  - GET /patient/orthodontic/diaries/{id} - 교정일기 상세
  - GET /patient/orthodontic/photos/{id}/ai-analysis - AI 분석 결과
  - GET /patient/orthodontic/diaries/phase/{phase} - 치료단계별 조회

  주요 특징:
  - 환자 본인의 데이터만 접근 가능
  - 공개된 일기만 조회 가능
  - 인증 토큰으로 환자 ID 확인

  HdMemberOrthodonticController (의료진용)

  교정일기 관리:
  - POST /member/orthodontic/diaries - 생성
  - PUT /member/orthodontic/diaries/{id} - 수정
  - DELETE /member/orthodontic/diaries/{id} - 삭제
  - GET /member/orthodontic/diaries - 검색
  - GET /member/orthodontic/diaries/{id} - 상세

  AI 분석:
  - POST /member/orthodontic/photos/{id}/ai-analysis - 분석 요청
  - PUT /member/orthodontic/photos/{id}/ai-analysis - 결과 수정
  - POST /member/orthodontic/diaries/{id}/ai-analysis/batch - 일괄 분석

  템플릿 관리:
  - POST /member/orthodontic/templates - 템플릿 생성
  - GET /member/orthodontic/templates - 목록 조회
  - PUT /member/orthodontic/templates/{id} - 수정
  - DELETE /member/orthodontic/templates/{id} - 삭제

  통계:
  - GET /member/orthodontic/statistics - 병원 통계

  주요 특징:
  - 병원 소속 확인 (HospitalDentist)
  - 역할 기반 접근 제어
  - Swagger 문서화

  7. 주요 기능 흐름

  교정일기 생성 흐름:

  1. 의료진이 환자 선택하여 일기 생성 요청
  2. 의료진의 병원 소속 확인
  3. 환자 정보 검증
  4. 교정일기 기본 정보 저장
  5. 사진 파일 S3 업로드 및 메타데이터 저장
  6. 의료진 코멘트 저장 (템플릿 활용 가능)
  7. 비교 분석 설정 (COMPARISON 타입인 경우)
  8. 환자 공개 설정 시 푸시 알림 발송

  AI 충치 분석 흐름:

  1. 교합면 사진 선택
  2. S3에서 파일 바이너리 조회
  3. AI 서버로 멀티파트 전송
  4. 분석 결과 JSON 수신
  5. 결과를 데이터베이스에 저장
  6. 의료진이 결과 검토 및 수정
  7. 환자 앱에서 결과 확인

  접근 권한 체계:

  - 환자: 본인의 공개된 일기만 조회
  - 의료진: 소속 병원의 모든 일기 관리
  - 병원 간 격리: 타 병원 데이터 접근 불가

  이러한 구조로 교정 치료 과정을 체계적으로 기록하고, AI를 활용한 충치 검진을 지원하며,
  의료진과 환자 간의 효과적인 소통을 가능하게 합니다.

> 프론트 코드를 만들고 싶은데 프론트 레포를 열면 너가 지금 까지 한거 연결이 
  안되서...어떻게 개발하는게 좋아?

⏺ 프론트엔드 개발을 위한 몇 가지 방법을 제안드립니다:

  1. API 문서 생성 방법

  Swagger UI 활용

  현재 백엔드에 Swagger가 설정되어 있으므로:

  # Docker 컨테이너가 실행 중일 때
  http://localhost:9081/swagger-ui/index.html

  여기서 모든 API 엔드포인트를 확인하고 테스트할 수 있습니다.

  API 명세서 만들기

  제가 구현한 API 명세서를 정리해드릴게요:

⏺ Write(orthodontic-api-docs.md)
  ⎿  Wrote 326 lines to orthodontic-api-docs.md                 
     # 교정일기 API 문서
     ## 기본 정보
     - Base URL: `http://localhost:9081`
     - 인증: JWT Token (Header: `Authorization: Bearer {token}`)
     ## 환자용 API
     ### 1. 내 교정일기 목록 조회
     ```
     … +316 lines (ctrl+r to expand)

⏺ 2. 프론트엔드 개발 환경 구성

  Mock Server 활용

  // mock-server.js
  const jsonServer = require('json-server');
  const server = jsonServer.create();
  const router = jsonServer.router('db.json');
  const middlewares = jsonServer.defaults();

  server.use(middlewares);
  server.use(jsonServer.bodyParser);

  // Custom routes
  server.post('/patient/orthodontic/diaries', (req, res) => {
    res.jsonp({
      content: [
        {
          id: 1,
          patientName: "홍길동",
          treatmentPhase: "치료중",
          recordDate: new Date().toISOString(),
          photoCount: 7,
          commentCount: 2
        }
      ],
      totalElements: 1
    });
  });

  server.use(router);
  server.listen(3001);

  Postman Collection 생성

  제가 Postman collection을 만들어드릴게요:

⏺ Write(orthodontic-postman-collection.json)
  ⎿  Wrote 138 lines to orthodontic-postman-collection.json                
     {
       "info": {
         "name": "Orthodontic Diary API",
         "description": "교정일기 API 컬렉션",
         "schema":
     "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
       },
       "item": [
         {
           "name": "Patient APIs",
           "item": [
     … +128 lines (ctrl+r to expand)

⏺ 3. 프론트엔드 개발 가이드

  React 컴포넌트 예시

  // OrthodonticDiaryList.jsx
  import React, { useState, useEffect } from 'react';
  import axios from 'axios';

  const OrthodonticDiaryList = () => {
    const [diaries, setDiaries] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      fetchDiaries();
    }, []);

    const fetchDiaries = async () => {
      try {
        const response = await axios.get('/patient/orthodontic/diaries', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        setDiaries(response.data.content);
      } catch (error) {
        console.error('Failed to fetch diaries:', error);
      } finally {
        setLoading(false);
      }
    };

    return (
      <div>
        <h2>내 교정일기</h2>
        {loading ? (
          <p>로딩중...</p>
        ) : (
          <div className="diary-grid">
            {diaries.map(diary => (
              <DiaryCard key={diary.id} diary={diary} />
            ))}
          </div>
        )}
      </div>
    );
  };

  TypeScript 인터페이스

  // types/orthodontic.ts
  export interface OrthodonticDiary {
    id: number;
    patientId: number;
    patientName: string;
    treatmentPhase: '치료전' | '치료중' | '치료후';
    recordDate: string;
    diaryType: 'REGULAR' | 'COMPARISON';
    dentistName: string;
    isVisibleToPatient: boolean;
    thumbnailUrl?: string;
    photoCount: number;
    commentCount: number;
  }

  export interface DiaryPhoto {
    id: number;
    fileId: number;
    fileUrl: string;
    photoType: string;
    photoCategory: 'INTRAORAL' | 'XRAY';
    photoOrder: number;
    caption?: string;
    aiCavityResult?: AiResult;
  }

  export interface AiResult {
    detected: boolean;
    cavityCount?: number;
    confidence: number;
    locations?: CavityLocation[];
  }

  4. 개발 팁

  CORS 설정

  백엔드에 CORS 설정이 필요한 경우:
  @Configuration
  public class CorsConfig {
      @Bean
      public WebMvcConfigurer corsConfigurer() {
          return new WebMvcConfigurer() {
              @Override
              public void addCorsMappings(CorsRegistry registry) {
                  registry.addMapping("/**")
                      .allowedOrigins("http://localhost:3000")
                      .allowedMethods("*")
                      .allowedHeaders("*")
                      .allowCredentials(true);
              }
          };
      }
  }

  프록시 설정 (React)

  // package.json
  {
    "proxy": "http://localhost:9081"
  }

  또는 setupProxy.js:
  const { createProxyMiddleware } = require('http-proxy-middleware');

  module.exports = function(app) {
    app.use(
      '/api',
      createProxyMiddleware({
        target: 'http://localhost:9081',
        changeOrigin: true,
      })
    );
  };

  5. 테스트 데이터 생성

⏺ Write(src/main/resources/database/mysql/orthodontic_test_data.sql)
  ⎿  Wrote 91 lines to                                                        
     src/main/resources/database/mysql/orthodontic_test_data.sql
     -- 테스트 데이터 삽입
     -- 1. 코멘트 템플릿 데이터
     INSERT INTO orthodontic_comment_template (hospital_id, template_name,
     template_text, category, is_active) VALUES
     (1, '치료 시작 안내', '교정 치료를 시작하신 것을 축하드립니다. 초기에는 
     약간의 불편함이 있을 수 있으나 곧 적응하실 것입니다.', '치료전', true),
     (1, '정기 점검 - 양호', '치료 경과가 매우 양호합니다. 현재 진행 상황에 
     따라 계획대로 치료가 진행되고 있습니다.', '치료중', true),
     (1, '정기 점검 - 주의', '구강 위생 관리에 더 신경 써주시기 바랍니다. 
     치태가 관찰되고 있습니다.', '치료중', true),
     (1, '와이어 교체', '오늘 와이어를 교체하였습니다. 2-3일간 약간의 통증이 
     있을 수 있습니다.', '치료중', true),
     (1, '치료 완료', '교정 치료가 성공적으로 완료되었습니다. 유지 장치 착용을 
     꼭 지켜주세요.', '치료후', true);
     … +81 lines (ctrl+r to expand)

⏺ 6. 프론트엔드 시작하기

  기본 프로젝트 구조 예시:

  orthodontic-frontend/
  ├── src/
  │   ├── components/
  │   │   ├── diary/
  │   │   │   ├── DiaryList.jsx
  │   │   │   ├── DiaryDetail.jsx
  │   │   │   ├── DiaryForm.jsx
  │   │   │   └── PhotoUploader.jsx
  │   │   ├── ai/
  │   │   │   ├── AiAnalysisResult.jsx
  │   │   │   └── AiAnalysisButton.jsx
  │   │   └── common/
  │   │       ├── Layout.jsx
  │   │       └── Loading.jsx
  │   ├── services/
  │   │   ├── api.js
  │   │   ├── orthodonticService.js
  │   │   └── authService.js
  │   ├── hooks/
  │   │   ├── useAuth.js
  │   │   └── useDiary.js
  │   └── utils/
  │       └── constants.js

  API Service 예시:

  // services/orthodonticService.js
  import axios from 'axios';

  const API_BASE_URL = process.env.REACT_APP_API_URL ||
  'http://localhost:9081';

  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // 요청 인터셉터 - 토큰 추가
  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  export const orthodonticService = {
    // 환자용 API
    patient: {
      getDiaries: (params) => api.get('/patient/orthodontic/diaries', { params
   }),
      getDiaryDetail: (id) => api.get(`/patient/orthodontic/diaries/${id}`),
      getAiResult: (photoId) =>
  api.get(`/patient/orthodontic/photos/${photoId}/ai-analysis`),
    },

    // 의료진용 API
    member: {
      createDiary: (data) => api.post('/member/orthodontic/diaries', data),
      updateDiary: (id, data) => api.put(`/member/orthodontic/diaries/${id}`,
  data),
      deleteDiary: (id) => api.delete(`/member/orthodontic/diaries/${id}`),
      searchDiaries: (params) => api.get('/member/orthodontic/diaries', {
  params }),
      requestAiAnalysis: (photoId) =>
  api.post(`/member/orthodontic/photos/${photoId}/ai-analysis`),
    },
  };