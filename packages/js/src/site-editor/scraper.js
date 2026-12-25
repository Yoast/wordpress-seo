/* global wpseoScriptData */

import { App } from "yoastseo";
import { debounce } from "lodash";
import { isShallowEqualObjects } from "@wordpress/is-shallow-equal";
import { select, subscribe } from "@wordpress/data";

import YoastReplaceVarPlugin from "../analysis/plugins/replacevar-plugin";
import requestWordsToHighlight from "../analysis/requestWordsToHighlight";
import AnalysisFields from "../helpers/fields/AnalysisFields";
import SearchMetadataFields from "../helpers/fields/SearchMetadataFields";
import { isRestMetaActive } from "../helpers/fields/rest-meta";
import { createAnalysisWorker, getAnalysisConfiguration } from "../analysis/worker";
import refreshAnalysis, { initializationDone } from "../analysis/refreshAnalysis";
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
	getDataWithoutTemplates,
	getTemplatesFromL10n,
} from "../analysis/snippetEditor";
import CustomAnalysisData from "../analysis/CustomAnalysisData";
import Pluggable from "../lib/Pluggable";
import { actions } from "@yoast/externals/redux";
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
 * @param {Object} store The Yoast SEO Redux store.
 *
 * @returns {void}
 */
function dispatchFocusKeyphraseFromMeta( store ) {
	if ( ! isRestMetaActive() ) {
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

		// Load saved SEO title and meta description from post meta so they reach
		// the snippet preview. SearchMetadataFields reads from core/editor entity
		// meta when REST meta mode is active (disableMetaboxInBlockEditor: true).
		const savedTitle = SearchMetadataFields.title;
		const savedDesc  = SearchMetadataFields.description;
		if ( savedTitle || savedDesc ) {
			store.dispatch( updateData( {
				title: savedTitle,
				description: savedDesc,
			} ) );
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
function buildAppArgs( store, dataCollector ) {
	const PremiumResearcher = resolveResearcher();

	const appArgs = {
		targets: retrieveTargets(),
		callbacks: { getData: dataCollector.getData.bind( dataCollector ) },
		locale: wpseoScriptData.metabox.contentLocale,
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

	const customAnalysisData   = new CustomAnalysisData();
	const dataCollector        = new SiteEditorDataCollector( { data: editorData, store } );
	let snippetEditorTemplates = getTemplatesFromL10n( wpseoScriptData.metabox );

	const app = new App( buildAppArgs( store, dataCollector ) );

	setupYoastSEOGlobal( app, store, editorData, dataCollector, customAnalysisData );

	// Dispatch initial snippet editor data.
	const initialData             = getDataFromCollector( dataCollector );
	const initialDataWithTemplates = getDataWithTemplates( initialData, snippetEditorTemplates );
	store.dispatch( updateData( initialDataWithTemplates ) );
	// Do NOT dispatch setCornerstoneContent(false) here — when meta is already
	// loaded, writing false clears the saved _yoast_wpseo_is_cornerstone flag
	// before dispatchFocusKeyphraseFromMeta reads the actual value.
	// The meta subscriber below is the sole initializer for cornerstone status.
	dispatchFocusKeyphraseFromMeta( store );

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

		const data                = getDataFromStore( store );
		const dataWithoutTemplates = getDataWithoutTemplates( data, snippetEditorTemplates );

		// Persist changed SEO title / description to post meta via
		// SearchMetadataFields so the values survive a page reload.
		// Strip templates first so the raw user-edited text is stored, not the
		// expanded form with %%sitename%% etc. already substituted.
		if ( snippetEditorData.title !== data.title ) {
			SearchMetadataFields.title = dataWithoutTemplates.title;
		}
		if ( snippetEditorData.description !== data.description ) {
			SearchMetadataFields.description = dataWithoutTemplates.description;
		}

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
			const freshData              = getDataFromCollector( dataCollector );
			const freshDataWithTemplates = getDataWithTemplates( freshData, snippetEditorTemplates );
			store.dispatch( updateData( freshDataWithTemplates ) );
			dispatchFocusKeyphraseFromMeta( store );
			window.YoastSEO.app.refresh();
		}, 500 );
	} );

	// Initialize the analysis worker and kick off the first analysis run.
	window.YoastSEO.analysis.worker.initialize( getAnalysisConfiguration() )
		.then( () => {
			initializationDone();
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
