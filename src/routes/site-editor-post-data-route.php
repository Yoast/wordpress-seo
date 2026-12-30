<?php

namespace Yoast\WP\SEO\Routes;

use WP_REST_Request;
use WP_REST_Response;
use Yoast\WP\SEO\Main;

/**
 * REST route that returns per-post script data for the site editor.
 *
 * The site editor is a SPA that navigates between posts without a page reload,
 * so post-specific data (replace vars, templates, scope) cannot be PHP-localised
 * upfront. This endpoint is called by the site-editor JS whenever the user
 * navigates to a different post or page.
 */
class Site_Editor_Post_Data_Route implements Route_Interface {

	/**
	 * The route path.
	 *
	 * @var string
	 */
	public const ROUTE = '/site-editor-post-data';

	/**
	 * Returns the conditionals based on which this route should be active.
	 *
	 * No conditional — the route must register on every REST API request.
	 * Access is controlled by the permission_callback instead.
	 *
	 * @return array<empty>
	 */
	public static function get_conditionals() {
		return [];
	}

	/**
	 * Registers routes with WordPress.
	 *
	 * @return void
	 */
	public function register_routes() {
		\register_rest_route(
			Main::API_V1_NAMESPACE,
			self::ROUTE,
			[
				'methods'             => 'GET',
				'callback'            => [ $this, 'get_post_data' ],
				'permission_callback' => [ $this, 'permission_callback' ],
				'args'                => [
					'post_id'   => [
						'required'          => true,
						'type'              => 'integer',
						'sanitize_callback' => 'absint',
					],
					'post_type' => [
						'required'          => true,
						'type'              => 'string',
						'sanitize_callback' => 'sanitize_key',
					],
				],
			],
		);
	}

	/**
	 * Returns whether the current user can edit the requested post.
	 *
	 * @param WP_REST_Request $request The REST request.
	 *
	 * @return bool Whether the current user has permission.
	 */
	public function permission_callback( WP_REST_Request $request ) {
		$post_id = $request->get_param( 'post_id' );

		return \current_user_can( 'edit_post', $post_id );
	}

	/**
	 * Returns per-post script data for the given post.
	 *
	 * @param WP_REST_Request $request The REST request.
	 *
	 * @return WP_REST_Response The post-specific script data.
	 */
	public function get_post_data( WP_REST_Request $request ) {
		$post_id   = $request->get_param( 'post_id' );
		$post_type = $request->get_param( 'post_type' );
		$post      = \get_post( $post_id );

		if ( ! $post ) {
			return new WP_REST_Response( [ 'error' => 'Post not found' ], 404 );
		}

		$data = [
			'has_taxonomies'    => ! empty( \get_object_taxonomies( $post_type ) ),
			// Return the raw templates — do not pre-expand via wpseo_replace_vars().
			// Pre-expanding against saved post data locks live tokens such as %%title%%
			// to fixed text; the client-side replace-var plugin must resolve them so
			// that unsaved title or excerpt edits update the preview and analysis.
			'title_template'    => \YoastSEO()->helpers->options->get( 'title-' . $post_type, '' ),
			'metadesc_template' => \YoastSEO()->helpers->options->get( 'metadesc-' . $post_type, '' ),
			'is_front_page'     => (int) \get_option( 'page_on_front' ) === $post_id && \get_option( 'show_on_front' ) === 'page',
		];

		/**
		 * Filter: 'Yoast\WP\SEO\site_editor_post_data' - Allows adding per-post data to the site editor REST response.
		 *
		 * @since 23.6
		 *
		 * @param array  $data      The response data.
		 * @param int    $post_id   The post ID.
		 * @param string $post_type The post type slug.
		 */
		$data = \apply_filters( 'Yoast\WP\SEO\site_editor_post_data', $data, $post_id, $post_type );

		return new WP_REST_Response( $data );
	}
}
