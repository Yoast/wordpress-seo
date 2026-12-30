/* global wpseoScriptData */

import { App } from "yoastseo";
import { debounce, get } from "lodash";
import { isShallowEqualObjects } from "@wordpress/is-shallow-equal";
import { select, subscribe } from "@wordpress/data";

import YoastReplaceVarPlugin from "../analysis/plugins/replacevar-plugin";
import requestWordsToHighlight from "../analysis/requestWordsToHighlight";
import AnalysisFields from "../helpers/fields/AnalysisFields";
import { isRestMetaActive } from "../helpers/fields/rest-meta";
import { createAnalysisWorker, getAnalysisConfiguration } from "../analysis/worker";
import refreshAnalysis, { initializationDone } from "../analysis/refreshAnalysis";
import { doAction } from "@wordpress/hooks";
import collectAnalysisData from "../analysis/collectAnalysisData";
import getApplyMarks from "../analysis/getApplyMarks";
import handleWorkerError from "../analysis/handleWorkerError";
import isKeywordAnalysisActive from "../analysis/isKeywordAnalysisActive";
import isContentAnalysisActive from "../analysis/isContentAnalysisActive";
import { refreshDelay } from "../analysis/constants";
import {
	getDataFromCollector,
	getDataFromStore,
	getDataWithTemplates,
	getTemplatesFromL10n,
} from "../analysis/snippetEditor";
import CustomAnalysisData from "../analysis/CustomAnalysisData";
import Pluggable from "../lib/Pluggable";
import { actions } from "@yoast/externals/redux";
import UsedKeywords from "../analysis/usedKeywords";
import getL10nObject from "../analysis/getL10nObject";
import SiteEditorDataCollector from "./data-collector";

const {
	setFocusKeyword,
	updateData,
	setCornerstoneContent,
	refreshSnippetEditor,
	setReadabilityResults,
	setSeoResultsForKeyword,
} = actions;

/**
 * Returns the targets object for the YoastSEO App.
 *
 * The IDs do not need to exist in the DOM — the site editor sidebar
 * renders results via Redux store subscriptions.
 *
 * @returns {Object} The targets object.
 */
function retrieveTargets() {
	const targets = {};

	if ( isKeywordAnalysisActive() ) {
		targets.output = "yoast-site-editor-seo-output";
	}

	if ( isContentAnalysisActive() ) {
		targets.contentOutput = "yoast-site-editor-content-output";
	}

	return targets;
}

/**
 * Waits for `core/editor` entity meta to be available, then dispatches the
 * focus keyphrase and cornerstone status from post meta into the Yoast store.
 *
 * This mirrors `dispatchInitialMetaOnReady` from post-scraper.js. In REST meta
 * mode (disableMetaboxInBlockEditor: true) the entity meta loads asynchronously
 * after the editor mounts, so we cannot read it synchronously at init time.
 *
 * Once meta is confirmed available, `onMetaReady` is called so the data
 * collector can enable meta writes — separating navigation hydration (where
 * writes must be blocked) from genuine user edits.
 *
 * @param {Object}   store       The Yoast SEO Redux store.
 * @param {Function} onMetaReady Called after meta has been loaded and dispatched.
 *
 * @returns {void}
 */
function dispatchFocusKeyphraseFromMeta( store, onMetaReady ) {
	if ( ! isRestMetaActive() ) {
		if ( typeof onMetaReady === "function" ) {
			onMetaReady();
		}
		return;
	}

	const unsubscribe = subscribe( () => {
		const meta = select( "core/editor" )?.getEditedPostAttribute( "meta" );
		if ( ! meta ) {
			return;
		}
		unsubscribe();

		if ( isKeywordAnalysisActive() ) {
			store.dispatch( setFocusKeyword( AnalysisFields.keyphrase ) );
		}
		store.dispatch( setCornerstoneContent( meta._yoast_wpseo_is_cornerstone === "1" ) );

		// Meta is loaded — enable writes so subsequent user edits in the
		// snippet editor are persisted to post meta.
		if ( typeof onMetaReady === "function" ) {
			onMetaReady();
		}
	} );
}

