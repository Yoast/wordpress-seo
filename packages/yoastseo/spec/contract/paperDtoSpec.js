import Paper from "../../src/values/Paper.js";
import { paperDtoSchema, toPaper } from "../../src/contract";

describe( "the Paper input contract (PaperDto)", function() {
	describe( "toPaper", function() {
		it( "maps a valid keyphrase-core DTO onto a Paper", function() {
			const paper = toPaper( {
				text: "A post about cats.",
				keyphrase: "cat food",
				synonyms: "kitten food",
				locale: "en_US",
				description: "The best cat food.",
			} );

			expect( paper ).toBeInstanceOf( Paper );
			expect( paper.getText() ).toBe( "A post about cats." );
			// `keyphrase` maps to the engine's `keyword`.
			expect( paper.getKeyword() ).toBe( "cat food" );
			expect( paper.getSynonyms() ).toBe( "kitten food" );
			expect( paper.getLocale() ).toBe( "en_US" );
			expect( paper.getDescription() ).toBe( "The best cat food." );
		} );

		it( "maps the full neutral metadata surface onto Paper", function() {
			const paper = toPaper( {
				text: "x",
				title: "My SEO title",
				slug: "my-slug",
				permalink: "https://example.com/my-slug",
				titleWidth: 400,
				textTitle: "Article title",
				date: "2024-01-01",
				writingDirection: "RTL",
			} );

			expect( paper.getTitle() ).toBe( "My SEO title" );
			expect( paper.getSlug() ).toBe( "my-slug" );
			expect( paper.getPermalink() ).toBe( "https://example.com/my-slug" );
			expect( paper.getTitleWidth() ).toBe( 400 );
			expect( paper.getTextTitle() ).toBe( "Article title" );
			expect( paper.getDate() ).toBe( "2024-01-01" );
			expect( paper.getWritingDirection() ).toBe( "RTL" );
		} );

		it( "maps server-rendered content onto the Paper", function() {
			const paper = toPaper( { text: "<!-- wp:custom/dynamic /-->", renderedContent: "<p><a href='https://example.com'>Link</a></p>" } );

			expect( paper.getRenderedContent() ).toBe( "<p><a href='https://example.com'>Link</a></p>" );
			expect( paper.getText() ).toBe( "<!-- wp:custom/dynamic /-->" );
		} );

		it( "leaves absent rendered content to Paper's default empty string", function() {
			const paper = toPaper( { text: "Only text provided." } );

			expect( paper.getRenderedContent() ).toBe( "" );
		} );

		it( "type-checks the rendered content (must be a string)", function() {
			expect( () => toPaper( { text: "x", renderedContent: [ "<p>not a string</p>" ] } ) ).toThrow();
		} );

		it( "leaves absent optional fields to Paper's defaults, without throwing", function() {
			const paper = toPaper( { text: "Only text provided." } );

			expect( paper.getKeyword() ).toBe( "" );
			// Engine default, not set by the DTO.
			expect( paper.getLocale() ).toBe( "en_US" );
			expect( paper.getDescription() ).toBe( "" );
		} );

		it( "passes an opaque customData object through unchanged for consumer-defined assessments", function() {
			const customData = { someFlag: false, someLabel: "consumer value", anything: [ 1, 2 ] };
			const paper = toPaper( { text: "x", customData } );

			expect( paper.getCustomData() ).toEqual( customData );
		} );

		it( "rejects a non-object customData (shape is validated)", function() {
			expect( () => toPaper( { text: "x", customData: "not an object" } ) ).toThrow();
		} );

		it( "maps a typed productData object onto the Paper", function() {
			const productData = {
				isVariableProduct: true,
				hasVariants: true,
				hasGlobalSKU: false,
				doAllVariantsHaveSKU: true,
			};
			const paper = toPaper( { text: "x", productData } );

			expect( paper.getProductData() ).toEqual( productData );
		} );

		it( "accepts the deprecated `productType` in productData (back-compat source for isVariableProduct)", function() {
			const paper = toPaper( { text: "x", productData: { productType: "variable" } } );

			expect( paper.getProductData() ).toEqual( { productType: "variable" } );
		} );

		it( "leaves absent productData to Paper's default empty object", function() {
			const paper = toPaper( { text: "x" } );

			expect( paper.getProductData() ).toEqual( {} );
		} );

		it( "type-checks productData fields (booleans) and rejects unknown keys (strict)", function() {
			expect( () => toPaper( { text: "x", productData: { isVariableProduct: "yes" } } ) ).toThrow();
			expect( () => toPaper( { text: "x", productData: { hasGlobalSKU: 1 } } ) ).toThrow();
			expect( () => toPaper( { text: "x", productData: { hasGlobalSku: true } } ) ).toThrow();
		} );

		it( "maps a typed providedImages array onto the Paper", function() {
			const providedImages = [
				{ id: 1, src: "https://example.com/image.jpg", alt: "An image" },
				{ alt: "" },
			];
			const paper = toPaper( { text: "x", providedImages } );

			expect( paper.getProvidedImages() ).toEqual( providedImages );
		} );

		it( "leaves absent providedImages to Paper's default null, meaning the producer did not opt in", function() {
			const paper = toPaper( { text: "x" } );

			expect( paper.getProvidedImages() ).toBeNull();
			expect( paper.hasProvidedImages() ).toBe( false );
		} );

		it( "accepts an empty providedImages array as a valid opt-in: an item without images", function() {
			const paper = toPaper( { text: "x", providedImages: [] } );

			expect( paper.getProvidedImages() ).toEqual( [] );
			expect( paper.hasProvidedImages() ).toBe( true );
		} );

		it( "type-checks providedImages fields and rejects unknown keys (strict)", function() {
			expect( () => toPaper( { text: "x", providedImages: { alt: "not an array" } } ) ).toThrow();
			expect( () => toPaper( { text: "x", providedImages: [ { src: "https://example.com/image.jpg" } ] } ) ).toThrow();
			expect( () => toPaper( { text: "x", providedImages: [ { alt: 1 } ] } ) ).toThrow();
			expect( () => toPaper( { text: "x", providedImages: [ { id: "1", alt: "" } ] } ) ).toThrow();
			expect( () => toPaper( { text: "x", providedImages: [ { alt: "", altText: "typo" } ] } ) ).toThrow();
		} );

		it( "accepts the deprecated WP-transitional fields and maps them onto the Paper", function() {
			const wpBlocks = [ { name: "core/paragraph" } ];
			const paper = toPaper( {
				text: "x",
				wpBlocks,
				shortcodes: [ "gallery", "caption" ],
				isFrontPage: true,
			} );

			expect( paper._attributes.wpBlocks ).toEqual( wpBlocks );
			expect( paper._attributes.shortcodes ).toEqual( [ "gallery", "caption" ] );
			expect( paper.isFrontPage() ).toBe( true );
		} );

		it( "type-checks the WP-transitional fields (e.g. shortcodes must be strings)", function() {
			expect( () => toPaper( { text: "x", shortcodes: "not-an-array" } ) ).toThrow();
			expect( () => toPaper( { text: "x", isFrontPage: "yes" } ) ).toThrow();
		} );

		it( "rejects siteUrl/domain for now (deferred to the competing-links refactor)", function() {
			expect( () => toPaper( { text: "x", siteUrl: "https://example.com" } ) ).toThrow();
			expect( () => toPaper( { text: "x", domain: "example.com" } ) ).toThrow();
		} );

		it( "throws on a structurally invalid payload (wrong type)", function() {
			expect( () => toPaper( { text: 123 } ) ).toThrow();
		} );

		it( "throws on unknown or typo'd keys (strict)", function() {
			expect( () => toPaper( { text: "x", keyphrse: "typo" } ) ).toThrow();
		} );

		it( "accepts the deprecated `keyword` alias and maps it to the keyphrase", function() {
			const paper = toPaper( { text: "x", keyword: "cat food" } );
			expect( paper.getKeyword() ).toBe( "cat food" );
		} );

		it( "prefers `keyphrase` over the deprecated `keyword` when both are supplied", function() {
			const paper = toPaper( { text: "x", keyphrase: "preferred", keyword: "legacy" } );
			expect( paper.getKeyword() ).toBe( "preferred" );
		} );
	} );

	describe( "paperDtoSchema", function() {
		it( "accepts a minimal valid payload", function() {
			expect( paperDtoSchema.parse( { text: "hi" } ) ).toEqual( { text: "hi" } );
		} );
	} );
} );
