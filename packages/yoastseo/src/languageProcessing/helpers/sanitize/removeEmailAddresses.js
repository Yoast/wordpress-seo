const emailRegex = new RegExp( "[^\\s@]+@[^\\s@]+\\.[^\\s@]+", "igm" );

// An email address is at most 254 characters; the margin allows for surrounding punctuation.
const MAX_TOKEN_LENGTH = 320;

/**
 * Removes email addresses from a text.
 *
 * The regex runs per whitespace-separated token, and only on tokens that contain an "@" and are at most
 * `MAX_TOKEN_LENGTH` characters long. A match can never cross whitespace, so this gives the same result as
 * running the regex on the whole text, except that longer tokens are kept as they are. Running the regex on
 * the whole text is quadratic on long strings without whitespace, such as a base64 image `src`.
 *
 * @param {string} text The text to remove emails from.
 *
 * @returns {string} The text without email addresses.
 */
export default function( text ) {
	return text.split( /(\s+)/ )
		.map( token => token.includes( "@" ) && token.length <= MAX_TOKEN_LENGTH ? token.replace( emailRegex, "" ) : token )
		.join( "" );
}
