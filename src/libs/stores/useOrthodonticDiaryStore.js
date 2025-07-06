import { create } from 'zustand';

/**
 * 교정일기 이미지 데이터를 임시로 저장하는 스토어
 * sessionStorage 용량 문제를 해결하기 위해 메모리에 저장
 */
export const useOrthodonticDiaryImageStore = create((set, get) => ({
  diaryImages: {},
  
  setDiaryImages: (diaryId, images) => {
    console.log('Setting diary images for:', diaryId, images);
    set((state) => ({
      diaryImages: {
        ...state.diaryImages,
        [diaryId]: images
      }
    }));
  },
  
  getDiaryImages: (diaryId) => get().diaryImages[diaryId] || {},
  
  clearDiaryImages: (diaryId) => set((state) => {
    const newDiaryImages = { ...state.diaryImages };
    delete newDiaryImages[diaryId];
    return { diaryImages: newDiaryImages };
  }),
  
  clearAllDiaryImages: () => set({ diaryImages: {} })
}));