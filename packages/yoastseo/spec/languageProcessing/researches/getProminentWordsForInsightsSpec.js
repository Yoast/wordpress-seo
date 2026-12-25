import JapaneseResearcher from "../../../src/languageProcessing/languages/ja/Researcher";
import getProminentWordsForInsights from "../../../src/languageProcessing/researches/getProminentWordsForInsights";
import Paper from "../../../src/values/Paper";
import Researcher from "../../../src/languageProcessing/languages/en/Researcher";
import CatalanResearcher from "../../../src/languageProcessing/languages/ca/Researcher";
import IndonesianResearcher from "../../../src/languageProcessing/languages/id/Researcher";
import ProminentWord from "../../../src/languageProcessing/values/ProminentWord";
import getMorphologyData from "../../specHelpers/getMorphologyData";
import buildTree from "../../specHelpers/parse/buildTree";

const morphologyData = getMorphologyData( "en" );
const morphologyDataJA = getMorphologyData( "ja" );

describe( "getProminentWordsForInsights research", function() {
	it( "does not break if no morphology support is available for the language", function() {
		const paper = new Paper( "texte  et texte et texte et texte et texte", { locale: "ca" } );

		const researcher = new CatalanResearcher( paper );

		const expected = [
			new ProminentWord( "texte", "texte", 5 ),
		];

		const words = getProminentWordsForInsights( paper, researcher );

		expect( words ).toEqual( expected );
	} );

	it( "returns insights from the text alone (not attributes)", function() {
		const paper = new Paper( "Here are a ton of syllables. Syllables are very important. I think the syllable " +
			"combinations are even more important. Syllable combinations for the win! Here are a ton of syllables. " +
			"Syllables are very important. I think the syllable combinations are even more important. " +
			"I say I think the syllable combinations are even more important. Syllable combinations for the win!", { keyword: "hahahahahaha" } );

		const researcher = new Researcher( paper );
		researcher.addResearchData( "morphology", morphologyData );

		const expected = [
			new ProminentWord( "syllable", "syllable", 9 ),
			new ProminentWord( "combinations", "combination", 5 ),
		];

		const words = getProminentWordsForInsights( paper, researcher );

		expect( words ).toEqual( expected );
	} );

	it( "does not return words that were used less than 5 times", function() {
		const paper = new Paper( "As we announced at YoastCon, we’re working together with Bing and Google to allow live indexing for " +
			"everyone who uses Yoast SEO — free and premium. <h2>Subheading!</h2>In an update currently planned for the end of March, we'll " +
			"allow users to connect their sites to MyYoast, our customer portal. After that we'll roll out live indexing, " +
			"which means every time you publish, update, or delete a post, that will be reflected almost instantly into " +
			"Bing and Google’s indices. How does this work? When you connect your site to MyYoast. " +
			"As we announced at YoastCon, we’re working together with Bing and Google to allow live indexing for " +
			"everyone who uses Yoast SEO — free and premium. <h2>Subheading!</h2>In an update currently planned for the end of March, we'll " +
			"allow users to connect their sites to MyYoast, our customer portal. After that we'll roll out live indexing, " +
			"which means every time you publish, update, or delete a post, that will be reflected almost instantly into " +
			"Bing and Google’s indices. How does this work? When you connect your site to MyYoast. " +
			"As we announced at YoastCon, we’re working together with Bing and Google to allow live indexing for " +
			"everyone who uses Yoast SEO — free and premium. <h2>Subheading!</h2>In an update currently planned for the end of March, we'll " +
			"allow users to connect their sites to MyYoast, our customer portal. After that we'll roll out live indexing, " +
			"which means every time you publish, update, or delete a post, that will be reflected almost instantly into " +
			"Bing and Google’s indices. How does this work? When you connect your site to MyYoast.", {
			keyword: "live indexing Yoast SEO",
			synonyms: "live index",
			title: "Amazing title",
			description: "Awesome metadescription",
			locale: "en_EN",
		} );

		const researcher = new Researcher( paper );
		researcher.addResearchData( "morphology", morphologyData );

		/*
		 *  The research does not consider relevant words coming from paper attributes, only the text.
		 */
		const expected = [
			new ProminentWord( "indexing", "index", 9 ),
			new ProminentWord( "allow", "allow", 6 ),
			new ProminentWord( "bing", "bing", 6 ),
			new ProminentWord( "connect", "connect", 6 ),
			new ProminentWord( "google", "google", 6 ),
			new ProminentWord( "live", "live", 6 ),
			new ProminentWord( "myyoast", "myyoast", 6 ),
			new ProminentWord( "site", "site", 6 ),
			new ProminentWord( "update", "update", 6 ),
			new ProminentWord( "work", "work", 6 ),
		];

		const words = getProminentWordsForInsights( paper, researcher );

		expect( words ).toEqual( expected );
	} );
} );

