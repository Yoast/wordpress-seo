import nonDescriptiveAltText from "../../../src/languageProcessing/researches/nonDescriptiveAltText";
import Researcher from "../../../src/languageProcessing/languages/en/Researcher";
import DefaultResearcher from "../../../src/languageProcessing/languages/_default/Researcher";
import DutchResearcher from "../../../src/languageProcessing/languages/nl/Researcher";
import ArabicResearcher from "../../../src/languageProcessing/languages/ar/Researcher";
import HebrewResearcher from "../../../src/languageProcessing/languages/he/Researcher";
import FarsiResearcher from "../../../src/languageProcessing/languages/fa/Researcher";
import JapaneseResearcher from "../../../src/languageProcessing/languages/ja/Researcher";
import GermanResearcher from "../../../src/languageProcessing/languages/de/Researcher";
import SwedishResearcher from "../../../src/languageProcessing/languages/sv/Researcher";
import NorwegianResearcher from "../../../src/languageProcessing/languages/nb/Researcher";
import FrenchResearcher from "../../../src/languageProcessing/languages/fr/Researcher";
import Paper from "../../../src/values/Paper";
import buildTree from "../../specHelpers/parse/buildTree";

const buildSrc = ( index ) => `https://example.com/image-${ index }.jpg`;

/**
 * Builds a Paper with the given images in its text and parses it, so the images end up in the tree.
 *
 * @param {string[]} altTexts The alt text of each image to put in the text.
 *
 * @returns {Paper} The parsed paper.
 */
const buildPaperWithImages = ( altTexts ) => {
	const text = altTexts.map( ( alt, index ) => `<img src='${ buildSrc( index ) }' alt='${ alt }' />` ).join( "" );
	const paper = new Paper( text );
	buildTree( paper, new Researcher( paper ) );

	return paper;
};

/**
 * Runs the research with an English researcher, so the English phrases apply.
 *
 * @param {Paper} paper The paper to run the research on.
 *
 * @returns {{count: number, flagged: Array<string|number>}} The research result.
 */
const research = ( paper ) => nonDescriptiveAltText( paper, new Researcher( paper ) );

/**
 * Runs the research on a single provided image with the given source and alt text.
 *
 * @param {string}     src             The image source.
 * @param {string}     alt             The alt text.
 * @param {Function}   [ResearcherType] The researcher class to use.
 *
 * @returns {{count: number, flagged: Array<string|number>}} The research result.
 */
const researchProvidedImage = ( src, alt, ResearcherType = Researcher ) => {
	const paper = new Paper( "", { providedImages: [ { src, alt } ] } );

	return nonDescriptiveAltText( paper, new ResearcherType( paper ) );
};