/**
 * Disables the default YoastSEO.js DOM renderers that are only relevant to
 * the classic post editor (publish box, traffic light DOM elements, etc.).
 *
 * @param {App} app The YoastSEO App instance.
 *
 * @returns {void}
 */
function disableYoastSEORenderers( app ) {
	if ( app.seoAssessorPresenter ) {
		app.seoAssessorPresenter.render = () => {};
	}
	if ( app.contentAssessorPresenter ) {
		app.contentAssessorPresenter.render = () => {};
		app.contentAssessorPresenter.renderIndividualRatings = () => {};
	}
}

/**
 * Returns Premium's extended Researcher class if available, otherwise undefined
 * so the App creates its own default Researcher.
 *
 * window.yoast.Researcher is set by the Premium plugin before the site-editor
 * script runs. When Premium is not active the App's built-in Researcher is used,
 * which includes all free assessments (word complexity, readability, etc.).
 *
 * @returns {Function|undefined} The Researcher constructor, or undefined.
 */
function resolveResearcher() {
	return window.yoast?.Researcher?.default;
}

/**
 * Builds the YoastSEO App arguments for the site editor context.
 *
 * Configures analysis callbacks based on which analyses are active and
 * uses Premium's extended Researcher when available.
 *
 * @param {Object} store         The Yoast SEO Redux store.
 * @param {Object} dataCollector The SiteEditorDataCollector instance.
 *
 * @returns {Object} The appArgs object for the App constructor.
 */
function buildAppArgs( store, dataCollector, analysisLocale ) {
	const PremiumResearcher = resolveResearcher();

	const appArgs = {
		targets: retrieveTargets(),
		callbacks: { getData: dataCollector.getData.bind( dataCollector ) },
		locale: analysisLocale,
		marker: getApplyMarks( store ),
		contentAnalysisActive: isContentAnalysisActive(),
		keywordAnalysisActive: isKeywordAnalysisActive(),
		debouncedRefresh: false,
		// Use Premium's extended Researcher when available; otherwise let App
		// create its own default (which includes word complexity and all standard
		// assessments). window.yoast.Researcher is set by Premium.
		researcher: PremiumResearcher ? new PremiumResearcher() : undefined,
	};

	if ( isKeywordAnalysisActive() ) {
		// Do NOT dispatch setFocusKeyword("") here — the store starts empty and
		// writing through before dispatchFocusKeyphraseFromMeta runs would clear
		// any saved keyphrase that the meta subscriber is about to load from
		// _yoast_wpseo_focuskw.  The subscriber is the sole init source.
		appArgs.callbacks.saveScores             = dataCollector.saveScores.bind( dataCollector );
		appArgs.callbacks.updatedKeywordsResults = ( results ) => {
			const keyword = store.getState().focusKeyword;
			store.dispatch( setSeoResultsForKeyword( keyword, results ) );
			store.dispatch( refreshSnippetEditor() );
		};
	}

	if ( isContentAnalysisActive() ) {
		appArgs.callbacks.saveContentScore       = dataCollector.saveContentScore.bind( dataCollector );
		appArgs.callbacks.updatedContentResults  = ( results ) => {
			store.dispatch( setReadabilityResults( results ) );
			store.dispatch( refreshSnippetEditor() );
		};
	}

	return appArgs;
}

/**
 * Sets up the `window.YoastSEO` global with the App, analysis worker,
 * pluggable system, replace-var plugin, and all required callbacks.
 *
 * @param {App}    app               The YoastSEO App instance.
 * @param {Object} store             The Yoast SEO Redux store.
 * @param {Object} editorData        A BlockEditorData instance.
 * @param {Object} dataCollector     The SiteEditorDataCollector instance.
 * @param {Object} customAnalysisData The CustomAnalysisData instance.
 *
 * @returns {void}
 */
