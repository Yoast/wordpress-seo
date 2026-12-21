"use strict";

const path = require( "path" );
const webpack = require( "webpack" );
const HtmlWebpackPlugin = require( "html-webpack-plugin" );
const CaseSensitivePathsPlugin = require( "case-sensitive-paths-webpack-plugin" );
const TerserPlugin = require( "terser-webpack-plugin" );
const MiniCssExtractPlugin = require( "mini-css-extract-plugin" );
const CssMinimizerPlugin = require( "css-minimizer-webpack-plugin" );
const InterpolateHtmlPlugin = require( "react-dev-utils/InterpolateHtmlPlugin" );
const ModuleNotFoundPlugin = require( "react-dev-utils/ModuleNotFoundPlugin" );
const paths = require( "./paths" );
const getClientEnvironment = require( "./env" );

/**
 * Creates the webpack configuration for the development server or the production build.
 *
 * @param {string} webpackEnv Either "development" or "production".
 *
 * @returns {Object} The webpack configuration.
 */
module.exports = function( webpackEnv ) {
	const isEnvProduction = webpackEnv === "production";

	// Webpack needs a trailing slash in `publicPath`; `%PUBLIC_URL%` in index.html has none.
	const publicPath = isEnvProduction ? paths.servedPath : "/";
	const env = getClientEnvironment( publicPath.slice( 0, -1 ) );

	return {
		mode: isEnvProduction ? "production" : "development",
		bail: isEnvProduction,
		devtool: isEnvProduction ? false : "cheap-module-source-map",
		entry: paths.appIndexJs,
		output: {
			path: paths.appBuild,
			filename: isEnvProduction ? "static/js/[name].[contenthash:8].js" : "static/js/[name].js",
			chunkFilename: isEnvProduction ? "static/js/[name].[contenthash:8].chunk.js" : "static/js/[name].chunk.js",
			assetModuleFilename: "static/media/[name].[hash:8][ext]",
			publicPath,
		},
		optimization: {
			minimize: isEnvProduction,
			minimizer: [ new TerserPlugin(), new CssMinimizerPlugin() ],
			splitChunks: { chunks: "all" },
		},
		resolve: {
			extensions: [ ".js", ".mjs", ".cjs", ".jsx", ".json" ],
			alias: {
				// This prevents multiple instances of i18n.
				"@wordpress/i18n": paths.wpI18n,
				yoastsrc: paths.yoastSrc,
				yoastspec: paths.yoastSpec,
			},
			// Webpack 5 no longer polyfills Node modules. These are imported by dependencies but not used in the browser.
			fallback: {
				fs: false,
				module: false,
				net: false,
				tls: false,
				// eslint-disable-next-line camelcase
				child_process: false,
			},
		},
		module: {
			strictExportPresence: true,
			rules: [
				{
					oneOf: [
						// The full-text test papers import their HTML as a plain string.
						{
							test: /\.html$/,
							exclude: paths.appHtml,
							type: "asset/source",
						},
						{
							test: /\.worker\.js$/,
							use: {
								loader: require.resolve( "worker-loader" ),
								// Keep `require( "./analysis.worker" )` returning the worker constructor.
								options: { esModule: false },
							},
						},
						// Process application JS and the Yoast packages with Babel.
						{
							test: /\.(js|mjs|jsx)$/,
							include: [
								paths.appSrc,
								paths.yoastSrc,
								paths.yoastPackages,
								paths.yoastNodeModules,
							],
							loader: require.resolve( "babel-loader" ),
							options: {
								customize: require.resolve( "babel-preset-react-app/webpack-overrides" ),
								// The app's babel config doesn't apply to the Yoast packages, so the React preset is set here.
								presets: [ "@babel/react" ],
								cacheDirectory: true,
								cacheCompression: false,
								compact: isEnvProduction,
							},
						},
						// Process any JS outside of the app with Babel: only the standard ES features.
						{
							test: /\.(js|mjs)$/,
							exclude: /@babel(?:\/|\\{1,2})runtime/,
							loader: require.resolve( "babel-loader" ),
							options: {
								babelrc: false,
								configFile: path.resolve( __dirname, "../babel.config.js" ),
								compact: false,
								presets: [
									[ require.resolve( "babel-preset-react-app/dependencies" ), { helpers: true } ],
								],
								cacheDirectory: true,
								cacheCompression: false,
							},
						},
						{
							test: /\.css$/,
							use: [
								isEnvProduction ? MiniCssExtractPlugin.loader : require.resolve( "style-loader" ),
								require.resolve( "css-loader" ),
							],
							// Don't consider CSS imports dead code even if the containing package claims to have no side effects.
							sideEffects: true,
						},
						// Images and fonts, for example from the CSS of the Yoast components.
						{
							test: /\.(png|jpe?g|gif|bmp|webp|svg|woff2?|eot|ttf|otf)$/,
							type: "asset/resource",
						},
					],
				},
			],
		},
		plugins: [
			new HtmlWebpackPlugin( {
				inject: true,
				template: paths.appHtml,
			} ),
			// Makes `%PUBLIC_URL%` and the REACT_APP_* environment variables available in index.html.
			new InterpolateHtmlPlugin( HtmlWebpackPlugin, env.raw ),
			new ModuleNotFoundPlugin( paths.appPath ),
			new webpack.DefinePlugin( env.stringified ),
			! isEnvProduction && new CaseSensitivePathsPlugin(),
			isEnvProduction && new MiniCssExtractPlugin( {
				filename: "static/css/[name].[contenthash:8].css",
				chunkFilename: "static/css/[name].[contenthash:8].chunk.css",
			} ),
		].filter( Boolean ),
		// The bundle is big because it contains the whole analysis; size hints are not useful for this testing tool.
		performance: false,
	};
};