describe( "a research that counts the images whose alt text is non-descriptive", () => {
	it( "counts no images when the paper has no images", () => {
		expect( research( buildPaperWithImages( [] ) ) ).toEqual( { count: 0, flagged: [] } );
	} );

	it( "does not count an image without alt text", () => {
		const paper = new Paper( "<img src='https://example.com/image.jpg' /><img src='https://example.com/image.jpg' alt='' />" );
		buildTree( paper, new Researcher( paper ) );

		expect( research( paper ) ).toEqual( { count: 0, flagged: [] } );
	} );

	it( "counts an alt text with surrounding whitespace, because `getAltAttribute` strips it", () => {
		expect( research( buildPaperWithImages( [ "  Product image  " ] ) ) ).toEqual( { count: 1, flagged: [ buildSrc( 0 ) ] } );
	} );

	it( "counts an alt text with whitespace inside it, because the whitespace is collapsed", () => {
		expect( research( buildPaperWithImages( [ "Product    image" ] ) ) ).toEqual( { count: 1, flagged: [ buildSrc( 0 ) ] } );
	} );

	it( "counts only the images whose alt text is non-descriptive", () => {
		const paper = buildPaperWithImages( [ "Product image", "A red bike on a beach", "IMG_1234" ] );

		expect( research( paper ) ).toEqual( { count: 2, flagged: [ buildSrc( 0 ), buildSrc( 2 ) ] } );
	} );

	it( "counts the paper's provided images instead of the text when the producer opts in", () => {
		const paper = new Paper( "<img src='https://example.com/in-text.jpg' alt='Image' />", {
			providedImages: [
				{ src: "https://example.com/featured.jpg", alt: "Product photo" },
				{ src: "https://example.com/gallery.jpg", alt: "A red mug on a desk" },
			],
		} );

		expect( research( paper ) ).toEqual( { count: 1, flagged: [ "https://example.com/featured.jpg" ] } );
	} );

	it( "reports the producer's id when it sends one, so a consumer can match the image to its own data", () => {
		const paper = new Paper( "", {
			providedImages: [
				{ id: 8, src: "https://example.com/featured.jpg", alt: "Untitled" },
				{ id: 12, src: "https://example.com/gallery.jpg", alt: "A red mug on a desk" },
			],
		} );

		expect( research( paper ) ).toEqual( { count: 1, flagged: [ 8 ] } );
	} );

	it( "lists one identifier for images in the text that share a src, while still counting both", () => {
		const paper = new Paper( "<img src='a.jpg' alt='Image 1' /><img src='a.jpg' alt='Image 2' />" );
		buildTree( paper, new Researcher( paper ) );

		expect( research( paper ) ).toEqual( { count: 2, flagged: [ "a.jpg" ] } );
	} );

	it( "counts an image that carries neither an id nor a src, but cannot flag it", () => {
		const paper = new Paper( "", { providedImages: [ { alt: "Placeholder" } ] } );

		expect( research( paper ) ).toEqual( { count: 1, flagged: [] } );
	} );

	it( "counts nothing when the producer opts in with an empty list of provided images", () => {
		const paper = new Paper( "<img src='https://example.com/in-text.jpg' alt='Image' />", { providedImages: [] } );

		expect( research( paper ) ).toEqual( { count: 0, flagged: [] } );
	} );
} );

