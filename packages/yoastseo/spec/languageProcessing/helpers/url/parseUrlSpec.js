import parseUrl from "../../../../src/languageProcessing/helpers/url/parseUrl";

describe( "parseUrl", function() {
	it.each( [
		[ "https://Example.COM/path?x=1#top", { protocol: "https:", hostname: "example.com", hash: "#top" } ],
		[ "  http://example.com  ", { protocol: "http:", hostname: "example.com", hash: null } ],
		[ "http://example.com/page#", { protocol: "http:", hostname: "example.com", hash: "#" } ],
		[ "http://münchen.de/", { protocol: "http:", hostname: "xn--mnchen-3ya.de", hash: null } ],
		[ "http://user:pass@example.com:8080/", { protocol: "http:", hostname: "example.com", hash: null } ],
		[ "http:\\\\example.com", { protocol: "http:", hostname: "example.com", hash: null } ],
		[ "http://[::1]/article", { protocol: "http:", hostname: "::1", hash: null } ],
		[ "https://[2001:DB8::1]:8080/page", { protocol: "https:", hostname: "2001:db8::1", hash: null } ],
		[ "/page", { protocol: null, hostname: null, hash: null } ],
		[ "../page#top", { protocol: null, hostname: null, hash: "#top" } ],
		[ "example.com/page", { protocol: null, hostname: null, hash: null } ],
		[ "//example.com/page", { protocol: null, hostname: null, hash: null } ],
		[ "\\\\example.com/page", { protocol: null, hostname: null, hash: null } ],
		[ "/\\example.com/page", { protocol: null, hostname: null, hash: null } ],
		[ "http:example.com", { protocol: "http:", hostname: null, hash: null } ],
		[ "http:/example.com", { protocol: "http:", hostname: null, hash: null } ],
		[ "mailto:info@example.com", { protocol: "mailto:", hostname: null, hash: null } ],
		[ "", { protocol: null, hostname: null, hash: null } ],
	] )( "parses %j", function( input, expected ) {
		expect( parseUrl( input ) ).toEqual( expected );
	} );

	it( "parses the host of a protocol-relative URL when slashes denote the host", function() {
		expect( parseUrl( "//Example.com/page", true ) ).toEqual( { protocol: null, hostname: "example.com", hash: null } );
	} );

	it.each( [ "\\\\Example.com/page", "/\\Example.com/page" ] )( "parses the host of %j when slashes denote the host", function( input ) {
		expect( parseUrl( input, true ) ).toEqual( { protocol: null, hostname: "example.com", hash: null } );
	} );

	it( "does not parse a host for three slashes when slashes denote the host", function() {
		expect( parseUrl( "///page", true ) ).toEqual( { protocol: null, hostname: null, hash: null } );
	} );

	it( "keeps the raw host of an invalid URL", function() {
		expect( parseUrl( "http://Exa mple.com/page" ) ).toEqual( { protocol: "http:", hostname: "exa mple.com", hash: null } );
	} );

	it( "keeps the whole IPv6 address of an invalid bracketed host", function() {
		expect( parseUrl( "http://[fe80::1%25en0]/" ) ).toEqual( { protocol: "http:", hostname: "fe80::1%25en0", hash: null } );
	} );

	it( "returns no host for an IPv6 address without brackets", function() {
		expect( parseUrl( "http://::1/" ) ).toEqual( { protocol: "http:", hostname: null, hash: null } );
	} );

	it.each( [
		[ "http://Example.com:99999/", "example.com" ],
		[ "http://user:pass@example.com:99999/page", "example.com" ],
		[ "http://user@exa mple.com:99999/page", "exa mple.com" ],
		[ "http://[::1]:99999/", "::1" ],
		[ "http://example.com:abc/", "example.com" ],
		[ "http://example.com:-1/", "example.com" ],
		[ "http://münchen.de:99999/", "xn--mnchen-3ya.de" ],
	] )( "keeps the raw host of the invalid URL %j without user info and port", function( input, hostname ) {
		expect( parseUrl( input ) ).toEqual( { protocol: "http:", hostname, hash: null } );
	} );
} );
