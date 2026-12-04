import { take } from "lodash";
import {
	collapseProminentWordsOnStem,
	filterProminentWords,
	getProminentWords,
	getTextFromTree,
	retrieveAbbreviations,
	sortProminentWords,
} from "../helpers/prominentWords/determineProminentWords.js";
import removeURLs from "../helpers/sanitize/removeURLs.js";
import removeEmailAddresses from "../helpers/sanitize/removeEmailAddresses.js";
import { ensureTree } from "../../parse/ensureTree.js";

/**
 * @typedef {import("../../values/").Paper} Paper
 * @typedef {import("../AbstractResearcher").default} Researcher
 * @typedef {import("../values/ProminentWord").default} ProminentWord
 */

/**
 * Retrieves the prominent words from the given paper.
 *
 * The words come from the text in the paper's HTML tree. If the paper has no tree yet, one is built and set on the paper.
 * Languages with a custom helper to get words (Japanese) still use the raw paper text.
 *
 * @param {Paper}      paper      The paper to determine the prominent words of.
 * @param {Researcher} researcher The researcher to use for analysis.
 *
 * @returns {ProminentWord[]} The 20 most prominent words for this paper, filtered and sorted.
 */
function getProminentWordsForInsights( paper, researcher ) {
	const functionWords = researcher.getConfig( "functionWords" );
	// An optional custom helper to return custom function to return the stem of a word.
	const customStemmer = researcher.getHelper( "customGetStemmer" );
	const stemmer = customStemmer ? customStemmer( researcher ) : researcher.getHelper( "getStemmer" )( researcher );
	// An optional custom helper to get words from the text.
	const getWordsCustomHelper = researcher.getHelper( "getWordsCustomHelper" );

	let text;
	if ( getWordsCustomHelper ) {
		text = paper.getText();
	} else {
		ensureTree( paper, researcher );
		text = getTextFromTree( paper.getTree() );
	}
	// We don't want to include URLs or email addresses in prominent words.
	text = removeURLs( text );
	text = removeEmailAddresses( text );

	// If the language has a custom helper to get words from the text, we don't retrieve the abbreviation.
	const abbreviations = getWordsCustomHelper ? [] : retrieveAbbreviations( text );

	const prominentWordsFromText = getProminentWords( text, abbreviations, stemmer, functionWords, getWordsCustomHelper );

	const collapsedWords = collapseProminentWordsOnStem( prominentWordsFromText );
	sortProminentWords( collapsedWords );

	/*
	 * Collapse the list of prominent words on stems, sort it, filter out all words that occur less than
	 * 5 times in the text. Return the 20 top items from this list.
	 */
	return take( filterProminentWords( collapsedWords, 5 ), 20 );
}

export default getProminentWordsForInsights;
