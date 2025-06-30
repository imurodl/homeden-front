import html2canvas from 'html2canvas';
import { saveAs } from 'file-saver';

/**
 * 메타데이터 헤더 생성
 * @param {Object} reportData - 리포트 데이터
 * @param {Object} loginInfo - 로그인 정보
 * @returns {Object} 메타데이터 객체
 */
export const createMetadataHeader = (reportData, loginInfo) => {
  return {
    patientName: reportData?.patient_name || '환자명 없음',
    checkupDate: reportData?.created || reportData?.checkup_date || '날짜 없음',
    doctor: reportData?.dentist_name || reportData?.doctor_name || '담당의사 없음',
    consultant: reportData?.consultant_name || loginInfo?.name || '상담자 없음'
  };
};

/**
 * 메타데이터를 포함한 헤더 엘리먼트 생성
 * @param {Object} metadata - 메타데이터 객체
 * @returns {HTMLElement} 헤더 엘리먼트
 */
export const createMetadataElement = (metadata) => {
  const headerDiv = document.createElement('div');
  headerDiv.className = 'capture-metadata-header';
  headerDiv.style.cssText = `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 25px 30px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  `;

  // 병원 로고 및 제목 영역
  const titleSection = document.createElement('div');
  titleSection.style.cssText = `
    text-align: center;
    margin-bottom: 20px;
  `;
  titleSection.innerHTML = `
    <h2 style="
      color: white;
      font-size: 24px;
      font-weight: 600;
      margin: 0;
      letter-spacing: -0.5px;
    ">검진 상담 보고서</h2>
  `;
  headerDiv.appendChild(titleSection);

  // 메타데이터 가로 배열 컨테이너
  const metaContainer = document.createElement('div');
  metaContainer.style.cssText = `
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: rgba(255, 255, 255, 0.95);
    padding: 15px 20px;
    border-radius: 10px;
    flex-wrap: wrap;
    gap: 20px;
  `;

  const createMetaItem = (iconSvg, label, value) => {
    const item = document.createElement('div');
    item.style.cssText = `
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 200px;
      flex: 1;
    `;
    
    item.innerHTML = `
      <div style="
        width: 40px;
        height: 40px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      ">
        ${iconSvg}
      </div>
      <div style="flex: 1;">
        <div style="
          font-size: 12px;
          color: #6c757d;
          margin-bottom: 2px;
        ">${label}</div>
        <div style="
          font-size: 14px;
          color: #212529;
          font-weight: 600;
        ">${value}</div>
      </div>
    `;
    return item;
  };

  // Kendo SVG 아이콘 정의 (흰색으로 변경)
  const userIcon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="24" height="24"><path fill="white" d="M256 256a112 112 0 1 0 0-224 112 112 0 1 0 0 224zm0 32c-74.667 0-224 37.333-224 112V480H480V400c0-74.667-149.333-112-224-112z"/></svg>';
  
  const calendarIcon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="24" height="24"><path fill="white" d="M416 64h-32V32h-64v32H192V32h-64v32H96a64.07 64.07 0 0 0-64 64v288a64.07 64.07 0 0 0 64 64h320a64.07 64.07 0 0 0 64-64V128a64.07 64.07 0 0 0-64-64zm0 352H96V192h320zm0-288H96v64h320zm-224 96h64v64h-64zm96 0h64v64h-64zm96 0h64v64h-64zm-192 96h64v64h-64zm96 0h64v64h-64zm96 0h64v64h-64z"/></svg>';
  
  const clipboardCheckIcon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="24" height="24"><path fill="white" d="M336 64h-80a48 48 0 0 0-96 0h-80a32 32 0 0 0-32 32v368a32 32 0 0 0 32 32h256a32 32 0 0 0 32-32V96a32 32 0 0 0-32-32zM208 32a16 16 0 1 1-16 16 16 16 0 0 1 16-16zm16 192l-48 48-48-48-32 32 80 80 112-112z"/></svg>';
  
  const commentIcon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="24" height="24"><path fill="white" d="M464 64H48a32 32 0 0 0-32 32v256a32 32 0 0 0 32 32h80v80l96-80h240a32 32 0 0 0 32-32V96a32 32 0 0 0-32-32zM416 288H176l-48 40v-40H96V160h320z"/></svg>';

  // 각 메타데이터 항목 추가
  metaContainer.appendChild(createMetaItem(userIcon, '환자명', metadata.patientName));
  metaContainer.appendChild(createMetaItem(calendarIcon, '검진일', metadata.checkupDate));
  metaContainer.appendChild(createMetaItem(clipboardCheckIcon, '담당의사', metadata.doctor));
  metaContainer.appendChild(createMetaItem(commentIcon, '상담자', metadata.consultant));

  headerDiv.appendChild(metaContainer);

  // 하단 구분선
  const divider = document.createElement('div');
  divider.style.cssText = `
    height: 3px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent);
    margin-top: 20px;
  `;
  headerDiv.appendChild(divider);

  return headerDiv;
};

