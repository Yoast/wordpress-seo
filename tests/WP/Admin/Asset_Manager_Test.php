<?php

namespace Yoast\WP\SEO\Tests\WP\Admin;

use WP_Post;
use WPSEO_Admin_Asset;
use WPSEO_Admin_Asset_Manager;
use Yoast\WP\SEO\Tests\WP\TestCase;

/**
 * Unit Test Class.
 */
final class Asset_Manager_Test extends TestCase {

	/**
	 * Holds the instance of the class being tested.
	 *
	 * @var WPSEO_Admin_Asset_Manager
	 */
	private $asset_manager;

	/**
	 * Set up the class which will be tested.
	 *
	 * @return void
	 */
	public function set_up() {
		parent::set_up();
		$this->asset_manager = new WPSEO_Admin_Asset_Manager();
	}

	/**
	 * This is the only way to tests the protected methods. These should really be
	 * constants, but we can't because we have to support PHP 5.5 and lower.
	 *
	 * @covers WPSEO_Admin_Asset_Manager::scripts_to_be_registered
	 * @covers WPSEO_Admin_Asset_Manager::styles_to_be_registered
	 *
	 * @return void
	 */
	public function test_DEFAULT_register() {
		$instance = $this
			->getMockBuilder( WPSEO_Admin_Asset_Manager::class )
			->setMethods(
				[
					'register_scripts',
					'register_styles',
					'scripts_to_be_registered',
					'styles_to_be_registered',
				],
			)
			->getMock();

		$instance
			->expects( $this->once() )
			->method( 'scripts_to_be_registered' )
			->willReturn(
				[ 'script' ],
			);

		$instance
			->expects( $this->once() )
			->method( 'styles_to_be_registered' )
			->willReturn(
				[ 'style' ],
			);

		$instance
			->expects( $this->once() )
			->method( 'register_scripts' )
			->with( [ 'script' ] );

		$instance
			->expects( $this->once() )
			->method( 'register_styles' )
			->with( [ 'style' ] );

		$instance->register_assets();
	}

	/**
	 * Tests whether the function enqueue_script() enqueues the included script.
	 *
	 * @covers WPSEO_Admin_Asset_Manager::enqueue_script
	 *
	 * @return void
	 */
	public function test_enqueue_script() {
		$class_instance = new WPSEO_Admin_Asset_Manager();
		$class_instance->register_assets();

		$class_instance->enqueue_script( 'post-edit' );
		$this->assertTrue( \wp_script_is( WPSEO_Admin_Asset_Manager::PREFIX . 'post-edit', 'enqueued' ) );
	}

	/**
	 * Tests whether the function enqueue_style() enqueues the included style.
	 *
	 * @covers WPSEO_Admin_Asset_Manager::enqueue_style
	 *
	 * @return void
	 */
	public function test_enqueue_style() {
		$class_instance = new WPSEO_Admin_Asset_Manager();
		$class_instance->register_assets();

		$class_instance->enqueue_style( 'metabox-css' );
		$this->assertTrue( \wp_style_is( WPSEO_Admin_Asset_Manager::PREFIX . 'metabox-css', 'enqueued' ) );
	}

	/**
	 * Tests whether enqueue style doesn't enqueue when wrong data is fed.
	 *
	 * @covers WPSEO_Admin_Asset_Manager::enqueue_style
	 *
	 * @return void
	 */
	public function test_wrong_enqueue_style() {
		$class_instance = new WPSEO_Admin_Asset_Manager();
		$class_instance->register_assets();

		$class_instance->enqueue_style( 'nonexisting' );
		$this->assertFalse( \wp_style_is( WPSEO_Admin_Asset_Manager::PREFIX . 'nonexisting', 'enqueued' ) );
	}

