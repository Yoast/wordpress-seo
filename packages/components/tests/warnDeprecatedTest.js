const { warnDeprecated } = jest.requireActual( "../src/warnDeprecated" );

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

		expect( warnSpy ).toHaveBeenCalledWith( "[@yoast/components] Foo is deprecated. Do not use in new code." );
	} );

	it( "names the alternative when one is given", () => {
		warnDeprecated( "Qux", "Use Quux instead." );

		expect( warnSpy ).toHaveBeenCalledWith( "[@yoast/components] Qux is deprecated. Use Quux instead." );
	} );

	it( "logs the warning only once per component", () => {
		warnDeprecated( "Bar" );
		warnDeprecated( "Bar" );
		warnDeprecated( "Baz" );

		expect( warnSpy ).toHaveBeenCalledTimes( 2 );
	} );
} );
