import { take } from "lodash";
import countWords from "../helpers/word/countWords.js";
import {
	collapseProminentWordsOnStem,
	filterProminentWords,
	getProminentWords,
	getProminentWordsFromPaperAttributes,
	getTextFromTree,
	retrieveAbbreviations,
	sortProminentWords,
} from "../helpers/prominentWords/determineProminentWords.js";
import { getSubheadingsTopLevel, removeSubheadingsTopLevel } from "../helpers/html/getSubheadings.js";
import baseStemmer from "../helpers/morphology/baseStemmer.js";
import removeURLs from "../helpers/sanitize/removeURLs.js";
import removeEmailAddresses from "../helpers/sanitize/removeEmailAddresses.js";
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
 * @typedef ContentTexts
 * @property {string}   text        The full text, used for the length check and the abbreviations.
 * @property {string}   bodyText    The text without the level 2 and 3 subheadings.
 * @property {string[]} subheadings The texts of the level 2 and 3 subheadings.
 */

/**
 * Checks whether a node is a level 2 or 3 subheading.
 *
 * @param {Node} node The node to check.
 *
 * @returns {boolean} Whether the node is a level 2 or 3 subheading.
 */
const isTopLevelSubheading = node => /^h[2-3]$/i.test( node.name );

/**
 * Gets the texts to determine the prominent words from, without URLs and email addresses.
 *
 * Uses the text in the paper's HTML tree and builds the tree if the paper has none yet (mutating the paper).
 * Languages with a custom helper to get words (Japanese) still use the raw paper text.
 *
 * @param {Paper}      paper      The paper.
 * @param {Researcher} researcher The researcher.
 * @param {boolean}    useRawText Whether to use the raw paper text instead of the tree.
 *
 * @returns {ContentTexts} The texts to determine the prominent words from.
 */
const getContentTexts = function( paper, researcher, useRawText ) {
	if ( useRawText ) {
		const text = sanitizeText( paper.getText() );
		return {
			text,
			bodyText: removeSubheadingsTopLevel( text ),
			subheadings: getSubheadingsTopLevel( text ).map( subheading => subheading[ 2 ] ),
		};
	}

	ensureTree( paper, researcher );
	const tree = paper.getTree();
	return {
		text: sanitizeText( getTextFromTree( tree ) ),
		bodyText: sanitizeText( getTextFromTree( tree, node => ! isTopLevelSubheading( node ) ) ),
		subheadings: tree.findAll( isTopLevelSubheading )
			.map( subheading => sanitizeText( ( subheading.sentences || [] ).map( sentence => sentence.text ).join( " " ) ) ),
	};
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
 * The words come from the text in the paper's HTML tree. If the paper has no tree yet, one is built and set on the paper.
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

	const { text, bodyText, subheadings } = getContentTexts( paper, researcher, !! getWordsCustomHelper );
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
	if ( customCountLength ) {
		if ( customCountLength( text ) < 200 ) {
			return result;
		}
	} else if ( countWords( text ) < 100 ) {
		return result;
	}

	const attributes = [
		paper.getKeyword(),
		paper.getSynonyms(),
		title,
		metadescription,
		subheadings.join( " " ),
	];

	// If the language has a custom helper to get words from the text, we don't retrieve the abbreviation.
	const abbreviations = getWordsCustomHelper ? [] : retrieveAbbreviations( text.concat( attributes.join( " " ) ) );

	const prominentWordsFromText = getProminentWords( bodyText, abbreviations, stemmer, functionWords, getWordsCustomHelper );

	const prominentWordsFromPaperAttributes = getProminentWordsFromPaperAttributes(
		attributes, abbreviations, stemmer, functionWords, getWordsCustomHelper );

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
