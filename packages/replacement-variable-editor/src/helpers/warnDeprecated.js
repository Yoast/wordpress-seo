const warned = new Set();

/**
 * Logs a console warning that a component is deprecated, once per component.
 *
 * The warning is not stripped from production builds on purpose: the plugin ships a production build, and that is
 * where third-party code reaches these components through the `window.yoast.replacementVariableEditor` global.
 *
 * @param {string} name The name of the deprecated component.
 *
 * @returns {void}
 */
export function warnDeprecated( name ) {
	if ( warned.has( name ) ) {
		return;
	}
	warned.add( name );
	console.warn( `[@yoast/replacement-variable-editor] ${ name } is deprecated. Do not use in new code.` );
}
