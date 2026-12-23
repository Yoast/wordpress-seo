/**
 * Returns the recommended replacement variables for a given post type.
 *
 * This is a client-side mirror of WPSEO_Admin_Recommended_Replace_Vars in PHP.
 * The map is static — no server round-trip is needed.
 *
 * @param {string} postType The post type slug.
 *
 * @returns {string[]} The recommended replacement variable names.
 */

const RECOMMENDED_REPLACE_VARS = {
	page:                     [ "sitename", "title", "sep", "primary_category" ],
	post:                     [ "sitename", "title", "sep", "primary_category" ],
	homepage:                 [ "sitename", "sitedesc", "sep" ],
	author_archive:           [ "sitename", "title", "sep", "page" ],
	date_archive:             [ "sitename", "sep", "date", "page" ],
	search:                   [ "sitename", "searchphrase", "sep", "page" ],
	404:                      [ "sitename", "sep" ],
};

/** Fallback for custom post types not listed above. */
const DEFAULT_RECOMMENDED = [ "sitename", "title", "sep" ];

export default function getRecommendedReplaceVars( postType ) {
	return RECOMMENDED_REPLACE_VARS[ postType ] ?? DEFAULT_RECOMMENDED;
}
