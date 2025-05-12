import * as React from 'react';
import { useLocalization } from '@progress/kendo-react-intl';
import { Dialog } from '@progress/kendo-react-dialogs';

export const LoadingDialog = (props) => {
	const {visible, setVisible} = props;
	const localizationService = useLocalization();

	 return (
		<>
		{ visible && (
			<Dialog  width={350} height={200} onClose={setVisible} >
				<span>처리중</span>
				<div className="k-loading-image" />
				<div className="k-loading-color" />
			</Dialog>
		)}
		</>
	 )
  }