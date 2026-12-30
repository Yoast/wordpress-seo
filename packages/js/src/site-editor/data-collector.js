import { get } from "lodash";
import isKeywordAnalysisActive from "../analysis/isKeywordAnalysisActive";
import measureTextWidth from "../helpers/measureTextWidth";
import AnalysisFields from "../helpers/fields/AnalysisFields";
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
	this._data          = args.data;
	this._store         = args.store;
	// Writes to SearchMetadataFields (post meta) are gated behind this flag.
	// It is off during navigation hydration so that the initial dispatch of the
	// ordinary post title/excerpt does not overwrite the saved SEO title/desc
	// before dispatchFocusKeyphraseFromMeta has loaded them from entity meta.
	// enableWrites() is called after the meta subscriber confirms meta is ready.
	this._writesEnabled = false;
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
 * Persists the SEO (keyword) score to post meta via AnalysisFields.
 *
 * AnalysisFields.seoScore uses setScoreMeta → setMetaValue which writes to
 * core/editor entity meta in REST meta mode, so the value is saved with the
 * post and reflected in the indexable on the next save.
 *
 * @param {number} score The numeric SEO score.
 *
 * @returns {void}
 */
SiteEditorDataCollector.prototype.saveScores = function( score ) {
	AnalysisFields.seoScore = score;
};

/**
 * Persists the readability score to post meta via AnalysisFields.
 *
 * @param {number} score The numeric readability score.
 *
 * @returns {void}
 */
SiteEditorDataCollector.prototype.saveContentScore = function( score ) {
	AnalysisFields.readabilityScore = score;
};

/**
 * Persists the inclusive language score to post meta via AnalysisFields.
 *
 * @param {number} score The numeric inclusive language score.
 *
 * @returns {void}
 */
SiteEditorDataCollector.prototype.saveInclusiveLanguageScore = function( score ) {
	AnalysisFields.inclusiveLanguageScore = score;
};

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
 * Enables meta writes after entity meta has been confirmed loaded.
 *
 * Call this once dispatchFocusKeyphraseFromMeta has successfully read entity
 * meta, so that setDataFromSnippet knows it is safe to persist user edits
 * without overwriting the loaded SEO title/description.
 *
 * @returns {void}
 */
SiteEditorDataCollector.prototype.enableWrites = function() {
	this._writesEnabled = true;
};

/**
 * Resets the writes gate on navigation so hydration writes for the new post
 * do not prematurely persist before meta is loaded.
 *
 * @returns {void}
 */
SiteEditorDataCollector.prototype.disableWrites = function() {
	this._writesEnabled = false;
};

/**
 * Persists snippet field edits to post meta via SearchMetadataFields.
 *
 * Only fires when _writesEnabled is true (i.e. after entity meta has been
 * loaded by dispatchFocusKeyphraseFromMeta), preventing navigation hydration
 * from overwriting saved SEO title/description with the raw post title/excerpt.
 *
 * @param {string} value The new value.
 * @param {string} type  "snippet_title" | "snippet_meta" | "snippet_cite"
 *
 * @returns {void}
 */
SiteEditorDataCollector.prototype.setDataFromSnippet = function( value, type ) {
	if ( ! this._writesEnabled ) {
		return;
	}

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
