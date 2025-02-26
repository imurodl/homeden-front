import * as React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';
import { Dialog, DialogActionsBar } from '@progress/kendo-react-dialogs';
import { Button } from '@progress/kendo-react-buttons';

export const MessageDialog = (props) => {
	const {msg, setMsg, onOk} = props;
	const localizationService = useLocalization();



	 return (
		<>
		{msg?.visible && (
			<Dialog width={350}  title={msg?.title??''} onClose={()=>setMsg({visible:false})}>
				<>
				<div className='d-flex flex-column justify-content-center' style={{minHeight:`100px`}} >
	  	 	 		<span className='text-center'>{msg?.msg??''}</span>

				</div>
				{/*<div className="k-loading-image" />
				<div className="k-loading-color" />*/}
				{msg?.success && 
					<DialogActionsBar layout={'stretched'}>
						<Button type="button" themeColor={'primary'} onClick={onOk}>확인</Button>
					</DialogActionsBar>
				}
				</>
	  		</Dialog>
		)}
		</>
	 )
  }