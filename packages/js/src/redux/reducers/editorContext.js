import { get, merge } from "lodash";
import { SET_EDITOR_CONTEXT } from "../actions/editorContext";

/**
 * Gets the default state.
 *
 * @returns {Object} The default state.
 */
function getDefaultState() {
	return {
		contentLocale: get( window, "wpseoScriptData.metabox.contentLocale", "" ),
		isBlockEditor: get( window, "wpseoScriptData.isBlockEditor", "0" ) === "1",
		isElementorEditor: get( window, "wpseoScriptData.isElementorEditor", "0" ) === "1",
		isPost: Object.prototype.hasOwnProperty.call( get( window, "wpseoScriptData", {} ), "isPost" ),
		isTerm: Object.prototype.hasOwnProperty.call( get( window, "wpseoScriptData", {} ), "isTerm" ),
		noIndex: get( window, "wpseoAdminL10n.noIndex", "0" ) === "1",
		postTypeNameSingular: get( window, "wpseoAdminL10n.postTypeNameSingular", "" ),
		postTypeNamePlural: get( window, "wpseoAdminL10n.postTypeNamePlural", "" ),
		postStatus: get( window, "wpseoScriptData.postStatus", "" ),
		isFrontPage: get( window, "wpseoScriptData.isFrontPage", "0" ) === "1",
		postType: get( window, "wpseoScriptData.postType", "" ),
	};
}

/**
 * A reducer for the preferences.
 *
 * @param {Object} state  The current state of the object.
 *
 * @returns {Object} The state.
 */
function editorContextReducer( state = getDefaultState(), action = {} ) {
	if ( action.type === SET_EDITOR_CONTEXT ) {
		return merge( {}, state, action.context );
	}
	return state;
}

export default editorContextReducer;
