import { combineReducers, registerStore } from "@wordpress/data";
import { actions, reducers, selectors } from "@yoast/externals/redux";
import { get, pickBy } from "lodash";
import * as controls from "../redux/controls";

/**
 * Populates the store.
 *
 * @param {Object} store The store to populate.
 *
 * @returns {void}
 */
const populateStore = store => {
	store.dispatch(
		actions.setSettings( {
			socialPreviews: {
				sitewideImage: window.wpseoScriptData.sitewideSocialImage,
				siteName: window.wpseoScriptData.metabox.site_name,
				contentImage: window.wpseoScriptData.metabox.first_content_image,
				twitterCardType: window.wpseoScriptData.metabox.twitterCardType,
			},
			snippetEditor: {
				baseUrl: window.wpseoScriptData.metabox.base_url,
				date: window.wpseoScriptData.metabox.metaDescriptionDate,
				recommendedReplacementVariables: window.wpseoScriptData.analysis.plugins.replaceVars.recommended_replace_vars,
				siteIconUrl: window.wpseoScriptData.metabox.siteIconUrl,
			},
		} )
	);

	store.dispatch( actions.setSEMrushChangeCountry( window.wpseoScriptData.metabox.countryCode ) );
	store.dispatch( actions.setSEMrushLoginStatus( window.wpseoScriptData.metabox.SEMrushLoginStatus ) );
	store.dispatch( actions.setWincherLoginStatus( window.wpseoScriptData.metabox.wincherLoginStatus, false ) );
	store.dispatch( actions.setWincherWebsiteId( window.wpseoScriptData.metabox.wincherWebsiteId ) );
	store.dispatch( actions.setWincherAutomaticKeyphaseTracking( window.wpseoScriptData.metabox.wincherAutoAddKeyphrases ) );

	store.dispatch( actions.setDismissedAlerts( get( window, "wpseoScriptData.dismissedAlerts", {} ) ) );
	store.dispatch( actions.setCurrentPromotions( get( window, "wpseoScriptData.currentPromotions", [] ) ) );
	store.dispatch( actions.setIsPremium( Boolean( get( window, "wpseoScriptData.metabox.isPremium", false ) ) ) );
	store.dispatch( actions.setPostId( Number( get( window, "wpseoScriptData.postId", null ) ) ) );

	store.dispatch( actions.setAdminUrl( get( window, "wpseoScriptData.adminUrl", "" ) ) );
	store.dispatch( actions.setLinkParams( get( window, "wpseoScriptData.linkParams", {} ) ) );
	store.dispatch( actions.setPluginUrl( get( window, "wpseoScriptData.pluginUrl", "" ) ) );
	store.dispatch( actions.setWistiaEmbedPermissionValue( get( window, "wpseoScriptData.wistiaEmbedPermission", false ) === "1" ) );
	store.dispatch( actions.loadSnippetEditorData(
		{
			// The post scraper will update the data later. This prevents throwing errors for missing data in the meantime.
			data: { title: "", description: "", slug: "" },
			templates: {
				title: get( window, "wpseoScriptData.metabox.title_template", "" ),
				description: get( window, "wpseoScriptData.metabox.metadesc_template", "" ),
			},
		}
	) );
};

/**
 * Registers the Yoast SEO editor store without populating it with data.
 *
 * Use this when the store must be available but post-specific script data
 * (`window.wpseoScriptData`) is not present, e.g. in the site editor.
 *
 * @returns {object} The registered store.
 */
export function registerEditorStore() {
	return registerStore( "yoast-seo/editor", {
		reducer: combineReducers( reducers ),
		selectors,
		actions: pickBy( actions, x => typeof x === "function" ),
		controls,
	} );
}

/**
 * Initializes the Yoast SEO editor store and populates it with post-specific data.
 *
 * @returns {object} The Yoast SEO editor store.
 */
export default function initEditorStore() {
	const store = registerEditorStore();

	populateStore( store );

	return store;
}
