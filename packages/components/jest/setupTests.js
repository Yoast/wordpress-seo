import "raf/polyfill";
import "jest-styled-components";

// Keep the deprecation warnings of the deprecated components out of the test output.
/* global jest */
jest.mock( "../src/warnDeprecated" );