function setupYoastSEOGlobal( app, store, editorData, dataCollector, customAnalysisData ) {
	window.YoastSEO                      = window.YoastSEO || {};
	window.YoastSEO.app                  = app;
	window.YoastSEO.store                = store;
	window.YoastSEO.analysis             = {};
	window.YoastSEO.analysis.worker      = createAnalysisWorker();
	window.YoastSEO.analysis.collectData = () => collectAnalysisData(
		editorData,
		store,
		customAnalysisData,
		app.pluggable,
		select( "core/block-editor" ),
		select( "core/editor" )
	);
	window.YoastSEO.analysis.applyMarks  = ( paper, marks ) => getApplyMarks()( paper, marks );

	window.YoastSEO.app.refresh = debounce( () => refreshAnalysis(
		window.YoastSEO.analysis.worker,
		window.YoastSEO.analysis.collectData,
		window.YoastSEO.analysis.applyMarks,
		store,
		dataCollector
	), refreshDelay );

	window.YoastSEO.app.registerCustomDataCallback = customAnalysisData.register;
	window.YoastSEO.app.pluggable                  = new Pluggable( window.YoastSEO.app.refresh );
	window.YoastSEO.app.registerPlugin             = window.YoastSEO.app.pluggable._registerPlugin;
	window.YoastSEO.app.pluginReady                = window.YoastSEO.app.pluggable._ready;
	window.YoastSEO.app.pluginReloaded             = window.YoastSEO.app.pluggable._reloaded;
	window.YoastSEO.app.registerModification       = window.YoastSEO.app.pluggable._registerModification;
	window.YoastSEO.app.changeAssessorOptions      = ( assessorOptions ) => {
		window.YoastSEO.analysis.worker.initialize( assessorOptions ).catch( handleWorkerError );
		window.YoastSEO.app.refresh();
	};

	window.YoastSEO.wp                   = {};
	window.YoastSEO.wp.replaceVarsPlugin = new YoastReplaceVarPlugin( app, store );

	disableYoastSEORenderers( app );
	const originalInitAssessorPresenters = app.initAssessorPresenters.bind( app );
	app.initAssessorPresenters = function() {
		originalInitAssessorPresenters();
		disableYoastSEORenderers( app );
	};

	if ( editorData.setRefresh ) {
		editorData.setRefresh( window.YoastSEO.app.refresh );
	}
}

/**
 * Site-editor-aware replacement for initializeUsedKeywords.
 *
 * The standard UsedKeywords class reads the post ID from `#post_ID` in the
 * DOM. That element doesn't exist in the site editor so `_postID` ends up
 * `undefined`, and the PHP handler (`ajax_get_keyword_usage_and_post_types`)
 * rejects requests with post_id = 0.
 *
 * This wrapper creates the same UsedKeywords instance but injects the current
 * post ID from `core/editor` before every AJAX call, and also handles the SPA
 * navigation case where the post ID changes without a page reload.
 *
 * @param {Object} store The Yoast SEO Redux store.
 *
 * @returns {void}
 */
