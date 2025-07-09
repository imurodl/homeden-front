import { create } from 'zustand';

/* 작업 원내검진 데이터 */
export const useCheckup3DataStore = create(set => ({
	checkup3Data: null,
	setCheckup3Data: (data) => {
		set(state => ({ checkup3Data: data }))
	}
}));

/* 테스크 메뉴 오픈 여부 */
export const usePanelSizeChageStore = create(set => ({
	bChangeSizeToggle: false,
	setChangeSizeToggle: (b) => {
		set(state => ({ bChangeSizeToggle: b }))
	}
}));

/* 선택된 리포트 데이터 (ai or 검진)*/
export const useCheckup3SelectReportDataStore = create(set => ({
	selectReportData: null,
	setSelectReportData: (data) => {
		set(state => ({ selectReportData: data }))
	}
}));

/* 선택된 리포트 데이터 (ai or 검진)*/
export const useCheckup3CurrentSelectReportTypeStore = create(set => ({
	currentSelectReportType: "checkup_result",
	setCurrentSelectReportType: (data) => {
		set(state => ({ currentSelectReportType: data }))
	}
}));


/* 선택된 리포트 데이터 (이미지 단위)*/
export const useCheckup3SelectDataStore = create(set => ({
	selectData: null,
	setSelectData: (data) => {
		set(state => ({ selectData: data }))
	}
}));


/* 선택된 리포트 데이터 {key, id, data}*/
export const useSelectShapeDataStore = create(set => ({
	selectShapeData: null,
	setSelectShapeData: (data) => {
		set(state => ({ selectShapeData: data }))
	}
}));



/* 추가할 리포트 아이템 */
export const useAddNewReportItemStore = create(set => ({
	addNewReportItem: null,
	setAddNewReportItem: (item) => {
		set(state => ({ addNewReportItem: item }))
	}
}));

/* 드로우 작업 내용 */
export const useDrawWorkDataStore = create(set => ({
	drawWorkData: null,
	setDrawWorkData: (data) => {
		set(state => ({ drawWorkData: data }))
	}
}));


/* 치료 항목 조회 */
export const useTreatmentItemListStore = create(set => ({
	treatmentItemList: [],
	setTreatmentItemList: (data) => {
		set(state => ({ treatmentItemList: data }))
	}
}));

/* 치료 옵션 조회 */
export const useTreatmentOptionListStore = create(set => ({
	treatmentOptionList: [],
	setTreatmentOptionList: (data) => {
		set(state => ({ treatmentOptionList: data }))
	}
}));




