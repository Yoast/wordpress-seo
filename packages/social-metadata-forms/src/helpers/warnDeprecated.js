const warned = new Set();

/**
 * Logs a console warning that an export is deprecated, once per export.
 *
 * The warning is not stripped from production builds on purpose: the plugin ships a production build, and that is
 * where third-party code reaches these exports through the `window.yoast.socialMetadataForms` global.
 *
 * @param {string} name The name of the deprecated export.
 *
 * @returns {void}
 */
export function warnDeprecated( name ) {
	if ( warned.has( name ) ) {
		return;
	}
	warned.add( name );
	console.warn( `[@yoast/social-metadata-forms] ${ name } is deprecated. Do not use in new code.` );
}
