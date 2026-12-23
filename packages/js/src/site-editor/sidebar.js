import { useSelect } from "@wordpress/data";
import { PluginSidebar, PluginSidebarMoreMenuItem } from "@wordpress/editor";
import { Fragment } from "@wordpress/element";
import { __ } from "@wordpress/i18n";
import { registerPlugin } from "@wordpress/plugins";
import { Root } from "@yoast/externals/contexts";
import getL10nObject from "../analysis/getL10nObject";
import SidebarSlot from "../components/slots/SidebarSlot";
import PluginIcon from "../containers/PluginIcon";
import SidebarFill from "../containers/SidebarFill";

const TEMPLATE_POST_TYPES = new Set( [ "wp_template", "wp_template_part" ] );

/**
 * Registers the Yoast SEO sidebar in the WordPress site editor.
 *
 * The sidebar is only rendered when the user is editing a real post or page —
 * not a template or template part, which have no meaningful SEO data.
 *
 * @param {Object} store The Yoast SEO editor store.
 *
 * @returns {void}
 */
export function registerSiteEditorSidebar( store ) {
	const localizedData = getL10nObject();
	const isPremium     = localizedData.isPremium;
	const pluginTitle   = isPremium
		? __( "Yoast SEO Premium", "wordpress-seo" )
		: __( "Yoast SEO", "wordpress-seo" );
	const theme   = { isRtl: localizedData.isRtl };
	const context = { locationContext: "site-editor-sidebar" };

	/**
	 * Renders the Yoast SEO sidebar fills for the site editor.
	 *
	 * @returns {wp.Element|null} The sidebar fills, or null when editing a template.
	 */
	const SiteEditorFills = () => {
		const { postId, postType } = useSelect( ( select ) => {
			const editorStore = select( "core/editor" );
			return {
				postId:   editorStore?.getCurrentPostId(),
				postType: editorStore?.getCurrentPostType(),
			};
		}, [] );

		if ( ! postId || TEMPLATE_POST_TYPES.has( postType ) ) {
			return null;
		}

		return (
			<Fragment>
				<PluginSidebarMoreMenuItem
					target="seo-sidebar"
					icon={ <PluginIcon color="currentColor" /> }
				>
					{ pluginTitle }
				</PluginSidebarMoreMenuItem>
				<PluginSidebar
					name="seo-sidebar"
					title={ pluginTitle }
				>
					<Root context={ context }>
						<SidebarSlot store={ store } theme={ theme } />
					</Root>
				</PluginSidebar>
				<SidebarFill store={ store } theme={ theme } />
			</Fragment>
		);
	};

	registerPlugin( "yoast-seo-site-editor", {
		render: SiteEditorFills,
		icon: <PluginIcon color="currentColor" />,
	} );
}
