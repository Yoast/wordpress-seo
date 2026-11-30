/* eslint-disable complexity */
import getResults from "../getAssessorResults";
import Paper from "../../../src/values/Paper";
import KeyphraseDistributionAssessment from "../../../src/scoring/assessments/seo/KeyphraseDistributionAssessment";
import keyphraseDistribution from "../../../src/languageProcessing/researches/keyphraseDistribution";

/**
 * Checks which assessment are available for an SEO assessor, given a certain Paper.
 * @param {Assessor} assessor The SEO assessor.
 * @param {boolean} isECommerceAssessor Whether this assessor is used for eCommerce (products, store blogs, collections, taxonomies).
 * @returns {void}
 */
export function checkAssessmentAvailability( assessor, isECommerceAssessor = false ) {
	/**
	 * Finds all assessments that have valid results for a given Paper.
	 * @param {Paper} paper The paper.
	 * @returns {string[]} The assessments with valid results.
	 */
	function assess( paper ) {
		assessor.assess( paper );
		return getResults( assessor.getValidResults() );
	}

	// Let's define a few variables to determine the type of the assessor.
	const isStoreBlog = assessor.type.startsWith( "storeBlog" );
	const isCollection = assessor.type.startsWith( "collection" );
	const isProduct = assessor.type.startsWith( "product" );
	const isTaxonomy = assessor.type.startsWith( "taxonomy" );

	// Add the Keyphrase distribution assessment to the assessor, which is available for all assessors (except store blogs) in Shopify.
	if ( ! isStoreBlog ) {
		assessor._researcher.addResearch( "keyphraseDistribution", keyphraseDistribution );
		assessor.addAssessment( "keyphraseDistribution", new KeyphraseDistributionAssessment( {
			urlTitle: ( isProduct || isECommerceAssessor ) ? "https://yoa.st/shopify30" : "https://yoa.st/33q",
			urlCallToAction: ( isProduct || isECommerceAssessor ) ? "https://yoa.st/shopify31" : "https://yoa.st/33u",
		} ) );
	}

	// defaultAssessments - Assessments that are available in (almost) all assessors, as they don't require any specific attributes on the Paper.
	let defaultAssessments = [ "introductionKeyword", "singleH1", "keyphraseDistribution", "keyphraseInSEOTitle", "keyphraseLength", "metaDescriptionKeyword",
		"metaDescriptionLength", "slugKeyword", "titleWidth", "subheadingsKeyword", "keyphraseDensity", "textLength" ];
	if ( isStoreBlog ) {
		/*
		Remove the following assessments as they are not available for store blogs:
		- introductionKeyword
		- singleH1
		- keyphraseDistribution
		- subheadingsKeyword
		- keyphraseDensity
		- textLength
		 */
		defaultAssessments = defaultAssessments.slice( 3, -3 );
	}

	if ( isTaxonomy || isCollection ) {
		// Remove subheadingsKeyword from default assessments for taxonomies and collections.
		defaultAssessments = defaultAssessments.filter( assessment => assessment !== "subheadingsKeyword" );
	}

	let extraDefaultAssessments = [ "images", "imageAltTags", "externalLinks", "internalLinks", "textCompetingLinks" ];
	if ( isCollection || isStoreBlog || isTaxonomy ) {
		extraDefaultAssessments = [];
	}
	if ( isProduct ) {
		extraDefaultAssessments = [ "images" ];
	}

	defaultAssessments = [ ...defaultAssessments, ...extraDefaultAssessments ];

	// Now, let's run those tests!

	it( "runs assessments without any specific requirements", function() {
		const paper = new Paper( "" );
		const assessments = assess( paper );

		expect( assessments.sort() ).toEqual( defaultAssessments.sort() );
	} );

	it( "additionally runs singleH1assessment if the text contains two H1s", function() {
		const paper = new Paper( "<h1>First title</h1><h1>Second title</h1>" );
		const assessments = assess( paper );

		// const expected = isStoreBlog ? defaultAssessments : defaultAssessments.concat( "singleH1" );
		// expect( assessments.sort() ).toEqual( expected.sort() );
		expect( assessments.sort() ).toEqual( defaultAssessments.sort() );
	} );

	it( "additionally runs assessments that only require a keyword that contains function words only", function() {
		const paper = new Paper( "", { keyword: "a" } );
		const assessments = assess( paper );

		expect( assessments.sort() ).toEqual( defaultAssessments.concat( "functionWordsInKeyphrase" ).sort() );
	} );

	it( "additionally runs assessments that require a long enough text and a keyword and a synonym", function() {
		const text = "a ".repeat( 200 );
		const paper = new Paper( text, { keyword: "keyword", synonyms: "synonym" } );
		const assessments = assess( paper );

		expect( assessments.sort() ).toEqual( defaultAssessments.sort() );
	} );

	// These specifications will additionally trigger the largest keyword distance assessment.
	it( "additionally runs assessments that require a long enough text and two keyword occurrences", function() {
		const paper = new Paper( "This is a keyword and a keyword. Lorem ipsum dolor sit amet, vim illum aeque" +
			" constituam at. Id latine tritani alterum pro. Ei quod stet affert sed. Usu putent fabellas suavitate id." +
			" Quo ut stet recusabo torquatos. Eum ridens possim expetenda te. Ex per putant comprehensam. At vel utinam" +
			" cotidieque, at erat brute eum, velit percipit ius et. Has vidit accusata deterruisset ea, quod facete te" +
			" vis. Vix ei duis dolor, id eum sonet fabulas. Id vix imperdiet efficiantur. Percipit probatus pertinax te" +
			" sit. Putant intellegebat eu sit. Vix reque tation prompta id, ea quo labore viderer definiebas." +
			" Oratio vocibus offendit an mei, est esse pericula liberavisse. Lorem ipsum dolor sit amet, vim illum aeque" +
			" constituam at. Id latine tritani alterum pro. Ei quod stet affert sed. Usu putent fabellas suavitate id." +
			" Quo ut stet recusabo torquatos. Eum ridens possim expetenda te. Ex per putant comprehensam. At vel utinam" +
			" cotidieque, at erat brute eum, velit percipit ius et. Has vidit accusata deterruisset ea, quod facete te" +
			" vis. Vix ei duis dolor, id eum sonet fabulas. Id vix imperdiet efficiantur. Percipit probatus pertinax te" +
			" sit. Putant intellegebat eu sit. Vix reque tation prompta id, ea quo labore viderer definiebas." +
			" Oratio vocibus offendit an mei, est esse pericula liberavisse.", { keyword: "keyword" } );
		const assessments = assess( paper );

		// const keyphraseAssessments = isECommerceAssessor ? [ "keyphraseDistribution", "keyphraseDensity" ] : [ "keyphraseDensity" ];
		// const expected = isStoreBlog ? defaultAssessments : [ ...defaultAssessments, ...keyphraseAssessments ];
		expect( assessments.sort() ).toEqual( defaultAssessments.sort() );
	} );

	it( "additionally runs assessments that require a long enough text and one keyword occurrence and one synonym occurrence", function() {
		const paper = new Paper( "This is a keyword. Lorem ipsum dolor sit amet, vim illum aeque" +
			" constituam at. Id latine tritani alterum pro. Ei quod stet affert sed. Usu putent fabellas suavitate id." +
			" Quo ut stet recusabo torquatos. Eum ridens possim expetenda te. Ex per putant comprehensam. At vel utinam" +
			" cotidieque, at erat brute eum, velit percipit ius et. Has vidit accusata deterruisset ea, quod facete te" +
			" vis. Vix ei duis dolor, id eum sonet fabulas. Id vix imperdiet efficiantur. Percipit probatus pertinax te" +
			" sit. Putant intellegebat eu sit. Vix reque tation prompta id, ea quo labore viderer definiebas." +
			" Oratio vocibus offendit an mei, est esse pericula liberavisse. Lorem ipsum dolor sit amet, vim illum aeque" +
			" constituam at. Id latine tritani alterum pro. Ei quod stet affert sed. Usu putent fabellas suavitate id." +
			" Quo ut stet recusabo torquatos. Eum ridens possim expetenda te. Ex per putant comprehensam. At vel utinam" +
			" cotidieque, at erat brute eum, velit percipit ius et. Has vidit accusata deterruisset ea, quod facete te" +
			" vis. Vix ei duis dolor, id eum sonet fabulas. Id vix imperdiet efficiantur. Percipit probatus pertinax te" +
			" sit. Putant intellegebat eu sit. Vix reque tation prompta id, ea quo labore viderer definiebas synonym." +
			" Oratio vocibus offendit an mei, est esse pericula liberavisse.", { keyword: "keyword", synonyms: "synonym" } );
		const assessments = assess( paper );

		expect( assessments.sort() ).toEqual( defaultAssessments.sort() );
	} );
}