function initSiteEditorUsedKeywords( store ) {
	const localizedData = getL10nObject();
	if ( ! localizedData.previouslyUsedKeywordActive ) {
		return;
	}

	const scriptUrl = get( window, [ "wpseoScriptData", "analysis", "worker", "keywords_assessment_url" ], "" );
	const nonce     = get( window, [ "wpseoScriptData", "usedKeywordsNonce" ], "" );

	// UsedKeywords reads options.keyword_usage / keyword_usage_post_types from
	// localizedData (wpseoScriptData.metabox). Those keys are not present in the
	// site editor, so this._keywordUsage would be undefined and crash on the
	// first AJAX response. Provide empty-object defaults so the class initialises
	// cleanly and then fills in results as AJAX calls come back.
	const siteEditorOptions = {
		...localizedData,
		[ "keyword_usage" ]: localizedData.keyword_usage ?? {},
		[ "keyword_usage_post_types" ]: localizedData.keyword_usage_post_types ?? {},
		[ "search_url" ]: localizedData.search_url ?? "",
		[ "post_edit_url" ]: localizedData.post_edit_url ?? "",
	};

	const usedKeywords = new UsedKeywords(
		"get_focus_keyword_usage_and_post_types",
		siteEditorOptions,
		window.YoastSEO.app.refresh,
		scriptUrl,
		nonce
	);
	usedKeywords.init();

	let lastFocusKeyword = "";
	store.subscribe( () => {
		const state = store.getState() || {};
		if ( state.focusKeyword === lastFocusKeyword ) {
			return;
		}
		lastFocusKeyword = state.focusKeyword;

		// Inject the current post ID from core/editor before each AJAX call.
		// UsedKeywords reads _postID once at construction from #post_ID in the DOM;
		// that element doesn't exist in the site editor and the post ID changes on
		// SPA navigation, so we update it here on every keyphrase change.
		const currentPostId = select( "core/editor" )?.getCurrentPostId();
		if ( currentPostId ) {
			usedKeywords._postID = String( currentPostId );
			usedKeywords.setKeyword( state.focusKeyword );
		}
	} );
}

/**
 * Initializes analysis for the WordPress site editor.
 *
 * Sets up the YoastSEO.js App, the analysis web worker, and all required
 * store subscriptions. Navigation between posts in the site editor SPA is
 * handled by subscribing to `core/editor` and resetting analysis data
 * whenever the edited post ID changes.
 *
 * @param {Object} store      The Yoast SEO Redux store.
 * @param {Object} editorData A BlockEditorData (window.yoast.EditorData) instance.
 *
 * @returns {void}
 */