describe( "the non-descriptive alt text checks for every language", () => {
	it.each( [
		[ "-", "only punctuation" ],
		[ ".", "only punctuation" ],
		[ "...", "only punctuation" ],
		[ "1234", "only a number" ],
		[ "2026-03-14", "only a date" ],
		[ "#1 / 2", "only numbers, punctuation and symbols" ],
		[ "red-shoes.jpg", "a file name" ],
		[ "Red Shoes.JPEG", "a file name with an uppercase extension" ],
		[ "logo.svg", "a file name" ],
		[ "photo.webp", "a file name" ],
		[ "IMG_1234", "a camera file name" ],
		[ "img_20260314_103245", "a phone file name in lowercase" ],
		[ "IMG-1234", "a camera file name with a hyphen" ],
		[ "IMG_1234 (1)", "a copied camera file name" ],
		[ "DSC_0012", "a camera file name" ],
		[ "DSC01234", "a camera file name without a separator" ],
		[ "DSCN0001", "a camera file name" ],
		[ "PXL_20260314_103245123", "a Pixel phone file name" ],
		[ "DJI_0001", "a drone file name" ],
		[ "GOPR0001", "an action camera file name" ],
		[ "MVIMG_20260314_103245", "a motion photo file name" ],
		[ "WhatsApp Image 2026-03-14 at 10.32.45", "a WhatsApp file name" ],
		[ "WhatsApp Bild 2026-03-14 um 10.32.45", "a translated WhatsApp file name" ],
	] )( "counts the alt text \"%s\": %s", ( altText ) => {
		expect( researchProvidedImage( "https://example.com/photo-1.jpg", altText, DefaultResearcher ).count ).toBe( 1 );
	} );

	it.each( [
		[ "red-running-shoes.jpg", "the file name with its extension" ],
		[ "red-running-shoes", "the file name without its extension" ],
		[ "Red-Running-Shoes", "the file name in another case" ],
	] )( "counts the alt text \"%s\" for the image red-running-shoes.jpg: %s", ( altText ) => {
		expect( researchProvidedImage( "https://example.com/uploads/red-running-shoes.jpg?ver=2", altText, DefaultResearcher ).count )
			.toBe( 1 );
	} );

	it.each( [
		[ "red running shoes", "only an exact match with the file name counts" ],
		[ "Red running shoes on a track", "a real description" ],
		[ "IMG_1234 of the harbour", "a camera file name followed by a description" ],
		[ "Top 10 sights", "a description containing a number" ],
		[ "WhatsApp logo", "no number follows" ],
		[ "Screenshot of the checkout page", "a description" ],
	] )( "does not count the alt text \"%s\": %s", ( altText ) => {
		expect( researchProvidedImage( "https://example.com/uploads/red-running-shoes.jpg", altText, DefaultResearcher ).count ).toBe( 0 );
	} );

	it.each( [
		[ "red-bike", "the file name without its size suffix" ],
		[ "Red-Bike", "the file name without its size suffix, in another case" ],
		[ "red-bike-1024x576", "the file name with its size suffix" ],
	] )( "counts the alt text \"%s\" for the resized copy red-bike-1024x576.jpg: %s", ( altText ) => {
		expect( researchProvidedImage( "https://example.com/uploads/red-bike-1024x576.jpg", altText, DefaultResearcher ).count ).toBe( 1 );
	} );

	it.each( [
		[ "red bike", "only an exact match with the file name counts" ],
		[ "red", "only the size suffix is removed, not other parts of the name" ],
		[ "red-bike-1024", "a size suffix needs both a width and a height" ],
	] )( "does not count the alt text \"%s\" for the resized copy red-bike-1024x576.jpg: %s", ( altText ) => {
		expect( researchProvidedImage( "https://example.com/uploads/red-bike-1024x576.jpg", altText, DefaultResearcher ).count ).toBe( 0 );
	} );

	it.each( [
		[ "red-bike_800x600.jpg", "a resized copy with a width and a height" ],
		[ "red-bike_800x.jpg", "a resized copy with a width only" ],
		[ "red-bike_x600.jpg", "a resized copy with a height only" ],
		[ "red-bike-e1700000000000.jpg", "an edited copy" ],
		[ "red-bike-e1700000000000-1024x576.jpg", "a resized copy of an edited image" ],
		[ "red-bike-scaled.jpg", "a scaled copy of a large upload" ],
		[ "red-bike-edited.jpg", "a copy edited in the block editor" ],
		[ "red-bike-edited-2.jpg", "a second copy edited in the block editor" ],
		[ "red-bike-edited-576x1024.jpg", "a resized copy of an image edited in the block editor" ],
		[ "red-bike-edited-2-576x1024.jpg", "a resized copy of a second image edited in the block editor" ],
		[ "red-bike-scaled-edited.jpg", "a scaled copy edited in the block editor" ],
		[ "red-bike-edited-scaled.jpg", "a large upload edited in the block editor, as WordPress names it" ],
	] )( "counts the alt text \"red-bike\" for %s: %s", ( fileName ) => {
		expect( researchProvidedImage( `https://example.com/uploads/${ fileName }?v=2`, "red-bike", DefaultResearcher ).count ).toBe( 1 );
	} );

	it.each( [
		[ "red-bike-e17.jpg", "an edit timestamp has at least ten digits" ],
		[ "red-bike-1024.jpg", "a size has an \"x\"" ],
		[ "red-bike-1024x576-e1700000000000.jpg", "the edit timestamp comes before the size, not after it" ],
		[ "red-bike-upscaled.jpg", "\"scaled\" has to be a separate part of the name" ],
		[ "red-bike-edit.jpg", "only \"edited\" is a suffix" ],
	] )( "does not count the alt text \"red-bike\" for %s: %s", ( fileName ) => {
		expect( researchProvidedImage( `https://example.com/uploads/${ fileName }`, "red-bike", DefaultResearcher ).count ).toBe( 0 );
	} );

	it( "keeps a name that only looks like a size, when nothing is left in front of it", () => {
		expect( researchProvidedImage( "https://example.com/uploads/1024x576.jpg", "1024x576", DefaultResearcher ).count ).toBe( 1 );
	} );

	it( "compares with the decoded file name", () => {
		expect( researchProvidedImage( "https://example.com/rode%20schoenen.jpg", "rode schoenen", DefaultResearcher ).count ).toBe( 1 );
	} );

	it( "does not throw on a file name with a malformed escape sequence", () => {
		expect( researchProvidedImage( "https://example.com/100%.jpg", "100%.jpg", DefaultResearcher ).count ).toBe( 1 );
	} );
} );

