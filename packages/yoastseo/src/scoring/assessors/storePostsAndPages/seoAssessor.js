import SEOAssessor from "../seoAssessor.js";
import IntroductionKeywordAssessment from "../../assessments/seo/IntroductionKeywordAssessment.js";
import KeyphraseLengthAssessment from "../../assessments/seo/KeyphraseLengthAssessment.js";
import KeyphraseDensityAssessment from "../../assessments/seo/KeywordDensityAssessment.js";
import MetaDescriptionKeywordAssessment from "../../assessments/seo/MetaDescriptionKeywordAssessment.js";
import MetaDescriptionLengthAssessment from "../../assessments/seo/MetaDescriptionLengthAssessment.js";
import SubheadingsKeywordAssessment from "../../assessments/seo/SubHeadingsKeywordAssessment.js";
import TextCompetingLinksAssessment from "../../assessments/seo/TextCompetingLinksAssessment.js";
import FunctionWordsInKeyphraseAssessment from "../../assessments/seo/FunctionWordsInKeyphraseAssessment.js";
import ImageCountAssessment from "../../assessments/seo/ImageCountAssessment.js";
import ImageAltTagsAssessment from "../../assessments/seo/ImageAltTagsAssessment.js";
import AltTextLengthAssessment from "../../assessments/seo/AltTextLengthAssessment.js";
import DuplicateAltTextAssessment from "../../assessments/seo/DuplicateAltTextAssessment.js";
import RedundantPhraseInAltTextAssessment from "../../assessments/seo/RedundantPhraseInAltTextAssessment.js";
import NonDescriptiveAltTextAssessment from "../../assessments/seo/NonDescriptiveAltTextAssessment.js";
import KeyphraseStuffingInAltTextAssessment from "../../assessments/seo/KeyphraseStuffingInAltTextAssessment.js";
import TextLengthAssessment from "../../assessments/seo/TextLengthAssessment.js";
import OutboundLinksAssessment from "../../assessments/seo/OutboundLinksAssessment.js";
import KeyphraseInSEOTitleAssessment from "../../assessments/seo/KeyphraseInSEOTitleAssessment.js";
import InternalLinksAssessment from "../../assessments/seo/InternalLinksAssessment.js";
import PageTitleWidthAssessment from "../../assessments/seo/PageTitleWidthAssessment.js";
import SlugKeywordAssessment from "../../assessments/seo/UrlKeywordAssessment.js";
import SingleH1Assessment from "../../assessments/seo/SingleH1Assessment.js";
import { createAnchorOpeningTag } from "../../../helpers/index.js";

/**
 * The StorePostsAndPagesSEOAssessor class is used for the SEO analysis for store posts and pages.
 */
export default class StorePostsAndPagesSEOAssessor extends SEOAssessor {
	/**
	 * Creates a new StorePostsAndPagesSEOAssessor instance.
	 * @param {Researcher}	researcher	The researcher to use.
	 * @param {Object}		[options]	The assessor options.
	 */
	constructor( researcher, options ) {
		super( researcher, options );
		this.type = "storePostsAndPagesSEOAssessor";

		this._assessments = [
			new IntroductionKeywordAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify8" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify9" ),
			} ),
			new KeyphraseLengthAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify10" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify11" ),
			} ),
			new KeyphraseDensityAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify12" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify13" ),
			} ),
			new MetaDescriptionKeywordAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify14" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify15" ),
			} ),
			new MetaDescriptionLengthAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify46" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify47" ),
			} ),
			new SubheadingsKeywordAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify16" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify17" ),
			} ),
			new TextCompetingLinksAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify18" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify19" ),
			} ),
			new ImageCountAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify20" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify21" ),
			} ),
			// This assessment builds the anchor tag itself, so it takes plain URLs.
			new ImageAltTagsAssessment( {
				urlTitle: "https://yoa.st/shopify40",
				urlCallToAction: "https://yoa.st/shopify41",
			} ),
			new AltTextLengthAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify-alt-text-length" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify-alt-text-length-cta" ),
			} ),
			new DuplicateAltTextAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify-duplicate-alt-text" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify-duplicate-alt-text-cta" ),
			} ),
			new RedundantPhraseInAltTextAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify-redundant-phrase-in-alt-text" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify-redundant-phrase-in-alt-text-cta" ),
			} ),
			new NonDescriptiveAltTextAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify-non-descriptive-alt-text" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify-non-descriptive-alt-text-cta" ),
			} ),
			new KeyphraseStuffingInAltTextAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify-alt-text-keyphrase-stuffing" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify-alt-text-keyphrase-stuffing-cta" ),
			} ),
			new TextLengthAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify58" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify59" ),
			} ),
			new OutboundLinksAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify62" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify63" ),
			} ),
			new KeyphraseInSEOTitleAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify24" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify25" ),
			} ),
			new InternalLinksAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify60" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify61" ),
			} ),
			new PageTitleWidthAssessment( {
				scores: {
					widthTooShort: 9,
				},
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify52" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify53" ),
			}, true ),
			new SlugKeywordAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify26" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify27" ),
			} ),
			new FunctionWordsInKeyphraseAssessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify50" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify51" ),
			} ),
			new SingleH1Assessment( {
				urlTitle: createAnchorOpeningTag( "https://yoa.st/shopify54" ),
				urlCallToAction: createAnchorOpeningTag( "https://yoa.st/shopify55" ),
			} ),
		];
	}
}
