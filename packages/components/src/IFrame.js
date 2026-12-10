import React from "react";
import { warnDeprecated } from "./warnDeprecated";

/**
 * Creates an IFrame component.
 *
 * @deprecated Unused. Do not use in new code.
 * @param {Object} props The props to use with the component.
 * @param {string} props.title The title of the iframe.
 *
 * @returns {ReactElement} The rendered IFrame component.
 *
 * @constructor
 */
export default function IFrame( props ) {
	warnDeprecated( "IFrame" );
	return ( <iframe title={ props.title } { ...props } /> );
}
