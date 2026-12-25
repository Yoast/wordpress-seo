import { get } from "lodash";
import isKeywordAnalysisActive from "../analysis/isKeywordAnalysisActive";
import measureTextWidth from "../helpers/measureTextWidth";
import SearchMetadataFields from "../helpers/fields/SearchMetadataFields";

/**
 * Collects analysis data from the WordPress site editor.
 *
 * Unlike PostDataCollector, this class reads exclusively from the
 * `core/editor` data layer and the Yoast Redux store — there is no DOM
 * or TinyMCE to scrape in the site editor context.
 *
 * @param {Object} args       Constructor arguments.
 * @param {Object} args.data  A BlockEditorData instance (window.yoast.EditorData).
 * @param {Object} args.store The Yoast SEO Redux store.
 */
const SiteEditorDataCollector = function( args ) {
	this._data  = args.data;
	this._store = args.store;
};

/**
 * Returns all data needed for a single analysis run.
 *
 * @returns {Object} The analysis data.
 */
SiteEditorDataCollector.prototype.getData = function() {
	const editorData  = this._data.getData();
	const state       = this._store.getState();

	const slug         = get( state, [ "snippetEditor", "data", "slug" ], get( editorData, "slug", "" ) );
	const snippetTitle = get( state, [ "analysisData", "snippet", "title" ],
		get( state, [ "snippetEditor", "data", "title" ], get( editorData, "title", "" ) ) );
	const snippetMeta  = get( state, [ "analysisData", "snippet", "description" ],
		get( state, [ "snippetEditor", "data", "description" ], "" ) );
	const baseUrl      = get( window, "wpseoScriptData.metabox.base_url", "" );

	return {
		keyword: isKeywordAnalysisActive() ? this.getKeyword() : "",
		text: get( editorData, "content", "" ),
		title: get( editorData, "title", "" ),
		url: slug,
		excerpt: get( editorData, "excerpt", "" ),
		snippetTitle,
		snippetMeta,
		snippetCite: slug,
		primaryCategory: "",
		searchUrl: get( window, "wpseoScriptData.metabox.search_url", "" ),
		postUrl: get( window, "wpseoScriptData.metabox.post_edit_url", "" ),
		permalink: baseUrl + slug,
		titleWidth: measureTextWidth( snippetTitle ),
		metaTitle: snippetTitle,
		meta: snippetMeta,
	};
};

/**
 * Returns the focus keyphrase from the Yoast store.
 *
 * In the site editor the keyphrase is managed entirely through the Redux
 * store (set by the sidebar's TopicInputs component), so there is no DOM
 * hidden-input to read from.
 *
 * @returns {string} The current focus keyphrase.
 */
SiteEditorDataCollector.prototype.getKeyword = function() {
	return this._store.getState().focusKeyword ?? "";
};

/**
 * No-op: the site editor sidebar components update the Yoast store directly
 * so there are no DOM score fields to write to.
 *
 * @returns {void}
 */
SiteEditorDataCollector.prototype.saveScores = function() {};

/**
 * No-op: see saveScores.
 *
 * @returns {void}
 */
SiteEditorDataCollector.prototype.saveContentScore = function() {};

/**
 * No-op: see saveScores.
 *
 * @returns {void}
 */
SiteEditorDataCollector.prototype.saveInclusiveLanguageScore = function() {};

/**
 * Returns the snippet title from the store.
 *
 * @returns {string} The snippet title.
 */
SiteEditorDataCollector.prototype.getSnippetTitle = function() {
	return get( this._store.getState(), [ "snippetEditor", "data", "title" ], "" );
};

/**
 * Returns the snippet meta description from the store.
 *
 * @returns {string} The snippet meta description.
 */
SiteEditorDataCollector.prototype.getSnippetMeta = function() {
	return get( this._store.getState(), [ "snippetEditor", "data", "description" ], "" );
};

/**
 * Returns the snippet slug from the store.
 *
 * @returns {string} The snippet slug.
 */
SiteEditorDataCollector.prototype.getSnippetCite = function() {
	return get( this._store.getState(), [ "snippetEditor", "data", "slug" ], "" );
};

/**
 * No-op: the site editor has no DOM inputs to bind.
 *
 * @returns {void}
 */
SiteEditorDataCollector.prototype.bindElementEvents = function() {};

/**
 * Persists snippet field edits to post meta via SearchMetadataFields.
 *
 * Called by the snippet editor when the user changes the SEO title,
 * meta description, or slug — NOT on every store update, so there is no
 * risk of an infinite dispatch loop. SearchMetadataFields writes through to
 * core/editor entity meta which WordPress saves via REST on post save.
 *
 * @param {string} value The new value.
 * @param {string} type  "snippet_title" | "snippet_meta" | "snippet_cite"
 *
 * @returns {void}
 */
SiteEditorDataCollector.prototype.setDataFromSnippet = function( value, type ) {
	switch ( type ) {
		case "snippet_title":
			SearchMetadataFields.title = value;
			break;
		case "snippet_meta":
			SearchMetadataFields.description = value;
			break;
		default:
			break;
	}
};

/**
 * No-op: snippet data is managed through the Redux store.
 *
 * @returns {void}
 */
SiteEditorDataCollector.prototype.saveSnippetData = function() {};

export default SiteEditorDataCollector;