	/**
	 * Tests whether the function register_script() registers the included script.
	 *
	 * @covers WPSEO_Admin_Asset_Manager::register_script
	 *
	 * @return void
	 */
	public function test_register_script() {
		$asset_args = [
			'name'      => 'handle',
			'src'       => 'src.js',
			'deps'      => [ 'deps' ],
			'version'   => 'version',
			'in_footer' => 'in_footer',
		];
		$this->asset_manager->register_script( new WPSEO_Admin_Asset( $asset_args ) );

		// We really want to mock wp_enqueue_script here but we can't because of PHP 5.2.
		// Use the WordPress internals to assert instead.
		global $wp_scripts;

		$this->assertTrue( isset( $wp_scripts->registered[ WPSEO_Admin_Asset_Manager::PREFIX . 'handle' ] ) );

		$result = $wp_scripts->registered[ WPSEO_Admin_Asset_Manager::PREFIX . 'handle' ];

		$this->assertEquals( WPSEO_Admin_Asset_Manager::PREFIX . 'handle', $result->handle );
		$this->assertEquals( 'http://' . \WP_TESTS_DOMAIN . '/wp-content/plugins/wordpress-seo/js/dist/src.js', $result->src );
		$this->assertEquals( [ 'deps' ], $result->deps );
		$this->assertEquals( 'version', $result->ver );
		$this->assertEquals( [ 'group' => 1 ], $result->extra );
	}

	/**
	 * Test if the Asset Manager works with a custom prefix.
	 *
	 * @covers WPSEO_Admin_Asset_Manager::register_script
	 *
	 * @return void
	 */
	public function test_register_script_with_prefix() {
		$prefix        = 'yoast-custom-prefix';
		$asset_manager = new WPSEO_Admin_Asset_Manager( null, $prefix );

		$asset_args = [
			'name'      => 'handle',
			'src'       => 'src',
		];
		$asset_manager->register_script( new WPSEO_Admin_Asset( $asset_args ) );

		// We really want to mock wp_enqueue_script here but we can't because of PHP 5.2.
		// Use the WordPress internals to assert instead.
		global $wp_scripts;

		$this->assertTrue( isset( $wp_scripts->registered[ $prefix . 'handle' ] ) );
	}

	/**
	 * Tests whether the register_style registers the included style.
	 *
	 * @covers WPSEO_Admin_Asset_Manager::register_style
	 *
	 * @return void
	 */
	public function test_register_style() {
		$asset_args = [
			'name'    => 'handle',
			'src'     => 'src',
			'deps'    => [ 'deps' ],
			'version' => 'version',
			'media'   => 'print',
		];
		$this->asset_manager->register_style( new WPSEO_Admin_Asset( $asset_args ) );

		// We really want to mock wp_enqueue_style here but we can't because of PHP 5.2.
		// Use the WordPress internals to assert instead.
		global $wp_styles;

		$this->assertTrue( isset( $wp_styles->registered[ WPSEO_Admin_Asset_Manager::PREFIX . 'handle' ] ) );

		$result = $wp_styles->registered[ WPSEO_Admin_Asset_Manager::PREFIX . 'handle' ];

		$this->assertEquals( WPSEO_Admin_Asset_Manager::PREFIX . 'handle', $result->handle );
		$this->assertEquals( 'http://' . \WP_TESTS_DOMAIN . '/wp-content/plugins/wordpress-seo/css/dist/src.css', $result->src );
		$this->assertEquals( [ 'deps' ], $result->deps );
		$this->assertEquals( 'version', $result->ver );
		$this->assertEquals( 'print', $result->args );
	}

