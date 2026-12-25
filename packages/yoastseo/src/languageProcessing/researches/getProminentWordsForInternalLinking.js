import { take } from "lodash";
import countWords from "../helpers/word/countWords.js";
import getWords from "../helpers/word/getWords.js";
import {
	collapseProminentWordsOnStem,
	filterProminentWords,
	getProminentWords,
	getProminentWordsFromPaperAttributes,
	getWordsFromNodes,
	getWordsFromTree,
	retrieveAbbreviations,
	sortProminentWords,
} from "../helpers/prominentWords/determineProminentWords.js";
import { getSubheadingsTopLevel, removeSubheadingsTopLevel } from "../helpers/html/getSubheadings.js";
import baseStemmer from "../helpers/morphology/baseStemmer.js";
import removeURLs from "../helpers/sanitize/removeURLs.js";
import removeEmailAddresses from "../helpers/sanitize/removeEmailAddresses.js";
import { normalizeSingle } from "../helpers/sanitize/quotes.js";
import { ensureTree } from "../../parse/ensureTree.js";

/**
 * @typedef {import("../../values/").Paper} Paper
 * @typedef {import("../AbstractResearcher").default} Researcher
 * @typedef {import("../values/ProminentWord").default} ProminentWord
 * @typedef {import("../../parse/structure/Node").default} Node
 */

/**
 * Removes URLs and email addresses from the text.
 *
 * @param {string} text The text to sanitize.
 *
 * @returns {string} The text without URLs and email addresses.
 */
const sanitizeText = function( text ) {
	text = removeURLs( text );
	return removeEmailAddresses( text );
};

/**
 * Checks whether a node is a level 2 or 3 subheading.
 *
 * @param {Node} node The node to check.
 *
 * @returns {boolean} Whether the node is a level 2 or 3 subheading.
 */
const isTopLevelSubheading = node => /^h[2-3]$/i.test( node.name );

/**
 * @typedef ContentWords
 * @property {string[]} words           All words, used for the length check and the abbreviations. Empty for the raw-text path.
 * @property {string[]} bodyWords       The words without the ones in level 2 and 3 subheadings.
 * @property {string[]} subheadingWords The words in level 2 and 3 subheadings.
 * @property {string}   [text]          The raw text without URLs and email addresses. Only for the raw-text path.
 */

/**
 * Gets the words from the raw paper text, for languages with a custom helper to get words (Japanese).
 *
 * @param {Paper}    paper                The paper.
 * @param {function} getWordsCustomHelper The custom helper to get words.
 *
 * @returns {ContentWords} The words to determine the prominent words from.
 */
const getContentFromText = function( paper, getWordsCustomHelper ) {
	const text = sanitizeText( paper.getText() );
	const toWords = textToSplit => getWordsCustomHelper( normalizeSingle( textToSplit ).toLocaleLowerCase() );
	return {
		text,
		words: [],
		bodyWords: toWords( removeSubheadingsTopLevel( text ) ),
		subheadingWords: toWords( getSubheadingsTopLevel( text ).map( subheading => subheading[ 2 ] ).join( " " ) ),
	};
};

/**
 * Gets the words from the sentence tokens in the paper's HTML tree, without URLs and email addresses.
 * Builds the tree if the paper has none yet (mutating the paper).
 *
 * @param {Paper}      paper      The paper.
 * @param {Researcher} researcher The researcher.
 *
 * @returns {ContentWords} The words to determine the prominent words from.
 */
const getContentFromTree = function( paper, researcher ) {
	ensureTree( paper, researcher );
	const tree = paper.getTree();
	return {
		words: getWordsFromTree( tree ),
		bodyWords: getWordsFromTree( tree, node => ! isTopLevelSubheading( node ) ),
		subheadingWords: getWordsFromNodes( tree.findAll( isTopLevelSubheading ) ),
	};
};

/**
 * Checks whether the text is long enough to get internal linking suggestions:
 * at least 100 words, or at least 200 characters when the language has a custom helper to count the length.
 *
 * @param {ContentWords} content           The words of the paper.
 * @param {function}     customCountLength The optional custom helper to count the length.
 *
 * @returns {boolean} Whether the text is long enough.
 */
const isLongEnough = function( content, customCountLength ) {
	if ( typeof content.text === "undefined" ) {
		return content.words.length >= 100;
	}
	return customCountLength ? customCountLength( content.text ) >= 200 : countWords( content.text ) >= 100;
};

