/**
 * CheckupDataEditPanel
 *-------------------------------------------------------------------------------------------
 * 검진항목 표시 및 편집 패널
 * AI 검출 결과와 의사 검진 결과를 구분하여 표시
 *-------------------------------------------------------------------------------------------
 */
import React from 'react';
import { Button, DropDownButton } from '@progress/kendo-react-buttons';
import { plusIcon, checkOutlineIcon, videoExternalIcon } from '@progress/kendo-svg-icons';

import {
 Card,
 CardBody,
} from "@progress/kendo-react-layout";

import { 
	useCheckup3SelectDataStore, 
	useAddNewReportItemStore, 
	useSelectShapeDataStore, 
	useCheckup3CurrentSelectReportTypeStore,
	useCheckup3DataStore
} from 'components/report3/useCheckup3Stores'
import { DRAW_INFO_ITEMS, DR_CHECKUP_COLORS, defItemNameKor  } from 'data/defineDatas';

const REPORT_ITEM_TYPES = [
	{
		text: 'AI검출결과',
		value: 'ai_report',
		icon: checkOutlineIcon
	},
	{
		text: 'Dentist 검진',
		value: 'checkup_result',
		icon: checkOutlineIcon
	}
];

// 검출 항목 종류
const DETECTION_TYPES = ['resin', 'inlay', 'crown', 'implant'];
const DETECTION_LABELS = {
	'resin': '레진',
	'inlay': '인레이',
	'crown': '크라운',
	'implant': '임플란트'
};