/**
 * DOM 요소를 캡처하여 이미지로 변환
 * @param {HTMLElement} element - 캡처할 DOM 요소
 * @param {Object} options - html2canvas 옵션
 * @returns {Promise<Canvas>} 캔버스 객체
 */
export const captureElement = async (element, options = {}) => {
  // 이미지 로딩 대기
  const waitForImages = async () => {
    const images = element.querySelectorAll('img');
    const imagePromises = Array.from(images).map(img => {
      if (img.complete) return Promise.resolve();
      return new Promise((resolve) => {
        img.addEventListener('load', resolve);
        img.addEventListener('error', resolve);
        // 5초 타임아웃
        setTimeout(resolve, 5000);
      });
    });
    await Promise.all(imagePromises);
  };

  await waitForImages();

  const defaultOptions = {
    scale: Math.max(window.devicePixelRatio * 3, 3), // 화질 선명도 향상 (최소 3배)
    useCORS: false, // CORS 비활성화
    allowTaint: true, // tainted canvas 허용
    backgroundColor: '#ffffff',
    logging: false,
    windowWidth: element.scrollWidth,
    windowHeight: element.scrollHeight,
    imageTimeout: 0, // 이미지 로딩 타임아웃 제거로 품질 향상
    foreignObjectRendering: false, // foreignObject 렌더링 비활성화
    removeContainer: false, // 컨테이너 유지로 렌더링 품질 향상
    onclone: (clonedDoc) => {
      // 클론된 문서에서 스크롤 영역 확장
      if (element.id) {
        const clonedElement = clonedDoc.querySelector(`#${element.id}`);
        if (clonedElement) {
          clonedElement.style.height = 'auto';
          clonedElement.style.overflow = 'visible';
        }
      }
      
      // 외부 이미지 제거 (CORS 문제 방지)
      const images = clonedDoc.querySelectorAll('img');
      images.forEach(img => {
        if (img.src && !img.src.startsWith('data:') && !img.src.includes(window.location.origin)) {
          // 외부 이미지를 placeholder로 대체
          const placeholder = clonedDoc.createElement('div');
          placeholder.style.width = img.width + 'px';
          placeholder.style.height = img.height + 'px';
          placeholder.style.backgroundColor = '#f0f0f0';
          placeholder.style.display = 'inline-block';
          placeholder.style.border = '1px solid #ddd';
          img.parentNode.replaceChild(placeholder, img);
        }
      });
      
      // SVG 이미지 처리
      const svgs = clonedDoc.querySelectorAll('svg');
      svgs.forEach(svg => {
        const width = svg.getAttribute('width') || svg.viewBox?.baseVal?.width || 100;
        const height = svg.getAttribute('height') || svg.viewBox?.baseVal?.height || 100;
        svg.setAttribute('width', width);
        svg.setAttribute('height', height);
      });

      // Canvas 요소 처리 (그래프, 차트 등)
      const canvases = element.querySelectorAll('canvas');
      const clonedCanvases = clonedDoc.querySelectorAll('canvas');
      canvases.forEach((originalCanvas, index) => {
        if (clonedCanvases[index]) {
          try {
            const ctx = clonedCanvases[index].getContext('2d');
            ctx.drawImage(originalCanvas, 0, 0);
          } catch (e) {
            console.warn('Canvas 복사 실패:', e);
          }
        }
      });
    }
  };

  return await html2canvas(element, { ...defaultOptions, ...options });
};

/**
 * 여러 캔버스를 하나로 합치기
 * @param {Array<Canvas>} canvases - 캔버스 배열
 * @param {Canvas} metadataCanvas - 메타데이터 헤더 캔버스
 * @returns {Canvas} 합쳐진 캔버스
 */
export const mergeCanvases = (canvases, metadataCanvas) => {
  // 전체 높이 계산
  const totalHeight = canvases.reduce((sum, canvas) => sum + canvas.height, metadataCanvas.height);
  const maxWidth = Math.max(metadataCanvas.width, ...canvases.map(c => c.width));

  // 새 캔버스 생성
  const mergedCanvas = document.createElement('canvas');
  mergedCanvas.width = maxWidth;
  mergedCanvas.height = totalHeight;
  const ctx = mergedCanvas.getContext('2d', { willReadFrequently: true });

  // 흰색 배경
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, maxWidth, totalHeight);

  // 메타데이터 헤더 그리기
  let currentY = 0;
  try {
    ctx.drawImage(metadataCanvas, 0, currentY);
  } catch (e) {
    console.warn('메타데이터 헤더 그리기 실패:', e);
  }
  currentY += metadataCanvas.height;

  // 각 캔버스 그리기
  canvases.forEach(canvas => {
    try {
      ctx.drawImage(canvas, 0, currentY);
    } catch (e) {
      console.warn('캔버스 병합 중 오류:', e);
    }
    currentY += canvas.height;
  });

  return mergedCanvas;
};

