import React from 'react';
import { Input } from '@progress/kendo-react-inputs';
import { Error } from "@progress/kendo-react-labels";


export const ValidatedInput = (fieldRenderProps) => {
	const { validationMessage, visited, ...others } = fieldRenderProps;	
	return (
	  <>
		<Input {...others} />
		{visited && validationMessage && 
		<Error style={{maxWidth: "250px"}}>
			<span>
			{validationMessage}
			</span>
		</Error>
		}
	  </>
	);
};
