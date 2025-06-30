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

	// 확인 버튼 클릭 핸들러 - 메시지 닫고 전달된 onOk 함수 호출
	const handleConfirm = () => {
		setMsg({visible: false});
		msg?.onOk && msg.onOk();
	};

	// 취소 버튼 클릭 핸들러 - 메시지만 닫기
	const handleCancel = () => {
		setMsg({visible: false});
		msg?.onCancel && msg.onCancel();
	};

	return (
		<>
		{msg?.visible && (
			<Dialog 
				width={msg?.isHtml ? 800 : 350} 
				title={<TitleBar />} 
				onClose={()=>setMsg({visible:false})}
				preventFocusOnOpen={true}
			>
				<>
				<div className='d-flex flex-column justify-content-center' style={{minHeight:`100px`, maxHeight: `600px`, overflowY: 'auto'}} >
	  	 	 		{msg?.isHtml ? (
            <div dangerouslySetInnerHTML={{ __html: msg.msg?.replace(/undefined/g, '') }} />
          ) : (
            <span className='text-center'>{msg?.msg?.replace(/undefined/g, '') ?? ''}</span>
          )}
				</div>
				{/*<div className="k-loading-image" />
				<div className="k-loading-color" />*/}
				{/* 확인 대화상자 또는 성공 메시지일 때 확인 버튼 표시 */}
				{(msg?.success || msg?.isSuccess || msg?.isConfirm) && 
					<DialogActionsBar layout={'stretched'}>
						{msg?.isConfirm ? (
							<>
								<Button type="button" themeColor={'base'} onClick={handleCancel}>취소</Button>
								<Button type="button" themeColor={'primary'} onClick={handleConfirm}>확인</Button>
							</>
						) : (
							<Button type="button" themeColor={'primary'} onClick={onOk}>확인</Button>
						)}
					</DialogActionsBar>
				}
				</>
	  	</Dialog>
		)}
		</>
	)
}