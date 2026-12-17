const { warnDeprecated } = jest.requireActual( "../src/helpers/warnDeprecated" );

describe( "warnDeprecated", () => {
	let warnSpy;

	beforeEach( () => {
		warnSpy = jest.spyOn( console, "warn" ).mockImplementation( () => {} );
	} );

	afterEach( () => {
		warnSpy.mockRestore();
	} );

	it( "logs a warning naming the export", () => {
		warnDeprecated( "Foo" );

		expect( warnSpy ).toHaveBeenCalledWith( "[@yoast/social-metadata-forms] Foo is deprecated. Do not use in new code." );
	} );

	it( "logs the warning only once per export", () => {
		warnDeprecated( "Bar" );
		warnDeprecated( "Bar" );
		warnDeprecated( "Baz" );

		expect( warnSpy ).toHaveBeenCalledTimes( 2 );
	} );
} );