	/**
	 * Tests whether register_style registers a style without a source as a handle that only loads its dependencies.
	 *
	 * @covers WPSEO_Admin_Asset_Manager::register_style
	 *
	 * @return void
	 */
	public function test_register_style_without_src() {
		$asset_args = [
			'name' => 'alias',
			'src'  => false,
			'deps' => [ 'deps' ],
		];
		$this->asset_manager->register_style( new WPSEO_Admin_Asset( $asset_args ) );

		global $wp_styles;

		$this->assertTrue( isset( $wp_styles->registered[ WPSEO_Admin_Asset_Manager::PREFIX . 'alias' ] ) );

		$result = $wp_styles->registered[ WPSEO_Admin_Asset_Manager::PREFIX . 'alias' ];

		$this->assertFalse( $result->src );
		$this->assertEquals( [ 'deps' ], $result->deps );
	}

	/**
	 * Test if the Asset Manager works with a custom prefix.
	 *
	 * @covers WPSEO_Admin_Asset_Manager::register_style
	 *
	 * @return void
	 */
	public function test_register_style_with_prefix() {
		$prefix        = 'yoast-custom-prefix';
		$asset_manager = new WPSEO_Admin_Asset_Manager( null, $prefix );

		$asset_args = [
			'name'      => 'handle',
			'src'       => 'src',
		];
		$asset_manager->register_style( new WPSEO_Admin_Asset( $asset_args ) );

		// We really want to mock wp_enqueue_script here but we can't because of PHP 5.2.
		// Use the WordPress internals to assert instead.
		global $wp_scripts;

		$this->assertTrue( isset( $wp_scripts->registered[ $prefix . 'handle' ] ) );
	}

	/**
	 * Tests whether register_scripts registers multiple scripts correctly.
	 *
	 * @covers WPSEO_Admin_Asset_Manager::register_scripts
	 *
	 * @return void
	 */
	public function test_register_scripts() {
		$asset_args = [
			0 => [
				'name' => 'testfile',
				'src'  => 'testfile',
			],
			1 => [
				'name'      => 'testfile2',
				'src'       => 'testfile2',
				'deps'      => [ 'dep1' ],
				'version'   => 'version1',
				'in_footer' => false,
			],
		];

		$class_instance = $this->getMockBuilder( WPSEO_Admin_Asset_Manager::class )
			->setMethods( [ 'register_script' ] )
			->getMock();

		$class_instance
			->expects( $this->exactly( 2 ) )
			->method( 'register_script' )
			->withConsecutive(
				[ $this->equalTo( new WPSEO_Admin_Asset( $asset_args[0] ) ) ],
				[ $this->equalTo( new WPSEO_Admin_Asset( $asset_args[1] ) ) ],
			);

		$class_instance->register_scripts( $asset_args );
	}

	/**
	 * Tests whether register_style can actually register a style based on the required arguments.
	 *
	 * @covers WPSEO_Admin_Asset_Manager::register_styles
	 *
	 * @return void
	 */
	public function test_register_styles() {
		$asset_args = [
			0 => [
				'name' => 'testfile',
				'src'  => 'testfile',
			],
			1 => [
				'name'    => 'testfile2',
				'src'     => 'testfile2',
				'deps'    => [ 'dep1' ],
				'version' => 'version1',
				'media'   => 'screen',
			],
		];

		$class_instance = $this->getMockBuilder( WPSEO_Admin_Asset_Manager::class )
			->setMethods( [ 'register_style' ] )
			->getMock();

		$class_instance
			->expects( $this->exactly( 2 ) )
			->method( 'register_style' )
			->withConsecutive(
				[ $this->equalTo( new WPSEO_Admin_Asset( $asset_args[0] ) ) ],
				[ $this->equalTo( new WPSEO_Admin_Asset( $asset_args[1] ) ) ],
			);

		$class_instance->register_styles( $asset_args );
	}

	/**
	 * Tests whether register_assets calls the functions register_scripts and register_styles.
	 *
	 * @covers WPSEO_Admin_Asset_Manager::register_assets
	 *
	 * @return void
	 */
	public function test_register_assets() {

		$class_instance = $this->getMockBuilder( WPSEO_Admin_Asset_Manager::class )
			->setMethods( [ 'register_scripts', 'register_styles' ] )
			->getMock();

		$class_instance
			->expects( $this->once() )
			->method( 'register_scripts' );
		$class_instance
			->expects( $this->once() )
			->method( 'register_styles' );

		$class_instance->register_assets();
	}

