import PropTypes from "prop-types";
import styled from "styled-components";

/* Yoast dependencies */
import { colors } from "@yoast/style-guide";

/* Internal dependencies */
import { withDefaults } from "../withDefaults";
import { warnDeprecated } from "../warnDeprecated";

const rowDefaults = {
	background: colors.$color_white,
	hasHeaderLabels: true,
};

// The Rows are flex containers.
const Row = styled.li.attrs( withDefaults( rowDefaults ) )`
	background: ${ props => props.background };
	display: flex;
	min-height: ${ props => props.rowHeight };
	align-items: center;
	justify-content: space-between;
`;

Row.propTypes = {
	background: PropTypes.string,
	hasHeaderLabels: PropTypes.bool,
	rowHeight: PropTypes.string,
};

// Kept for classic-runtime consumers; the `.attrs` above is what applies these on React 19.
Row.defaultProps = rowDefaults;

/*
 * A row with responsive wrap allows children to wrap in new lines in the responsive view.
 * If the columns have headers, they're displayed as labels inside the column
 * content.
 */
export const RowResponsiveWrap = styled( Row )`
	@media screen and ( max-width: 800px ) {
		flex-wrap: wrap;
		align-items: flex-start;

		&:first-child {
			margin-top: ${ props => props.hasHeaderLabels ? "24px" : "0" };
		}

		// Use the column headers (if any) as labels.
		& > span::before {
			position: static;
			display: inline-block;
			padding-right: 0.5em;
			font-size: inherit;
		}
		& > span {
			padding-left: 0;
		}
	}
`;

/**
 * The styled row, logging a deprecation warning when it renders.
 *
 * @deprecated Unused. Do not use in new code.
 */
const DeprecatedRow = styled( Row ).attrs( () => {
	warnDeprecated( "Row" );
	return {};
} )``;

export { DeprecatedRow as Row };
