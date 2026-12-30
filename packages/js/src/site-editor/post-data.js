import apiFetch from "@wordpress/api-fetch";
import { doAction } from "@wordpress/hooks";
import { get } from "lodash";
import { select } from "@wordpress/data";
import { actions } from "@yoast/externals/redux";
import getRecommendedReplaceVars from "./recommended-replace-vars";
import { setEditorContext } from "../redux/actions/editorContext";

const TEMPLATE_POST_TYPES = new Set( [ "wp_template", "wp_template_part" ] );

/**
 * Returns the status of the currently edited post from the core/editor store.
 *
 * @returns {string} The post status, or an empty string when unavailable.
 */
function getPostStatus() {
	return select( "core/editor" )?.getEditedPostAttribute( "status" ) ?? "";
}

/**
 * Writes client-side-computable post data into `wpseoScriptData`.
 *
 * @param {boolean} isPage      Whether the current post type is "page".
 * @param {string}  postStatus  The current post status.
 * @param {string}  postType    The post type slug.
 * @param {string}  scope       The replace-var scope ("page" or "post").
 *
 * @returns {void}
 */
function applyClientSideScriptData( isPage, postStatus, postType, scope ) {
	const scriptData = window.wpseoScriptData;
	if ( ! scriptData ) {
		return;
	}

	scriptData.isPage     = isPage;
	scriptData.postStatus = postStatus;
	scriptData.postType   = postType;

	const replaceVars = scriptData.analysis?.plugins?.replaceVars;
	if ( replaceVars ) {
		replaceVars.scope = scope;
	}
}

/**
 * Writes server-fetched post data into `wpseoScriptData` and notifies the
 * scraper of updated snippet templates.
 *
 * @param {Object}   data               The endpoint response payload.
 * @param {Function} onTemplatesChanged Called with the new {title, description} templates.
 *
 * @returns {void}
 */
function applyServerSideData( data, onTemplatesChanged ) {
	const scriptData = window.wpseoScriptData;

	if ( scriptData ) {
		// collectAnalysisData.js recognizes the front page only when this equals
		// the string "1"; normalize from the boolean the endpoint returns.
		scriptData.isFrontPage = data.is_front_page ? "1" : "";

		const replaceVars = get( scriptData, [ "analysis", "plugins", "replaceVars" ] );
		if ( replaceVars ) {
			// eslint-disable-next-line camelcase
			replaceVars.has_taxonomies = data.has_taxonomies;
		}

		if ( scriptData.metabox ) {
			// eslint-disable-next-line camelcase
			scriptData.metabox.title_template    = data.title_template;
			// eslint-disable-next-line camelcase
			scriptData.metabox.metadesc_template = data.metadesc_template;
		}
	}

	if ( typeof onTemplatesChanged === "function" ) {
		onTemplatesChanged( {
			title: get( data, "title_template", "" ),
			description: get( data, "metadesc_template", "" ),
		} );
	}

	/**
	 * Action: 'yoast.siteEditor.postDataLoaded' - Fires after per-post REST data is applied.
	 *
	 * Passes the full endpoint payload so that add-ons (e.g. Premium) can read
	 * any extra fields they added via the 'Yoast\WP\SEO\site_editor_post_data' filter
	 * without making a duplicate REST request.
	 *
	 * @param {Object} data The endpoint response payload.
	 */
	doAction( "yoast.siteEditor.postDataLoaded", data );
}

/**
 * Fetches per-post script data from the Yoast REST endpoint.
 *
 * Returns `null` on error so callers can proceed with client-side defaults.
 *
 * @param {number} postId   The post ID.
 * @param {string} postType The post type slug.
 *
 * @returns {Promise<Object|null>} The endpoint payload, or null on failure.
 */
export async function fetchPostData( postId, postType ) {
	try {
		return await apiFetch( {
			path: `/yoast/v1/site-editor-post-data?post_id=${ encodeURIComponent( postId ) }&post_type=${ encodeURIComponent( postType ) }`,
		} );
	} catch {
		return null;
	}
}

/**
 * Returns true when the editor is still on the entity identified by `entityKey`.
 *
 * Used to discard server responses that arrived after the user navigated away.
 *
 * @param {string} entityKey The `"postType:postId"` key captured before the fetch.
 *
 * @returns {boolean} Whether the response is still current.
 */
function isCurrentEntity( entityKey ) {
	const postId   = select( "core/editor" )?.getCurrentPostId();
	const postType = select( "core/editor" )?.getCurrentPostType();
	return `${ postType }:${ postId }` === entityKey;
}

/**
 * Syncs all post-specific values to the Yoast store and `wpseoScriptData`
 * whenever the site editor navigates to a different post.
 *
 * Client-side values (recommended vars, scope, is_page, post_status) are
 * applied immediately. Server-side values (templates, has_taxonomies,
 * is_front_page) are applied after the REST fetch resolves.
 *
 * @param {Object}   store              The Yoast SEO Redux store.
 * @param {number}   postId             The post ID being navigated to.
 * @param {string}   postType           The post type slug.
 * @param {Function} onTemplatesChanged Called with new {title, description} templates
 *                                      once the endpoint responds.
 *
 * @returns {Promise<void>}
 */
export async function syncPostToStore( store, postId, postType, onTemplatesChanged ) {
	if ( ! postId || TEMPLATE_POST_TYPES.has( postType ) ) {
		// updateSettings merges into snippetEditor rather than replacing it,
		// preserving baseUrl, date, siteIconUrl and other snippet settings.
		store.dispatch( actions.updateSettings( { recommendedReplacementVariables: [] } ) );
		return;
	}

	const isPage      = postType === "page";
	const scope       = isPage ? "page" : "post";
	// Capture the entity key before the async fetch so we can discard stale
	// responses if the user navigates to a different post while the request
	// is in flight.
	const entityKey   = `${ postType }:${ postId }`;

	const postStatus = getPostStatus();
	applyClientSideScriptData( isPage, postStatus, postType, scope );

	// Keep state.editorContext in sync — the reducer is static by default and
	// getPostType() / getIsDraft() would otherwise always return the initial
	// empty values after navigation.
	// isFrontPage defaults to false and is corrected once the endpoint responds.
	store.dispatch( setEditorContext( {
		postType,
		postStatus,
		isFrontPage: false,
	} ) );

	store.dispatch( actions.updateSettings( {
		recommendedReplacementVariables: getRecommendedReplaceVars( postType ),
	} ) );

	const data = await fetchPostData( postId, postType );
	if ( ! data ) {
		return;
	}

	// Discard if the user navigated away while the request was in flight.
	if ( ! isCurrentEntity( entityKey ) ) {
		return;
	}

	// Correct the isFrontPage value now that the server has confirmed it.
	store.dispatch( setEditorContext( { isFrontPage: data.is_front_page === true } ) );

	applyServerSideData( data, onTemplatesChanged );
}
