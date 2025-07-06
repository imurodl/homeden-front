import { create } from 'zustand';
import { testLoginInfo } from 'data/testData';


/* 로그인 정보 */
export const useLoginInfoStore = create(set => ({
	loginInfo: null,
	setLoginInfo: (info) => {
		set(state => ({ loginInfo: info }))
	}
}));

/* 내프로필 정보 */
export const useMyProfileStore = create(set => ({
	myProfileInfo: null,
	setMyProfileInfo: (info) => {
		set(state => ({ myProfileInfo: info }))
	}
}));

/* 나의 소속 의료기관 정보 */
export const useLinkedHospitalStore = create(set => ({
	linkedHospitals: [],
	setlinkedHospitals: (datas) => {
		set(state => ({ linkedHospitals: datas }))
	}
}));  

/* 나의 소속신청 의료기관 정보 */
export const useRequestHospitalStore = create(set => ({
	requestHospitals: [],
	setRequestHospitals: (datas) => {
		set(state => ({ requestHospitals: datas }))
	}
})); 

/* 나의 관리 의료기관 정보 */
export const useManageHospitalStore = create(set => ({
	manageHospitals: [],
	setManageHospitals: (datas) => {
		set(state => ({ manageHospitals: datas }))
	}
}));

/* 선택 작업 의료기관 ID */
export const useSelectHospitalIdStore = create(set => ({
	selectHospitalId: null,
	setSelectHospitalId: (id) => {
		set(state => ({ selectHospitalId: id }))
	}
}));


/* 선택 작업 의료기관 */
export const useSelectHospitalStore = create(set => ({
	selectHospital: null,
	setSelectHospital: (data) => {
		set(state => ({ selectHospital: data }))
	}
}));

/* 선택 작업 의료기관의 관리 권한 여부 */
export const useSelectHospitalIsAdminStore = create(set => ({
	selectHospitalIsAdmin: false,
	setSelectHospitalIsAdmin: (value) => {
		set(state => ({ selectHospitalIsAdmin: value }))
	}
}));

/* 선택 작업 의료기관의 소속 여부 */
export const useSelectHospitalIsLinkedStore = create(set => ({
	selectHospitalIsLinked: true,
	setSelectHospitalIsLinked: (value) => {
		set(state => ({ selectHospitalIsLinked: value }))
	}
}));

export const useDrStore = create(set => ({
	dr: null,
	setCurrentDr: (dr) => set({ dr }),
}));

export const useCheckupDataStore = create(set => ({
	currentCheckupData: null,
	setCurrentCheckupData: (data) => {
		set(state => ({ currentCheckupData: data }))
	},
	setQuestionnaire: (data) => {
		set(state => ({ currentCheckupData: { ...state.currentCheckupData, questionnaire: data }}))
	},
	setQuestionnaireAnswerItem: (newItem, index) => {
		set((state) => {

			let newData =  state.currentCheckupData.questionnaire.items.map((item) => (
				item.index === index ? newItem : item
			));
			console.log("==>",newData);
			return { currentCheckupData:{ ...state.currentCheckupData, questionnaire: {...state.currentCheckupData.questionnaire, items: newData}} };
		})
	}
})); 



/**
 * 교정일기 이미지 데이터를 임시로 저장하는 스토어
 * sessionStorage 용량 문제를 해결하기 위해 메모리에 저장
 */
export const useOrthodonticDiaryImageStore = create((set, get) => ({
  diaryImages: {},
  
  setDiaryImages: (diaryId, images) => {
    console.log('Setting diary images:', diaryId, images);
    set((state) => ({
      diaryImages: {
        ...state.diaryImages,
        [diaryId]: images
      }
    }));
  },
  
  getDiaryImages: (diaryId) => {
    const images = get().diaryImages[diaryId] || {};
    console.log('Getting diary images:', diaryId, images);
    return images;
  },
  
  clearDiaryImages: (diaryId) => set((state) => {
    const newDiaryImages = { ...state.diaryImages };
    delete newDiaryImages[diaryId];
    return { diaryImages: newDiaryImages };
  }),
  
  clearAllDiaryImages: () => set({ diaryImages: {} })
}));
