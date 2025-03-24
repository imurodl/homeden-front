/**
 * InfoDraw
 *-------------------------------------------------------------------------------------------

 *-------------------------------------------------------------------------------------------
 */
 import React, { forwardRef } from 'react';
 import { useLoginInfoStore,checkupStepMachine,isExistItemArray, useResizeObserver,isEmptyObject } from 'libs';
 import { Splitter, Card, CardTitle, CardActions, CardBody, CardHeader, GridLayout, GridLayoutItem} from "@progress/kendo-react-layout";
 import { Badge, BadgeContainer } from '@progress/kendo-react-indicators';
 import { Button, ButtonGroup } from '@progress/kendo-react-buttons';
 import { undoIcon, redoIcon } from '@progress/kendo-svg-icons';
 import { Stage, Layer, Image, Group, Rect, Text } from 'react-konva';
 import useImage from 'use-image';
 import { DR_CHECKUP_COLORS, drawItems, stringItems, boolItems  } from 'data/defineDatas';
 import {DrawShape} from '../common/DrawShape';
 import { CheckupItem1 } from './CheckupItem1';
 import { CheckupItem2 } from './CheckupItem2';
 import { CheckupItem3 } from './CheckupItem3';	


//드로우 뷰어
 export const InfoDraw = React.memo(
	(props) => {
	const {selectData, selectImage, width, editMode, isAionly, onChangeData} = props;
	
	return (
		<div style={{height: "100%"}} >
			<Card style={{height: `100%`}}>
				<CardHeader className="p-2" 
					style={{display: 'flex',justifyContent:'space-between', borderBottom: 'solid 1px var(--kendo-color-border)'}}
					>	
						<span>{selectImage?.name}</span>
						{editMode &&
							<ButtonGroup width="150px">
								<Button svgIcon={undoIcon}></Button>
								<Button svgIcon={redoIcon}></Button>
								<Button>초기화</Button>
							</ButtonGroup>
						}
				</CardHeader>
				<CardBody className='py-0'style={{overflowY: 'auto'}} >
						<CheckupItem1 data={selectData??{}} width={width?width:230} editMode={editMode} onAddShape={()=>{}}/>
						{!isAionly && <CheckupItem2 data={selectData??{}} editMode={editMode} onChange={()=>{}}/>}
						{!isAionly && <CheckupItem3 data={selectData??{}} editMode={editMode} onChange={()=>{}}/>}
				</CardBody>
				<CardActions 
					style={{borderTop: 'solid 1px var(--kendo-color-border)'}}
				>

				</CardActions>
			</Card>
	</div>
	)
});