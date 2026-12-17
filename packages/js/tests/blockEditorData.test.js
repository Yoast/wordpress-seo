// Mock the jQuery global before importing data.
global.jQuery = {};

import BlockEditorData from "../src/analysis/blockEditorData.js";

const refresh = () => {
	return true;
};
const store = {
	dispatch: jest.fn(),
};

// Mocks the getEditedPostAttribute/getBlocks functions.
const mockGetEditedPostAttribute = jest.fn().mockImplementation( value => value );
const mockGetEditorBlocks = jest.fn().mockImplementation( value => value );
// Mocks the selectors that provide the saved, server-rendered content.
const mockIsEditedPostNew = jest.fn().mockReturnValue( false );
const mockIsEditedPostDirty = jest.fn().mockReturnValue( false );
const mockGetCurrentPostId = jest.fn().mockReturnValue( 123 );
const mockGetCurrentPostType = jest.fn().mockReturnValue( "post" );
const mockGetEntityRecord = jest.fn().mockReturnValue( { content: { rendered: "<p>rendered content</p>" } } );

jest.mock( "@wordpress/data", () => {
	return {
		select: storeName => {
			if ( storeName === "core" ) {
				return {
					getEntityRecord: mockGetEntityRecord,
				};
			}
			return {
				getEditedPostAttribute: mockGetEditedPostAttribute,
				getEditedPostContent: jest.fn().mockReturnValue( "test block test" ),
				getActiveMarker: () => null,
				getPermalinkParts: jest.fn().mockReturnValue( { prefix: "https://www.yoast.com/", postName: "", suffix: "/" } ),
				isEditedPostNew: mockIsEditedPostNew,
				isEditedPostDirty: mockIsEditedPostDirty,
				getCurrentPostId: mockGetCurrentPostId,
				getCurrentPostType: mockGetCurrentPostType,
				getEditorBlocks: mockGetEditorBlocks,
			};
		},
		subscribe: () => {},
		combineReducers: jest.requireActual( "@wordpress/data" ).combineReducers,
	};
} );

jest.mock( "@wordpress/blocks", () => {
	return {
		getBlockContent: jest.fn().mockReturnValue( "test classic test" ),
	};
} );

const data = new BlockEditorData( refresh, store );

beforeEach( () => {
	mockIsEditedPostNew.mockReturnValue( false );
	mockIsEditedPostDirty.mockReturnValue( false );
	mockGetCurrentPostId.mockReturnValue( 123 );
	mockGetCurrentPostType.mockReturnValue( "post" );
	mockGetEntityRecord.mockReturnValue( { content: { rendered: "<p>rendered content</p>" } } );
} );

describe( "setRefresh", () => {
	it( "sets the refresh function", () => {
		const expected = () => {
			return "refresh";
		};
		data.setRefresh( expected );

		const actual = data._refresh;
		expect( actual ).toBe( expected );
	} );
} );

describe( "isShallowEqual", () => {
	it( "returns true if two objects contain the same key value pairs", () => {
		const object1 = {
			key1: "value1",
			key2: "value2",
		};
		const object2 = {
			key2: "value2",
			key1: "value1",
		};
		const actual = data.isShallowEqual( object1, object2 );
		expect( actual ).toBe( true );
	} );
	it( "returns false if two objects contain the same keys but 1 value differs", () => {
		const object1 = {
			key1: "value1",
			key2: "value2",
		};
		const object2 = {
			key2: "value2b",
			key1: "value1",
		};
		const actual = data.isShallowEqual( object1, object2 );
		expect( actual ).toBe( false );
	} );
	it( "returns false if two objects don't contain the same keys value pairs", () => {
		const object1 = {
			key1: "value1",
			key2: "value2",
		};
		const object2 = {
			key3: "value2",
			key1: "value1",
		};
		const actual = data.isShallowEqual( object1, object2 );
		expect( actual ).toBe( false );
	} );
} );

describe( "getPostAttribute", () => {
	it( "gets the post attribute", () => {
		data.getPostAttribute( "content" );
		expect( mockGetEditedPostAttribute ).toBeCalledWith( "content" );
	} );
} );

describe( "collectGutenbergData", () => {
	it( "collects the GutenbergData", () => {
		const expected = {
			content: "test block test",
			renderedContent: "<p>rendered content</p>",
			contentImage: "",
			title: "title",
			slug: "slug",
			excerpt: "excerpt",
			// eslint-disable-next-line camelcase
			excerpt_only: "excerpt",
			snippetPreviewImageURL: "featured-image",
			baseUrl: "https://www.yoast.com/",
		};

		const mockGetFeaturedImage = jest.fn();
		mockGetFeaturedImage.mockReturnValue( "featured-image" );
		data.getFeaturedImage = mockGetFeaturedImage;

		mockGetEditorBlocks.mockReturnValueOnce( [ { name: "core/paragraph" } ] );

		const actual = data.collectGutenbergData();
		expect( actual ).toEqual( expected );
	} );

	it( "collects the GutenbergData when the post has been converted from the Classic editor", () => {
		const expected = {
			content: "test classic test",
			renderedContent: "<p>rendered content</p>",
			contentImage: "",
			title: "title",
			slug: "slug",
			excerpt: "excerpt",
			// eslint-disable-next-line camelcase
			excerpt_only: "excerpt",
			snippetPreviewImageURL: "featured-image",
			baseUrl: "https://www.yoast.com/",
		};

		mockGetEditorBlocks.mockReturnValueOnce( [ { name: "core/freeform" } ] );

		const actual = data.collectGutenbergData();
		expect( actual ).toEqual( expected );
	} );
} );

