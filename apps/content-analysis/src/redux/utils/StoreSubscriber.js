// External dependencies.
import { debounce, isEqual } from "lodash-es";
import Paper from "yoastseo/src/values/Paper";
import getMorphologyData from "yoastspec/specHelpers/getMorphologyData";
import getLanguage from "yoastseo/src/languageProcessing/helpers/language/getLanguage";

// Internal dependencies.
import formatAnalyzeResult from "../../utils/formatAnalyzeResult";
import { setResults } from "../actions/results";
import { setStatus } from "../actions/worker";

export default class StoreSubscriber {
	constructor( { store, worker } ) {
		this._store = store;
		this._worker = worker;
		this._prevState = {
			configuration: {},
			options: {},
			paper: {},
		};

		this.onStoreChange = this.onStoreChange.bind( this );
		this.triggerAutomaticRefresh = debounce( this.triggerAutomaticRefresh, 500 );
	}

	onStoreChange() {
		const state = this._store.getState();

		const { isAutomaticRefreshEnabled } = state.worker;

		if ( isAutomaticRefreshEnabled ) {
			this.triggerAutomaticRefresh( this._prevState, state );
			this.triggerInitialize( this._prevState, state );
		}

		this._prevState = state;
	}

	dispatch( action ) {
		this._store.dispatch( action );
	}

	analyzePaper( paper ) {
		this._worker.analyze( Paper.parse( paper ) )
			.then( ( { result } ) => {
				this.dispatch( setStatus( "idling" ) );
				this.dispatch( setResults( formatAnalyzeResult( result, "" ) ) );
			} );
	}

	analyzeRelatedKeyphrase( paper ) {
		const relatedKeyphrase = {
			keyword: paper.keyword,
			synonyms: paper.synonyms,
		};
		this._worker.analyzeRelatedKeywords( Paper.parse( paper ), { relatedKeyphrase } )
			.then( ( { result } ) => {
				this.dispatch( setStatus( "idling" ) );
				this.dispatch( setResults( formatAnalyzeResult( result, "relatedKeyphrase" ) ) );
			} );
	}

	triggerAutomaticRefresh( prevState, state ) {
		const { paper: prevPaper } = prevState;
		const { paper } = state;

		if ( ! isEqual( paper, prevPaper ) ) {
			this.dispatch( setStatus( "analyzing" ) );
			if ( state.options.isRelatedKeyphrase ) {
				this.analyzeRelatedKeyphrase( paper );
			} else {
				this.analyzePaper( paper );
			}
		}
	}

	triggerInitialize( prevState, state ) {
		const { configuration: prevConfiguration, options: prevOptions } = prevState;
		const { configuration, options, paper } = state;

		if ( ! isEqual( prevConfiguration, configuration ) || ! isEqual( prevOptions, options ) ) {
			const config = {
				...configuration,
				researchData: {
					morphology: options.useMorphology ? getMorphologyData( getLanguage( paper.locale ) ) : {},
				},
			};
			this._worker.initialize( config ).then( () => {
				if ( options.isRelatedKeyphrase ) {
					return this.analyzeRelatedKeyphrase( paper );
				}
				return this.analyzePaper( paper );
			} );
		}
	}

	subscribe() {
		this._store.subscribe( this.onStoreChange );
	}
}
