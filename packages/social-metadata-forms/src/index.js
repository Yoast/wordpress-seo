import { mapValues } from "lodash";
import * as formActions from "./redux/actions/formActions";
import formSelectorsFactory from "./redux/selectors/formSelectors";
import { socialReducer as formReducer } from "./redux/reducers/index";
import { warnDeprecated } from "./helpers/warnDeprecated";

export { FACEBOOK_IMAGE_SIZES, TWITTER_IMAGE_SIZES } from "./constants";
export { default as determineFacebookImageMode } from "./helpers/determineFacebookImageMode";
export { default as SocialMetadataPreviewForm } from "./SocialMetadataPreviewForm";

/**
 * @deprecated Unused. Do not use in new code.
 */
export const actions = mapValues( formActions, ( value ) => {
	if ( typeof value !== "function" ) {
		return value;
	}
	return ( ...args ) => {
		warnDeprecated( "actions" );
		return value( ...args );
	};
} );

/**
 * @deprecated Unused. Do not use in new code.
 *
 * @param {string} path The path to the social preview slice of the store.
 *
 * @returns {Object} An object containing all selector functions.
 */
export const selectorsFactory = ( path ) => {
	warnDeprecated( "selectorsFactory" );
	return formSelectorsFactory( path );
};

/**
 * @deprecated Unused. Do not use in new code.
 *
 * @param {Object} state  The current state.
 * @param {Object} action The dispatched action.
 *
 * @returns {Object} The new state.
 */
export const socialReducer = ( state, action ) => {
	warnDeprecated( "socialReducer" );
	return formReducer( state, action );
};
