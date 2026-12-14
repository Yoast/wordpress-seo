import { actions, selectorsFactory, socialReducer } from "../src";
import { setSocialPreviewTitle, SET_SOCIAL_TITLE } from "../src/redux/actions/formActions";
import formSelectorsFactory from "../src/redux/selectors/formSelectors";
import formReducer from "../src/redux/reducers/formReducer";
import { warnDeprecated } from "../src/helpers/warnDeprecated";

jest.mock( "../src/helpers/warnDeprecated" );

describe( "deprecated Redux exports", () => {
	beforeEach( () => {
		warnDeprecated.mockClear();
	} );

	it( "warns when an action creator is called and returns the same action", () => {
		expect( actions.setSocialPreviewTitle( "Title", "facebook" ) ).toEqual( setSocialPreviewTitle( "Title", "facebook" ) );
		expect( warnDeprecated ).toHaveBeenCalledWith( "actions" );
	} );

	it( "keeps the action type constants without warning", () => {
		expect( actions.SET_SOCIAL_TITLE ).toBe( SET_SOCIAL_TITLE );
		expect( warnDeprecated ).not.toHaveBeenCalled();
	} );

	it( "warns when the selectors factory is called and returns the same selectors", () => {
		const selectors = selectorsFactory( "socialPreviews" );

		expect( Object.keys( selectors ) ).toEqual( Object.keys( formSelectorsFactory( "socialPreviews" ) ) );
		expect( warnDeprecated ).toHaveBeenCalledWith( "selectorsFactory" );
	} );

	it( "warns when the reducer is called and returns the same state", () => {
		const action = { type: "UNKNOWN" };

		expect( socialReducer( undefined, action ) ).toEqual( formReducer( undefined, action ) );
		expect( warnDeprecated ).toHaveBeenCalledWith( "socialReducer" );
	} );
} );