describe( "the non-descriptive alt text phrases for English", () => {
	it.each( [
		[ "Image" ],
		[ "image 1" ],
		[ "image1" ],
		[ "Image (1)" ],
		[ "Image(2)" ],
		[ "Image 1." ],
		[ "An image" ],
		[ "The picture" ],
		[ "Product image" ],
		[ "Product photo" ],
		[ "Gallery image 3" ],
		[ "The main image" ],
		[ "A featured image" ],
		[ "Hero image" ],
		[ "Background image" ],
		[ "Header image" ],
		[ "pic" ],
		[ "img" ],
		[ "Screenshot" ],
		[ "Untitled" ],
		[ "Untitled 2" ],
		[ "untitled-1" ],
		[ "Untitled design" ],
		[ "Unnamed (3)" ],
		[ "File" ],
		[ "File name" ],
		[ "Download 5" ],
		[ "Screenshot 2026-03-14 at 10.32.45" ],
		[ "Screen Shot 2026-03-14 at 10.32.45 AM" ],
		[ "Screenshot_20260314_103245" ],
		[ "None" ],
		[ "N/A" ],
		[ "na" ],
		[ "null" ],
		[ "undefined" ],
		[ "TODO" ],
		[ "Alt" ],
		[ "Alt text" ],
		[ "Add alt text" ],
		[ "Alternative text" ],
		[ "Description" ],
		[ "Image description" ],
		[ "Picture description" ],
		[ "Insert description here" ],
		[ "Placeholder" ],
		[ "Default" ],
		[ "Product" ],
		[ "The product" ],
		[ "Gallery" ],
		[ "The gallery" ],
		[ "Header" ],
		[ "The header" ],
		[ "Background" ],
		[ "A background" ],
		[ "No image" ],
		[ "No image available" ],
		[ "Image not found" ],
		[ "Coming soon" ],
		[ "Thumbnail" ],
		[ "Profile picture" ],
	] )( "counts the alt text \"%s\"", ( altText ) => {
		expect( research( buildPaperWithImages( [ altText ] ) ) ).toEqual( { count: 1, flagged: [ buildSrc( 0 ) ] } );
	} );

	it.each( [
		[ "Product image of a red bike on a beach", "the phrase is followed by a description" ],
		[ "An image of a dog", "the phrase is followed by a description" ],
		[ "Imagery", "a different word that starts with a phrase" ],
		[ "Hero of the match", "the phrase is followed by a description" ],
		[ "Yoast logo", "the logo is named" ],
		[ "Screenshot of the checkout page", "a screenshot name without a number" ],
		[ "Screenshot 2026-03-14 of the checkout page", "a screenshot name followed by more than five letters" ],
		[ "The image the image", "the phrase is repeated" ],
		[ "Main", "\"main\" only counts with a noun after it" ],
		[ "Banner", "somewhat informative, and the alt text length assessment covers short ones" ],
		[ "Avatar", "somewhat informative, and the alt text length assessment covers short ones" ],
		[ "Slide", "somewhat informative, and the alt text length assessment covers short ones" ],
		[ "Divider", "somewhat informative, and the alt text length assessment covers short ones" ],
		[ "Line", "somewhat informative, and the alt text length assessment covers short ones" ],
		[ "Shape", "somewhat informative, and the alt text length assessment covers short ones" ],
		[ "Logo", "somewhat informative, and the alt text length assessment covers short ones" ],
		[ "Company logo", "somewhat informative, and the alt text length assessment covers short ones" ],
		[ "Site logo", "somewhat informative, and the alt text length assessment covers short ones" ],
		[ "Brand logo", "somewhat informative, and the alt text length assessment covers short ones" ],
		[ "Our logo", "somewhat informative, and the alt text length assessment covers short ones" ],
		[ "Featured", "\"featured\" only counts with a noun after it" ],
		[ "Hero", "\"hero\" only counts with a noun after it" ],
		[ "The hero", "\"hero\" only counts with a noun after it" ],
		[ "The file", "an article only goes before an image noun or a word that is non-descriptive on its own" ],
	] )( "does not count the alt text \"%s\": %s", ( altText ) => {
		expect( research( buildPaperWithImages( [ altText ] ) ) ).toEqual( { count: 0, flagged: [] } );
	} );
} );

