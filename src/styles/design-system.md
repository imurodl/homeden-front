# HomeDen 디자인 시스템

## 1. 색상 팔레트 (Color Palette)

### Primary Colors
- **Primary Teal**: `#1DBFB0` - 메인 브랜드 색상 (버튼, 헤더, 강조)
- **Primary Teal Dark**: `#18A194` - hover 상태
- **Primary Teal Light**: `#E6FAF7` - 배경색, 비활성 상태

### Secondary Colors
- **White**: `#FFFFFF` - 주요 배경색
- **Light Gray**: `#F8F9FA` - 섹션 배경색
- **Gray**: `#E5E5E5` - 구분선, 테두리
- **Dark Gray**: `#6C757D` - 보조 텍스트
- **Black**: `#212529` - 주요 텍스트

### Semantic Colors
- **Success**: `#28A745`
- **Warning**: `#FFC107`
- **Error**: `#DC3545`
- **Info**: `#17A2B8`

### Feature Icon Colors
- **Hospital**: `#FF6B6B` - 빨간색 계열
- **Laboratory**: `#4ECDC4` - 청록색 계열
- **Pharmacy**: `#95E1D3` - 민트색 계열
- **Insurance**: `#F38181` - 연한 빨간색

## 2. 타이포그래피 (Typography)

### Font Family
```css
--font-primary: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
--font-korean: 'Noto Sans KR', 'Malgun Gothic', sans-serif;
```

### Font Sizes
- **Heading 1**: 32px / 2rem - 페이지 제목
- **Heading 2**: 24px / 1.5rem - 섹션 제목
- **Heading 3**: 20px / 1.25rem - 카드 제목
- **Body Large**: 16px / 1rem - 주요 본문
- **Body Regular**: 14px / 0.875rem - 일반 본문
- **Body Small**: 12px / 0.75rem - 보조 텍스트
- **Caption**: 11px / 0.6875rem - 캡션, 라벨

### Font Weights
- **Bold**: 700 - 제목, 강조
- **Medium**: 500 - 부제목, 버튼
- **Regular**: 400 - 본문

## 3. 스페이싱 시스템 (Spacing)

### Base Unit: 8px
```scss
$spacing-xs: 4px;    // 0.5 unit
$spacing-sm: 8px;    // 1 unit
$spacing-md: 16px;   // 2 units
$spacing-lg: 24px;   // 3 units
$spacing-xl: 32px;   // 4 units
$spacing-xxl: 48px;  // 6 units
$spacing-xxxl: 64px; // 8 units
```

## 4. 그리드 시스템 (Grid System)

### Container
- Max Width: 1200px
- Padding: 24px (모바일: 16px)

### Grid
- 12 Column Grid
- Gutter: 24px
- Responsive Breakpoints:
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px

## 5. 컴포넌트 스타일 가이드

### Buttons
```scss
// Primary Button
.btn-primary {
  background: #1DBFB0;
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  transition: all 0.3s ease;
  
  &:hover {
    background: #18A194;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(29, 191, 176, 0.3);
  }
}

// Secondary Button
.btn-secondary {
  background: white;
  color: #1DBFB0;
  border: 2px solid #1DBFB0;
  padding: 10px 22px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  
  &:hover {
    background: #E6FAF7;
  }
}
```

### Cards
```scss
.card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    transform: translateY(-4px);
  }
}

// Feature Card
.feature-card {
  background: #F8F9FA;
  border-radius: 16px;
  padding: 20px;
  text-align: center;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  
  .icon {
    width: 48px;
    height: 48px;
  }
  
  .title {
    font-size: 14px;
    font-weight: 500;
    color: #212529;
  }
}
```

### Navigation
```scss
.sidebar {
  width: 200px;
  background: white;
  padding: 24px 16px;
  
  .nav-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-radius: 8px;
    color: #6C757D;
    font-size: 14px;
    font-weight: 500;
    transition: all 0.2s ease;
    
    &:hover {
      background: #F8F9FA;
      color: #212529;
    }
    
    &.active {
      background: #1DBFB0;
      color: white;
    }
  }
}
```

