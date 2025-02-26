import * as React from 'react';
import DaumPostcode from 'react-daum-postcode';
import { useLocalization } from '@progress/kendo-react-intl';
import { Dialog, DialogActionsBar } from '@progress/kendo-react-dialogs';


export const PostSearchDialog = (props) => {
	const {onCompletePost,onToggleDlg} = props;
	const localizationService = useLocalization();

	 return (
		<Dialog width={500} height={600} title={'주소찾기'} onClose={onToggleDlg}>
					<DaumPostcode
							style={{width: '100%', height:'100%'}}
							onComplete={onCompletePost}
						>
						</DaumPostcode> 
			</Dialog>
	 )
  }