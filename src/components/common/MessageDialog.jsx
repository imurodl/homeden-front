import * as React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';
import { Dialog, DialogActionsBar } from '@progress/kendo-react-dialogs';
import { Button } from '@progress/kendo-react-buttons';
import { SvgIcon } from '@progress/kendo-react-common';
import { exclamationCircleIcon, checkCircleIcon} from '@progress/kendo-svg-icons';

export const MessageDialog = (props) => {
	const {msg, setMsg, onOk} = props;


	const TitleBar = () => {
		return (
			<div className="custom-title d-flex flex-row gap-2" style={{fontSize: '18px',lineHeight: '1.3em'}}>
					<SvgIcon className="mr-3" icon={msg?.isSuccess ? checkCircleIcon : exclamationCircleIcon} themeColor={msg?.isSuccess ?`success`:`error`} size={`xlarge`} />
					<span>{msg?.title??''}</span>
			</div>
		);
	};

	 return (
		<>
		{msg?.visible && (
			<Dialog width={350} title={<TitleBar />} onClose={()=>setMsg({visible:false})}>
				<>
				<div className='d-flex flex-column justify-content-center' style={{minHeight:`100px`}} >
	  	 	 		<span className='text-center'>{msg?.msg??''}</span>

				</div>
				{/*<div className="k-loading-image" />
				<div className="k-loading-color" />*/}
				{(msg?.success || msg?.isSuccess) && 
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