	/**
	 * Tests that the scripts with the analysis package depend on the language script of the edited post.
	 *
	 * @covers WPSEO_Admin_Asset_Manager::scripts_to_be_registered
	 * @covers WPSEO_Admin_Asset_Manager::enqueue_user_language_script
	 * @covers WPSEO_Admin_Asset_Manager::get_content_language_script_name
	 *
	 * @dataProvider content_language_provider
	 *
	 * @param string|null $content_locale The locale the filter returns for the post, null for no filter.
	 * @param string      $expected       The expected language script handle.
	 * @param string      $not_expected   The language script handle that should not be loaded.
	 *
	 * @return void
	 */
	public function test_language_script_follows_content_locale( $content_locale, $expected, $not_expected ) {
		$post_id          = self::factory()->post->create();
		$original_scripts = ( $GLOBALS['wp_scripts'] ?? null );
		$original_pagenow = ( $GLOBALS['pagenow'] ?? null );

		// phpcs:disable WordPress.WP.GlobalVariablesOverride.Prohibited -- Reason: Simulates the edit page, with no scripts registered yet.
		$GLOBALS['wp_scripts'] = null;
		$GLOBALS['pagenow']    = 'post.php';
		$_GET['post']          = (string) $post_id;

		if ( $content_locale !== null ) {
			\add_filter(
				'wpseo_content_locale',
				static function ( $locale, $content_object ) use ( $post_id, $content_locale ) {
					return ( $content_object instanceof WP_Post && $content_object->ID === $post_id ) ? $content_locale : $locale;
				},
				10,
				2,
			);
		}

		try {
			$asset_manager = $this->get_asset_manager_with_fixed_assets();
			$asset_manager->register_assets();
			$asset_manager->enqueue_user_language_script();

			foreach ( [ 'post-edit', 'post-edit-classic', 'term-edit', 'elementor', 'analysis-worker' ] as $script ) {
				$handles = \YoastSEO()->helpers->asset->get_dependency_handles( WPSEO_Admin_Asset_Manager::PREFIX . $script );

				$this->assertContains( $expected, $handles, $script );
				$this->assertNotContains( $not_expected, $handles, $script );
			}

			$this->assertTrue( \wp_script_is( $expected, 'enqueued' ) );
		} finally {
			$GLOBALS['wp_scripts'] = $original_scripts;
			$GLOBALS['pagenow']    = $original_pagenow;
			unset( $_GET['post'] );
		}
		// phpcs:enable WordPress.WP.GlobalVariablesOverride.Prohibited
	}

	/**
	 * Tests that a filter that returns a locale without an object only changes the language script on the edit pages.
	 *
	 * @covers WPSEO_Admin_Asset_Manager::get_content_language_script_name
	 *
	 * @dataProvider page_without_object_provider
	 *
	 * @param string $page     The current admin page.
	 * @param string $expected The expected language script handle.
	 *
	 * @return void
	 */
	public function test_language_script_without_object( $page, $expected ) {
		$original_scripts = ( $GLOBALS['wp_scripts'] ?? null );
		$original_pagenow = ( $GLOBALS['pagenow'] ?? null );

		// phpcs:disable WordPress.WP.GlobalVariablesOverride.Prohibited -- Reason: Simulates the admin page, with no scripts registered yet.
		$GLOBALS['wp_scripts'] = null;
		$GLOBALS['pagenow']    = $page;

		\add_filter(
			'wpseo_content_locale',
			static function () {
				return 'es_ES';
			},
		);

		try {
			$asset_manager = $this->get_asset_manager_with_fixed_assets();
			$asset_manager->register_assets();
			$asset_manager->enqueue_user_language_script();

			$this->assertTrue( \wp_script_is( $expected, 'enqueued' ) );
			$this->assertContains( $expected, \YoastSEO()->helpers->asset->get_dependency_handles( WPSEO_Admin_Asset_Manager::PREFIX . 'post-edit' ) );
		} finally {
			$GLOBALS['wp_scripts'] = $original_scripts;
			$GLOBALS['pagenow']    = $original_pagenow;
		}
		// phpcs:enable WordPress.WP.GlobalVariablesOverride.Prohibited
	}