describe( "test for prominent words research for languages that have custom helpers", function() {
	// Japanese has custom helpers for getting words from the text, for counting text length
	// And for returning custom function to return the stem of a word.
	it( "returns no prominent words for texts under 200 characters with no words that occur more than 5 times", function() {
		const paper = new Paper( "東海道新幹線の開業前、東西の大動脈である東海道本線は高度経済成長下で線路容量が逼迫しており、抜本的な輸送力増強を迫られていた。" );

		const researcher = new JapaneseResearcher( paper );
		researcher.addResearchData( "morphology", morphologyDataJA );

		const words = getProminentWordsForInsights( paper, researcher );
		expect( words ).toEqual( [] );
	} );

	it( "returns no prominent words for texts under 200 characters with some words that occur more than 5 times", function() {
		const paper = new Paper( "美しい".repeat( 6 ) + "題名".repeat( 7 ) +
			"東海道新幹線の開業前猫、東西の大動脈である東海道本線は高度経済成長下で線路容量が逼迫しており猫。"  + "大好き".repeat( 10 ) );

		const researcher = new JapaneseResearcher( paper );
		researcher.addResearchData( "morphology", morphologyDataJA );

		const expected = [
			new ProminentWord( "大好き", "大好い", 10 ),
			new ProminentWord( "題名", "題名", 7 ),
			new ProminentWord( "美しい", "美しい", 6 ),
		];

		const words = getProminentWordsForInsights( paper, researcher );

		expect( words ).toEqual( expected );
	} );

	it( "returns prominent words for texts with more than 300 characters, in which the morphology data is available", function() {
		const paper = new Paper( "私の美しい猫のおやつが猫".repeat( 180 ) );

		const researcher = new JapaneseResearcher( paper );
		researcher.addResearchData( "morphology", morphologyDataJA );

		const expected = [
			new ProminentWord( "猫", "猫", 181 ),
			new ProminentWord( "美しい", "美しい", 180 ),
			new ProminentWord( "おやつ", "おやた", 179 ),
			new ProminentWord( "猫私", "猫私", 179 ),
		];

		const words = getProminentWordsForInsights( paper, researcher );

		expect( words ).toEqual( expected );
	} );

	it( "returns relevant words from the text alone even when the attributes are available", function() {
		const paper = new Paper( ( "私の甘い猫は愛撫されるのが大好きです。猫はおやつが大好きです。" ).repeat( 100 ), { title: "題名", keyword: "題名", metadescription: "の美しい猫" }  );

		const researcher = new JapaneseResearcher( paper );
		researcher.addResearchData( "morphology", morphologyDataJA );

		const expected = [
			new ProminentWord( "大好き", "大好い", 200 ),
			new ProminentWord( "おやつが", "おやつい", 100 ),
			new ProminentWord( "愛撫", "愛撫", 100 ),
			new ProminentWord( "猫", "猫", 100 ),
			new ProminentWord( "甘い猫", "甘い猫", 100 ),
		];

		const words = getProminentWordsForInsights( paper, researcher );

		expect( words ).toEqual( expected );
	} );


	it( "returns prominent words for texts with more than 300 words, in which the morphology data is not available", function() {
		const paper = new Paper( "私の美しい" + "のおやつが猫".repeat( 180 ), { title: "題名" } );

		const researcher = new JapaneseResearcher( paper );

		const expected = [
			new ProminentWord( "猫", "猫", 180 ),
			new ProminentWord( "おやつ", "おやつ", 179 ),
		];

		const words = getProminentWordsForInsights( paper, researcher );

		expect( words ).toEqual( expected );
	} );
} );

describe( "test for filtering out URLs and email addresses", function() {
	it( "does not include URLs in prominent words", function() {
		const paper = new Paper( "http://blog.example.com/examples ".repeat( 180 ) + "cats ".repeat( 50 ) );

		const researcher = new Researcher( paper );
		researcher.addResearchData( "morphology", morphologyData );

		const words = getProminentWordsForInsights( paper, researcher );
		expect( words ).toEqual( [
			new ProminentWord( "cats", "cat", 50 ),
		] );
	} );

	it( "does not include email addresses in prominent words", function() {
		const paper = new Paper( "example89@something.com ".repeat( 180 ) + "cats ".repeat( 50 ) );

		const researcher = new Researcher( paper );
		researcher.addResearchData( "morphology", morphologyData );

		const words = getProminentWordsForInsights( paper, researcher );
		expect( words ).toEqual( [
			new ProminentWord( "cats", "cat", 50 ),
		] );
	} );

	it( "includes domain names in prominent words", function() {
		const paper = new Paper( "example.com ".repeat( 180 ) + "cats ".repeat( 50 ) );

		const researcher = new Researcher( paper );
		researcher.addResearchData( "morphology", morphologyData );

		const words = getProminentWordsForInsights( paper, researcher );
		expect( words ).toEqual( [
			new ProminentWord( "example.com", "example.com", 180 ),
			new ProminentWord( "cats", "cat", 50 ),
		] );
	} );
} );

