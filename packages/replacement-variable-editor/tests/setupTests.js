import "jest-styled-components";
import "@testing-library/jest-dom";

// Keep the deprecation warnings of the deprecated components out of the test output.
// Tests of the real warning must use `jest.requireActual`.
jest.mock( "../src/helpers/warnDeprecated" );
