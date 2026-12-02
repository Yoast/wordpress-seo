module.exports = {
	preset: "@yoast/jest-preset",
	setupFilesAfterEnv: [ "<rootDir>/tests/setupTests.js" ],
	testPathIgnorePatterns: [
		"/tests/__mocks__/",
		"/tests/dashboard/__mocks__/",
		"/tests/containers/mockSelectors.js",
		"/tests/helpers/factory.js",
		"/tests/setupTests.js",
		"/tests/decorator/__mocks__/@wordpress/rich-text/index.js",
		"/tests/test-utils.js",
		"/__fixtures__/",
	],
	// https://testing-library.com/docs/react-testing-library/setup#jest-27
	testEnvironment: "jest-environment-jsdom",
	moduleNameMapper: {
		"\\.(jpg|jpeg|png|gif|eot|otf|webp|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$": "<rootDir>/tests/__mocks__/fileMock.js",
		"\\.(svg)$": "<rootDir>/tests/__mocks__/svgMock.js",
		"\\.(css|less)$": "<rootDir>/tests/__mocks__/styleMock.js",
		"find-with-regex": "<rootDir>/node_modules/find-with-regex/lib/index.js",
		"^lodash-es$": "lodash",
		"^lodash-es/(.*)$": "lodash/$1",
		"@yoast/ui-library": "<rootDir>/../ui-library/src",
		// The `@wordpress/i18n` package is using this module.
		// It defaults to an ESM import in Jest for some reason.
		// This is a workaround to point it to the CommonJS version.
		memize: "<rootDir>/../../node_modules/memize/dist/index.cjs",
		// htmlparser2@10.x (hoisted to root by this PR's yarn.lock changes) has __esModule:true
		// with no .default export, breaking Babel's default-import interop in yoastseo.
		// Pin to the v3 CJS copy that yoastseo declares as its own direct dependency.
		"^htmlparser2$": "<rootDir>/../../packages/yoastseo/node_modules/htmlparser2/lib/index.js",
	},
	moduleDirectories: [
		"<rootDir>/node_modules",
		"<rootDir>/../../node_modules",
		"node_modules",
	],
	collectCoverageFrom: [
		"src/**/*.{js,jsx,ts,tsx}",
	],
	coverageReporters: [
		"json",
		"lcov",
		"text",
		"clover",
		"text-summary",
	],
	testURL: "http://localhost/",
	transformIgnorePatterns: [
		// Build or process incompatible dependencies:
		// - @yoast/ai-frontend includes CSS that needs to be processed (to mock it away)
		// - parse5 is ESM and needs transforming for Jest
		"/node_modules/(?!(@yoast/ai-frontend|parse5)).+\\.js$",
	],
};
