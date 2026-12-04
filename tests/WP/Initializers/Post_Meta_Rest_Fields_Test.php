<?php

namespace Yoast\WP\SEO\Tests\WP\Initializers;

use WP_REST_Request;
use WP_REST_Response;
use WPSEO_Meta;
use WPSEO_Options;
use Yoast\WP\SEO\Initializers\Post_Meta_Rest_Fields;
use Yoast\WP\SEO\Tests\WP\TestCase;

/**
 * Integration tests for Post_Meta_Rest_Fields.
 *
 * These tests run against a real WordPress environment to verify that
 * register_post_meta() produces correctly-configured registrations,
 * that the auth_callback_for_advanced_meta() gate matches the UI gate in
 * WPSEO_Meta::get_tab_field_defs(), and that the REST-response filter
 * strips Yoast meta for users who cannot edit the post.
 *
 * @coversDefaultClass \Yoast\WP\SEO\Initializers\Post_Meta_Rest_Fields
 *
 * @group initializers
 */
final class Post_Meta_Rest_Fields_Test extends TestCase {

	/**
	 * The instance under test.
	 *
	 * @var Post_Meta_Rest_Fields
	 */
	private $instance;

	/**
	 * The permalink structure a test changed, or null when the test did not touch it.
	 *
	 * @var string|null
	 */
	private $original_permalink_structure;

	/**
	 * Sets up the test fixtures.
	 *
	 * @return void
	 */
	public function set_up() {
		parent::set_up();

		$this->instance = \YoastSEO()->classes->get( Post_Meta_Rest_Fields::class );
	}

	/**
	 * Restores the disableadvanced_meta option to its default state (true) so
	 * it does not bleed into subsequent tests.
	 *
	 * Also removes the editor filter added by the primary term tests and restores
	 * the permalink structure. The permalink restore in the WordPress test case only
	 * runs for core's own test suite, and the rewrite object survives the rollback.
	 *
	 * @return void
	 */
	public function tear_down() {
		\remove_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );

		if ( $this->original_permalink_structure !== null ) {
			$this->set_permalink_structure( $this->original_permalink_structure );
			$this->original_permalink_structure = null;
		}

