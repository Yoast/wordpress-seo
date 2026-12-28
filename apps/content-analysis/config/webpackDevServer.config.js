"use strict";

const paths = require( "./paths" );

/**
 * Creates the webpack-dev-server configuration.
 *
 * @param {string} host The host to bind to.
 * @param {number} port The port to listen on.
 *
 * @returns {Object} The webpack-dev-server configuration.
 */
module.exports = function( host, port ) {
	return {
		host,
		port,
		server: process.env.HTTPS === "true" ? "https" : "http",
		// Serve the files in `public`, such as the favicon and the manifest. The build script copies them into `build`.
		"static": {
			directory: paths.appPublic,
			watch: true,
		},
		compress: true,
		hot: true,
		client: {
			logging: "none",
			overlay: { errors: true, warnings: false },
		},
		historyApiFallback: {
			// Paths with dots should still use the history fallback.
			disableDotRule: true,
		},
	};
};
