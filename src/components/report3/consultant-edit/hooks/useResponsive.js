/**
 * useResponsive.js
 *-------------------------------------------------------------------------------------------
 * 반응형 디자인을 위한 커스텀 훅
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';

export const useResponsive = () => {
  const [isMobile, setIsMobile] = React.useState(false);
  const [isTablet, setIsTablet] = React.useState(false);

  React.useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 576);
      setIsTablet(width > 576 && width <= 992);
    };

    // 초기 실행
    handleResize();

    // 이벤트 리스너 등록
    window.addEventListener('resize', handleResize);

    // 클린업
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return { isMobile, isTablet };
};