/**
 * Checks the config overrides for a given SEO assessor.
 * @param {Assessor} assessor The SEO assessor.
 * @returns {void}
 */
export function checkConfigOverrides( assessor ) {
	test( "MetaDescriptionLengthAssessment", () => {
		const assessment = assessor.getAssessment( "metaDescriptionLength" );

		expect( assessment ).toBeDefined();
		expect( assessment._config ).toBeDefined();
		expect( assessment._config.scores ).toBeDefined();
		expect( assessment._config.scores.tooLong ).toBe( 3 );
		expect( assessment._config.scores.tooShort ).toBe( 3 );
	} );

	test( "TextLengthAssessment", () => {
		const assessment = assessor.getAssessment( "textLength" );

		expect( assessment ).toBeDefined();
		expect( assessment._config ).toBeDefined();
		expect( assessment._config.recommendedMinimum ).toBe( 900 );
		expect( assessment._config.slightlyBelowMinimum ).toBe( 400 );
		expect( assessment._config.belowMinimum ).toBe( 300 );
		expect( assessment._config.scores ).toBeDefined();
		expect( assessment._config.scores.belowMinimum ).toBe( -20 );
		expect( assessment._config.scores.farBelowMinimum ).toBe( -20 );
		expect( assessment._config.cornerstoneContent ).toBeDefined();
		expect( assessment._config.cornerstoneContent ).toBeTruthy();
	} );

	test( "OutboundLinksAssessment", () => {
		const assessment = assessor.getAssessment( "externalLinks" );

		expect( assessment ).toBeDefined();
		expect( assessment._config ).toBeDefined();
		expect( assessment._config.scores ).toBeDefined();
		expect( assessment._config.scores.noLinks ).toBe( 3 );
	} );

	test( "PageTitleWidthAssessment", () => {
		const assessment = assessor.getAssessment( "titleWidth" );

		expect( assessment ).toBeDefined();
		expect( assessment._config ).toBeDefined();
		expect( assessment._config.scores ).toBeDefined();
		expect( assessment._config.scores.widthTooShort ).toBe( 9 );
	} );

	test( "SlugKeywordAssessment", () => {
		const assessment = assessor.getAssessment( "slugKeyword" );

		expect( assessment ).toBeDefined();
		expect( assessment._config ).toBeDefined();
		expect( assessment._config.scores ).toBeDefined();
		expect( assessment._config.scores.okay ).toBe( 3 );
	} );
}

