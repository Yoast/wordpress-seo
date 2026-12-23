import apiFetch from "@wordpress/api-fetch";
import { select } from "@wordpress/data";
import { actions } from "@yoast/externals/redux";
import getRecommendedReplaceVars from "./recommended-replace-vars";

const TEMPLATE_POST_TYPES = new Set( [ "wp_template", "wp_template_part" ] );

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
		store.dispatch( actions.setSettings( {
			snippetEditor: { recommendedReplacementVariables: [] },
		} ) );
		return;
	}

	// --- Client-side values (synchronous) ---

	const isPage      = postType === "page";
	const scope       = isPage ? "page" : "post";
	const postStatus  = select( "core/editor" )?.getEditedPostAttribute( "status" ) ?? "";

	if ( window.wpseoScriptData ) {
		window.wpseoScriptData.isPage      = isPage;
		window.wpseoScriptData.postStatus  = postStatus;
		window.wpseoScriptData.postType    = postType;
	}

	if ( window.wpseoScriptData?.analysis?.plugins?.replaceVars ) {
		window.wpseoScriptData.analysis.plugins.replaceVars.scope = scope;
	}

	store.dispatch( actions.setSettings( {
		snippetEditor: {
			recommendedReplacementVariables: getRecommendedReplaceVars( postType ),
		},
	} ) );

	// --- Server-side values (async) ---

	const data = await fetchPostData( postId, postType );
	if ( ! data ) {
		return;
	}

	if ( window.wpseoScriptData ) {
		window.wpseoScriptData.isFrontPage = data.is_front_page;
	}

	if ( window.wpseoScriptData?.analysis?.plugins?.replaceVars ) {
		window.wpseoScriptData.analysis.plugins.replaceVars.has_taxonomies = data.has_taxonomies;
	}

	if ( window.wpseoScriptData?.metabox ) {
		window.wpseoScriptData.metabox.title_template    = data.title_template;
		window.wpseoScriptData.metabox.metadesc_template = data.metadesc_template;
	}

	if ( typeof onTemplatesChanged === "function" ) {
		onTemplatesChanged( {
			title:       data.title_template ?? "",
			description: data.metadesc_template ?? "",
		} );
	}
}
