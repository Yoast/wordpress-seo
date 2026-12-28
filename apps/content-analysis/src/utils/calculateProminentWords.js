import { isEqual } from "lodash-es";
import { Paper } from "yoastseo";
import { prepareResearcher } from "./prepareResearcher";

// Cache the relevant words.
let previousProminentWordsInternalLinking = {
	text: "",
	locale: "en_US",
	description: "",
	keyword: "",
	synonyms: "",
	title: "",
	data: {},
};

let previousProminentWordsInsights = {
	text: "",
	locale: "en_US",
	data: {},
};

/**
 * @typedef {import("yoastseo/src/languageProcessing/values/ProminentWord").default} ProminentWord
 */

/**
 * Calculates the prominent words with the same researches the plugin uses, so the app shows what the plugin computes.
 * Morphology data is always added: prominent words are only used in Premium, where the data is always available.
 *
 * @param {Object}  paper           The paper data from the store.
 * @param {boolean} internalLinking Whether to get the prominent words for internal linking (true) or for Insights (false).
 *
 * @returns {{word: string, stem: string, occurrences: number}[]} The prominent words.
 */
function calculateProminentWords( paper, internalLinking ) {
	const researcher = prepareResearcher( Paper.parse( paper ), true );

	/** @type {ProminentWord[]} */
	const prominentWords = internalLinking
		? researcher.getResearch( "getProminentWordsForInternalLinking" ).prominentWords
		: researcher.getResearch( "getProminentWordsForInsights" );

	return prominentWords.map( word => ( {
		word: word.getWord(),
		stem: word.getStem(),
		occurrences: word.getOccurrences(),
	} ) );
}

/**
 * Retrieves the relevant words for Internal linking. Uses cached version when possible.
 *
 * @param {Paper} paper   The paper to get relevant words for.
 *
 * @returns {Object} The relevant words.
 */
// eslint-disable-next-line
export function prominentWordsForInternalLinking( paper ) {
	const text = paper.text;
	const locale = paper.locale;
	const description = paper.description;
	const keyword = paper.keyword;
	const synonyms = paper.synonyms;
	const title = paper.title;

	if (
		! isEqual( text, previousProminentWordsInternalLinking.text ) ||
		! isEqual( locale, previousProminentWordsInternalLinking.locale ) ||
		! isEqual( description, previousProminentWordsInternalLinking.description ) ||
		! isEqual( keyword, previousProminentWordsInternalLinking.keyword ) ||
		! isEqual( synonyms, previousProminentWordsInternalLinking.synonyms ) ||
		! isEqual( title, previousProminentWordsInternalLinking.title )
	) {
		previousProminentWordsInternalLinking = {
			text,
			locale,
			description,
			keyword,
			synonyms,
			title,
			data: calculateProminentWords( paper, true ),
		};
	}
	return previousProminentWordsInternalLinking.data;
}

/**
 * Retrieves the relevant words for Insights (takes into consideration only the text itself, not attributes).
 * Uses cached version when possible.
 *
 * @param {Paper} paper   The paper to get relevant words for.
 *
 * @returns {Object} The relevant words.
 */
export function prominentWordsForInsights( paper ) {
	const text = paper.text;
	const locale = paper.locale;

	if (
		! isEqual( text, previousProminentWordsInsights.text ) ||
		! isEqual( locale, previousProminentWordsInsights.locale )
	) {
		previousProminentWordsInsights = {
			text,
			locale,
			data: calculateProminentWords( paper, false ),
		};
	}
	return previousProminentWordsInsights.data;
}

