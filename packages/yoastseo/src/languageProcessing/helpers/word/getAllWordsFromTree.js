import getSentencesFromTree from "../sentence/getSentencesFromTree.js";
import { flatMap } from "lodash";
import removePunctuation from "../sanitize/removePunctuation.js";

/**
 * @typedef {import("../../../parse/structure/Token").default} Token
 * @typedef {import("../../../values/").Paper } Paper
 */

/**
 * Merges words surrounding a separator into one word.
 * A separator at the beginning or end of the array is removed. Merges chain from left to right,
 * so `a`, `-`, `b`, `-`, `c` becomes `a-b-c`.
 * Runs in one pass, so the time grows linearly with the number of words, also with many separators.
 *
 * @param {string[]} words The array of words to split and merge.
 * @param {string} separator The separator to split on.
 *
 * @returns {void} This function mutates the `words` array in place.
 */
function mergeBy( words, separator ) {
	let length = 0;
	for ( let i = 0; i < words.length; i++ ) {
		if ( words[ i ] !== separator ) {
			words[ length++ ] = words[ i ];
			continue;
		}
		if ( length === 0 || i === words.length - 1 ) {
			continue;
		}
		words[ length - 1 ] = words[ length - 1 ] + separator + words[ i + 1 ];
		i++;
	}
	words.length = length;
}

/**
 * Gets the words from the tokens.
 *
 * @param {Token[]} tokens The tokens to get the words from.
 * @param {boolean} splitOnHyphens Whether to split words on hyphens.
 *
 * @returns {string[]} Array of words retrieved from the tokens.
 */
export function getWordsFromTokens( tokens, splitOnHyphens = true ) {
	// Retrieve all texts from the tokens.
	let words = tokens.map( token => token.text );
	// Combine words separated by a hyphen, if needed.
	if ( ! splitOnHyphens ) {
		mergeBy( words, "-" );
	}
	// Remove punctuation and spaces.
	words = words.map( token => removePunctuation( token ) );
	// Filter out empty tokens.
	return words.filter( word => word.trim() !== "" );
}

/**
 * Gets the words from the tree, i.e. from the paragraph and heading nodes.
 * These two node types are the nodes that should contain words for the analysis.
 *
 * @param {Paper} paper The paper to get the tree and words from.
 *
 * @returns {string[]} Array of words retrieved from the tree.
 */
export default function( paper ) {
	const sentences = getSentencesFromTree( paper.getTree() );
	// Get all the tokens from each sentence.
	const tokens = flatMap( sentences.map( sentence => sentence.tokens ) );
	return getWordsFromTokens( tokens );
}