describe( "the research for a language without a phrase list", () => {
	it( "does not count a phrase from another language", () => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", "Product image", DefaultResearcher ) ).toEqual( { count: 0, flagged: [] } );
	} );

	it( "still runs the checks for every language", () => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", "IMG_1234", DefaultResearcher ) )
			.toEqual( { count: 1, flagged: [ "https://example.com/photo.jpg" ] } );
	} );
} );

describe( "the research on very long input", () => {
	/*
	 * A regex that backtracks on these inputs took 14 to 35 seconds at this length, so a slow version fails here
	 * instead of slipping through. A linear version takes about a millisecond; one second leaves room for slow machines.
	 */
	const LENGTH = 100000;

	it.each( [
		[ "digits", "a" + "1".repeat( LENGTH ) + "b" ],
		[ "hyphens", "a" + "-".repeat( LENGTH ) + "b" ],
		[ "spaces and hyphens", "a" + " -".repeat( LENGTH / 2 ) + "b" ],
	] )( "checks an alt text of %s ending in a letter quickly, and does not count it", ( name, altText ) => {
		const start = Date.now();
		const result = researchProvidedImage( "https://example.com/photo.jpg", altText );

		expect( Date.now() - start ).toBeLessThan( 1000 );
		expect( result.count ).toBe( 0 );
	} );

	it( "checks a long file name full of edit timestamps quickly", () => {
		// Three times longer than the alt texts: testing the whole name took about a second at LENGTH, and grows with its square.
		const fileName = "red-bike" + "-e1234567890".repeat( LENGTH / 4 ) + "z";
		const start = Date.now();
		const result = researchProvidedImage( `https://example.com/${ fileName }.jpg`, "red-bike", DefaultResearcher );

		expect( Date.now() - start ).toBeLessThan( 1000 );
		expect( result.count ).toBe( 0 );
	} );

	it( "still removes the suffix at the end of a long file name", () => {
		const fileName = "a".repeat( LENGTH ) + "-edited-scaled-1024x576";

		expect( researchProvidedImage( `https://example.com/${ fileName }.jpg`, "a".repeat( LENGTH ), DefaultResearcher ).count ).toBe( 1 );
	} );
} );

describe( "the screenshot names that operating systems generate", () => {
	it.each( [
		[ "Screenshot 2026-03-14 at 10.32.45", "macOS" ],
		[ "Screen Shot 2026-03-14 at 10.32.45 AM", "older macOS" ],
		[ "Screenshot (12)", "Windows" ],
		[ "Screenshot_20260314_103245", "Android" ],
		[ "Screenshot from 2026-03-14 10-32-45", "GNOME" ],
	] )( "counts \"%s\" (%s) in a language without a phrase list", ( altText ) => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText, DefaultResearcher ).count ).toBe( 1 );
	} );

	it( "counts an English screenshot name on a Dutch site, because the computer's language can differ from the site's", () => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", "Screenshot 2026-03-14 at 10.32.45", DutchResearcher ).count ).toBe( 1 );
	} );

	it.each( [
		[ "Screenshot of iOS 17.5" ],
		[ "Screenshot of app 2.0" ],
		[ "Screenshot 1 of the checkout page" ],
	] )( "does not count \"%s\": the number does not follow the name directly, or more than five letters follow", ( altText ) => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText, DefaultResearcher ).count ).toBe( 0 );
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText ).count ).toBe( 0 );
	} );
} );

