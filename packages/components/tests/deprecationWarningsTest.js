import React from "react";
import { render } from "@testing-library/react";

import { warnDeprecated } from "../src/warnDeprecated";
import Logo from "../src/Logo";
import Textfield from "../src/Textfield";
import YouTubeVideo from "../src/YouTubeVideo";
import Paper from "../src/Paper";
import IconButtonToggle from "../src/IconButtonToggle";
import IconCTAEditButton from "../src/IconCTAEditButton";
import { Row, RowResponsiveWrap } from "../src/table/Row";
import { ListTable, ZebrafiedListTable } from "../src/table/ListTable";

const noop = () => {};

describe( "deprecation warnings", () => {
	beforeEach( () => {
		warnDeprecated.mockClear();
	} );

	it( "warns when a deprecated component renders", () => {
		render( <Logo /> );

		expect( warnDeprecated ).toHaveBeenCalledWith( "Logo" );
	} );

	it( "warns only about the component used, not the deprecated components it renders", () => {
		render( <Textfield name="field" label="Field" explanation="Help" value="" multiline={ true } onChange={ noop } /> );
		render( <YouTubeVideo src="https://www.youtube.com/embed/x" title="Video" /> );

		expect( warnDeprecated.mock.calls ).toEqual( [ [ "Textfield" ], [ "YouTubeVideo" ] ] );
	} );

	it( "warns once per table, also for the zebrafied variant", () => {
		render( <ListTable /> );
		render( <ZebrafiedListTable /> );

		expect( warnDeprecated.mock.calls ).toEqual( [ [ "ListTable" ], [ "ZebrafiedListTable" ] ] );
	} );

	it( "warns for the exported Row, but not for the variant built on it", () => {
		render( <RowResponsiveWrap /> );
		expect( warnDeprecated ).not.toHaveBeenCalled();

		render( <Row /> );
		expect( warnDeprecated ).toHaveBeenCalledWith( "Row" );
	} );

	it( "points the icon buttons to the ui-library Button", () => {
		// IconButtonToggle still sets defaultProps on a function component, which React 18.3 reports.
		const errorSpy = jest.spyOn( console, "error" ).mockImplementation( () => {} );
		try {
			render( <IconButtonToggle id="toggle" ariaLabel="Toggle" onClick={ noop } /> );
			render( <IconCTAEditButton id="edit" ariaLabel="Edit" onClick={ noop } icon="edit" /> );

			expect( warnDeprecated ).toHaveBeenCalledWith( "IconButtonToggle", "Use the Button component from @yoast/ui-library instead." );
			expect( warnDeprecated ).toHaveBeenCalledWith( "IconCTAEditButton", "Use the Button component from @yoast/ui-library instead." );
		} finally {
			errorSpy.mockRestore();
		}
	} );

	it( "does not warn for components that are still in use", () => {
		render( <Paper /> );

		expect( warnDeprecated ).not.toHaveBeenCalled();
	} );
} );
