"use strict";

// Do this as the first thing so that any code reading it knows the right env.
process.env.BABEL_ENV = "development";
process.env.NODE_ENV = "development";

// Makes the script crash on unhandled rejections instead of silently ignoring them.
process.on( "unhandledRejection", err => {
	throw err;
} );

// Ensure environment variables are read.
require( "../config/env" );

const webpack = require( "webpack" );
const WebpackDevServer = require( "webpack-dev-server" );
const chalk = require( "react-dev-utils/chalk" );
const checkRequiredFiles = require( "react-dev-utils/checkRequiredFiles" );
const { choosePort } = require( "react-dev-utils/WebpackDevServerUtils" );
const paths = require( "../config/paths" );
const configFactory = require( "../config/webpack.config" );
const createDevServerConfig = require( "../config/webpackDevServer.config" );

// Warn and crash if required files are missing.
if ( ! checkRequiredFiles( [ paths.appHtml, paths.appIndexJs ] ) ) {
	process.exit( 1 );
}

const DEFAULT_PORT = parseInt( process.env.PORT, 10 ) || 3000;
const HOST = process.env.HOST || "0.0.0.0";

// `choosePort()` resolves to the next free port, or to null when the user declines another port.
choosePort( HOST, DEFAULT_PORT )
	.then( async port => {
		// eslint-disable-next-line eqeqeq,no-eq-null
		if ( port == null ) {
			return;
		}
		const compiler = webpack( configFactory( "development" ) );
		const devServer = new WebpackDevServer( createDevServerConfig( HOST, port ), compiler );

		[ "SIGINT", "SIGTERM" ].forEach( signal => {
			process.on( signal, async () => {
				await devServer.stop();
				process.exit();
			} );
		} );

		console.log( chalk.cyan( "Starting the development server...\n" ) );
		await devServer.start();
		console.log( chalk.green( `The content analysis app runs at http://localhost:${ port }/` ) );
	} )
	.catch( err => {
		if ( err && err.message ) {
			console.log( err.message );
		}
		process.exit( 1 );
	} );