describe( "the screenshot names that macOS generates in German, Dutch, Swedish and Norwegian", () => {
	it.each( [
		[ "Bildschirmfoto 2026-03-14 um 10.32.45", GermanResearcher ],
		[ "Bildschirmfoto_2026-03-14", GermanResearcher ],
		[ "Schermafbeelding 2026-03-14 om 10.32.45", DutchResearcher ],
		[ "Skärmavbild 2026-03-14 kl. 10.32.45", SwedishResearcher ],
		[ "Skärmavbild 2026-03-14 kl 10.32.45", SwedishResearcher ],
		[ "Skjermbilde 2026-03-14 kl. 10.32.45", NorwegianResearcher ],
		[ "Skjermbilde (3)", NorwegianResearcher ],
	] )( "counts %j in its own language", ( altText, ResearcherType ) => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText, ResearcherType ).count ).toBe( 1 );
	} );

	it.each( [
		[ "Bildschirmfoto 2026-03-14 um 10.32.45" ],
		[ "Schermafbeelding 2026-03-14 om 10.32.45" ],
		[ "Skärmavbild 2026-03-14 kl. 10.32.45" ],
		[ "Skjermbilde 2026-03-14 kl. 10.32.45" ],
	] )( "does not count %j on an English site or in a language without a researcher of its own", ( altText ) => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText ).count ).toBe( 0 );
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText, DefaultResearcher ).count ).toBe( 0 );
	} );

	it.each( [
		[ "Bildschirmfoto 2 Kasse", GermanResearcher ],
		[ "Bildschirmfoto 2026-03-14 um 10.32.45 Kasse", GermanResearcher ],
		[ "Schermafbeelding 3 kassa", DutchResearcher ],
		[ "Skärmavbild 1 kassa", SwedishResearcher ],
		[ "Skjermbilde 1 kasse", NorwegianResearcher ],
	] )( "does not count %j: a description follows the number", ( altText, ResearcherType ) => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText, ResearcherType ).count ).toBe( 0 );
	} );
} );

describe( "alt text in decomposed Unicode form (NFD)", () => {
	it( "counts a Swedish phrase whose \"ä\" is written as \"a\" plus a combining mark", () => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", "Skärmavbild 2".normalize( "NFD" ), SwedishResearcher ).count ).toBe( 1 );
	} );

	it.each( [
		[ "NFD", "NFC" ],
		[ "NFC", "NFD" ],
	] )( "matches the image's file name when the file name is in %s and the alt text in %s", ( fileNameForm, altTextForm ) => {
		const src = `https://example.com/uploads/${ "rött-äpple".normalize( fileNameForm ) }.jpg`;
		expect( researchProvidedImage( src, "rött-äpple".normalize( altTextForm ), DefaultResearcher ).count ).toBe( 1 );
	} );
} );

describe( "the WhatsApp names in other scripts", () => {
	it( "counts a translated name whose word contains combining marks, such as the Hindi \"छवि\" (image)", () => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", "WhatsApp छवि 2026-03-14 at 10.32.45", DefaultResearcher ).count )
			.toBe( 1 );
	} );
} );

