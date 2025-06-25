# 환경 분리 및 배포 가이드

홈든 프론트엔드 프로젝트의 환경 분리 및 배포 설정 가이드입니다.

## 🏗️ 환경 구성

프로젝트는 3개의 환경으로 분리되어 있습니다:

- **Development**: 로컬 개발 환경
- **Staging**: 테스트 및 검증 환경 (develop 브랜치)
- **Production**: 실제 서비스 환경 (main 브랜치)

## 📁 환경 설정 파일

### `src/config/env.js`
환경별 설정을 중앙에서 관리하는 파일입니다.

```javascript
import config from 'src/config/env';

// 사용 예시
console.log(config.API_BASE_URL); // 현재 환경에 맞는 API URL
console.log(config.ENV); // 'development', 'staging', 'production'
```

## 🛠️ 빌드 스크립트

### 로컬 개발
```bash
npm start                # 개발 환경으로 시작
npm start:staging       # staging 환경으로 시작
```

### 빌드
```bash
npm run build           # 기본 빌드 (development)
npm run build:staging   # staging 환경 빌드
npm run build:production # production 환경 빌드
```

## 🚀 배포 설정

### GitHub Actions Workflows

#### 1. Staging 배포 (`.github/workflows/deploy-staging.yml`)
- **트리거**: `develop` 브랜치 push
- **환경**: staging
- **자동 배포**: 예

#### 2. Production 배포 (`.github/workflows/deploy-production.yml`)
- **트리거**: `main` 브랜치 push 또는 수동 실행
- **환경**: production
- **보안**: 수동 배포 시 "deploy" 입력 필요
- **테스트**: 배포 전 자동 테스트 실행

## 🔐 GitHub Secrets 설정

### Staging 환경 Secrets
```
STAGING_API_URL=https://staging-api.homeden.com
STAGING_AWS_ACCESS_KEY_ID=YOUR_STAGING_ACCESS_KEY
STAGING_AWS_SECRET_ACCESS_KEY=YOUR_STAGING_SECRET_KEY
STAGING_AWS_S3_BUCKET=homeden-staging-bucket
STAGING_AWS_CLOUDFRONT_ID=YOUR_STAGING_CLOUDFRONT_ID
```

### Production 환경 Secrets
```
PRODUCTION_API_URL=https://api.homeden.com
PRODUCTION_AWS_ACCESS_KEY_ID=YOUR_PRODUCTION_ACCESS_KEY
PRODUCTION_AWS_SECRET_ACCESS_KEY=YOUR_PRODUCTION_SECRET_KEY
PRODUCTION_AWS_S3_BUCKET=homeden-production-bucket
PRODUCTION_AWS_CLOUDFRONT_ID=YOUR_PRODUCTION_CLOUDFRONT_ID
```

## 🌍 환경 변수 설명

| 변수명 | 설명 | 예시 |
|--------|------|------|
| `REACT_APP_ENV` | 현재 환경 구분 | development, staging, production |
| `REACT_APP_BACK_END_API_URL` | 백엔드 API 서버 URL | https://api.homeden.com |

## 📋 배포 워크플로우

### Staging 배포
1. `develop` 브랜치에 코드 push
2. GitHub Actions가 자동으로 트리거
3. staging 환경 변수로 빌드
4. S3에 업로드 및 CloudFront 캐시 무효화
5. 배포 완료 알림

### Production 배포
1. `main` 브랜치에 코드 push 또는 수동 실행
2. 테스트 실행
3. production 환경 변수로 빌드
4. S3에 업로드 및 CloudFront 캐시 무효화
5. 배포 완료 알림

### 수동 Production 배포
1. GitHub Actions 탭으로 이동
2. "Deploy to Production" 워크플로우 선택
3. "Run workflow" 클릭
4. confirm_deployment 필드에 "deploy" 입력
5. "Run workflow" 실행

## 🔧 로컬 환경 설정

### 환경 변수 파일 생성 (옵션)
프로젝트 루트에 `.env.local` 파일을 생성하여 로컬 개발용 환경 변수를 설정할 수 있습니다:

```bash
# .env.local (git에 커밋되지 않음)
REACT_APP_ENV=development
REACT_APP_BACK_END_API_URL=http://localhost:3001
REACT_APP_TEST_ID=dev@test.com
REACT_APP_TEST_PW=devpassword
```

## 📝 주의사항

1. **보안**: Production 환경에서는 테스트 계정 정보를 포함하지 않습니다.
2. **브랜치 전략**: 
   - `develop` → staging 환경
   - `main` → production 환경
3. **환경 변수**: 새로운 환경 변수 추가 시 `src/config/env.js` 파일도 함께 업데이트해야 합니다.
4. **캐시 무효화**: 배포 후 CloudFront 캐시가 자동으로 무효화됩니다.

## 🐛 트러블슈팅

### 배포 실패 시
1. GitHub Secrets 설정 확인
2. AWS 권한 설정 확인
3. S3 버킷 및 CloudFront 설정 확인
4. 빌드 로그 확인

### 환경 변수 관련 이슈
1. `src/config/env.js` 파일 확인
2. 빌드 시 올바른 스크립트 사용 확인
3. GitHub Secrets 값 확인

## 📞 지원

환경 설정 또는 배포 관련 문제가 있을 경우 개발팀에 문의해주세요. 