	/**
	 * Data provider for the test_language_script_without_object test.
	 *
	 * @return array<string, array<string>>
	 */
	public static function page_without_object_provider() {
		return [
			'new post'       => [ 'post-new.php', 'yoast-seo-es-language' ],
			'Yoast SEO page' => [ 'admin.php', 'yoast-seo-en-language' ],
			'posts overview' => [ 'edit.php', 'yoast-seo-en-language' ],
		];
	}

	/**
	 * Creates an asset manager that does not depend on the generated asset files, because these only exist after a JS build.
	 *
	 * @return WPSEO_Admin_Asset_Manager The asset manager.
	 */
	private function get_asset_manager_with_fixed_assets() {
		return new class() extends WPSEO_Admin_Asset_Manager {

			/**
			 * Returns fixed scripts instead of the scripts in the generated asset file.
			 *
			 * @param array<string, string|int|array<string, string[]>|string[]> $args The arguments.
			 *
			 * @return array<string, array<string, string|bool|string[]>> The scripts.
			 */
			protected function load_generated_asset_file( $args ) {
				$analysis_package = [ self::PREFIX . 'analysis-package' ];
				$files            = [
					'plugin.php'    => [
						'post-edit'            => $analysis_package,
						'term-edit'            => $analysis_package,
						'elementor'            => $analysis_package,
						'analysis-worker'      => [],
						'installation-success' => [],
						'workouts'             => [],
					],
					'externals.php' => [],
					'languages.php' => [
						'en-language'      => $analysis_package,
						'es-language'      => $analysis_package,
						'default-language' => $analysis_package,
					],
				];

				$scripts = [];
				foreach ( $files[ \basename( $args['asset_file'] ) ] as $name => $deps ) {
					$scripts[ $name ] = [
						'name'      => $name,
						'src'       => $name . '.js',
						'deps'      => \array_merge( $deps, ( $args['additional_deps'][ $name ] ?? [] ) ),
						'in_footer' => true,
						'version'   => 'test',
					];
				}

				return $scripts;
			}
		};
	}

	/**
	 * Data provider for the test_language_script_follows_content_locale test.
	 *
	 * @return array<string, array<string|null>>
	 */
	public static function content_language_provider() {
		return [
			'no filter'                   => [ null, 'yoast-seo-en-language', 'yoast-seo-es-language' ],
			'supported language'          => [ 'es_ES', 'yoast-seo-es-language', 'yoast-seo-en-language' ],
			'language without researcher' => [ 'fi', 'yoast-seo-default-language', 'yoast-seo-en-language' ],
		];
	}

	/**
	 * Tests the flatten_version function.
	 *
	 * @covers       WPSEO_Admin_Asset_Manager::flatten_version
	 * @dataProvider flatten_version_provider
	 *
	 * @param string $original Version number.
	 * @param string $expected Expected output.
	 *
	 * @return void
	 */
	public function test_flatten_version( $original, $expected ) {
		$this->assertEquals( $expected, $this->asset_manager->flatten_version( $original ) );
	}

	/**
	 * Data provider.
	 *
	 * @return array<array<string>>
	 */
	public static function flatten_version_provider() {
		return [
			[ '3.0', '300' ],
			[ '1.4', '140' ],
			[ '', '' ],
			[ '3.0.0', '300' ],
			[ '25.1456.140', '251456140' ],
			[ '1', '1' ],
		];
	}
}
