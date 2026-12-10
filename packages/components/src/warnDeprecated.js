const warned = new Set();

/**
 * Logs a console warning that a component is deprecated, once per component.
 *
 * The warning is not stripped from production builds on purpose: the plugin ships a production build, and that is
 * where third-party code reaches these components through the `window.yoast.componentsNew` global.
 *
 * @param {string} name                                    The name of the deprecated component.
 * @param {string} [alternative="Do not use in new code."] What to use instead.
 *
 * @returns {void}
 */
export function warnDeprecated( name, alternative = "Do not use in new code." ) {
	if ( warned.has( name ) ) {
		return;
	}
	warned.add( name );
	console.warn( `[@yoast/components] ${ name } is deprecated. ${ alternative }` );
}
