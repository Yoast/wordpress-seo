import { describe, expect, it, jest, beforeEach } from "@jest/globals";
import { initializePanelV4 } from "../../src/elementor-v4/panel";

describe( "initializePanelV4", () => {
	const injectTabMock = jest.fn();

	beforeEach( () => {
		injectTabMock.mockClear();
	} );

	it( "injects the Yoast SEO tab when the elementorV2 API is available", () => {
		global.window.elementorV2 = {
			editorElementsPanel: { injectTab: injectTabMock },
		};

		initializePanelV4();

		expect( injectTabMock ).toHaveBeenCalledTimes( 1 );
		const [ arg ] = injectTabMock.mock.calls[ 0 ];
		expect( arg.id ).toBe( "yoast-seo" );
		expect( typeof arg.label ).toBe( "string" );
		expect( typeof arg.component ).toBe( "function" );
		expect( arg.panel ).toBe( "atomic" );
	} );

	it( "does nothing when window.elementorV2 is not defined", () => {
		delete global.window.elementorV2;

		initializePanelV4();

		expect( injectTabMock ).not.toHaveBeenCalled();
	} );

	it( "does nothing when editorElementsPanel is missing", () => {
		global.window.elementorV2 = {};

		initializePanelV4();

		expect( injectTabMock ).not.toHaveBeenCalled();
	} );

	it( "does nothing when injectTab is not a function", () => {
		global.window.elementorV2 = {
			editorElementsPanel: { injectTab: "not-a-function" },
		};

		initializePanelV4();

		expect( injectTabMock ).not.toHaveBeenCalled();
	} );
} );
