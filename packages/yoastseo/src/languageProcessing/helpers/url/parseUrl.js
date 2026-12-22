const protocolRegex = /^([a-z0-9.+-]+:)/i;
// Like `url.parse()`, only a URL with two slashes after the protocol (or a protocol-relative URL) has a hostname.
const authorityRegex = /^(?:[a-z0-9.+-]+:)?[/\\]{2}([^/\\?#]+)/i;
const protocolRelativeRegex = /^[/\\]{2}/;
const userInfoRegex = /^.*@/;
// The host is a bracketed IPv6 address or the text before the first colon, which starts the port.
const portRegex = /^(\[[^\]]*\]|[^:[]*):.*$/;
const ipv6BracketsRegex = /^\[(.*)\]$/;

/**
 * Gets the host of a URL that the URL API cannot parse, for example because of an invalid port.
 *
 * Like `url.parse()`, it removes the user info and the port. A host that is still invalid (e.g. with a space)
 * is returned as raw text, so a broken link is not treated as internal.
 *
 * @param {string} authority The authority part of the URL: the text between `//` and the path.
 *
 * @returns {string} The host.
 */
function parseInvalidHost( authority ) {
	const host = authority.replace( userInfoRegex, "" ).replace( portRegex, "$1" ).trim();
	try {
		// Normalize a valid host, e.g. convert a non-ASCII domain to punycode.
		return new URL( "http://" + host ).hostname;
	} catch ( e ) {
		return host;
	}
}

/**
 * Gets the lowercase hostname of a URL that has two slashes after the protocol, or is protocol-relative.
 *
 * @param {string}  url                The trimmed URL.
 * @param {boolean} isProtocolRelative Whether the URL starts with two slashes or backslashes.
 *
 * @returns {string|null} The hostname, or `null` if the URL has no hostname.
 */
function parseHostname( url, isProtocolRelative ) {
	const authorityMatch = authorityRegex.exec( url );
	if ( ! authorityMatch ) {
		return null;
	}

	let hostname;
	try {
		// A protocol-relative URL needs a protocol to be parsed by the URL API.
		hostname = new URL( isProtocolRelative ? "http:" + url : url ).hostname;
	} catch ( e ) {
		hostname = parseInvalidHost( authorityMatch[ 1 ] );
	}
	// Like `url.parse()`, return an IPv6 address without the brackets that the URL API keeps.
	hostname = hostname.replace( ipv6BracketsRegex, "$1" );

	return hostname.toLowerCase() || null;
}

/**
 * Parses a URL with the WHATWG `URL` API and returns the parts that the analysis uses.
 *
 * Replaces Node's legacy `url.parse()`, so we don't bundle the `url` polyfill. Like `url.parse()`, it never throws:
 * relative and bare-domain URLs get a `null` hostname. The protocol and hash are read from the string,
 * the same way `url.parse()` does.
 *
 * @param {string}  url                       The URL to parse.
 * @param {boolean} [slashesDenoteHost=false] Whether a protocol-relative URL (`//host/path`, also with backslashes) has a hostname.
 *
 * @returns {{protocol: (string|null), hostname: (string|null), hash: (string|null)}} The parsed URL parts.
 */
export default function parseUrl( url, slashesDenoteHost = false ) {
	const trimmedUrl = String( url ).trim();

	const protocolMatch = protocolRegex.exec( trimmedUrl );
	const protocol = protocolMatch ? protocolMatch[ 1 ].toLowerCase() : null;

	const isProtocolRelative = ! protocol && protocolRelativeRegex.test( trimmedUrl );
	const hashIndex = trimmedUrl.indexOf( "#" );

	return {
		protocol,
		hostname: isProtocolRelative && ! slashesDenoteHost ? null : parseHostname( trimmedUrl, isProtocolRelative ),
		hash: hashIndex === -1 ? null : trimmedUrl.slice( hashIndex ),
	};
}
