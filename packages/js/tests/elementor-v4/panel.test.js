import { describe, expect, it, jest, beforeEach } from "@jest/globals";
import { REACT_PANEL_ELEMENT_ID } from "../../src/elementor/components/YoastPanelView";

// mock-prefixed declarations must appear before any jest.mock() call and before the
// require() that loads the module under test, so the factory can reference them
// without hitting a temporal dead zone.
const mockUseLayoutEffect = jest.fn();

// YoastPanelView transitively imports initializers/panel → hooks.js which references
// the Elementor global $e at module evaluation time. Mock the whole module to expose
// only the constant this test needs, preventing that evaluation.
jest.mock( "../../src/elementor/components/YoastPanelView", () => ( {
	REACT_PANEL_ELEMENT_ID: "yoast-elementor-react-panel",
} ) );

// panel.js uses only createElement and useLayoutEffect from @wordpress/element.
// Mocking them avoids a React-instance mismatch (monorepo has multiple react copies)
// that causes "Invalid hook call" warnings when rendering via @testing-library/react.
jest.mock( "@wordpress/element", () => ( {
	createElement: ( type, props ) => ( { type, props } ),
	useLayoutEffect: mockUseLayoutEffect,
} ) );

// Use require() inside describe/it rather than a top-level import so that panel.js
// is loaded after the mocks are registered AND after mockUseLayoutEffect is initialised.
// Top-level imports are hoisted before const declarations, which would put the factory
// call before mockUseLayoutEffect is set (temporal dead zone).
describe( "initializePanelV4", () => {
	const { initializePanelV4 } = require( "../../src/elementor-v4/panel" );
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
		expect( arg.panel ).toBe( "atomic" );
		expect( typeof arg.component ).toBe( "function" );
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

describe( "YoastElementorV4Panel", () => {
	const { initializePanelV4 } = require( "../../src/elementor-v4/panel" );
	const injectTabMock = jest.fn();
	let panelComponent;

	beforeEach( () => {
		injectTabMock.mockClear();
		mockUseLayoutEffect.mockClear();
		global.window.elementorV2 = { editorElementsPanel: { injectTab: injectTabMock } };
		initializePanelV4();
		( [ { component: panelComponent } ] = injectTabMock.mock.calls[ 0 ] );
	} );

	it( "renders a container with the V4-specific panel ID, not the legacy panel ID", () => {
		const element = panelComponent();

		expect( element.props.id ).toBe( "yoast-elementor-v4-react-panel" );
		expect( element.props.id ).not.toBe( REACT_PANEL_ELEMENT_ID );
	} );

	it( "removes the legacy panel div on mount to prevent duplicate slot-fill registrations", () => {
		panelComponent();
		const [ layoutEffectCallback ] = mockUseLayoutEffect.mock.calls[ 0 ];

		const legacyDiv = document.createElement( "div" );
		legacyDiv.id = REACT_PANEL_ELEMENT_ID;
		document.body.appendChild( legacyDiv );

		layoutEffectCallback();

		expect( document.getElementById( REACT_PANEL_ELEMENT_ID ) ).toBeNull();
	} );
} );