describe( "test for getting the text from the HTML tree", function() {
	it( "does not include text from an image's attributes, such as a base64 src", function() {
		const image = "<img alt=\"A dog\" src=\"data:image/png;base64," + "iVBORw0KGgo".repeat( 10000 ) + "\">";
		const paper = new Paper( "<p>" + "cats ".repeat( 50 ) + "</p><p>" + image + "</p>" );

		const researcher = new Researcher( paper );
		researcher.addResearchData( "morphology", morphologyData );

		const start = Date.now();
		const words = getProminentWordsForInsights( paper, researcher );
		expect( Date.now() - start ).toBeLessThan( 1000 );
		expect( words ).toEqual( [
			new ProminentWord( "cats", "cat", 50 ),
		] );
	} );

	it( "does not include text from elements that are filtered out of the tree", function() {
		const paper = new Paper( "<p>" + "cats ".repeat( 50 ) + "</p><pre><code>" + "dogs ".repeat( 50 ) + "</code></pre>" +
			"<blockquote><p>" + "birds ".repeat( 50 ) + "</p></blockquote>" );

		const researcher = new Researcher( paper );
		researcher.addResearchData( "morphology", morphologyData );

		const words = getProminentWordsForInsights( paper, researcher );
		expect( words ).toEqual( [
			new ProminentWord( "cats", "cat", 50 ),
		] );
	} );

	it( "builds the tree when the paper does not have one yet", function() {
		const paper = new Paper( "<p>" + "cats ".repeat( 50 ) + "</p>" );

		const researcher = new Researcher( paper );
		researcher.addResearchData( "morphology", morphologyData );

		expect( paper.getTree() ).toBeNull();
		const words = getProminentWordsForInsights( paper, researcher );
		expect( paper.getTree() ).not.toBeNull();
		expect( words ).toEqual( [
			new ProminentWord( "cats", "cat", 50 ),
		] );
	} );

	it( "reuses the tree when the paper already has one", function() {
		const paper = new Paper( "<p>" + "cats ".repeat( 50 ) + "</p>" );

		const researcher = new Researcher( paper );
		researcher.addResearchData( "morphology", morphologyData );
		buildTree( paper, researcher );
		const tree = paper.getTree();

		getProminentWordsForInsights( paper, researcher );
		expect( paper.getTree() ).toBe( tree );
	} );

	it( "uses the raw text and does not build the tree for Japanese", function() {
		const paper = new Paper( "<p>" + "猫が好きです。".repeat( 10 ) + "</p>", { locale: "ja" } );

		const researcher = new JapaneseResearcher( paper );
		researcher.addResearchData( "morphology", morphologyDataJA );

		getProminentWordsForInsights( paper, researcher );
		expect( paper.getTree() ).toBeNull();
	} );

	it( "does not lose the words between an escaped < and an escaped > in different paragraphs", function() {
		const paper = new Paper( "<p>Prices are &lt; 50 euros.</p>" + "<p>Cats are lovely animals.</p>".repeat( 12 ) +
			"<p>Step one -&gt; step two.</p>" );

		const researcher = new Researcher( paper );
		researcher.addResearchData( "morphology", morphologyData );

		const words = getProminentWordsForInsights( paper, researcher );
		expect( words ).toEqual( expect.arrayContaining( [
			new ProminentWord( "cats", "cat", 12 ),
			new ProminentWord( "lovely", "lovely", 12 ),
			new ProminentWord( "animals", "animal", 12 ),
		] ) );
	} );

	it( "counts Indonesian reduplicated plurals together with the singular", function() {
		const paper = new Paper( "<p>Perpustakaan menyimpan buku-buku tua. Buku-buku itu berharga.</p>" +
			"<p>Petugas membersihkan buku-buku dan memeriksa rak buku. Buku yang rusak diperbaiki.</p>" +
			"<h2>Merawat buku-buku</h2><p>Simpan buku di tempat kering.</p>", { locale: "id_ID" } );

		const researcher = new IndonesianResearcher( paper );
		researcher.addResearchData( "morphology", getMorphologyData( "id" ) );

		const words = getProminentWordsForInsights( paper, researcher );
		expect( words ).toEqual( expect.arrayContaining( [ new ProminentWord( "buku", "buku", 7 ) ] ) );
	} );

	it( "stays fast on a long text with many escaped < and no >", function() {
		const paper = new Paper( "<p>" + "&lt; x. ".repeat( 20000 ) + "</p>" );

		const researcher = new Researcher( paper );
		researcher.addResearchData( "morphology", morphologyData );
		// Build the tree first: only the research itself is timed.
		buildTree( paper, researcher );

		const start = Date.now();
		getProminentWordsForInsights( paper, researcher );
		expect( Date.now() - start ).toBeLessThan( 1000 );
	} );
} );
