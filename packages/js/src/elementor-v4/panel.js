import { createElement, useLayoutEffect } from "@wordpress/element";
import { __ } from "@wordpress/i18n";
import { REACT_PANEL_ELEMENT_ID } from "../elementor/components/YoastPanelView";

const YOAST_PANEL_ELEMENT_ID = "yoast-elementor-v4-react-panel";

/**
 * React component for the Yoast SEO tab in the Elementor V4 atomic elements panel.
 *
 * Renders a container element that the main React root (set up by the elementor bundle)
 * portals the Yoast SEO analysis content into via RenderInPortalIfElementExists.
 *
 * @returns {JSX.Element} The panel container.
 */
function YoastElementorV4Panel() {
	useLayoutEffect( () => {
		// The legacy elements-panel div stays in the DOM after visiting that panel,
		// keeping its portal active. If both portals render simultaneously the slot
		// receives two Fill registrations and shows all content (including EditorIntro)
		// twice. Removing the legacy div here deactivates it before first paint.
		// showYoastPanelAnalysis() recreates the div on demand when the user returns.
		document.getElementById( REACT_PANEL_ELEMENT_ID )?.remove();
	}, [] );

	return createElement( "div", {
		id: YOAST_PANEL_ELEMENT_ID,
		className: "yoast yoast-elementor-panel__fills",
	} );
}

/**
 * Injects the Yoast SEO tab into the Elementor V4 atomic elements panel.
 *
 * Uses the elementorV2 API introduced for the atomic editor. Requires the
 * `elementor-v2-editor-elements-panel` script to be loaded first (declared as a
 * WordPress script dependency so the load order is guaranteed).
 *
 * @returns {void}
 */
export function initializePanelV4() {
	if ( typeof window.elementorV2?.editorElementsPanel?.injectTab !== "function" ) {
		return;
	}

	window.elementorV2.editorElementsPanel.injectTab( {
		id: "yoast-seo",
		label: __( "Yoast SEO", "wordpress-seo" ),
		component: YoastElementorV4Panel,
		panel: "atomic",
	} );
}