describe( "the HTML entities in alt text from the text", () => {
	/**
	 * Builds a Paper with one image in its text and parses it, so the tree builder protects the HTML entities.
	 *
	 * @param {string} alt The alt attribute, as it is written in the HTML.
	 *
	 * @returns {{count: number, flagged: Array<string|number>}} The research result.
	 */
	const researchParsedImage = ( alt ) => {
		const paper = new Paper( `<p>Red bikes are great.</p><img src="https://example.com/photo.jpg" alt="${ alt }" />` );
		const researcher = new Researcher( paper );
		buildTree( paper, researcher );

		return nonDescriptiveAltText( paper, researcher );
	};

	it.each( [
		[ "Product&nbsp;image", "a non-breaking space inside a phrase" ],
		[ "&nbsp;Product image&nbsp;", "non-breaking spaces around a phrase" ],
		[ "&mdash;", "only a dash" ],
		[ "&NDASH;", "only a dash, with the entity in uppercase" ],
	] )( "counts the alt attribute \"%s\": %s", ( alt ) => {
		expect( researchParsedImage( alt ) ).toEqual( { count: 1, flagged: [ "https://example.com/photo.jpg" ] } );
	} );

	it( "does not count an alt attribute that is only a non-breaking space: it is empty, like a missing alt text", () => {
		expect( researchParsedImage( "&nbsp;" ).count ).toBe( 0 );
	} );

	it( "does not count a description that contains non-breaking spaces", () => {
		expect( researchParsedImage( "A&nbsp;red&nbsp;bike&nbsp;on&nbsp;a&nbsp;beach" ).count ).toBe( 0 );
	} );

	it( "does not change the alt text of a provided image, where \"#nbsp;\" is real text", () => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", "Product#nbsp;image" ).count ).toBe( 0 );
	} );
} );

describe( "the alt text on right-to-left sites", () => {
	const RLM = "\u200F";
	const LRM = "\u200E";
	const ALM = "\u061C";

	it.each( [
		[ RLM + "IMG_1234", "a right-to-left mark before a camera name", ArabicResearcher ],
		[ "IMG_1234" + RLM, "a right-to-left mark after a camera name", ArabicResearcher ],
		[ LRM + "IMG_1234" + LRM, "left-to-right marks around a camera name", HebrewResearcher ],
		[ RLM + "-", "a right-to-left mark before a dash", ArabicResearcher ],
		[ ALM + "٢٠٢٦", "an Arabic letter mark before a year in Arabic-Indic digits", ArabicResearcher ],
		[ "photo.jpg" + RLM, "a right-to-left mark after a file name", ArabicResearcher ],
		[ "\u2067IMG_1234\u2069", "a right-to-left isolate around a camera name", FarsiResearcher ],
		[ RLM, "only a right-to-left mark", ArabicResearcher ],
	] )( "counts %j: %s, because direction marks are invisible and removed before matching", ( altText, description, ResearcherType ) => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText, ResearcherType ).count ).toBe( 1 );
	} );

	it.each( [
		[ "٢٠٢٦-٠٣-١٤", "a date in Arabic-Indic digits", ArabicResearcher ],
		[ "۱۴۰۵/۰۱/۲۵", "a date in Persian digits", FarsiResearcher ],
		[ "Screenshot ٢٠٢٦-٠٣-١٤", "a screenshot name with Arabic-Indic digits", ArabicResearcher ],
	] )( "counts %j: %s", ( altText, description, ResearcherType ) => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText, ResearcherType ).count ).toBe( 1 );
	} );

	it( "removes direction marks from an image in the text too", () => {
		const paper = new Paper( `<p>دراجات حمراء.</p><img src="https://example.com/photo.jpg" alt="${ RLM }IMG_1234" />` );
		const researcher = new ArabicResearcher( paper );
		buildTree( paper, researcher );

		expect( nonDescriptiveAltText( paper, researcher ).count ).toBe( 1 );
	} );

	it( "keeps zero-width non-joiners, which are part of the spelling of Farsi words", () => {
		// "IMG" + ZWNJ + "_1234" is not a camera name, so it would only be counted if the joiner were removed.
		expect( researchProvidedImage( "https://example.com/photo.jpg", "IMG\u200C_1234", FarsiResearcher ).count ).toBe( 0 );
	} );

	it( "does not count an Arabic description", () => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", RLM + "دراجة حمراء على الشاطئ", ArabicResearcher ).count ).toBe( 0 );
	} );
} );

