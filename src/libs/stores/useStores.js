import { create } from 'zustand';
import { testLoginInfo } from 'data/testData';

export const useLoginInfoStore = create(set => ({
	loginInfo: null,
	setLoginInfo: (info) => {
		set(state => ({ loginInfo: info }))
	}
}));

export const useisLoginedStore = create(set => ({
	isLogined: false,
	setIsLogined: (info) => {
		set(state => ({ isLogined: info }))
	}
}));

export const useLinkedHospitalStore = create(set => ({
	linkedHospitals: [],
	setlinkedHospitals: (datas) => {
		set(state => ({ linkedHospitals: datas }))
	}
}));  

export const useRequestHospitalStore = create(set => ({
	requestHospitals: [],
	setRequestHospitals: (datas) => {
		set(state => ({ requestHospitals: datas }))
	}
})); 

export const useManageHospitalStore = create(set => ({
	manageHospitals: [],
	setManageHospitals: (datas) => {
		set(state => ({ manageHospitals: datas }))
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

