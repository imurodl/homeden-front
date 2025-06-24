/**
 * OrthodonticCommonImageListPanel
 *-------------------------------------------------------------------------------------------
 * 교정일기 전용 이미지 리스트 패널
 * CommonImageListPanel을 확장하여 부위별 라벨 표시 기능 추가
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { CommonImageListPanel } from '../report3/CommonImageListPanel';

export const OrthodonticCommonImageListPanel = React.memo((props) => {
  const {
    images,
    onChangeImages,
    ...restProps
  } = props;

  // 부위 라벨이 있는 이미지 리스트로 변환
  const enhancedImages = React.useMemo(() => {
    return images.map(img => {
      // filename에 부위 라벨이 있는 경우 표시
      if (img.position_label) {
        return {
          ...img,
          filename: img.position_label // 부위 라벨을 파일명으로 표시
        };
      }
      return img;
    });
  }, [images]);

  // 이미지 변경 시 원본 구조 유지
  const handleChangeImages = React.useCallback((updatedImages) => {
    const restoredImages = updatedImages.map((img, index) => {
      const originalImg = images[index];
      return {
        ...img,
        position_label: originalImg?.position_label,
        position_type: originalImg?.position_type
      };
    });
    onChangeImages(restoredImages);
  }, [images, onChangeImages]);

  return (
    <CommonImageListPanel
      {...restProps}
      images={enhancedImages}
      onChangeImages={handleChangeImages}
      isShowFileName={true} // 부위 라벨을 파일명으로 표시
    />
  );
});