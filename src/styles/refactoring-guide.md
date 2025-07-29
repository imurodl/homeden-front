# HomeDen 디자인 시스템 리팩토링 가이드

## 개요
이 가이드는 기존 HomeDen Front 프로젝트의 컴포넌트를 새로운 디자인 시스템으로 리팩토링하는 방법을 설명합니다.

## 1. SCSS 설정

### 1.1 전역 스타일 파일 구조
```
src/styles/
├── _variables.scss      // 디자인 토큰
├── _mixins.scss         // 재사용 가능한 믹스인
├── _base.scss           // 기본 스타일 리셋
├── _utilities.scss      // 유틸리티 클래스
└── main.scss           // 메인 스타일 파일
```

### 1.2 main.scss 설정
```scss
// main.scss
@import 'variables';
@import 'mixins';
@import 'base';
@import 'utilities';

// Kendo UI 오버라이드
@import 'kendo-overrides';
```

## 2. 컴포넌트 리팩토링 예제

### 2.1 버튼 컴포넌트 리팩토링

**기존 코드:**
```jsx
<Button 
  style={{ 
    backgroundColor: '#1DBFB0', 
    color: 'white',
    padding: '10px 20px',
    borderRadius: '5px'
  }}
>
  Click Me
</Button>
```

**리팩토링 후:**
```jsx
// Button.jsx
import './Button.scss';

const Button = ({ variant = 'primary', size = 'medium', children, ...props }) => {
  return (
    <button 
      className={`btn btn-${variant} btn-${size}`}
      {...props}
    >
      {children}
    </button>
  );
};

// Button.scss
@import '../../styles/variables';
@import '../../styles/mixins';

.btn {
  &.btn-primary {
    @include button-primary;
  }
  
  &.btn-secondary {
    @include button-secondary;
  }
  
  &.btn-ghost {
    @include button-ghost;
  }
  
  &.btn-small {
    @include button-sm;
  }
  
  &.btn-large {
    @include button-lg;
  }
}
```

### 2.2 카드 컴포넌트 리팩토링

**기존 코드:**
```jsx
<div style={{
  background: 'white',
  borderRadius: '10px',
  padding: '20px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
}}>
  {content}
</div>
```

**리팩토링 후:**
```jsx
// Card.jsx
import './Card.scss';

const Card = ({ hoverable = false, className = '', children }) => {
  return (
    <div className={`card ${hoverable ? 'card-hoverable' : ''} ${className}`}>
      {children}
    </div>
  );
};

// Card.scss
@import '../../styles/variables';
@import '../../styles/mixins';

.card {
  @include card-base;
  
  &.card-hoverable {
    @include card-hover;
  }
}
```

### 2.3 사이드바 네비게이션 리팩토링

**기존 Main.jsx의 사이드바:**
```jsx
// 리팩토링 전
<div className="drawer-container">
  <Drawer expanded={expanded}>
    <DrawerContent>
      {items.map(item => (
        <div 
          className={selectedId === item.id ? 'k-selected' : ''}
          onClick={() => handleSelect(item.id)}
        >
          {item.text}
        </div>
      ))}
    </DrawerContent>
  </Drawer>
</div>
```

**리팩토링 후:**
```jsx
// Sidebar.jsx
import './Sidebar.scss';

const Sidebar = ({ items, selectedId, onSelect }) => {
  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {items.map(item => (
          <button
            key={item.id}
            className={`nav-item ${selectedId === item.id ? 'active' : ''}`}
            onClick={() => onSelect(item.id)}
          >
            {item.icon && <span className="nav-icon">{item.icon}</span>}
            <span className="nav-text">{item.text}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

// Sidebar.scss
@import '../../styles/variables';
@import '../../styles/mixins';

.sidebar {
  width: $sidebar-width;
  background: $sidebar-bg;
  padding: $sidebar-padding;
  height: 100vh;
  overflow-y: auto;
  @include custom-scrollbar;
  
  @include mobile {
    width: 100%;
    height: auto;
  }
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: $spacing-xs;
}

.nav-item {
  @include button-base;
  width: 100%;
  justify-content: flex-start;
  padding: $sidebar-item-padding;
  color: $text-secondary;
  background: transparent;
  border-radius: $sidebar-item-radius;
  gap: $spacing-md;
  
  .nav-icon {
    font-size: 20px;
    width: 24px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  
  .nav-text {
    flex: 1;
    text-align: left;
  }
  
  &:hover {
    background: $gray-100;
    color: $text-primary;
  }
  
  &.active {
    background: $primary;
    color: $white;
  }
}
```

### 2.4 대시보드 히어로 섹션 리팩토링

