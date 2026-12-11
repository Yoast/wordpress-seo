import removeEmailAddresses from "../../../../src/languageProcessing/helpers/sanitize/removeEmailAddresses.js";

describe( "a test for removing email addresses from a string", function() {
	it( "removes an email address", function() {
		expect( removeEmailAddresses( "example@something.com" ) ).toBe( "" );
	} );
	it( "removes an email address with special characters", function() {
		expect( removeEmailAddresses( "some+long+email+address23@some+host-weird-/looking.com" ) ).toBe( "" );
	} );
	it( "removes a very short email address", function() {
		expect( removeEmailAddresses( "a@b.com" ) ).toBe( "" );
	} );
	it( "does not remove invalid email addresses", function() {
		expect( removeEmailAddresses( "@b.com" ) ).toBe( "@b.com" );
		expect( removeEmailAddresses( "a@b" ) ).toBe( "a@b" );
		expect( removeEmailAddresses( "example@" ) ).toBe( "example@" );
		expect( removeEmailAddresses( "example.com" ) ).toBe( "example.com" );
	} );
	it( "removes email addresses from a text and keeps the surrounding text and whitespace", function() {
		expect( removeEmailAddresses( "Mail me at a@b.com now." ) ).toBe( "Mail me at  now." );
		expect( removeEmailAddresses( "Contact (x@y.org) today" ) ).toBe( "Contact  today" );
		expect( removeEmailAddresses( "tab\ta@b.co\nnext@line.io end" ) ).toBe( "tab\t\n end" );
	} );
	it( "removes only the valid part of a token with more than one @", function() {
		expect( removeEmailAddresses( "a@b@c.d" ) ).toBe( "a@" );
		expect( removeEmailAddresses( "@@@ a.b@c.d" ) ).toBe( "@@@ " );
	} );
	it( "keeps tokens longer than 320 characters, even when they contain an @", function() {
		const longToken = "a".repeat( 320 ) + "@b.com";
		expect( removeEmailAddresses( longToken ) ).toBe( longToken );
	} );
	it( "removes an email address of 320 characters", function() {
		expect( removeEmailAddresses( "a".repeat( 314 ) + "@b.com" ) ).toBe( "" );
	} );
	it( "handles a long string without whitespace, such as a base64 image, quickly", function() {
		const text = "<p>Gardening tips.</p><img src=\"data:image/png;base64," + "iVBORw0KGgo".repeat( 10000 ) + "\">";
		const start = Date.now();
		expect( removeEmailAddresses( text ) ).toBe( text );
		// The old whole-text regex took about 7 seconds on this input.
		expect( Date.now() - start ).toBeLessThan( 500 );
	} );
} );