/**
 * @typedef ProminentWordsForInternalLinking
 * @property {ProminentWord[]} prominentWords     Prominent words for this paper, filtered and sorted.
 * @property {boolean}         hasMetaDescription Whether the metadescription is available in the input paper.
 * @property {boolean}         hasTitle           Whether the title is available in the input paper.
 */

/**
 * Retrieves the prominent words from the given paper.
 *
 * The words come from the sentence tokens in the paper's HTML tree, like in the other tree-based researches.
 * If the paper has no tree yet, one is built and set on the paper.
 * Languages with a custom helper to get words (Japanese) still use the raw paper text.
 *
 * @param {Paper}      paper      The paper to determine the prominent words of.
 * @param {Researcher} researcher The researcher to use for analysis.
 *
 * @returns {ProminentWordsForInternalLinking} A compound result object.
 */
function getProminentWordsForInternalLinking( paper, researcher ) {
	const functionWords = researcher.getConfig( "functionWords" );
	// An optional custom helper to return custom function to return the stem of a word.
	const customStemmer = researcher.getHelper( "customGetStemmer" );
	const stemmer = customStemmer ? customStemmer( researcher ) : researcher.getHelper( "getStemmer" )( researcher );
	// An optional custom helper to get words from the text.
	const getWordsCustomHelper = researcher.getHelper( "getWordsCustomHelper" );
	// An optional custom helper to count length to use instead of countWords.
	const customCountLength = researcher.getHelper( "customCountLength" );

	const content = getWordsCustomHelper ? getContentFromText( paper, getWordsCustomHelper ) : getContentFromTree( paper, researcher );
	const metadescription = sanitizeText( paper.getDescription() );
	const title = sanitizeText( paper.getTitle() );

	const result = {};
	result.hasMetaDescription = metadescription !== "";
	result.hasTitle = title !== "";
	result.prominentWords = [];

	/*
	 * We only want to return suggestions (and spend time calculating prominent words) if the text is at least 100 words.
	 * And when a customCountLength is available, we only want to return the suggestions if the text has at least 200 characters.
	 */
	if ( ! isLongEnough( content, customCountLength ) ) {
		return result;
	}

	// The keyphrase, synonyms, title and meta description are not part of the HTML tree, so they are split into words here.
	const textFields = [ paper.getKeyword(), paper.getSynonyms(), title, metadescription ].join( " " );
	const textFieldWords = getWordsCustomHelper ? getWordsCustomHelper( textFields.toLocaleLowerCase() ) : getWords( textFields );
	const attributeWords = textFieldWords.concat( content.subheadingWords );

	// If the language has a custom helper to get words from the text, we don't retrieve the abbreviations.
	const abbreviations = getWordsCustomHelper ? [] : retrieveAbbreviations( content.words.concat( attributeWords ) );

	const prominentWordsFromText = getProminentWords( content.bodyWords, abbreviations, stemmer, functionWords );
	const prominentWordsFromPaperAttributes = getProminentWordsFromPaperAttributes( attributeWords, abbreviations, stemmer, functionWords );

	/*
	 * If a word is used in any of the attributes, its weight is automatically high.
	 * To make sure the word survives weight filters and gets saved in the database, make the number of occurrences times-3.
	 */
	prominentWordsFromPaperAttributes.forEach( relevantWord => relevantWord.setOccurrences( relevantWord.getOccurrences() * 3 ) );

	const collapsedWords = collapseProminentWordsOnStem( prominentWordsFromPaperAttributes.concat( prominentWordsFromText ) );
	sortProminentWords( collapsedWords );

	/*
	 * If morphology data are available for a language, the minimum number of occurrences to consider a word to be prominent is 4.
	 * This minimum number was chosen in order to avoid premature suggestions of words from the paper attributes.
	 * These get a times-3 boost and would therefore be prominent with just 1 occurrence.
	 *
	 * If morphology data are not available, and therefore word forms are not recognized, the minimum threshold is lowered to 2.
	 */
	let minimumNumberOfOccurrences = 4;

	if ( stemmer === baseStemmer ) {
		minimumNumberOfOccurrences = 2;
	}

	/*
	 * Return the 100 top items from the collapsed and sorted list. The number is picked deliberately to prevent larger
	 * articles from getting too long of lists.
	 */
	result.prominentWords = take( filterProminentWords( collapsedWords, minimumNumberOfOccurrences ), 100 );

	return result;
}

export default getProminentWordsForInternalLinking;