export default function initSiteEditorScraper( store, editorData ) {
	if ( typeof wpseoScriptData === "undefined" ) {
		return;
	}

	// The site editor PHP sets contentLocale in BCP 47 format (e.g. "en-US") while
	// YoastSEO.js and the Premium Researcher expect POSIX format (e.g. "en_US").
	// Normalize here so language detection inside the analysis worker works correctly.
	const analysisLocale = wpseoScriptData.metabox.contentLocale.replace( /-/g, "_" );

	const customAnalysisData   = new CustomAnalysisData();
	const dataCollector        = new SiteEditorDataCollector( { data: editorData, store } );
	let snippetEditorTemplates = getTemplatesFromL10n( wpseoScriptData.metabox );

	const app = new App( buildAppArgs( store, dataCollector, analysisLocale ) );

	setupYoastSEOGlobal( app, store, editorData, dataCollector, customAnalysisData );

	// Dispatch initial snippet editor data.
	const initialData             = getDataFromCollector( dataCollector );
	const initialDataWithTemplates = getDataWithTemplates( initialData, snippetEditorTemplates );
	store.dispatch( updateData( initialDataWithTemplates ) );
	// Do NOT dispatch setCornerstoneContent(false) here — when meta is already
	// loaded, writing false clears the saved _yoast_wpseo_is_cornerstone flag
	// before dispatchFocusKeyphraseFromMeta reads the actual value.
	// The meta subscriber below is the sole initializer for cornerstone status.
	//
	// enableWrites is passed as onMetaReady: writes to SearchMetadataFields are
	// gated until AFTER entity meta has been confirmed loaded, so navigation
	// hydration (ordinary title/excerpt dispatch) cannot overwrite saved SEO meta.
	dispatchFocusKeyphraseFromMeta( store, dataCollector.enableWrites.bind( dataCollector ) );

	let focusKeyword          = store.getState().focusKeyword;
	let currentAnalysisData   = "";
	let previousCornerstoneValue = null;
	const snippetEditorData        = { ...initialDataWithTemplates };

	requestWordsToHighlight( window.YoastSEO.analysis.worker.runResearch, store, focusKeyword );

	// Re-run analysis when focus keyphrase, snippet data, or cornerstone changes.
	store.subscribe( () => {
		const newFocusKeyword = store.getState().focusKeyword;
		if ( focusKeyword !== newFocusKeyword ) {
			focusKeyword = newFocusKeyword;
			requestWordsToHighlight( window.YoastSEO.analysis.worker.runResearch, store, focusKeyword );
			debounce( () => window.YoastSEO.app.refresh(), 50 )();
		}

		const data = getDataFromStore( store );

		snippetEditorData.title       = data.title;
		snippetEditorData.slug        = data.slug;
		snippetEditorData.description = data.description;

		const previousAnalysisData = currentAnalysisData;
		currentAnalysisData = store.getState().analysisData.snippet;
		if ( ! isShallowEqualObjects( previousAnalysisData, currentAnalysisData ) ) {
			window.YoastSEO.app.refresh();
		}

		const currentState = store.getState();
		if ( previousCornerstoneValue !== currentState.isCornerstone ) {
			previousCornerstoneValue = currentState.isCornerstone;
			window.YoastSEO.app.changeAssessorOptions( { useCornerstone: currentState.isCornerstone } );
		}
	} );

	// Re-dispatch fresh snippet data when the site editor navigates to a new post.
	let currentScrapedPostId = select( "core/editor" )?.getCurrentPostId();
	subscribe( () => {
		const newPostId = select( "core/editor" )?.getCurrentPostId();
		if ( newPostId === currentScrapedPostId || ! newPostId ) {
			return;
		}
		currentScrapedPostId = newPostId;

		// Give BlockEditorData time to pick up the new post's blocks,
		// then refresh snippet data and trigger analysis.
		setTimeout( () => {
			// Disable writes before hydrating the new post's data so that the
			// ordinary title/excerpt dispatch doesn't overwrite saved SEO meta.
			dataCollector.disableWrites();

			const freshData              = getDataFromCollector( dataCollector );
			const freshDataWithTemplates = getDataWithTemplates( freshData, snippetEditorTemplates );
			store.dispatch( updateData( freshDataWithTemplates ) );
			dispatchFocusKeyphraseFromMeta( store, dataCollector.enableWrites.bind( dataCollector ) );
			window.YoastSEO.app.refresh();
		}, 500 );
	} );

	// Wire up the "Previously used keyphrase" assessment with a site-editor-
	// aware wrapper that injects the post ID from core/editor on each call.
	initSiteEditorUsedKeywords( store );

	// Initialize the analysis worker and kick off the first analysis run.
	// Pass the POSIX-normalised locale so the Premium Researcher's language lookup
	// (which splits on "_") correctly identifies the language from "en_US" vs "en-US".
	window.YoastSEO.analysis.worker.initialize( getAnalysisConfiguration( { locale: analysisLocale } ) )
		.then( () => {
			initializationDone();
			/**
			 * Action: 'yoast.siteEditor.analysisWorkerReady' - Fires once the
			 * analysis worker has been initialized and is ready to accept custom
			 * assessments. Add-ons (e.g. Premium) hook here to load their worker
			 * scripts instead of relying on 'YoastSEO:ready', which is not
			 * guaranteed to fire in the site editor context.
			 */
			doAction( "yoast.siteEditor.analysisWorkerReady" );
			window.YoastSEO.app.refresh();
		} )
		.catch( handleWorkerError );

	/**
	 * Updates the snippet editor templates when the site editor navigates to a
	 * post with different title/description templates (fetched from the endpoint).
	 *
	 * Re-dispatches snippet data with the new templates applied and triggers a
	 * fresh analysis run so scores reflect the new post context.
	 *
	 * @param {{title: string, description: string}} newTemplates The new templates.
	 *
	 * @returns {void}
	 */
	function onTemplatesChanged( newTemplates ) {
		snippetEditorTemplates = newTemplates;

		const freshData              = getDataFromCollector( dataCollector );
		const freshDataWithTemplates = getDataWithTemplates( freshData, snippetEditorTemplates );

		store.dispatch( updateData( freshDataWithTemplates ) );
		window.YoastSEO.app.refresh();
	}

	return { onTemplatesChanged };
}