		$this->set_disable_advanced_meta( true );
		parent::tear_down();
	}

	// -------------------------------------------------------------------------
	// Registration
	// -------------------------------------------------------------------------

	/**
	 * Tests that register_post_meta registers a general-subset field for the post
	 * post type with show_in_rest enabled.
	 *
	 * The register_post_meta() is hooked to wp_loaded and runs during the WordPress
	 * test bootstrap, so keys are already registered by the time tests execute.
	 * We verify against the post-type-specific registration (object_subtype = 'post').
	 *
	 * @covers ::register_post_meta
	 *
	 * @return void
	 */
	public function test_register_post_meta_registers_general_key_with_show_in_rest() {
		$this->instance->register_post_meta();
		$key        = WPSEO_Meta::$meta_prefix . 'title';
		$registered = \get_registered_meta_keys( 'post', 'post' );

		$this->assertArrayHasKey( $key, $registered );
		$this->assertTrue( $registered[ $key ]['show_in_rest'] );
		$this->assertTrue( $registered[ $key ]['single'] );
	}

	/**
	 * Tests that register_post_meta registers an advanced-subset field (noindex)
	 * for the "post" post type with show_in_rest enabled.
	 *
	 * @covers ::register_post_meta
	 *
	 * @return void
	 */
	public function test_register_post_meta_registers_noindex_key_with_show_in_rest() {
		$this->instance->register_post_meta();
		$key        = WPSEO_Meta::$meta_prefix . 'meta-robots-noindex';
		$registered = \get_registered_meta_keys( 'post', 'post' );

		$this->assertArrayHasKey( $key, $registered );
		$this->assertTrue( $registered[ $key ]['show_in_rest'] );
	}

	/**
	 * Tests that register_post_meta registers a schema-subset field for the "post"
	 * post type with show_in_rest enabled.
	 *
	 * @covers ::register_post_meta
	 *
	 * @return void
	 */
	public function test_register_post_meta_registers_schema_key_with_show_in_rest() {
		$this->instance->register_post_meta();
		$key        = WPSEO_Meta::$meta_prefix . 'schema_page_type';
		$registered = \get_registered_meta_keys( 'post', 'post' );

		$this->assertArrayHasKey( $key, $registered );
		$this->assertTrue( $registered[ $key ]['show_in_rest'] );
	}

	/**
	 * Tests that register_post_meta populates WPSEO_Meta::$fields_index for all
	 * registered fields. Calling it a second time is safe — the fields_index
	 * update is idempotent.
	 *
	 * @covers ::register_post_meta
	 *
	 * @return void
	 */
	public function test_register_post_meta_populates_fields_index() {
		$this->instance->register_post_meta();

		$this->assertArrayHasKey(
			WPSEO_Meta::$meta_prefix . 'title',
			WPSEO_Meta::$fields_index,
		);
		$this->assertSame(
			'general',
			WPSEO_Meta::$fields_index[ WPSEO_Meta::$meta_prefix . 'title' ]['subset'],
		);

		$this->assertArrayHasKey(
			WPSEO_Meta::$meta_prefix . 'meta-robots-noindex',
			WPSEO_Meta::$fields_index,
		);
		$this->assertSame(
			'advanced',
			WPSEO_Meta::$fields_index[ WPSEO_Meta::$meta_prefix . 'meta-robots-noindex' ]['subset'],
		);
	}

	// -------------------------------------------------------------------------
	// auth_callback_for_advanced_meta
	// -------------------------------------------------------------------------

	/**
	 * Tests that auth_callback_for_advanced_meta returns false for a user who
	 * lacks edit_post on the target post, regardless of the disableadvanced_meta
	 * setting.
	 *
	 * @covers ::auth_callback_for_advanced_meta
	 *
	 * @return void
	 */
	public function test_auth_callback_denies_user_without_edit_post_capability() {
		$subscriber_id = $this->factory->user->create( [ 'role' => 'subscriber' ] );
		$post_id       = $this->factory->post->create();
		\wp_set_current_user( $subscriber_id );

		$result = $this->instance->auth_callback_for_advanced_meta(
			true,
			WPSEO_Meta::$meta_prefix . 'meta-robots-noindex',
			$post_id,
		);

		$this->assertFalse( $result );
	}

	/**
	 * Tests that auth_callback_for_advanced_meta returns false for an author who
	 * has edit_post on their own post but lacks wpseo_edit_advanced_metadata when
	 * disableadvanced_meta is on.
	 *
	 * @covers ::auth_callback_for_advanced_meta
	 *
	 * @return void
	 */
	public function test_auth_callback_denies_author_when_advanced_meta_restricted() {
		$this->set_disable_advanced_meta( true );

		$author_id = $this->factory->user->create( [ 'role' => 'author' ] );
		$post_id   = $this->factory->post->create( [ 'post_author' => $author_id ] );
		\wp_set_current_user( $author_id );

		$result = $this->instance->auth_callback_for_advanced_meta(
			true,
			WPSEO_Meta::$meta_prefix . 'meta-robots-noindex',
			$post_id,
		);

		$this->assertFalse( $result );
	}

	/**
	 * Tests that auth_callback_for_advanced_meta returns true for an author when
	 * disableadvanced_meta is off — the option gate is the only barrier.
	 *
	 * @covers ::auth_callback_for_advanced_meta
	 *
	 * @return void
	 */
	public function test_auth_callback_allows_author_when_advanced_meta_not_restricted() {
		$this->set_disable_advanced_meta( false );

		$author_id = $this->factory->user->create( [ 'role' => 'author' ] );
		$post_id   = $this->factory->post->create( [ 'post_author' => $author_id ] );
		\wp_set_current_user( $author_id );

		$result = $this->instance->auth_callback_for_advanced_meta(
			true,
			WPSEO_Meta::$meta_prefix . 'meta-robots-noindex',
			$post_id,
		);

		$this->assertTrue( $result );
	}

	/**
	 * Tests that auth_callback_for_advanced_meta returns true for a user who has
	 * the wpseo_edit_advanced_metadata capability even when disableadvanced_meta
	 * is on.
	 *
	 * @covers ::auth_callback_for_advanced_meta
	 *
	 * @return void
	 */
	public function test_auth_callback_allows_user_with_advanced_metadata_cap() {
		$this->set_disable_advanced_meta( true );

		$author_id = $this->factory->user->create( [ 'role' => 'author' ] );
		$post_id   = $this->factory->post->create( [ 'post_author' => $author_id ] );

		$user = \get_user_by( 'id', $author_id );
		$user->add_cap( 'wpseo_edit_advanced_metadata' );
		\wp_set_current_user( $author_id );

		$result = $this->instance->auth_callback_for_advanced_meta(
			true,
			WPSEO_Meta::$meta_prefix . 'meta-robots-noindex',
			$post_id,
		);

		$user->remove_cap( 'wpseo_edit_advanced_metadata' );
		$this->assertTrue( $result );
	}

	/**
	 * Tests that auth_callback_for_advanced_meta returns true for a user who has
	 * the wpseo_manage_options capability (the superuser cap checked by
	 * Capability_Helper), even without wpseo_edit_advanced_metadata explicitly.
	 *
	 * @covers ::auth_callback_for_advanced_meta
	 *
	 * @return void
	 */
	public function test_auth_callback_allows_user_with_manage_options_cap() {
		$this->set_disable_advanced_meta( true );

		$admin_id = $this->factory->user->create( [ 'role' => 'administrator' ] );
		$post_id  = $this->factory->post->create( [ 'post_author' => $admin_id ] );
		\wp_set_current_user( $admin_id );

		$result = $this->instance->auth_callback_for_advanced_meta(
			true,
			WPSEO_Meta::$meta_prefix . 'meta-robots-noindex',
			$post_id,
		);

		$this->assertTrue( $result );
	}

	/**
	 * Tests that register_post_meta does not register the fields for a post type
	 * that is available in the REST API but is not accessible.
	 *
	 * @covers ::register_post_meta
	 *
	 * @return void
	 */
	public function test_register_post_meta_skips_non_accessible_post_type() {
		$this->instance->register_post_meta();
		$key        = WPSEO_Meta::$meta_prefix . 'title';
		$registered = \get_registered_meta_keys( 'post', 'wp_block' );

		$this->assertArrayNotHasKey( $key, $registered );
	}

	/**
	 * Tests that register_post_meta does not add the REST response filters for a
	 * post type that is available in the REST API but is not accessible.
	 *
	 * @covers ::register_post_meta
	 *
	 * @return void
	 */
	public function test_register_post_meta_adds_no_rest_filters_for_non_accessible_post_type() {
		$this->instance->register_post_meta();

		$this->assertFalse( \has_filter( 'rest_prepare_wp_block', [ $this->instance, 'hide_meta_from_unauthorized_rest_response' ] ) );
		$this->assertFalse( \has_filter( 'rest_prepare_wp_block', [ $this->instance, 'add_meta_defaults_to_rest_response' ] ) );
	}

	/**
	 * Tests that register_post_meta does not add custom-fields support to a post
	 * type that is not accessible when the metabox is disabled in the block editor.
	 *
	 * @covers ::register_post_meta
	 *
	 * @return void
	 */
	public function test_register_post_meta_adds_no_custom_fields_support_to_non_accessible_post_type() {
		\register_post_type(
			'yoast_internal',
			[
				'public'       => false,
				'show_in_rest' => true,
				'supports'     => [ 'title', 'editor' ],
			],
		);
		\add_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );

		$this->instance->register_post_meta();

		$this->assertFalse( \post_type_supports( 'yoast_internal', 'custom-fields' ) );

		\remove_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
		\unregister_post_type( 'yoast_internal' );
	}

	// -------------------------------------------------------------------------
	// Primary term registration
	// -------------------------------------------------------------------------

	/**
	 * Tests that register_post_meta registers the primary_category field for the
	 * "post" post type, which has the hierarchical "category" taxonomy.
	 *
	 * @covers ::register_post_meta
	 * @covers ::register_primary_term_meta
	 *
	 * @return void
	 */
	public function test_primary_term_is_registered_for_post() {
		$this->instance->register_post_meta();
		$key        = WPSEO_Meta::$meta_prefix . 'primary_category';
		$registered = \get_registered_meta_keys( 'post', 'post' );

		$this->assertArrayHasKey( $key, $registered );
	}

	/**
	 * Tests that register_post_meta does NOT register primary_category for the
	 * "page" post type, which has no hierarchical taxonomies.
	 *
	 * Regression test: a mutation bug caused WPSEO_Meta::$meta_fields to grow
	 * during the post-type loop, so each subsequent post type incorrectly
	 * inherited the primary term fields of all previously processed post types.
	 *
	 * @covers ::register_post_meta
	 * @covers ::register_primary_term_meta
	 *
	 * @return void
	 */
	public function test_primary_term_is_not_registered_for_page() {
		$this->instance->register_post_meta();
		$key        = WPSEO_Meta::$meta_prefix . 'primary_category';
		$registered = \get_registered_meta_keys( 'post', 'page' );

		$this->assertArrayNotHasKey( $key, $registered );
	}

	// -------------------------------------------------------------------------
	// hide_meta_from_unauthorized_rest_response
	// -------------------------------------------------------------------------

	/**
	 * Tests that hide_meta_from_unauthorized_rest_response returns the response
	 * unchanged for a user who can edit the post.
	 *
	 * @covers ::hide_meta_from_unauthorized_rest_response
	 *
	 * @return void
	 */
	public function test_hide_meta_returns_response_unchanged_for_editor() {
		$editor_id = $this->factory->user->create( [ 'role' => 'editor' ] );
		$post_id   = $this->factory->post->create();
		\wp_set_current_user( $editor_id );

		$post          = \get_post( $post_id );
		$prefix        = WPSEO_Meta::$meta_prefix;
		$original_data = [
			'title' => 'My Post',
			'meta'  => [
				$prefix . 'title'            => 'SEO Title',
				$prefix . 'schema_page_type' => 'WebPage',
			],
		];
		$response      = new WP_REST_Response( $original_data );

		$result = $this->instance->hide_meta_from_unauthorized_rest_response( $response, $post );

		$this->assertSame( $original_data, $result->get_data() );
	}

	/**
	 * Tests that hide_meta_from_unauthorized_rest_response strips the advanced and
	 * schema subset fields from the response for an author when disableadvanced_meta
	 * is on, while leaving general-subset fields intact.
	 *
	 * This is the regression test for the 403 save failure: an author who cannot write
	 * restricted fields must not receive them in the response, because the block editor
	 * sends every field it holds when the user saves.
	 *
	 * @covers ::hide_meta_from_unauthorized_rest_response
	 *
	 * @return void
	 */
	public function test_hide_meta_strips_advanced_fields_for_author_when_restricted() {
		$this->set_disable_advanced_meta( true );

		$author_id = $this->factory->user->create( [ 'role' => 'author' ] );
		$post_id   = $this->factory->post->create( [ 'post_author' => $author_id ] );
		\wp_set_current_user( $author_id );

		$post   = \get_post( $post_id );
		$prefix = WPSEO_Meta::$meta_prefix;

		$response = new WP_REST_Response(
			[
				'title' => 'My Post',
				'meta'  => [
					$prefix . 'title'                   => 'SEO Title',
					$prefix . 'meta-robots-noindex'     => '0',
					$prefix . 'schema_page_type'        => 'WebPage',
					'unrelated_meta_key'                => 'keep_me',
				],
			],
		);

		$result = $this->instance->hide_meta_from_unauthorized_rest_response( $response, $post );
		$data   = $result->get_data();

		$this->assertArrayHasKey( $prefix . 'title', $data['meta'], 'General fields should remain for author.' );
		$this->assertArrayNotHasKey( $prefix . 'meta-robots-noindex', $data['meta'], 'Advanced fields should be stripped for author.' );
		$this->assertArrayNotHasKey( $prefix . 'schema_page_type', $data['meta'], 'Schema fields should be stripped for author.' );
		$this->assertArrayHasKey( 'unrelated_meta_key', $data['meta'], 'Unrelated meta should remain.' );
	}

	/**
	 * Tests that hide_meta_from_unauthorized_rest_response returns the response
	 * unchanged for an author when disableadvanced_meta is off.
	 *
	 * @covers ::hide_meta_from_unauthorized_rest_response
	 *
	 * @return void
	 */
	public function test_hide_meta_returns_response_unchanged_for_author_when_not_restricted() {
		$this->set_disable_advanced_meta( false );

		$author_id = $this->factory->user->create( [ 'role' => 'author' ] );
		$post_id   = $this->factory->post->create( [ 'post_author' => $author_id ] );
		\wp_set_current_user( $author_id );

		$post   = \get_post( $post_id );
		$prefix = WPSEO_Meta::$meta_prefix;

		$original_data = [
			'title' => 'My Post',
			'meta'  => [
				$prefix . 'title'               => 'SEO Title',
				$prefix . 'meta-robots-noindex' => '0',
				$prefix . 'schema_page_type'    => 'WebPage',
			],
		];
		$response      = new WP_REST_Response( $original_data );

		$result = $this->instance->hide_meta_from_unauthorized_rest_response( $response, $post );

		$this->assertSame( $original_data, $result->get_data() );
	}

	/**
	 * Tests that hide_meta_from_unauthorized_rest_response strips all Yoast meta
	 * fields from the response for a user who cannot edit the post, while leaving
	 * unrelated meta keys intact.
	 *
	 * @covers ::hide_meta_from_unauthorized_rest_response
	 *
	 * @return void
	 */
	public function test_hide_meta_strips_yoast_fields_for_subscriber() {
		$subscriber_id = $this->factory->user->create( [ 'role' => 'subscriber' ] );
		$post_id       = $this->factory->post->create();
		\wp_set_current_user( $subscriber_id );

		$post     = \get_post( $post_id );
		$prefix   = WPSEO_Meta::$meta_prefix;
		$response = new WP_REST_Response(
			[
				'title' => 'My Post',
				'meta'  => [
					$prefix . 'title'            => 'SEO Title',
					$prefix . 'schema_page_type' => 'WebPage',
					'unrelated_meta_key'         => 'keep_me',
				],
			],
		);

		$result = $this->instance->hide_meta_from_unauthorized_rest_response( $response, $post );
		$data   = $result->get_data();

		$this->assertArrayNotHasKey( $prefix . 'title', $data['meta'] );
		$this->assertArrayNotHasKey( $prefix . 'schema_page_type', $data['meta'] );
		$this->assertArrayHasKey( 'unrelated_meta_key', $data['meta'] );
	}

	// -------------------------------------------------------------------------
	// add_meta_defaults_to_rest_response
	// -------------------------------------------------------------------------

	/**
	 * Tests that add_meta_defaults_to_rest_response fills empty Yoast meta values with their
	 * defaults, and leaves stored values, missing keys and fields without a default alone.
	 *
	 * @covers ::add_meta_defaults_to_rest_response
	 *
	 * @return void
	 */
	public function test_add_meta_defaults_fills_empty_values() {
		$prefix   = WPSEO_Meta::$meta_prefix;
		$response = new WP_REST_Response(
			[
				'meta' => [
					$prefix . 'is_cornerstone'       => '',
					$prefix . 'meta-robots-noindex'  => '2',
					$prefix . 'title'                => '',
					'unrelated_meta_key'             => '',
				],
			],
		);

		$data = $this->instance->add_meta_defaults_to_rest_response( $response )->get_data();

		$this->assertSame(
			[
				$prefix . 'is_cornerstone'       => '0',
				$prefix . 'meta-robots-noindex'  => '2',
				$prefix . 'title'                => '',
				'unrelated_meta_key'             => '',
			],
			$data['meta'],
		);
	}

	/**
	 * Tests that the rest_prepare filter fills the defaults for unset Yoast meta,
	 * while get_post_meta() keeps returning an empty string for them.
	 *
	 * @covers ::add_meta_defaults_to_rest_response
	 * @covers ::register_post_meta
	 *
	 * @return void
	 */
	public function test_rest_prepare_fills_defaults_without_changing_get_post_meta() {
		$admin_id = $this->factory->user->create( [ 'role' => 'administrator' ] );
		$post_id  = $this->factory->post->create();
		\wp_set_current_user( $admin_id );
		$prefix = WPSEO_Meta::$meta_prefix;

		$this->instance->register_post_meta();
		$response = \apply_filters(
			'rest_prepare_post',
			new WP_REST_Response( [ 'meta' => [ $prefix . 'is_cornerstone' => '' ] ] ),
			\get_post( $post_id ),
			new WP_REST_Request(),
		);

		$this->assertSame( '0', $response->get_data()['meta'][ $prefix . 'is_cornerstone' ] );
		$this->assertSame( '', \get_post_meta( $post_id, $prefix . 'is_cornerstone', true ) );
		$this->assertSame( '', \get_post_meta( $post_id, $prefix . 'meta-robots-noindex', true ) );
	}

	// -------------------------------------------------------------------------
	// ensure_primary_terms
	// -------------------------------------------------------------------------

	/**
	 * Tests that ensure_primary_terms stores the most used assigned category as the
	 * primary when no primary is stored and the post has a category.
	 *
	 * Covers the scenario where WordPress auto-assigns Uncategorized on the first
	 * save of a post that had no category ticked. The hook fires after the save,
	 * sees an empty primary, and writes the only available term.
	 *
	 * @covers ::ensure_primary_terms
	 *
	 * @return void
	 */
	public function test_ensure_primary_terms_sets_primary_when_none_stored() {
		\add_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
		$this->instance->register_post_meta();

		$post_id = $this->factory->post->create();
		$cat_id  = self::factory()->category->create();
		\wp_set_object_terms( $post_id, [ $cat_id ], 'category' );

		$key = WPSEO_Meta::$meta_prefix . 'primary_category';

		// The editor sends the primary term meta, with an empty value when nothing is stored yet.
		$this->dispatch_rest_after_insert( $post_id, [ $key => '' ] );

		$stored = \get_post_meta( $post_id, $key, true );
		$this->assertSame( (string) $cat_id, $stored );

		\remove_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
	}

	/**
	 * Tests that ensure_primary_terms does not overwrite a valid stored primary.
	 *
	 * @covers ::ensure_primary_terms
	 *
	 * @return void
	 */
	public function test_ensure_primary_terms_does_not_overwrite_valid_primary() {
		\add_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
		$this->instance->register_post_meta();

		$post_id  = $this->factory->post->create();
		$cat_id_1 = self::factory()->category->create();
		$cat_id_2 = self::factory()->category->create();
		\wp_set_object_terms( $post_id, [ $cat_id_1, $cat_id_2 ], 'category' );

		$key = WPSEO_Meta::$meta_prefix . 'primary_category';
		\update_post_meta( $post_id, $key, (string) $cat_id_2 );

		$this->dispatch_rest_after_insert( $post_id, [ $key => (string) $cat_id_2 ] );

		$stored = \get_post_meta( $post_id, $key, true );
		$this->assertSame( (string) $cat_id_2, $stored );

		\remove_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
	}

	/**
	 * Tests that ensure_primary_terms replaces a stored primary whose term is no
	 * longer assigned to the post.
	 *
	 * @covers ::ensure_primary_terms
	 *
	 * @return void
	 */
	public function test_ensure_primary_terms_replaces_stale_primary() {
		\add_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
		$this->instance->register_post_meta();

		$post_id    = $this->factory->post->create();
		$stale_cat  = self::factory()->category->create();
		$active_cat = self::factory()->category->create();
		\wp_set_object_terms( $post_id, [ $active_cat ], 'category' );

		$key = WPSEO_Meta::$meta_prefix . 'primary_category';
		\update_post_meta( $post_id, $key, (string) $stale_cat );

		// The editor still holds the stale value and sends it back.
		$this->dispatch_rest_after_insert( $post_id, [ $key => (string) $stale_cat ] );

		$stored = \get_post_meta( $post_id, $key, true );
		$this->assertSame( (string) $active_cat, $stored );

		\remove_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
	}

	/**
	 * Tests that ensure_primary_terms does nothing when the post has no categories.
	 *
	 * @covers ::ensure_primary_terms
	 *
	 * @return void
	 */
	public function test_ensure_primary_terms_does_nothing_when_post_has_no_categories() {
		\add_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
		$this->instance->register_post_meta();

		$post_id = $this->factory->post->create();
		\wp_set_object_terms( $post_id, [], 'category' );

		$key = WPSEO_Meta::$meta_prefix . 'primary_category';
		$this->dispatch_rest_after_insert( $post_id, [ $key => '' ] );

		$stored = \get_post_meta( $post_id, $key, true );
		$this->assertSame( '', $stored );

		\remove_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
	}

	/**
	 * Tests that ensure_primary_terms does nothing when the request carries other Yoast
	 * meta but no primary term meta.
	 *
	 * This is the regression from #23886: a REST client that only updates the title must
	 * not get a primary term stored for it.
	 *
	 * @covers ::ensure_primary_terms
	 * @covers ::request_contains_primary_term
	 *
	 * @return void
	 */
	public function test_ensure_primary_terms_ignores_request_without_primary_term_meta() {
		\add_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
		$this->instance->register_post_meta();

		$post_id = $this->factory->post->create();
		$cat_id  = self::factory()->category->create();
		\wp_set_object_terms( $post_id, [ $cat_id ], 'category' );

		$this->dispatch_rest_after_insert( $post_id, [ WPSEO_Meta::$meta_prefix . 'title' => 'Updated title' ] );

		$stored = \get_post_meta( $post_id, WPSEO_Meta::$meta_prefix . 'primary_category', true );
		$this->assertSame( '', $stored );

		\remove_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
	}

	/**
	 * Tests that ensure_primary_terms does nothing when the request has no meta param at all.
	 *
	 * @covers ::ensure_primary_terms
	 * @covers ::request_contains_primary_term
	 *
	 * @return void
	 */
	public function test_ensure_primary_terms_ignores_request_without_meta_param() {
		\add_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
		$this->instance->register_post_meta();

		$post_id = $this->factory->post->create();
		$cat_id  = self::factory()->category->create();
		\wp_set_object_terms( $post_id, [ $cat_id ], 'category' );

		$this->dispatch_rest_after_insert( $post_id, null );

		$stored = \get_post_meta( $post_id, WPSEO_Meta::$meta_prefix . 'primary_category', true );
		$this->assertSame( '', $stored );

		\remove_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
	}

	/**
	 * Tests that ensure_primary_terms does nothing when the callback receives no request.
	 *
	 * @covers ::ensure_primary_terms
	 * @covers ::request_contains_primary_term
	 *
	 * @return void
	 */
	public function test_ensure_primary_terms_ignores_missing_request() {
		\add_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
		$this->instance->register_post_meta();

		$post_id = $this->factory->post->create();
		$cat_id  = self::factory()->category->create();
		\wp_set_object_terms( $post_id, [ $cat_id ], 'category' );

		\do_action( 'rest_after_insert_post', \get_post( $post_id ), null, false );

		$stored = \get_post_meta( $post_id, WPSEO_Meta::$meta_prefix . 'primary_category', true );
		$this->assertSame( '', $stored );

		\remove_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
	}

	/**
	 * Tests that ensure_primary_terms only handles the taxonomy whose primary term meta
	 * is part of the request.
	 *
	 * @covers ::ensure_primary_terms
	 * @covers ::request_contains_primary_term
	 *
	 * @return void
	 */
	public function test_ensure_primary_terms_only_handles_taxonomies_in_the_request() {
		\register_taxonomy(
			'wpseo_genre',
			'post',
			[
				'hierarchical' => true,
				'show_in_rest' => true,
			],
		);

		\add_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
		$this->instance->register_post_meta();

		$post_id = $this->factory->post->create();
		$cat_id  = self::factory()->category->create();
		$genre   = self::factory()->term->create(
			[
				'taxonomy' => 'wpseo_genre',
				'name'     => 'Science fiction',
			],
		);
		\wp_set_object_terms( $post_id, [ $cat_id ], 'category' );
		\wp_set_object_terms( $post_id, [ $genre ], 'wpseo_genre' );

		$this->dispatch_rest_after_insert( $post_id, [ WPSEO_Meta::$meta_prefix . 'primary_wpseo_genre' => '' ] );

		\remove_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
		\unregister_taxonomy( 'wpseo_genre' );

		$key = WPSEO_Meta::$meta_prefix . 'primary_wpseo_genre';
		unset(
			WPSEO_Meta::$meta_fields['primary_term']['primary_wpseo_genre'],
			WPSEO_Meta::$fields_index[ $key ],
			WPSEO_Meta::$defaults[ $key ],
		);

		$this->assertSame( '', \get_post_meta( $post_id, WPSEO_Meta::$meta_prefix . 'primary_category', true ) );
		$this->assertSame( (string) $genre, \get_post_meta( $post_id, $key, true ) );
	}

	/**
	 * Tests that a REST update that sends no Yoast meta does not store a primary term
	 * and keeps the permalink of a published post unchanged.
	 *
	 * Reproduces the report in #23886 with a real REST request.
	 *
	 * @covers ::ensure_primary_terms
	 * @covers ::request_contains_primary_term
	 *
	 * @return void
	 */
	public function test_rest_update_without_meta_does_not_store_a_primary_term() {
		$this->original_permalink_structure = \get_option( 'permalink_structure' );
		$this->set_permalink_structure( '/%category%/%postname%/' );

		$zeta  = self::factory()->category->create(
			[
				'name' => 'Zeta',
				'slug' => 'zeta',
			],
		);
		$alpha = self::factory()->category->create(
			[
				'name' => 'Alpha',
				'slug' => 'alpha',
			],
		);

		$post_id = $this->factory->post->create(
			[
				'post_status' => 'publish',
				'post_name'   => 'probe-post',
			],
		);
		\wp_set_object_terms( $post_id, [ $zeta, $alpha ], 'category' );

		$key = WPSEO_Meta::$meta_prefix . 'primary_category';

		// WordPress uses the category with the lowest ID for %category% while no primary is stored.
		$this->assertStringContainsString( '/zeta/', \get_permalink( $post_id ) );

		\wp_set_current_user( self::factory()->user->create( [ 'role' => 'administrator' ] ) );
		\do_action( 'rest_api_init' );

		\add_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
		$this->instance->register_post_meta();

		$request = new WP_REST_Request( 'POST', '/wp/v2/posts/' . $post_id );
		$request->set_param( 'title', 'Title changed with the filter on' );
		$response = \rest_get_server()->dispatch( $request );

		$this->assertSame( 200, $response->get_status() );
		$this->assertSame( '', \get_post_meta( $post_id, $key, true ) );
		$this->assertStringContainsString( '/zeta/', \get_permalink( $post_id ) );

		\remove_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
	}

	/**
	 * Tests that ensure_primary_terms still stores the default primary when the editor
	 * sends the primary term meta on the first save of a new post.
	 *
	 * @covers ::ensure_primary_terms
	 * @covers ::request_contains_primary_term
	 *
	 * @return void
	 */
	public function test_ensure_primary_terms_sets_primary_on_first_save() {
		\add_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
		$this->instance->register_post_meta();

		$post_id = $this->factory->post->create();
		$cat_id  = self::factory()->category->create();
		\wp_set_object_terms( $post_id, [ $cat_id ], 'category' );

		$key = WPSEO_Meta::$meta_prefix . 'primary_category';
		$this->dispatch_rest_after_insert( $post_id, [ $key => '' ], true );

		$this->assertSame( (string) $cat_id, \get_post_meta( $post_id, $key, true ) );

		\remove_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
	}

	/**
	 * Tests that a REST update that sends the primary term meta stores the default
	 * primary term, the way the block editor saves.
	 *
	 * @covers ::ensure_primary_terms
	 * @covers ::request_contains_primary_term
	 *
	 * @return void
	 */
	public function test_rest_update_with_primary_meta_stores_the_default_primary_term() {
		$post_id = $this->factory->post->create();
		$cat_id  = self::factory()->category->create();
		\wp_set_object_terms( $post_id, [ $cat_id ], 'category' );

		$key = WPSEO_Meta::$meta_prefix . 'primary_category';

		\wp_set_current_user( self::factory()->user->create( [ 'role' => 'administrator' ] ) );
		\do_action( 'rest_api_init' );

		\add_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
		$this->instance->register_post_meta();

		$response = $this->send_meta_to_rest( $post_id, [ $key => '' ] );

		$this->assertSame( 200, $response->get_status() );
		$this->assertSame( (string) $cat_id, \get_post_meta( $post_id, $key, true ) );

		\remove_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
	}

	/**
	 * Tests that the stored default primary category is the category the block editor
	 * shows as selected when the post has several categories.
	 *
	 * The picker loads the categories ordered by post count descending and picks the
	 * first assigned one. Alpha is created before Zeta, so both name and term ID
	 * ordering would choose Alpha, while Zeta wins count ordering because it is also
	 * used on other posts. That mismatch is the regression from #23887.
	 *
	 * @covers ::ensure_primary_terms
	 *
	 * @return void
	 */
	public function test_rest_update_with_primary_meta_stores_the_category_the_editor_selects() {
		$alpha = self::factory()->category->create(
			[
				'name' => 'Alpha',
				'slug' => 'alpha',
			],
		);
		$zeta  = self::factory()->category->create(
			[
				'name' => 'Zeta',
				'slug' => 'zeta',
			],
		);

		// Give Zeta a higher post count than Alpha by using it on other published posts.
		for ( $index = 0; $index < 3; $index++ ) {
			$other_post_id = $this->factory->post->create( [ 'post_status' => 'publish' ] );
			\wp_set_object_terms( $other_post_id, [ $zeta ], 'category' );
		}

		$post_id = $this->factory->post->create( [ 'post_status' => 'publish' ] );
		\wp_set_object_terms( $post_id, [ $alpha, $zeta ], 'category' );

		\wp_set_current_user( self::factory()->user->create( [ 'role' => 'administrator' ] ) );
		\do_action( 'rest_api_init' );

		\add_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
		$this->instance->register_post_meta();

		$key = WPSEO_Meta::$meta_prefix . 'primary_category';

		// The picker has not initialised the primary term yet, so it sends an empty value.
		$response = $this->send_meta_to_rest( $post_id, [ $key => '' ] );

		$this->assertSame( 200, $response->get_status() );

		$assigned_terms = \array_map( 'intval', \wp_get_object_terms( $post_id, 'category', [ 'fields' => 'ids' ] ) );

		// The picker keeps the response order when it filters for assigned terms, so its
		// first assigned term is the category it displays as primary.
		$editor_terms    = $this->get_category_ids_ordered_by_count();
		$editor_assigned = \array_values( \array_intersect( $editor_terms, $assigned_terms ) );

		$this->assertSame( [ $zeta, $alpha ], $editor_assigned );
		$this->assertSame( (string) $editor_assigned[0], \get_post_meta( $post_id, $key, true ) );

		\remove_filter( 'wpseo_disable_metabox_in_block_editor', '__return_true' );
	}

	// -------------------------------------------------------------------------
	// normalize_primary_term_meta
	// -------------------------------------------------------------------------

	/**
	 * Tests that the REST API accepts the meta it returned for a post without a stored
	 * primary term, when another plugin returns an empty value for the primary term meta.
	 *
	 * @covers ::register_rest_hooks
	 * @covers ::normalize_primary_term_meta
	 *
	 * @return void
	 */
	public function test_rest_update_succeeds_when_another_plugin_returns_an_empty_primary_term() {
		$key     = WPSEO_Meta::$meta_prefix . 'primary_category';
		$post_id = $this->factory->post->create();
		\wp_set_current_user( $this->factory->user->create( [ 'role' => 'administrator' ] ) );
		\add_filter(
			'get_post_metadata',
			static function ( $value, $object_id, $meta_key, $single ) use ( $key ) {
				if ( $meta_key !== $key ) {
					return $value;
				}

				return ( $single ) ? null : [ null ];
			},
			10,
			4,
		);

		$this->instance->register_post_meta();
		$meta     = $this->get_meta_from_rest( $post_id );
		$response = $this->send_meta_to_rest( $post_id, $meta );

		$this->assertSame( '', $meta[ $key ] );
		$this->assertSame( 200, $response->get_status() );
	}

	/**
	 * Tests that the REST API accepts the meta it returned for a post with a stored
	 * primary term, when another plugin returns the primary term meta as an integer.
	 *
	 * @covers ::register_rest_hooks
	 * @covers ::normalize_primary_term_meta
	 *
	 * @return void
	 */
	public function test_rest_update_succeeds_when_another_plugin_returns_the_primary_term_as_integer() {
		$key         = WPSEO_Meta::$meta_prefix . 'primary_category';
		$category_id = $this->factory->category->create();
		$post_id     = $this->factory->post->create( [ 'post_category' => [ $category_id ] ] );
		\update_post_meta( $post_id, $key, (string) $category_id );
		\wp_set_current_user( $this->factory->user->create( [ 'role' => 'administrator' ] ) );
		$return_integer = static function ( $value, $object_id, $meta_key, $single ) use ( $key, $category_id ) {
			if ( $meta_key !== $key ) {
				return $value;
			}

			return ( $single ) ? $category_id : [ $category_id ];
		};
		\add_filter( 'get_post_metadata', $return_integer, 10, 4 );

		$this->instance->register_post_meta();
		$meta     = $this->get_meta_from_rest( $post_id );
		$response = $this->send_meta_to_rest( $post_id, $meta );
		\remove_filter( 'get_post_metadata', $return_integer, 10 );

		$this->assertSame( (string) $category_id, $meta[ $key ] );
		$this->assertSame( 200, $response->get_status() );
		$this->assertSame( (string) $category_id, \get_post_meta( $post_id, $key, true ) );
	}

	// -------------------------------------------------------------------------
	// Helpers
	// -------------------------------------------------------------------------

	/**
	 * Fires rest_after_insert_post the way WordPress does after a REST save.
	 *
	 * @param int                        $post_id  The post ID.
	 * @param array<string, string>|null $meta     The meta param. Null omits the param entirely.
	 * @param bool                       $creating Whether the post was created.
	 *
	 * @return void
	 */
	private function dispatch_rest_after_insert( int $post_id, ?array $meta = [], bool $creating = false ): void {
		$request = new WP_REST_Request( 'POST', '/wp/v2/posts/' . $post_id );
		if ( $meta !== null ) {
			$request->set_param( 'meta', $meta );
		}

		\do_action( 'rest_after_insert_post', \get_post( $post_id ), $request, $creating );
	}

	/**
	 * Gets the meta of a post from the REST API, the way the block editor loads it.
	 *
	 * @param int $post_id The post ID.
	 *
	 * @return array<string, string|null> The meta.
	 */
	private function get_meta_from_rest( int $post_id ): array {
		\do_action( 'rest_api_init' );

		$request = new WP_REST_Request( 'GET', '/wp/v2/posts/' . $post_id );
		$request->set_param( 'context', 'edit' );

		return \rest_get_server()->dispatch( $request )->get_data()['meta'];
	}

	/**
	 * Sends the meta of a post to the REST API, the way the block editor saves it.
	 *
	 * @param int                        $post_id The post ID.
	 * @param array<string, string|null> $meta    The meta.
	 *
	 * @return WP_REST_Response The response.
	 */
	private function send_meta_to_rest( int $post_id, array $meta ): WP_REST_Response {
		$request = new WP_REST_Request( 'POST', '/wp/v2/posts/' . $post_id );
		$request->set_param( 'meta', $meta );

		return \rest_get_server()->dispatch( $request );
	}

	/**
	 * Gets the category IDs the way the primary taxonomy picker loads them.
	 *
	 * @return array<int> The category IDs, ordered by post count descending.
	 */
	private function get_category_ids_ordered_by_count(): array {
		$request = new WP_REST_Request( 'GET', '/wp/v2/categories' );
		$request->set_query_params(
			[
				'per_page' => 100,
				'orderby'  => 'count',
				'order'    => 'desc',
				'_fields'  => 'id',
			],
		);

		$response = \rest_get_server()->dispatch( $request );
		$this->assertSame( 200, $response->get_status() );

		return \array_column( $response->get_data(), 'id' );
	}

	/**
	 * Sets the disableadvanced_meta option and clears the WPSEO_Options cache so
	 * the new value is immediately visible to Options_Helper::get().
	 *
	 * @param bool $value The value to set.
	 *
	 * @return void
	 */
	private function set_disable_advanced_meta( bool $value ): void {
		$wpseo                         = \get_option( 'wpseo', [] );
		$wpseo['disableadvanced_meta'] = $value;
		\update_option( 'wpseo', $wpseo );
		WPSEO_Options::clear_cache();
	}
}