### Hero Section
```scss
.hero-section {
  background: linear-gradient(135deg, #1DBFB0 0%, #18A194 100%);
  border-radius: 24px;
  padding: 40px;
  color: white;
  position: relative;
  overflow: hidden;
  
  h1 {
    font-size: 32px;
    font-weight: 700;
    margin-bottom: 16px;
  }
  
  .hero-image {
    position: absolute;
    right: 40px;
    bottom: 0;
    height: 200px;
  }
}
```

### Schedule Card
```scss
.schedule-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  
  .date-box {
    background: #1DBFB0;
    color: white;
    border-radius: 12px;
    padding: 16px;
    text-align: center;
    margin-bottom: 16px;
    
    .date {
      font-size: 32px;
      font-weight: 700;
      line-height: 1;
    }
    
    .day {
      font-size: 14px;
      margin-top: 4px;
    }
  }
}
```

### Message Card
```scss
.message-card {
  background: #1DBFB0;
  color: white;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  
  .avatar {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: white;
  }
  
  .content {
    flex: 1;
    
    .name {
      font-weight: 600;
      margin-bottom: 4px;
    }
    
    .message {
      font-size: 14px;
      opacity: 0.9;
    }
  }
}
```

## 6. 애니메이션 및 전환 효과

### Transitions
```scss
// 기본 전환
--transition-base: all 0.3s ease;
--transition-fast: all 0.2s ease;
--transition-slow: all 0.4s ease;

// Hover 효과
--hover-transform: translateY(-2px);
--hover-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
```

### 로딩 애니메이션
```scss
@keyframes pulse {
  0% {
    opacity: 0.6;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0.6;
  }
}

.skeleton {
  background: #E5E5E5;
  border-radius: 8px;
  animation: pulse 1.5s ease-in-out infinite;
}
```

## 7. 반응형 디자인 가이드라인

### Breakpoints
```scss
$mobile: 768px;
$tablet: 1024px;
$desktop: 1200px;

@mixin mobile {
  @media (max-width: #{$mobile}) {
    @content;
  }
}

@mixin tablet {
  @media (min-width: #{$mobile}) and (max-width: #{$tablet}) {
    @content;
  }
}

@mixin desktop {
  @media (min-width: #{$desktop}) {
    @content;
  }
}
```

### 레이아웃 조정
- **Mobile**: 사이드바 숨김, 단일 컬럼
- **Tablet**: 사이드바 축소, 2 컬럼 그리드
- **Desktop**: 전체 레이아웃, 3-4 컬럼 그리드

## 8. 접근성 가이드라인

### Color Contrast
- 텍스트와 배경 간 최소 4.5:1 대비율 유지
- 큰 텍스트(18px 이상)는 3:1 대비율 허용

### Focus States
```scss
:focus {
  outline: 2px solid #1DBFB0;
  outline-offset: 2px;
}
```

### ARIA Labels
- 모든 인터랙티브 요소에 적절한 ARIA 라벨 추가
- 스크린 리더 지원을 위한 시맨틱 HTML 사용

## 9. 아이콘 시스템

### Icon Sizes
- Small: 16px
- Medium: 24px
- Large: 32px
- Extra Large: 48px

### Icon Style
- Line weight: 2px
- Corner radius: 2px (rounded corners)
- Style: Outlined (not filled)

## 10. 그림자 시스템

```scss
--shadow-sm: 0 2px 4px rgba(0, 0, 0, 0.06);
--shadow-md: 0 4px 8px rgba(0, 0, 0, 0.08);
--shadow-lg: 0 8px 16px rgba(0, 0, 0, 0.1);
--shadow-xl: 0 16px 32px rgba(0, 0, 0, 0.12);
```