describe( "the English phrases in other languages", () => {
	it.each( [
		[ "Product image", DutchResearcher ],
		[ "Untitled", DutchResearcher ],
		[ "Alt text", GermanResearcher ],
		[ "Thumbnail", GermanResearcher ],
		[ "Download 2", JapaneseResearcher ],
		[ "Image (1)", ArabicResearcher ],
	] )( "counts %j in a language that has a researcher of its own", ( altText, ResearcherType ) => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText, ResearcherType ).count ).toBe( 1 );
	} );

	it.each( [
		[ "File", "\"traffic jam\" in Dutch", DutchResearcher ],
		[ "Pic", "\"peak\" in French", GermanResearcher ],
		[ "Alt", "\"old\" in German, Dutch, Norwegian and Swedish", FrenchResearcher ],
		[ "Null", "\"zero\" in German", GermanResearcher ],
		[ "Todo", "\"everything\" in Spanish", DutchResearcher ],
		[ "Na", "\"on\" in Polish", DutchResearcher ],
		[ "The pic", "\"peak\" in French", DutchResearcher ],
	] )( "does not count %j in another language, because it is an ordinary word there: %s", ( altText, description, ResearcherType ) => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText, ResearcherType ).count ).toBe( 0 );
	} );

	it.each( [ [ "File" ], [ "Pic" ], [ "Alt" ], [ "Null" ], [ "Todo" ], [ "Na" ] ] )( "still counts %j in English", ( altText ) => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText ).count ).toBe( 1 );
	} );

	it( "does not use the English phrases in a language without a researcher of its own", () => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", "Untitled", DefaultResearcher ).count ).toBe( 0 );
	} );
} );

describe.each( [
	[ "Dutch", DutchResearcher, [
		"Productafbeelding", "Product afbeelding 2", "De productfoto", "Het product", "Een afbeelding", "Plaatje (3)",
		"De achtergrond", "Uitgelichte afbeelding", "Hero-afbeelding", "Zonder titel", "Schermafbeelding 4", "Afb.", "Afb. 3",
		"Alt-tekst", "Alt", "Beschrijving", "Bestand",
	], [ "Productafbeelding van een rode fiets", "Een plaatje van de zee", "Afbakening" ] ],
	[ "German", GermanResearcher, [
		"Produktbild", "Das Produktbild", "Ein Bild", "Hero-Bild (1)", "Header Bild", "Beitragsbild", "Bildschirmfoto 2",
		"Ohne Titel", "Unbenannt", "Abb.", "Abb. 3", "Alt-Attribut", "Alt", "Datei", "Hintergrundgrafik",
	], [ "Produktbild eines roten Fahrrads", "Das Bild zeigt einen Hund", "Abbau" ] ],
	[ "Swedish", SwedishResearcher, [
		"Produktbild", "Produktbilden", "En bild", "Ett foto", "Den utvalda bilden", "Skärmbild 3", "SKÄRMDUMP",
		"Namnlös", "Ingen rubrik", "Bildtext", "Alt", "Filen",
	], [ "En bild på en röd cykel", "Bildspel" ] ],
	[ "Norwegian", NorwegianResearcher, [
		"Produktbilde", "Produktbildet", "Et bilde", "Ei fil", "Det fremhevede bildet", "Skjermdumpen", "Navnløs (2)",
		"Ingen tittel", "Bildetekst", "Alt", "Fila",
	], [ "Et bilde av en rød sykkel", "Bildeserie" ] ],
] )( "the non-descriptive alt text phrases for %s", ( language, ResearcherType, nonDescriptive, descriptive ) => {
	it.each( nonDescriptive )( "counts %j", ( altText ) => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText, ResearcherType ).count ).toBe( 1 );
	} );

	it.each( descriptive )( "does not count %j", ( altText ) => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText, ResearcherType ).count ).toBe( 0 );
	} );

	it.each( [ [ "Featured image" ], [ "Untitled" ], [ "Thumbnail 2" ] ] )( "also counts the English phrase %j", ( altText ) => {
		expect( researchProvidedImage( "https://example.com/photo.jpg", altText, ResearcherType ).count ).toBe( 1 );
	} );
} );
