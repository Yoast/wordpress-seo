/* eslint-disable camelcase */
const RECOMMENDED_REPLACE_VARS = {
	page: [ "sitename", "title", "sep", "primary_category" ],
	post: [ "sitename", "title", "sep", "primary_category" ],
	homepage: [ "sitename", "sitedesc", "sep" ],
	author_archive: [ "sitename", "title", "sep", "page" ],
	date_archive: [ "sitename", "sep", "date", "page" ],
	search: [ "sitename", "searchphrase", "sep", "page" ],
	404: [ "sitename", "sep" ],
};
/* eslint-enable camelcase */

/** Fallback for custom post types not listed above. */
const DEFAULT_RECOMMENDED = [ "sitename", "title", "sep" ];

/**
 * Returns the recommended replacement variables for a given post type.
 *
 * @param {string} postType The post type slug.
 *
 * @returns {string[]} The recommended replacement variable names.
 */
export default function getRecommendedReplaceVars( postType ) {
	return RECOMMENDED_REPLACE_VARS[ postType ] ?? DEFAULT_RECOMMENDED;
}