**리팩토링 후:**
```jsx
// HeroSection.jsx
import './HeroSection.scss';

const HeroSection = ({ title, subtitle, image, actions }) => {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <h1 className="hero-title">{title}</h1>
        {subtitle && <p className="hero-subtitle">{subtitle}</p>}
        {actions && (
          <div className="hero-actions">
            {actions}
          </div>
        )}
      </div>
      {image && (
        <div className="hero-image">
          <img src={image} alt="" />
        </div>
      )}
    </section>
  );
};

// HeroSection.scss
@import '../../styles/variables';
@import '../../styles/mixins';

.hero-section {
  background: $hero-gradient;
  border-radius: $hero-radius;
  padding: $hero-padding;
  color: $white;
  position: relative;
  overflow: hidden;
  min-height: 200px;
  
  @include mobile {
    padding: $hero-padding-mobile;
  }
}

.hero-content {
  position: relative;
  z-index: 1;
  max-width: 60%;
  
  @include mobile {
    max-width: 100%;
  }
}

.hero-title {
  @include heading-1;
  margin-bottom: $spacing-md;
}

.hero-subtitle {
  @include body-text;
  opacity: 0.9;
  margin-bottom: $spacing-lg;
}

.hero-actions {
  display: flex;
  gap: $spacing-md;
  flex-wrap: wrap;
}

.hero-image {
  position: absolute;
  right: $hero-padding;
  bottom: 0;
  height: 80%;
  
  @include mobile {
    display: none;
  }
  
  img {
    height: 100%;
    width: auto;
    object-fit: contain;
  }
}
```

## 3. Kendo UI 컴포넌트 스타일 오버라이드

### 3.1 Kendo 버튼 오버라이드
```scss
// kendo-overrides.scss
.k-button {
  @include button-base;
  
  &.k-button-solid-primary {
    @include button-primary;
  }
  
  &.k-button-outline-primary {
    @include button-secondary;
  }
}
```

### 3.2 Kendo 입력 필드 오버라이드
```scss
.k-textbox,
.k-input,
.k-dropdown {
  @include input-base;
}

.k-form-field {
  margin-bottom: $spacing-lg;
  
  .k-label {
    @include body-text;
    color: $text-secondary;
    margin-bottom: $spacing-sm;
    display: block;
  }
}
```

## 4. 반응형 디자인 적용

### 4.1 그리드 시스템 사용
```jsx
// GridExample.jsx
import './Grid.scss';

const Dashboard = () => {
  return (
    <div className="container">
      <div className="row">
        <div className="col-12 col-md-8">
          <HeroSection />
        </div>
        <div className="col-12 col-md-4">
          <ScheduleCard />
        </div>
      </div>
    </div>
  );
};

// Grid.scss
.container {
  @include make-container;
}

.row {
  @include make-row;
}

.col-12 {
  @include make-col(12);
}

@include min-width($breakpoint-md) {
  .col-md-8 {
    @include make-col(8);
  }
  
  .col-md-4 {
    @include make-col(4);
  }
}
```

## 5. 다크 모드 지원 (선택사항)

### 5.1 CSS 변수 사용
```scss
// _root.scss
:root {
  --color-primary: #{$primary};
  --color-background: #{$white};
  --color-text: #{$text-primary};
}

[data-theme="dark"] {
  --color-primary: #{$primary-light};
  --color-background: #{$gray-900};
  --color-text: #{$white};
}
```

## 6. 성능 최적화 팁

### 6.1 SCSS 파일 분할
- 컴포넌트별로 개별 SCSS 파일 생성
- 공통 스타일은 믹스인으로 추출
- 사용하지 않는 스타일 제거

### 6.2 CSS 모듈 사용 (선택사항)
```jsx
// Button.module.scss
.button {
  @include button-primary;
}

// Button.jsx
import styles from './Button.module.scss';

<button className={styles.button}>Click Me</button>
```

## 7. 마이그레이션 체크리스트

- [ ] SCSS 변수 및 믹스인 파일 import
- [ ] 인라인 스타일을 클래스로 변환
- [ ] 하드코딩된 색상값을 변수로 교체
- [ ] 반응형 브레이크포인트 적용
- [ ] Kendo UI 컴포넌트 스타일 오버라이드
- [ ] 접근성 개선 (focus states, ARIA labels)
- [ ] 애니메이션 및 트랜지션 추가
- [ ] 다크 모드 지원 (선택사항)

## 8. 주의사항

1. **점진적 마이그레이션**: 전체 프로젝트를 한 번에 변경하지 말고, 페이지나 기능 단위로 점진적으로 적용
2. **기존 기능 유지**: 스타일 변경 시 기능이 손상되지 않도록 주의
3. **테스트**: 각 컴포넌트 변경 후 다양한 화면 크기에서 테스트
4. **문서화**: 새로운 컴포넌트나 패턴 추가 시 문서 업데이트

## 9. 리소스

- [디자인 시스템 문서](/src/styles/design-system.md)
- [SCSS 변수 파일](/src/styles/_variables.scss)
- [SCSS 믹스인 파일](/src/styles/_mixins.scss)