/**
 * 캔버스를 이미지 파일로 다운로드
 * @param {Canvas} canvas - 캔버스 객체
 * @param {String} filename - 파일명
 */
export const downloadCanvasAsImage = async (canvas, filename) => {
  try {
    // 새로운 캔버스 생성 (tainted 문제 해결)
    const newCanvas = document.createElement('canvas');
    newCanvas.width = canvas.width;
    newCanvas.height = canvas.height;
    const newCtx = newCanvas.getContext('2d', { 
      alpha: false,  // 투명도 제거로 성능 향상
      willReadFrequently: true  // 성능 최적화
    });
    
    // 흰색 배경 설정
    newCtx.fillStyle = '#ffffff';
    newCtx.fillRect(0, 0, newCanvas.width, newCanvas.height);
    
    // 원본 캔버스 내용 복사
    try {
      newCtx.drawImage(canvas, 0, 0);
    } catch (error) {
      console.warn('Canvas 복사 중 오류, 직접 다운로드 시도:', error);
      // 직접 다운로드 시도
      return directDownload(canvas, filename);
    }
    
    // Blob 생성 및 다운로드 - PNG 최고 품질
    return new Promise((resolve, reject) => {
      newCanvas.toBlob((blob) => {
        if (blob) {
          saveAs(blob, filename);
          resolve();
        } else {
          // toBlob 실패시 dataURL 방식 시도
          try {
            const dataUrl = newCanvas.toDataURL('image/png', 1.0);
            const blob = dataURLtoBlob(dataUrl);
            saveAs(blob, filename);
            resolve();
          } catch (error) {
            reject(error);
          }
        }
      }, 'image/png', 1.0); // PNG 최고 품질
    });
  } catch (error) {
    console.error('Canvas 다운로드 실패:', error);
    // 최후의 수단: 직접 다운로드
    return directDownload(canvas, filename);
  }
};

// 직접 다운로드 함수
function directDownload(canvas, filename) {
  try {
    // 다운로드 링크 생성
    const link = document.createElement('a');
    link.download = filename;
    
    // Canvas를 이미지 URL로 변환
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 'image/png');
  } catch (error) {
    console.error('직접 다운로드도 실패:', error);
    throw error;
  }
}

// dataURL을 Blob으로 변환하는 헬퍼 함수
function dataURLtoBlob(dataURL) {
  const arr = dataURL.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

/**
 * 파일명 생성
 * @param {String} patientName - 환자명
 * @returns {String} 생성된 파일명
 */
export const generateFilename = (patientName) => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const timeStr = now.toTimeString().slice(0, 8).replace(/:/g, '');
  return `${patientName}_검진상담_${dateStr}_${timeStr}.png`;
};

/**
 * 가격 관련 요소 숨김/표시
 * @param {HTMLElement} element - 대상 요소
 * @param {Boolean} show - 표시 여부
 */
export const togglePriceElements = (element, show) => {
  const priceSelectors = [
    '.price-summary',
    '.price-row',
    '.price-value',
    '.price-label',
    '.final-price-input',
    '.price-edit-container'
  ];

  priceSelectors.forEach(selector => {
    const elements = element.querySelectorAll(selector);
    elements.forEach(el => {
      el.style.display = show ? '' : 'none';
    });
  });
};

/**
 * 캡처 프로세스 전체 실행
 * @param {Object} options - 캡처 옵션
 * @param {Array} selectedItems - 선택된 캡처 항목
 * @param {Object} reportData - 리포트 데이터
 * @param {Object} loginInfo - 로그인 정보
 * @param {Boolean} showPrices - 가격 표시 여부
 */
/**
 * 이미지를 base64로 변환
 * @param {String} url - 이미지 URL
 * @returns {Promise<String>} base64 문자열
 */
const convertImageToBase64 = async (url) => {
  try {
    // 동일 출처 이미지는 그대로 반환
    if (url.includes(window.location.origin)) {
      return url;
    }
    
    // 외부 이미지는 CORS 문제로 인해 placeholder 반환
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YwZjBmMCIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSIgZmlsbD0iIzk5OSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0Ij7snbTrr7jsp4A8L3RleHQ+Cjwvc3ZnPg==';
  } catch (error) {
    console.warn('이미지 변환 실패:', url, error);
    return null;
  }
};

/**
 * DOM 요소 내의 모든 이미지를 base64로 변환
 * @param {HTMLElement} element - 대상 요소
 */
