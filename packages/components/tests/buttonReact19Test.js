// External dependencies.
import React from "react";
import { render } from "@testing-library/react";

// Internal dependencies.
import { BaseButton, LinkButton } from "../src/index";

/**
 * Renders an element with the component's `defaultProps` temporarily removed, mirroring
 * React 19's automatic JSX runtime, which no longer applies `defaultProps` to
 * function/forwardRef components. The buttons keep their defaults working through a
 * styled-components `.attrs` callback instead, so each guard asserts the button still
 * renders when `defaultProps` are not applied (without it the `rgba( props.<color> )`
 * interpolations receive `undefined` and throw).
 *
 * @param {React.ComponentType} Component     The component whose `defaultProps` to drop.
 * @param {Function}            renderElement Callback that returns the element to render.
 *
 * @returns {void}
 */
const expectRendersWithoutDefaultProps = ( Component, renderElement ) => {
	const previousDefaults = Component.defaultProps;
	// `null` makes React's reconciler skip defaultProps (its falsy check), mirroring the automatic
	// runtime. styled components make `defaultProps` non-configurable, so it cannot be deleted.
	Component.defaultProps = null;
	try {
		// Build the element here, after defaultProps is neutralised: the classic runtime applies
		// defaultProps at element-creation time, not at render time, so an element created earlier
		// would keep its defaults and mask the regression.
		expect( () => render( renderElement() ) ).not.toThrow();
	} finally {
		Component.defaultProps = previousDefaults;
	}
};

test( "BaseButton renders when its defaultProps are not applied (React 19 automatic runtime)", () => {
	expectRendersWithoutDefaultProps( BaseButton, () => <BaseButton>ButtonValue</BaseButton> );
} );

test( "LinkButton renders when its defaultProps are not applied (React 19 automatic runtime)", () => {
	expectRendersWithoutDefaultProps( LinkButton, () => <LinkButton>LinkButtonValue</LinkButton> );
} );

test( "BaseButton keeps type=button when its defaultProps are not applied (React 19 automatic runtime)", () => {
	const previousDefaults = BaseButton.defaultProps;
	BaseButton.defaultProps = null;
	try {
		const { container } = render( <BaseButton>ButtonValue</BaseButton> );
		// A typeless <button> defaults to submit and would submit surrounding forms, so the
		// runtime-safe default must keep type="button" even without defaultProps.
		expect( container.firstChild.getAttribute( "type" ) ).toBe( "button" );
	} finally {
		BaseButton.defaultProps = previousDefaults;
	}
} );
