import React from "react";
import { render } from "@testing-library/react";

import { warnDeprecated } from "../src/helpers/warnDeprecated";
import SettingsSnippetEditor from "../src/SettingsSnippetEditor";
import { FormSection, StandardButton, TriggerReplacementVariableSuggestionsButton } from "../src/shared";

// The fields pull in the whole editor, which is not needed to check the constructor.
jest.mock( "../src/SettingsSnippetEditorFields", () => () => null );

describe( "deprecation warnings", () => {
	beforeEach( () => {
		warnDeprecated.mockClear();
	} );

	it( "warns when a SettingsSnippetEditor is created", () => {
		new SettingsSnippetEditor( {} );

		expect( warnDeprecated ).toHaveBeenCalledWith( "SettingsSnippetEditor" );
	} );

	it( "warns when a StandardButton renders", () => {
		render( <StandardButton>Button</StandardButton> );

		expect( warnDeprecated.mock.calls ).toEqual( [ [ "StandardButton" ] ] );
	} );

	it( "warns only about the TriggerReplacementVariableSuggestionsButton, not the button it builds on", () => {
		render( <TriggerReplacementVariableSuggestionsButton>Button</TriggerReplacementVariableSuggestionsButton> );

		expect( warnDeprecated.mock.calls ).toEqual( [ [ "TriggerReplacementVariableSuggestionsButton" ] ] );
	} );

	it( "does not warn for components that are still in use", () => {
		render( <FormSection /> );

		expect( warnDeprecated ).not.toHaveBeenCalled();
	} );
} );
