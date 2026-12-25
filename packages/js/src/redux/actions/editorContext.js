export const SET_EDITOR_CONTEXT = "SET_EDITOR_CONTEXT";

/**
 * Sets (merges) editor-context values into the store.
 *
 * Used by the site editor integration to keep postType, postStatus,
 * isFrontPage, etc. in sync as the user navigates between posts.
 *
 * @param {Object} context Partial editor-context values to merge.
 *
 * @returns {Object} A SET_EDITOR_CONTEXT action.
 */
export function setEditorContext( context ) {
	return {
		type: SET_EDITOR_CONTEXT,
		context,
	};
}
