import React from 'react';
import { Input } from '@progress/kendo-react-inputs';
import { Error } from "@progress/kendo-react-labels";
import { useLocalization } from '@progress/kendo-react-intl';

export const VaildatorInput = (fieldRenderProps) => {
	const localizationService = useLocalization();
	const { validationMessage, visited, ...others } = fieldRenderProps;
	
	//console.log(localizationService.toLanguageString(`validationMessage.${validationMessage}`));

	return (
	  <>
		<Input {...others} />
		{visited && validationMessage && 
		//others?.value &&

		<Error style={{maxWidth: "250px"}}>
			<span>
			{localizationService.toLanguageString(`validationMessage.${validationMessage}`)}
			</span>
		</Error>
		}
	  </>
	);
};