describe( "refreshYoastSEO", () => {
	beforeEach( () =>
		mockGetEditorBlocks.mockReturnValueOnce( [ { name: "core/paragraph" } ] )
	);

	/*
		After the first call of collectGutenbergData in refreshYoastSEO, the Gutenberg data is always dirty,
		because data is initially an empty object.
	*/
	it( "refreshes YoastSEO when the Gutenberg data is dirty", () => {
		const mockRefresh = jest.fn();
		data._refresh = mockRefresh;
		data.refreshYoastSEO();
		expect( mockRefresh ).toBeCalled();
	} );

	/*
		After collectGutenbergData is called a second time, and nothing has changed,
		the data isn't dirty and the refresh function shouldn't be called.
	*/
	it( "doesn't refresh YoastSEO when the Gutenberg data is not dirty", () => {
		const mockRefresh2 = jest.fn();
		data._refresh = mockRefresh2;
		data.refreshYoastSEO();
		expect( mockRefresh2 ).not.toBeCalled();
	} );
} );

describe( "getRenderedPostContent", () => {
	beforeEach( () => mockGetEntityRecord.mockClear() );

	it( "returns the saved rendered content for a clean, saved post", () => {
		const actual = data.getRenderedPostContent();
		expect( actual ).toBe( "<p>rendered content</p>" );
		expect( mockGetEntityRecord ).toBeCalledWith( "postType", "post", 123 );
	} );

	it( "returns an empty string for a new post", () => {
		mockIsEditedPostNew.mockReturnValueOnce( true );
		expect( data.getRenderedPostContent() ).toBe( "" );
		expect( mockGetEntityRecord ).not.toBeCalled();
	} );

	it( "returns an empty string while the post has unsaved changes", () => {
		mockIsEditedPostDirty.mockReturnValueOnce( true );
		expect( data.getRenderedPostContent() ).toBe( "" );
		expect( mockGetEntityRecord ).not.toBeCalled();
	} );

	it( "returns an empty string when the saved record has not been resolved yet", () => {
		mockGetEntityRecord.mockReturnValueOnce( undefined );
		expect( data.getRenderedPostContent() ).toBe( "" );
	} );

	it( "returns an empty string when the saved record has no rendered content", () => {
		mockGetEntityRecord.mockReturnValueOnce( { content: {} } );
		expect( data.getRenderedPostContent() ).toBe( "" );
	} );

	it( "returns an empty string for entities with a non-numeric identifier", () => {
		mockGetCurrentPostId.mockReturnValueOnce( "wp_template//theme//index" );
		expect( data.getRenderedPostContent() ).toBe( "" );
		expect( mockGetEntityRecord ).not.toBeCalled();
	} );

	it( "returns an empty string when no post type is available", () => {
		mockGetCurrentPostType.mockReturnValueOnce( undefined );
		expect( data.getRenderedPostContent() ).toBe( "" );
		expect( mockGetEntityRecord ).not.toBeCalled();
	} );
} );

describe( "refreshYoastSEO with rendered content", () => {
	it( "refreshes when only the saved rendered content changes", () => {
		const localData = new BlockEditorData( refresh, store );
		localData.getFeaturedImage = jest.fn().mockReturnValue( "" );
		const mockRefresh = jest.fn();
		localData._refresh = mockRefresh;

		mockGetEditorBlocks.mockReturnValueOnce( [ { name: "core/paragraph" } ] );
		localData.refreshYoastSEO();
		expect( mockRefresh ).toBeCalledTimes( 1 );
		expect( localData.getData().renderedContent ).toBe( "<p>rendered content</p>" );

		mockGetEntityRecord.mockReturnValueOnce( { content: { rendered: "<p>updated rendered content</p>" } } );
		mockGetEditorBlocks.mockReturnValueOnce( [ { name: "core/paragraph" } ] );
		localData.refreshYoastSEO();

		expect( mockRefresh ).toBeCalledTimes( 2 );
		expect( localData.getData().renderedContent ).toBe( "<p>updated rendered content</p>" );
	} );

	it( "does not refresh when the saved rendered content stays the same", () => {
		const localData = new BlockEditorData( refresh, store );
		localData.getFeaturedImage = jest.fn().mockReturnValue( "" );
		const mockRefresh = jest.fn();
		localData._refresh = mockRefresh;

		mockGetEditorBlocks.mockReturnValueOnce( [ { name: "core/paragraph" } ] );
		localData.refreshYoastSEO();
		expect( mockRefresh ).toBeCalledTimes( 1 );

		mockGetEditorBlocks.mockReturnValueOnce( [ { name: "core/paragraph" } ] );
		localData.refreshYoastSEO();
		expect( mockRefresh ).toBeCalledTimes( 1 );
	} );
} );

describe( "getData", () => {
	it( "returns the data", () => {
		data._data = { content: "this is the content" };
		const actual = data.getData();
		const expected = { content: "this is the content" };
		expect( actual ).toEqual( expected );
	} );
} );