const convertImagesToBase64 = async (element) => {
  const images = element.querySelectorAll('img');
  const imagePromises = [];

  images.forEach(img => {
    if (img.src && !img.src.startsWith('data:') && !img.src.includes(window.location.origin)) {
      imagePromises.push(
        convertImageToBase64(img.src).then(base64 => {
          if (base64) {
            img.src = base64;
          }
        })
      );
    }
  });

  await Promise.all(imagePromises);
};

export const performCapture = async (options) => {
  const { selectedItems, reportData, loginInfo, showPrices } = options;
  
  try {
    // 로딩 표시
    const loadingDiv = document.createElement('div');
    loadingDiv.innerHTML = '캡처 중...';
    loadingDiv.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0,0,0,0.8);
      color: white;
      padding: 20px;
      border-radius: 5px;
      z-index: 9999;
    `;
    document.body.appendChild(loadingDiv);

    // 캡처할 요소들을 하나의 컨테이너로 모으기 - 선명한 화질을 위한 설정
    const captureContainer = document.createElement('div');
    captureContainer.style.cssText = `
      position: absolute;
      left: -9999px;
      top: 0;
      background: white;
      width: 1400px;
      font-size: 14px;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      text-rendering: optimizeLegibility;
      font-feature-settings: "kern" 1;
      font-kerning: normal;
    `;
    document.body.appendChild(captureContainer);

    // 메타데이터 헤더 추가
    const metadata = createMetadataHeader(reportData, loginInfo);
    const metadataElement = createMetadataElement(metadata);
    captureContainer.appendChild(metadataElement);

    // 구분선 추가
    const divider = document.createElement('div');
    divider.style.cssText = 'height: 20px; background: white;';
    captureContainer.appendChild(divider);

    // 2열 레이아웃 컨테이너 생성
    const twoColumnContainer = document.createElement('div');
    twoColumnContainer.style.cssText = `
      display: flex;
      gap: 20px;
      padding: 0 20px;
      width: 100%;
    `;
    
    // 좌측 컬럼 (검진 이미지 또는 치료계획)
    const leftColumn = document.createElement('div');
    leftColumn.style.cssText = `
      flex: 1;
      min-width: 0;
    `;
    
    // 우측 컬럼 (상담 내용)
    const rightColumn = document.createElement('div');
    rightColumn.style.cssText = `
      flex: 1;
      min-width: 0;
    `;
    
    // allTabs 처리를 위한 통합 컨텐츠 저장 변수
    let integratedConsultContent = null;

    // 선택된 항목들 복사 및 추가
    for (const item of selectedItems) {
      let element = null;

      switch (item) {
        case 'fullContent':
          // 전체 내용 = 치료계획 + 통합 상담 내용
          // 먼저 치료계획과 allTabs를 처리
          const tempItems = ['treatmentPlan', 'allTabs'];
          for (const tempItem of tempItems) {
            selectedItems.push(tempItem);
          }
          continue; // fullContent 자체는 처리하지 않고 다음으로
          
        case 'checkupImage':
          // 검진 이미지 영역 찾기 - Canvas를 제외하고 찾기
          element = document.querySelector('.panel-container');
          if (!element) {
            element = document.querySelector('.mobile-image-panel');
          }
          if (!element) {
            element = document.querySelector('[class*="image-container"]');
          }
          if (!element) {
            const splitterPanes = document.querySelectorAll('.k-splitter-pane');
            if (splitterPanes.length > 0) {
              element = splitterPanes[0];
            }
          }
          break;
        case 'treatmentPlan':
          element = document.querySelector('.treatment-plan-section');
          if (!element) {
            element = document.querySelector('.left-column');
          }
          if (!element) {
            element = document.querySelector('.k-card:has(.treatment-plan-items)');
          }
          break;
        case 'currentTab':
          // 현재 활성화된 탭만 캡처
          element = document.querySelector('.consultant-panel-container .k-tabstrip-content');
          if (!element) {
            // 다른 선택자 시도
            const tabStrip = document.querySelector('.consultant-panel-container .k-tabstrip');
            if (tabStrip) {
              const activePanels = tabStrip.querySelectorAll('.k-tabstrip-content > div[role="tabpanel"]');
              activePanels.forEach(panel => {
                if (panel.getAttribute('aria-hidden') !== 'true') {
                  element = panel;
                }
              });
            }
          }
          if (!element) {
            element = document.querySelector('.right-column .k-active');
          }
          break;
        case 'allTabs':
          // 세 개의 탭을 모두 캡처하기 위해 특별 처리
          const tabContents = [];
          
          // TabStrip 찾기
          const tabStrip = document.querySelector('.consultant-panel-container .k-tabstrip') || 
                          document.querySelector('.k-tabstrip');
          
          if (!tabStrip) {
            console.error('TabStrip을 찾을 수 없습니다.');
            break;
          }
          
          // 탭 헤더들 찾기
          const tabHeaders = tabStrip.querySelectorAll('.k-tabstrip-items .k-item');
          
          // 타겟 탭들과 인덱스
          const targetTabsInfo = [
            { name: '전달사항', index: 0 },
            { name: '수납일정', index: 1 },
            { name: '종료시기', index: 4 }
          ];
          
          // 현재 선택된 탭 인덱스 저장
          let currentSelectedIndex = -1;
          tabHeaders.forEach((header, index) => {
            if (header.classList.contains('k-state-selected')) {
              currentSelectedIndex = index;
            }
          });
          
          // 각 타겟 탭을 순회하면서 내용 수집
          for (const tabInfo of targetTabsInfo) {
            const header = tabHeaders[tabInfo.index];
            if (!header) continue;
            
            // 탭 클릭하여 활성화
            header.click();
            
            // DOM 업데이트 대기
            await new Promise(resolve => setTimeout(resolve, 100));
            
            // 활성화된 탭 내용 가져오기
            const activeContent = tabStrip.querySelector('.k-tabstrip-content.k-active');
            if (activeContent) {
              // 내용 복제
              const clonedContent = activeContent.cloneNode(true);
              
              // 스타일 조정
              clonedContent.style.cssText = 'display: block !important; visibility: visible !important;';
              clonedContent.removeAttribute('aria-hidden');
              
              // 수납일정과 종료시기 탭의 경우 추가 스타일 조정
              if (tabInfo.name === '수납일정' || tabInfo.name === '종료시기') {
                // 불필요한 하단 여백 제거
                clonedContent.style.paddingBottom = '0';
                clonedContent.style.marginBottom = '0';
                
                // 내부 요소들의 여백도 조정
                const innerDivs = clonedContent.querySelectorAll('div');
                innerDivs.forEach(div => {
                  if (div.style.height && div.style.height.includes('%')) {
                    div.style.height = 'auto';
                  }
                  if (div.style.minHeight) {
                    div.style.minHeight = 'auto';
                  }
                });
                
                // 빈 공간을 차지하는 요소 제거
                const emptyElements = clonedContent.querySelectorAll('div:empty');
                emptyElements.forEach(el => {
                  if (el.offsetHeight > 50) {
                    el.style.display = 'none';
                  }
                });
              }
              
              tabContents.push({
                title: tabInfo.name,
                content: clonedContent
              });
            }
          }
          
          // 원래 선택되어 있던 탭으로 복원
          if (currentSelectedIndex >= 0 && tabHeaders[currentSelectedIndex]) {
            tabHeaders[currentSelectedIndex].click();
          }
          
                  
          if (tabContents.length === 0) {
            console.error('타겟 탭을 찾을 수 없습니다.');
            break;
          }
          
          // 통합된 상담 컨텐츠 생성
          const integratedContainer = document.createElement('div');
          integratedContainer.style.cssText = 'width: 100%; background: white;';
          
          // 통합 상담 내용 제목
          const mainTitle = document.createElement('h3');
          mainTitle.textContent = '통합 상담 내용';
          mainTitle.style.cssText = `
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 12px 20px;
            margin: 0 0 20px 0;
            border-radius: 8px;
            font-size: 18px;
            font-weight: 600;
          `;
          integratedContainer.appendChild(mainTitle);
          
          // 수납일정과 종료시기 내용 추출
          const paymentTab = tabContents.find(tab => tab.title === '수납일정');
          const endDateTab = tabContents.find(tab => tab.title === '종료시기');
          
          if (paymentTab || endDateTab) {
            // 추가 정보 섹션
            const additionalSection = document.createElement('div');
            additionalSection.style.cssText = 'background: #f8f9fa; padding: 20px; border-radius: 8px;';
            
            // 수납일정 내용 추가
            if (paymentTab) {
              const paymentTitle = document.createElement('h4');
              paymentTitle.textContent = '수납일정';
              paymentTitle.style.cssText = `
                color: #333;
                font-size: 16px;
                font-weight: 600;
                margin: 0 0 15px 0;
                padding-bottom: 10px;
                border-bottom: 2px solid #e0e0e0;
              `;
              additionalSection.appendChild(paymentTitle);
              
              // 수납일정 테이블 추출 - custom-schedule-table 클래스 사용
              const paymentTable = paymentTab.content.querySelector('.custom-schedule-table');
              if (paymentTable) {
                const paymentWrapper = document.createElement('div');
                paymentWrapper.style.cssText = 'margin-bottom: 20px; overflow-x: auto;';
                
                // 새로운 테이블 생성
                const newTable = document.createElement('table');
                newTable.style.cssText = 'width: 100%; border-collapse: collapse; font-size: 14px;';
                
                // 헤더 생성 (액션 컬럼 제외)
                const thead = document.createElement('thead');
                const headerRow = document.createElement('tr');
                
                const headers = ['일정', '수납', '설명', '결제금액'];
                headers.forEach(headerText => {
                  const th = document.createElement('th');
                  th.textContent = headerText;
                  th.style.cssText = 'background: #f5f5f5; padding: 10px; text-align: left; border: 1px solid #ddd; font-weight: 600;';
                  headerRow.appendChild(th);
                });
                
                thead.appendChild(headerRow);
                newTable.appendChild(thead);
                
                // 바디 생성 (데이터 행)
                const tbody = document.createElement('tbody');
                const dataRows = paymentTable.querySelectorAll('tbody tr');
                
                dataRows.forEach(row => {
                  const newRow = document.createElement('tr');
                  
                  // 날짜
                  const dateCell = row.querySelector('.date-cell .date-display');
                  const dateTd = document.createElement('td');
                  dateTd.textContent = dateCell ? dateCell.textContent : '';
                  dateTd.style.cssText = 'padding: 10px; border: 1px solid #ddd;';
                  newRow.appendChild(dateTd);
                  
                  // 수납 상태
                  const statusCell = row.querySelector('.status-cell .payment-status');
                  const statusTd = document.createElement('td');
                  statusTd.textContent = statusCell ? statusCell.textContent : '';
                  statusTd.style.cssText = 'padding: 10px; border: 1px solid #ddd;';
                  if (statusCell && statusCell.classList.contains('completed')) {
                    statusTd.style.color = '#10b981';
                    statusTd.style.fontWeight = '600';
                  } else {
                    statusTd.style.color = '#f59e0b';
                    statusTd.style.fontWeight = '600';
                  }
                  newRow.appendChild(statusTd);
                  
                  // 설명
                  const descCell = row.querySelector('.description-cell .description-display');
                  const descTd = document.createElement('td');
                  descTd.textContent = descCell ? descCell.textContent : '';
                  descTd.style.cssText = 'padding: 10px; border: 1px solid #ddd;';
                  newRow.appendChild(descTd);
                  
                  // 결제금액
                  const priceCell = row.querySelector('.price-cell .price-display');
                  const priceTd = document.createElement('td');
                  priceTd.textContent = priceCell ? priceCell.textContent : '';
                  priceTd.style.cssText = 'padding: 10px; border: 1px solid #ddd; text-align: right; font-weight: 600;';
                  newRow.appendChild(priceTd);
                  
                  tbody.appendChild(newRow);
                });
                
                newTable.appendChild(tbody);
                paymentWrapper.appendChild(newTable);
                additionalSection.appendChild(paymentWrapper);
              } else {
                // 테이블이 없는 경우 빈 상태 메시지 확인
                const emptyState = paymentTab.content.querySelector('.empty-state');
                if (emptyState) {
                  const emptyWrapper = document.createElement('div');
                  emptyWrapper.style.cssText = 'padding: 20px; text-align: center; color: #6b7280;';
                  emptyWrapper.textContent = '등록된 수납일정이 없습니다.';
                  additionalSection.appendChild(emptyWrapper);
                }
              }
            }
            
            // 종료시기 내용 추가
            if (endDateTab) {
              const endDateTitle = document.createElement('h4');
              endDateTitle.textContent = '치료 종료시기';
              endDateTitle.style.cssText = `
                color: #333;
                font-size: 16px;
                font-weight: 600;
                margin: 20px 0 15px 0;
                padding-bottom: 10px;
                border-bottom: 2px solid #e0e0e0;
              `;
              additionalSection.appendChild(endDateTitle);
              
              // 종료시기 테이블 추출 - custom-schedule-table 클래스 사용
              const scheduleTable = endDateTab.content.querySelector('.custom-schedule-table');
              if (scheduleTable) {
                const scheduleWrapper = document.createElement('div');
                scheduleWrapper.style.cssText = 'overflow-x: auto;';
                
                // 새로운 테이블 생성
                const newTable = document.createElement('table');
                newTable.style.cssText = 'width: 100%; border-collapse: collapse; font-size: 14px;';
                
                // 헤더 생성 (액션 컬럼 제외)
                const thead = document.createElement('thead');
                const headerRow = document.createElement('tr');
                
                const headers = ['일정', '설명'];
                headers.forEach(headerText => {
                  const th = document.createElement('th');
                  th.textContent = headerText;
                  th.style.cssText = 'background: #f5f5f5; padding: 10px; text-align: left; border: 1px solid #ddd; font-weight: 600;';
                  if (headerText === '일정') {
                    th.style.width = '150px';
                  }
                  headerRow.appendChild(th);
                });
                
                thead.appendChild(headerRow);
                newTable.appendChild(thead);
                
                // 바디 생성 (데이터 행)
                const tbody = document.createElement('tbody');
                const dataRows = scheduleTable.querySelectorAll('tbody tr');
                
                dataRows.forEach(row => {
                  const newRow = document.createElement('tr');
                  
                  // 날짜
                  const dateCell = row.querySelector('.date-cell .date-display');
                  const dateTd = document.createElement('td');
                  dateTd.textContent = dateCell ? dateCell.textContent : '';
                  dateTd.style.cssText = 'padding: 10px; border: 1px solid #ddd;';
                  newRow.appendChild(dateTd);
                  
                  // 설명
                  const descCell = row.querySelector('.description-cell .description-display');
                  const descTd = document.createElement('td');
                  descTd.textContent = descCell ? descCell.textContent : '';
                  descTd.style.cssText = 'padding: 10px; border: 1px solid #ddd;';
                  newRow.appendChild(descTd);
                  
                  tbody.appendChild(newRow);
                });
                
                newTable.appendChild(tbody);
                scheduleWrapper.appendChild(newTable);
                additionalSection.appendChild(scheduleWrapper);
              } else {
                // 테이블이 없는 경우 빈 상태 메시지 확인
                const emptyState = endDateTab.content.querySelector('.empty-schedule-container');
                if (emptyState) {
                  const emptyWrapper = document.createElement('div');
                  emptyWrapper.style.cssText = 'padding: 20px; text-align: center; color: #6b7280;';
                  emptyWrapper.textContent = '등록된 치료 일정이 없습니다.';
                  additionalSection.appendChild(emptyWrapper);
                }
              }
            }
            
            integratedContainer.appendChild(additionalSection);
          }
          
          // 검진 이미지 추가 (목업)
          const imageSection = document.createElement('div');
          imageSection.style.cssText = 'margin-top: 30px; padding: 20px; background: white; border: 1px solid #e0e0e0; border-radius: 8px;';
          
          // 검진 이미지 제목
          const imageTitle = document.createElement('h4');
          imageTitle.textContent = '검진 이미지';
          imageTitle.style.cssText = `
            color: #333;
            font-size: 16px;
            font-weight: 600;
            margin: 0 0 15px 0;
            padding-bottom: 10px;
            border-bottom: 2px solid #e0e0e0;
          `;
          imageSection.appendChild(imageTitle);
          
          // 이미지 컨테이너
          const imagesContainer = document.createElement('div');
          imagesContainer.style.cssText = 'display: flex; flex-direction: column; gap: 20px;';
          
          // 상악교합면 이미지 (목업)
          const upperImageWrapper = document.createElement('div');
          upperImageWrapper.style.cssText = 'text-align: center;';
          
          const upperImageTitle = document.createElement('h5');
          upperImageTitle.textContent = '상악교합면';
          upperImageTitle.style.cssText = `
            color: #555;
            font-size: 14px;
            font-weight: 600;
            margin: 0 0 10px 0;
          `;
          upperImageWrapper.appendChild(upperImageTitle);
          
          const upperImage = document.createElement('div');
          upperImage.style.cssText = `
            width: 100%;
            height: 300px;
            background: linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%);
            border: 2px solid #ddd;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            color: #999;
          `;
          upperImage.innerHTML = `
            <div style="text-align: center;">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
              <p style="margin-top: 10px;">상악교합면 이미지</p>
            </div>
          `;
          upperImageWrapper.appendChild(upperImage);
          
          // 하악교합면 이미지 (목업)
          const lowerImageWrapper = document.createElement('div');
          lowerImageWrapper.style.cssText = 'text-align: center;';
          
          const lowerImageTitle = document.createElement('h5');
          lowerImageTitle.textContent = '하악교합면';
          lowerImageTitle.style.cssText = `
            color: #555;
            font-size: 14px;
            font-weight: 600;
            margin: 0 0 10px 0;
          `;
          lowerImageWrapper.appendChild(lowerImageTitle);
          
          const lowerImage = document.createElement('div');
          lowerImage.style.cssText = `
            width: 100%;
            height: 300px;
            background: linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%);
            border: 2px solid #ddd;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            color: #999;
          `;
          lowerImage.innerHTML = `
            <div style="text-align: center;">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
              <p style="margin-top: 10px;">하악교합면 이미지</p>
            </div>
          `;
          lowerImageWrapper.appendChild(lowerImage);
          
          // 컨테이너에 추가
          imagesContainer.appendChild(upperImageWrapper);
          imagesContainer.appendChild(lowerImageWrapper);
          
          imageSection.appendChild(imagesContainer);
          integratedContainer.appendChild(imageSection);
          
          integratedConsultContent = integratedContainer;
          element = integratedContainer;
          break;
      }

      if (element) {
        // 요소 복제
        let clonedElement;
        if (item === 'allTabs') {
          clonedElement = element; // 이미 생성된 컨테이너 사용
        } else {
          clonedElement = element.cloneNode(true);
        }
        
        // Canvas 요소를 이미지로 변환 (검진 이미지의 경우)
        if (item === 'checkupImage') {
          const originalCanvases = element.querySelectorAll('canvas');
          const clonedCanvases = clonedElement.querySelectorAll('canvas');
          
          originalCanvases.forEach((originalCanvas, index) => {
            if (clonedCanvases[index]) {
              try {
                // Canvas를 이미지로 변환
                const img = document.createElement('img');
                img.src = originalCanvas.toDataURL('image/png');
                img.style.width = originalCanvas.style.width || originalCanvas.width + 'px';
                img.style.height = originalCanvas.style.height || originalCanvas.height + 'px';
                clonedCanvases[index].parentNode.replaceChild(img, clonedCanvases[index]);
              } catch (e) {
                console.warn('Canvas 변환 실패:', e);
              }
            }
          });
        }
        
        // 가격 숨김 처리 (치료계획인 경우)
        if (item === 'treatmentPlan' && !showPrices) {
          const priceElements = clonedElement.querySelectorAll('.price-summary, .price-row, .price-value, .price-label, .treatment-item-price');
          priceElements.forEach(el => {
            el.style.display = 'none';
          });
        }

        // 외부 이미지를 base64로 변환
        await convertImagesToBase64(clonedElement);

        // 스타일 조정
        clonedElement.style.cssText = `
          width: 100%;
          page-break-inside: avoid;
        `;

        // 2열 레이아웃에 배치
        if (item === 'treatmentPlan') {
          // 치료계획은 좌측 컬럼에 추가
          leftColumn.appendChild(clonedElement);
        } else if (item === 'checkupImage') {
          // 검진 이미지만 선택된 경우 좌측에, allTabs 또는 fullContent와 함께 선택된 경우는 통합 컨텐츠에 포함됨
          if (!selectedItems.includes('allTabs') && !selectedItems.includes('fullContent')) {
            leftColumn.appendChild(clonedElement);
          }
        } else if (item === 'currentTab' || item === 'allTabs') {
          // 현재 탭 또는 통합 상담 내용은 우측 컬럼에 추가
          rightColumn.appendChild(clonedElement);
        }
      }
    }
    
    // 2열 컨테이너에 컬럼 추가
    if (leftColumn.childNodes.length > 0) {
      twoColumnContainer.appendChild(leftColumn);
    }
    if (rightColumn.childNodes.length > 0) {
      twoColumnContainer.appendChild(rightColumn);
    }
    
    // 2열 레이아웃이 있는 경우에만 추가
    if (twoColumnContainer.childNodes.length > 0) {
      captureContainer.appendChild(twoColumnContainer);
    }

    // 전체 컨테이너 캡처 - 화질 선명도 최대 설정
    const scale = Math.max(window.devicePixelRatio * 3, 3); // 최소 3배, Retina는 6배
    const canvas = await html2canvas(captureContainer, {
      scale: scale,
      backgroundColor: '#ffffff',
      logging: false,
      useCORS: true,
      allowTaint: false,
      foreignObjectRendering: false,
      windowWidth: captureContainer.scrollWidth,
      windowHeight: captureContainer.scrollHeight,
      width: captureContainer.scrollWidth,
      height: captureContainer.scrollHeight,
      x: 0,
      y: 0,
      imageTimeout: 0, // 이미지 로딩 타임아웃 제거
      removeContainer: false // 컨테이너 유지로 렌더링 품질 향상
    });

    // 컨테이너 제거
    document.body.removeChild(captureContainer);

    // 파일명 생성 및 다운로드
    const filename = generateFilename(reportData?.patient_name || '환자');
    
    // Canvas를 Blob으로 변환하여 다운로드 - 최고 품질 설정
    canvas.toBlob((blob) => {
      if (blob) {
        saveAs(blob, filename);
      } else {
        throw new Error('Blob 생성 실패');
      }
      
      // 로딩 제거
      if (document.body.contains(loadingDiv)) {
        document.body.removeChild(loadingDiv);
      }
    }, 'image/png', 1.0); // PNG는 손실이 없으므로 품질 파라미터가 무시되지만 명시적으로 1.0 설정

    return { success: true };
  } catch (error) {
    console.error('캡처 실패:', error);
    // 로딩 제거 (에러 발생 시에도)
    const loadingDivs = document.querySelectorAll('div');
    loadingDivs.forEach(div => {
      if (div.innerHTML === '캡처 중...') {
        div.remove();
      }
    });
    
    // 임시 컨테이너 제거
    const tempContainer = document.querySelector('div[style*="left: -9999px"]');
    if (tempContainer) {
      document.body.removeChild(tempContainer);
    }
    
    return { success: false, error: error.message };
  }
};