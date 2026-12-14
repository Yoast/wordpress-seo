module.exports = {
	setupFilesAfterEnv: [ "<rootDir>/tests/setupTests.js" ],
	testPathIgnorePatterns: [
		"/tests/__mocks__/",
		"/tests/setupTests.js",
	],
	// https://testing-library.com/docs/react-testing-library/setup#jest-27
	testEnvironment: "jest-environment-jsdom",
	moduleNameMapper: {
		"@yoast/ui-library": "<rootDir>/../ui-library/src",
		// The `@wordpress/i18n` package is using this module.
		// It defaults to an ESM import in Jest for some reason.
		// This is a workaround to point it to the CommonJS version.
		memize: "<rootDir>/../../node_modules/memize/dist/index.cjs",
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
	transform: {
		"^.+\\.[jt]sx?$": "babel-jest",
	},
};
