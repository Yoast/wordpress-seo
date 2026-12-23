import { resolveSelect, select, subscribe } from "@wordpress/data";
import domReady from "@wordpress/dom-ready";
import { actions } from "@yoast/externals/redux";
import { get } from "lodash";
import initEditorStore from "../initializers/editor-store";
import { registerSiteEditorSidebar } from "./sidebar";
import initSiteEditorScraper from "./scraper";
import { syncPostToStore } from "./post-data";

const TEMPLATE_POST_TYPES = new Set( [ "wp_template", "wp_template_part" ] );

const store = initEditorStore();

registerSiteEditorSidebar( store );

// Holds the scraper's onTemplatesChanged callback — set once domReady fires.
let onTemplatesChanged = null;

domReady( () => {
	if ( typeof window.yoast?.initEditorIntegration !== "function" ) {
		return;
	}

	window.yoast.initEditorIntegration( store );

	const editorData = new window.yoast.EditorData( () => {}, store );
	editorData.initialize(
		get( window, "wpseoScriptData.analysis.plugins.replaceVars.replace_vars", [] ),
		get( window, "wpseoScriptData.analysis.plugins.replaceVars.hidden_replace_vars", [] )
	);

	const scraper = initSiteEditorScraper( store, editorData );
	onTemplatesChanged = scraper?.onTemplatesChanged ?? null;
} );

// Track the last-seen entity key so the subscriber is a no-op when unrelated stores change.
let currentEntityKey = null;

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
 * The `entityKey` is passed through to the async callback so that out-of-order or
 * stale responses (e.g. slow REST requests that resolve after the user has navigated
 * away) are silently dropped instead of overwriting the current post's data.
 *
 * @param {number|string} postId     The edited entity ID (numeric for posts, slug-string for templates).
 * @param {string}        postType   The edited entity post type.
 * @param {string}        entityKey  The entity key at the time this sync was triggered.
 *
 * @returns {void}
 */
function syncPostData( postId, postType, entityKey ) {
	if ( ! postId || TEMPLATE_POST_TYPES.has( postType ) ) {
		store.dispatch( actions.setPostId( 0 ) );
		store.dispatch( actions.updateData( { title: "", slug: "", description: "" } ) );
		return;
	}

	const numericId = Number( postId );
	store.dispatch( actions.setPostId( numericId ) );

	resolveSelect( "core" ).getEntityRecord( "postType", postType, numericId )
		.then( ( post ) => {
			if ( entityKey !== currentEntityKey || ! post ) {
				return;
			}
			store.dispatch( actions.updateData( snippetDataFromPost( post ) ) );
		} );
}

subscribe( () => {
	const editorSelect = select( "core/editor" );
	if ( ! editorSelect ) {
		return;
	}

	const postId   = editorSelect.getCurrentPostId();
	const postType = editorSelect.getCurrentPostType();
	const entityKey = `${ postType }:${ postId }`;

	if ( entityKey === currentEntityKey ) {
		return;
	}
	currentEntityKey = entityKey;

	syncPostData( postId, postType, entityKey );
	syncPostToStore( store, postId, postType, onTemplatesChanged );
} );