//드로우 뷰어
export const CheckupDataEditPanel = (props) => {
	const {editMode, onInfoClick} = props;
	const {selectData} = useCheckup3SelectDataStore();            								//선택된 리포트(이미지) 데이터
	const {setAddNewReportItem} = useAddNewReportItemStore(); 										//추가 리포트 아이템
	const {setSelectShapeData} = useSelectShapeDataStore();												//선택된 객체 데이터
	const {currentSelectReportType, setCurrentSelectReportType} = useCheckup3CurrentSelectReportTypeStore(); //선택된 리포트 타입
	const {checkup3Data} = useCheckup3DataStore();                                 // 검진 데이터

	/* 추가 버튼 클릭 */
	const clickAddButtonItem = (e, key) => {
		setSelectShapeData(null);
		setAddNewReportItem({key:key, type: e?.item});
	}
  
  /* 도형 버튼 직접 클릭 */
  const handleShapeClick = (shapeType, key) => {
    setSelectShapeData(null);
    setAddNewReportItem({key:key, type: shapeType});
  }

  /* 영상 정보 버튼 클릭 */
  const handleInfoClick = (key) => {
    if(onInfoClick) {
      // 항목의 key 값을 기반으로 영상 정보 열기
      onInfoClick({ai_key: key});
    }
  }

	/* AI or 원내 선택 변경 */
	const changeReportItemType = (type) => {
		setCurrentSelectReportType(type);
	}
	
	// 검출 항목별 개수 계산 함수
	const calculateDetectionCounts = () => {
		if (!checkup3Data) return {};
		
		const reportData = checkup3Data[currentSelectReportType] || {};
		const counts = {};
		
		// 초기화
		DETECTION_TYPES.forEach(type => {
			counts[type] = 0;
		});
		
		// 모든 이미지에서 각 항목별 개수 합산
		Object.keys(reportData).forEach(imageKey => {
			const imageData = reportData[imageKey] || {};
			
			DETECTION_TYPES.forEach(type => {
				if (imageData[type] && Array.isArray(imageData[type])) {
					counts[type] += imageData[type].length;
				}
			});
		});
		
		return counts;
	};
	
	const detectionCounts = calculateDetectionCounts();
	
	return (
		<div className="checkup-data-panel">
			<div className="panel-content">
				{/* 카드 섹션 */}
				<div className="checkup-items-container">
					{(selectData && Object.keys(selectData).length > 0) &&
						Object.entries(selectData).map(([key, value], index) => 
							DRAW_INFO_ITEMS.includes(key) && (
								<div 
									className="checkup-item-card" 
									key={index} 
									style={{ borderLeft: `8px solid ${DR_CHECKUP_COLORS[key]}` }}
								>
									<div className="item-content">
										<div className="item-name">{defItemNameKor[key]}</div>
										
										{/* AI 검출 결과일 때는 갯수 표시와 영상 버튼 */}
										{currentSelectReportType === 'ai_report' && (
											<div className="ai-result-container">
												{/* 영상 정보 버튼 */}
												<button 
													className="shape-button video-button"
													onClick={() => handleInfoClick(key)}
													title="영상 정보 보기"
													style={{ backgroundColor: `${DR_CHECKUP_COLORS[key]}10` }} 
												>
													<div 
														className="video-icon" 
														style={{ 
															color: DR_CHECKUP_COLORS[key],
															borderColor: DR_CHECKUP_COLORS[key]
														}}
													>
														<svg 
															width="16" 
															height="16" 
															viewBox="0 0 24 24" 
															fill="none" 
															stroke="currentColor" 
															strokeWidth="2" 
															strokeLinecap="round" 
															strokeLinejoin="round"
														>
															<polygon points="5 3 19 12 5 21 5 3"></polygon>
														</svg>
													</div>
												</button>
												<div className="item-count" style={{ backgroundColor: DR_CHECKUP_COLORS[key] }}>
													{value?.length || 0}
												</div>
											</div>
										)}
										
										{/* Dentist 검진일 때는 도형 아이콘과 개수 표시 */}
										{currentSelectReportType === 'checkup_result' && (
											<div className="shape-buttons">
												{editMode && (
													<>
														<button 
															className="shape-button rect-button"
															onClick={() => handleShapeClick('rect', key)}
															title="사각형 추가"
															style={{ backgroundColor: `${DR_CHECKUP_COLORS[key]}20` }} 
														>
															<div 
																className="rect-icon" 
																style={{ 
																	backgroundColor: DR_CHECKUP_COLORS[key],
																	borderColor: DR_CHECKUP_COLORS[key]
																}}
															>
																{/* 네모 아이콘 내부에 개수 표시 */}
																<span className="shape-count">{detectionCounts[key] || 0}</span>
															</div>
														</button>
														<button 
															className="shape-button circle-button"
															onClick={() => handleShapeClick('circle', key)}
															title="원형 추가"
															style={{ backgroundColor: `${DR_CHECKUP_COLORS[key]}20` }}
														>
															<div 
																className="circle-icon"
																style={{ 
																	backgroundColor: DR_CHECKUP_COLORS[key],
																	borderColor: DR_CHECKUP_COLORS[key]
																}}
															>
																{/* 원형 아이콘 내부에 개수 표시 */}
																<span className="shape-count">{detectionCounts[key] || 0}</span>
															</div>
														</button>
													</>
												)}
												{/* 비편집 모드일 때는 검출 개수만 표시 */}
												{!editMode && (
													<div className="item-count" style={{ backgroundColor: DR_CHECKUP_COLORS[key] }}>
														{value?.length || 0}
													</div>
												)}
												{/* 영상 정보 버튼 추가 - 편집 모드 여부와 상관없이 항상 표시 */}
												<button 
													className="shape-button video-button"
													onClick={() => handleInfoClick(key)}
													title="영상 정보 보기"
													style={{ backgroundColor: `${DR_CHECKUP_COLORS[key]}10` }} 
												>
													<div 
														className="video-icon" 
														style={{ 
															color: DR_CHECKUP_COLORS[key],
															borderColor: DR_CHECKUP_COLORS[key]
														}}
													>
														<svg 
															width="16" 
															height="16" 
															viewBox="0 0 24 24" 
															fill="none" 
															stroke="currentColor" 
															strokeWidth="2" 
															strokeLinecap="round" 
															strokeLinejoin="round"
														>
															<polygon points="5 3 19 12 5 21 5 3"></polygon>
														</svg>
													</div>
												</button>
											</div>
										)}
									</div>
									
									{/* AI 검출 결과 && 편집 모드일 때만 드롭다운 버튼 표시 */}
									{currentSelectReportType === 'ai_report' && editMode && (
										<div className="button-container">
											<DropDownButton 
												className="add-button"
												fillMode="flat"
												themeColor="primary"
												icon={plusIcon}
												items={['rect', 'circle']}
												onItemClick={(e) => clickAddButtonItem(e, key)}
												text="추가"
											/>
										</div>
									)}
								</div>
							)
						)
					}
					
					{(!selectData || Object.keys(selectData).length === 0) && (
						<div className="empty-state">
							검진 항목이 없습니다. 이미지를 선택하거나 검진 데이터를 추가해주세요.
						</div>
					)}
				</div>
			</div>
			
			<style>{`
				.checkup-data-panel {
					background-color: #fff;
					border-radius: 8px;
					box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
					margin-top: 16px;
					overflow: hidden;
					padding: 16px;
				}
				
				.panel-content {
					width: 100%;
				}
				
				.checkup-items-container {
					display: flex;
					flex-wrap: wrap;
					gap: 14px;
					width: 100%;
				}
				
				.checkup-item-card {
					display: flex;
					flex-direction: column;
					justify-content: space-between;
					position: relative;
					width: calc(25% - 11px);
					min-width: 270px;
					background-color: #fbfbfb;
					border-radius: 6px;
					padding: 14px 18px;
					box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
					transition: all 0.2s ease;
					overflow: hidden;
				}
				
				.checkup-item-card:hover {
					background-color: #f9fafb;
					box-shadow: 0 2px 5px rgba(0, 0, 0, 0.08);
					transform: translateY(-1px);
				}
				
				.item-content {
					display: flex;
					align-items: center;
					justify-content: space-between;
					width: 100%;
				}
				
				.item-name {
					font-size: 15px;
					font-weight: 600;
					color: #2d3748;
				}
				
				.item-count {
					font-size: 16px;
					font-weight: 700;
					min-width: 28px;
					height: 28px;
					display: flex;
					align-items: center;
					justify-content: center;
					color: white;
					border-radius: 14px;
					padding: 0 8px;
				}
				
				/* 도형 버튼 스타일 */
				.shape-buttons {
					display: flex;
					align-items: center;
					gap: 12px;
				}
				
				.shape-button {
					display: flex;
					align-items: center;
					justify-content: center;
					width: 36px;
					height: 36px;
					border: none;
					background-color: transparent;
					cursor: pointer;
					border-radius: 50%;
					padding: 0;
					transition: all 0.2s ease;
					box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
				}
				
				.shape-button:hover {
					transform: scale(1.1);
					box-shadow: 0 3px 6px rgba(0, 0, 0, 0.15);
				}
				
				.shape-button:active {
					transform: scale(0.95);
				}
				
				.rect-icon, .circle-icon, .video-icon {
					width: 24px;
					height: 24px;
					border: 2px solid;
					transition: all 0.2s ease;
					box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
					display: flex;
					align-items: center;
					justify-content: center;
					position: relative;
				}
				
				.rect-icon {
					border-radius: 3px;
				}
				
				.circle-icon {
					border-radius: 50%;
				}

				.video-icon {
					border-radius: 50%;
					background-color: white;
					display: flex;
					align-items: center;
					justify-content: center;
				}
				
				.shape-count {
					font-size: 12px;
					font-weight: 700;
					color: white;
					text-shadow: 0 1px 1px rgba(0, 0, 0, 0.2);
				}
				
				.button-container {
					display: flex;
					justify-content: center;
					width: 100%;
					margin-top: 12px;
				}
				
				.add-button {
					padding: 6px;
					border-radius: 4px;
					font-size: 13px;
					margin: 0 auto;
				}
				
				.empty-state {
					display: flex;
					align-items: center;
					justify-content: center;
					width: 100%;
					padding: 32px 16px;
					color: #718096;
					font-size: 15px;
					text-align: center;
					background-color: #f9fafb;
					border-radius: 6px;
					border: 1px dashed #e2e8f0;
				}

				.ai-result-container {
					display: flex;
					align-items: center;
					gap: 10px;
				}

				@media (max-width: 1400px) {
					.checkup-item-card {
						width: calc(33.33% - 10px);
					}
				}
				
				@media (max-width: 1100px) {
					.checkup-item-card {
						width: calc(50% - 7px);
					}
				}
				
				@media (max-width: 768px) {
					.checkup-data-panel {
						padding: 12px;
						margin-top: 12px;
					}
					
					.checkup-item-card {
						width: 100%;
						min-width: auto;
						padding: 12px 14px;
					}
					
					.item-name {
						font-size: 14px;
					}
					
					.item-count {
						font-size: 14px;
						min-width: 24px;
						height: 24px;
						border-radius: 12px;
						padding: 0 6px;
					}
					
					.shape-button {
						width: 32px;
						height: 32px;
					}
					
					.rect-icon, .circle-icon, .video-icon {
						width: 20px;
						height: 20px;
					}
					
					.shape-count {
						font-size: 11px;
					}
					
					.add-button {
						font-size: 12px;
						padding: 5px;
					}
				}
				
				@media (max-width: 480px) {
					.checkup-data-panel {
						padding: 8px;
						margin-top: 8px;
					}
					
					.checkup-items-container {
						gap: 10px;
					}
					
					.checkup-item-card {
						padding: 10px 12px;
					}
					
					.item-content {
						flex-direction: column;
						align-items: flex-start;
						gap: 8px;
					}
					
					.item-name {
						font-size: 13px;
						width: 100%;
					}
					
					.shape-buttons, .ai-result-container {
						width: 100%;
						justify-content: flex-end;
					}
					
					.item-count {
						font-size: 13px;
						min-width: 22px;
						height: 22px;
						border-radius: 11px;
					}
					
					.shape-button {
						width: 28px;
						height: 28px;
					}
					
					.rect-icon, .circle-icon, .video-icon {
						width: 18px;
						height: 18px;
					}
					
					.shape-count {
						font-size: 10px;
					}
					
					.button-container {
						margin-top: 8px;
					}
					
					.add-button {
						font-size: 11px;
						padding: 4px;
					}
					
					.empty-state {
						padding: 24px 12px;
						font-size: 14px;
					}
				}
			`}</style>
		</div>
	);
};