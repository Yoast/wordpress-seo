const { warnDeprecated } = jest.requireActual( "../src/helpers/warnDeprecated" );

describe( "warnDeprecated", () => {
	let warnSpy;

	beforeEach( () => {
		warnSpy = jest.spyOn( console, "warn" ).mockImplementation( () => {} );
	} );

	afterEach( () => {
		warnSpy.mockRestore();
	} );

	it( "logs a warning naming the component", () => {
		warnDeprecated( "Foo" );

		expect( warnSpy ).toHaveBeenCalledWith( "[@yoast/replacement-variable-editor] Foo is deprecated. Do not use in new code." );
	} );

	it( "logs the warning only once per component", () => {
		warnDeprecated( "Bar" );
		warnDeprecated( "Bar" );
		warnDeprecated( "Baz" );

		expect( warnSpy ).toHaveBeenCalledTimes( 2 );
	} );
} );