/**
 * Checks the URLs for a given SEO assessor.
 * @param {Assessor} assessor The SEO assessor.
 * @param {boolean} isECommerceAssessor Whether this assessor is used for products.
 * @returns {void}
 */
export function checkUrls( assessor, isECommerceAssessor = false ) {
	/**
	 * Checks the URLs for a given assessment.
	 * @param {Assessment} assessment The assessment.
	 * @param {string} urlTitle The URL of the assessment title.
	 * @param {string} urlCallToAction The URL of the call-to-action.
	 * @returns {void}
	 */
	function checkAssessmentUrls( assessment, urlTitle, urlCallToAction ) {
		if ( assessment ) {
			expect( assessment._config ).toBeDefined();
			expect( assessment._config.urlTitle ).toBe( `<a href='${urlTitle}' target='_blank'>` );
			expect( assessment._config.urlCallToAction ).toBe( `<a href='${urlCallToAction}' target='_blank'>` );
		}
	}

	const isTaxonomy = assessor.type.startsWith( "taxonomy" );

	test( "IntroductionKeywordAssessment", () => {
		const assessment = assessor.getAssessment( "introductionKeyword" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify8" : "https://yoa.st/33e";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify9" : "https://yoa.st/33f";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "KeyphraseLengthAssessment", () => {
		const assessment = assessor.getAssessment( "keyphraseLength" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify10" : "https://yoa.st/33i";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify11" : "https://yoa.st/33j";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "keyphraseDensityAssessment", () => {
		const assessment = assessor.getAssessment( "keyphraseDensity" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify12" : "https://yoa.st/33v";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify13" : "https://yoa.st/33w";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "MetaDescriptionKeywordAssessment", () => {
		const assessment = assessor.getAssessment( "metaDescriptionKeyword" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify14" : "https://yoa.st/33k";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify15" : "https://yoa.st/33l";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "MetaDescriptionLengthAssessment", () => {
		const assessment = assessor.getAssessment( "metaDescriptionLength" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify46" : "https://yoa.st/34d";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify47" : "https://yoa.st/34e";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "SubheadingsKeyword", () => {
		const assessment = assessor.getAssessment( "subheadingsKeyword" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify16" : "https://yoa.st/33m";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify17" : "https://yoa.st/33n";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "TextCompetingLinksAssessment", () => {
		const assessment = assessor.getAssessment( "textCompetingLinks" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify18" : "https://yoa.st/34l";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify19" : "https://yoa.st/34m";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "TextLengthAssessment", () => {
		const assessment = assessor.getAssessment( "textLength" );
		let urlTitle;
		if ( isECommerceAssessor ) {
			urlTitle = "https://yoa.st/shopify58";
		} else {
			urlTitle = isTaxonomy ? "https://yoa.st/34j" : "https://yoa.st/34n";
		}
		let urlCallToAction;
		if ( isECommerceAssessor ) {
			urlCallToAction = "https://yoa.st/shopify59";
		} else {
			urlCallToAction = isTaxonomy ? "https://yoa.st/34k" : "https://yoa.st/34o";
		}

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "KeyphraseInSEOTitleAssessment", () => {
		const assessment = assessor.getAssessment( "keyphraseInSEOTitle" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify24" : "https://yoa.st/33g";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify25" : "https://yoa.st/33h";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "PageTitleWidthAssessment", () => {
		const assessment = assessor.getAssessment( "titleWidth" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify52" : "https://yoa.st/34h";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify53" : "https://yoa.st/34i";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "SlugKeywordAssessment", () => {
		const assessment = assessor.getAssessment( "slugKeyword" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify26" : "https://yoa.st/33o";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify27" : "https://yoa.st/33p";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "FunctionWordsInKeyphrase", () => {
		const assessment = assessor.getAssessment( "functionWordsInKeyphrase" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify50" : "https://yoa.st/functionwordskeyphrase-1";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify51" : "https://yoa.st/functionwordskeyphrase-2";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "SingleH1Assessment", () => {
		const assessment = assessor.getAssessment( "singleH1" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify54" : "https://yoa.st/3a6";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify55" : "https://yoa.st/3a7";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "ImageCount", () => {
		const assessment = assessor.getAssessment( "images" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify20" : "https://yoa.st/4f4";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify21" : "https://yoa.st/4f5";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "ImageAltTags", () => {
		const assessment = assessor.getAssessment( "imageAltTags" );

		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify40" : "https://yoa.st/33c";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify41" : "https://yoa.st/33d";

		// This assessment builds the anchor tag itself, so its config holds plain URLs.
		if ( assessment ) {
			expect( assessment._config.urlTitle ).toBe( urlTitle );
			expect( assessment._config.urlCallToAction ).toBe( urlCallToAction );
		}
	} );

	test( "DuplicateAltText", () => {
		const assessment = assessor.getAssessment( "duplicateAltText" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify-duplicate-alt-text" : "https://yoa.st/duplicate-alt-text";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify-duplicate-alt-text-cta" : "https://yoa.st/duplicate-alt-text-cta";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "AltTextLength", () => {
		const assessment = assessor.getAssessment( "altTextLength" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify-alt-text-length" : "https://yoa.st/alt-text-length";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify-alt-text-length-cta" : "https://yoa.st/alt-text-length-cta";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "RedundantPhraseInAltText", () => {
		const assessment = assessor.getAssessment( "redundantPhraseInAltText" );
		const urlTitle = isECommerceAssessor
			? "https://yoa.st/shopify-redundant-phrase-in-alt-text" : "https://yoa.st/redundant-phrase-in-alt-text";
		const urlCallToAction = isECommerceAssessor
			? "https://yoa.st/shopify-redundant-phrase-in-alt-text-cta" : "https://yoa.st/redundant-phrase-in-alt-text-cta";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "NonDescriptiveAltText", () => {
		const assessment = assessor.getAssessment( "nonDescriptiveAltText" );
		const urlTitle = isECommerceAssessor
			? "https://yoa.st/shopify-non-descriptive-alt-text" : "https://yoa.st/non-descriptive-alt-text";
		const urlCallToAction = isECommerceAssessor
			? "https://yoa.st/shopify-non-descriptive-alt-text-cta" : "https://yoa.st/non-descriptive-alt-text-cta";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "KeyphraseStuffingInAltText", () => {
		const assessment = assessor.getAssessment( "keyphraseStuffingInAltText" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify-alt-text-keyphrase-stuffing" : "https://yoa.st/alt-text-keyphrase-stuffing";
		const urlCallToAction = isECommerceAssessor
			? "https://yoa.st/shopify-alt-text-keyphrase-stuffing-cta"
			: "https://yoa.st/alt-text-keyphrase-stuffing-cta";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "KeyphraseDistribution", () => {
		const assessment = assessor.getAssessment( "keyphraseDistribution" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify30" : "https://yoa.st/33q";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify31" : "https://yoa.st/33u";
		// Only test this for product assessors, as the product specific/premium assessments have different URLs: they are not transformed into anchor opening tags.
		if ( assessment ) {
			expect( assessment._config ).toBeDefined();
			expect( assessment._config.urlTitle ).toBe( urlTitle );
			expect( assessment._config.urlCallToAction ).toBe( urlCallToAction );
		}
	} );

	test( "OutboundLinks", () => {
		const assessment = assessor.getAssessment( "externalLinks" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify62" : "https://yoa.st/34f";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify63" : "https://yoa.st/34g";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );

	test( "InternalLinksAssessment", () => {
		const assessment = assessor.getAssessment( "internalLinks" );
		const urlTitle = isECommerceAssessor ? "https://yoa.st/shopify60" : "https://yoa.st/33z";
		const urlCallToAction = isECommerceAssessor ? "https://yoa.st/shopify61" : "https://yoa.st/34a";

		checkAssessmentUrls( assessment, urlTitle, urlCallToAction );
	} );
}
