import { resolveSelect, select, subscribe } from "@wordpress/data";
import { actions } from "@yoast/externals/redux";
import { get } from "lodash";
import initEditorStore from "../initializers/editor-store";

const TEMPLATE_POST_TYPES = new Set( [ "wp_template", "wp_template_part" ] );

const store = initEditorStore();

/**
 * Extracts snippet editor data from a REST post entity record.
 *
 * @param {Object} post The post entity record from the `core` store.
 *
 * @returns {{title: string, slug: string, description: string}} The snippet data.
 */
function snippetDataFromPost( post ) {
	return {
		title: get( post, "title.raw", get( post, "title.rendered", "" ) ),
		slug: get( post, "slug", "" ),
		description: get( post, "excerpt.raw", "" ),
	};
}

/**
 * Syncs the Yoast store when the site editor navigates to a different post or template.
 *
 * Template post types (`wp_template`, `wp_template_part`) have no meaningful SEO data,
 * so we clear the post-specific store state for them. For real posts and pages we dispatch
 * the post ID immediately and load title/slug from the `core` entity cache.
 *
 * @param {number|string} postId   The edited entity ID (numeric for posts, slug-string for templates).
 * @param {string}        postType The edited entity post type.
 *
 * @returns {void}
 */
function syncPostData( postId, postType ) {
	if ( ! postId || TEMPLATE_POST_TYPES.has( postType ) ) {
		store.dispatch( actions.setPostId( 0 ) );
		store.dispatch( actions.updateData( { title: "", slug: "", description: "" } ) );
		return;
	}

	const numericId = Number( postId );
	store.dispatch( actions.setPostId( numericId ) );

	resolveSelect( "core" ).getEntityRecord( "postType", postType, numericId )
		.then( ( post ) => {
			if ( post ) {
				store.dispatch( actions.updateData( snippetDataFromPost( post ) ) );
			}
		} );
}

// Track the last-seen entity key so the subscriber is a no-op when unrelated stores change.
let currentEntityKey = null;

subscribe( () => {
	const siteEditorSelect = select( "core/edit-site" );
	if ( ! siteEditorSelect ) {
		return;
	}

	const postId   = siteEditorSelect.getEditedPostId();
	const postType = siteEditorSelect.getEditedPostType();
	const entityKey = `${ postType }:${ postId }`;

	if ( entityKey === currentEntityKey ) {
		return;
	}
	currentEntityKey = entityKey;

	syncPostData( postId, postType );
} );
