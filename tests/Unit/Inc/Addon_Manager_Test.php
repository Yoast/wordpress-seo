<?php

namespace Yoast\WP\SEO\Tests\Unit\Inc;

use Brain\Monkey;
use Mockery;
use stdClass;
use WPSEO_Utils;
use Yoast\WP\SEO\Helpers\Product_Helper;
use Yoast\WP\SEO\Helpers\Short_Link_Helper;
use Yoast\WP\SEO\Tests\Unit\Doubles\Inc\Addon_Manager_Double;
use Yoast\WP\SEO\Tests\Unit\TestCase;
use Yoast_Notification;

/**
 * Unit Test Class.
 *
 * @coversDefaultClass \WPSEO_Addon_Manager
 *
 * @group MyYoast
 */
final class Addon_Manager_Test extends TestCase {

	/**
	 * Dummy future date for use by the tests.
	 *
	 * @var string|null Date in the future.
	 */
	private $future_date = null;

	/**
	 * Dummy past date for use by the tests.
	 *
	 * @var string|null Date in the past.
	 */
	private $past_date = null;

	/**
	 * Holds the instance of the class being tested.
	 *
	 * @var Mockery\Mock|Addon_Manager_Double
	 */
	protected $instance;

	/**
	 * Setup the tests.
	 *
	 * @return void
	 */
	protected function set_up() {
		parent::set_up();
		$this->stubTranslationFunctions();

		$this->instance = Mockery::mock( Addon_Manager_Double::class )
			->shouldAllowMockingProtectedMethods()
			->makePartial();
	}

	/**
	 * Tests retrieval of site information that will return the defaults.
	 *
	 * @covers ::get_subscriptions
	 * @covers ::get_site_information
	 *
	 * @return void
	 */
	public function test_get_subscriptions_with_no_installed_addons() {
		$this->instance
			->expects( 'has_installed_addons' )
			->once()
			->andReturnFalse();

		$this->instance
			->expects( 'get_site_information_default' )
			->once()
			->andReturn(
				(object) [
					'subscriptions' => [],
				],
			);

		$this->assertEquals( [], $this->instance->get_subscriptions() );
	}

	/**
	 * Tests retrieval of site information that will return the defaults.
	 *
	 * @covers WPSEO_Addon_Manager::get_subscriptions
	 * @covers WPSEO_Addon_Manager::get_site_information
	 *
	 * @return void
	 */
	public function test_get_subscriptions_with_site_transient() {
		$this->instance
			->expects( 'has_installed_addons' )
			->once()
			->andReturnTrue();

		$this->instance
			->expects( 'get_site_information_transient' )
			->once()
			->andReturn(
				(object) [
					'subscriptions' => [],
				],
			);

		$this->assertEquals( [], $this->instance->get_subscriptions() );
	}

	/**
	 * Tests retrieval of site information that will return the defaults.
	 *
	 * @covers ::get_subscriptions
	 * @covers ::get_site_information
	 *
	 * @return void
	 */
	public function test_get_subscriptions_with_current_sites() {
		$this->instance
			->expects( 'has_installed_addons' )
			->once()
			->andReturnTrue();

		$this->instance
			->expects( 'get_site_information_transient' )
			->once()
			->andReturnNull();

		$subscriptions = (object) [
			'url'           => 'https://example.org',
			'subscriptions' => [
				(object) [
					'expiryDate' => 'date',
					'renewalUrl' => 'url',
					'product'    => (object) [
						'version'     => '1.0',
						'name'        => 'product',
						'slug'        => 'product-slug',
						'lastUpdated' => 'date',
						'storeUrl'    => 'store-url',
						'download'    => 'download-url',
						'changelog'   => 'changelog',
					],
				],
			],
		];

		$this->instance
			->expects( 'request_current_sites' )
			->once()
			->andReturn( $subscriptions );

		$this->instance
			->expects( 'map_site_information' )
			->once()
			->with( $subscriptions )
			->andReturn( $subscriptions );

		$this->instance
			->expects( 'set_site_information_transient' )
			->once()
			->with( $subscriptions );

		$this->assertEquals( $subscriptions->subscriptions, $this->instance->get_subscriptions() );
	}

	/**
	 * Tests retrieval of site information that will return the defaults.
	 *
	 * @covers ::get_subscriptions
	 * @covers ::get_site_information
	 *
	 * @return void
	 */
	public function test_get_subscriptions_with_no_current_sites_found() {
		$this->instance
			->expects( 'has_installed_addons' )
			->once()
			->andReturnTrue();

		$this->instance
			->expects( 'get_site_information_transient' )
			->once()
			->andReturnNull();

		$this->instance
			->expects( 'request_current_sites' )
			->once()
			->andReturnFalse();

		$default = (object) [
			'subscriptions' => [],
		];

		$this->instance
			->expects( 'get_site_information_default' )
			->once()
			->andReturn( $default );

		$this->instance
			->expects( 'set_site_information_transient' )
			->once()
			->with( $default, ( 5 * \MINUTE_IN_SECONDS ) );

		$this->assertEquals( [], $this->instance->get_subscriptions() );
	}

	/**
	 * Tests that a failed request is only remembered for a short time, and is not repeated within the same request.
	 *
	 * @covers ::get_myyoast_site_information
	 *
	 * @return void
	 */
	public function test_get_myyoast_site_information_with_failed_request() {
		$default = (object) [
			'url'           => 'https://example.org',
			'subscriptions' => [],
		];

		$this->instance
			->expects( 'get_site_information_transient' )
			->once()
			->andReturnFalse();

		$this->instance
			->expects( 'request_current_sites' )
			->once()
			->andReturnFalse();

		$this->instance
			->expects( 'map_site_information' )
			->never();

		$this->instance
			->expects( 'get_site_information_default' )
			->once()
			->andReturn( $default );

		$this->instance
			->expects( 'set_site_information_transient' )
			->once()
			->with( $default, ( 5 * \MINUTE_IN_SECONDS ) );

		$this->assertSame( $default, $this->instance->get_myyoast_site_information() );
		$this->assertSame( $default, $this->instance->get_myyoast_site_information() );
	}

	/**
	 * Tests retrieval of a subscription
	 *
	 * @covers ::get_subscription
	 *
	 * @return void
	 */
	public function test_get_subscription() {
		$subscription = (object) [
			'product' => (object) [
				'slug' => 'wordpress-seo',
			],
		];

		$this->instance
			->expects( 'get_subscriptions' )
			->once()
			->andReturn( (object) [ $subscription ] );

		$this->assertEquals(
			$subscription,
			$this->instance->get_subscription( 'wordpress-seo' ),
		);
	}

	/**
	 * Tests retrieval of an non-existing subscription.
	 *
	 * @covers ::get_subscription
	 *
	 * @return void
	 */
	public function test_get_subscription_not_found() {
		$subscription = (object) [
			'product' => (object) [
				'slug' => 'wordpress-seo',
			],
		];

		$this->instance
			->expects( 'get_subscriptions' )
			->once()
			->andReturn( (object) [ $subscription ] );

		$this->assertFalse( $this->instance->get_subscription( 'non-existing' ) );
	}

	/**
	 * Tests the retrieval of subscriptions for the active addons.
	 *
	 * @covers ::get_subscriptions_for_active_addons
	 *
	 * @return void
	 */
	public function test_get_subscriptions_for_active_addons() {
		$this->instance
			->expects( 'get_active_addons' )
			->once()
			->andReturn(
				[
					'wp-seo-premium.php' => [
						'Version' => '10.0',
					],
				],
			);

		$this->instance
			->expects( 'get_subscriptions' )
			->once()
			->andReturn( $this->get_subscriptions() );

		$product_helper_mock = Mockery::mock( Product_Helper::class );
		$product_helper_mock->expects( 'is_premium' )->once()->andReturn( false );

		$container = $this->create_container_with(
			[
				Product_Helper::class => $product_helper_mock,
			],
		);

		Monkey\Functions\expect( 'YoastSEO' )
			->once()
			->andReturn( (object) [ 'helpers' => $this->create_helper_surface( $container ) ] );

		$this->assertEquals(
			[
				'yoast-seo-wordpress-premium' => (object) [
					'expiry_date' => $this->get_future_date(),
					'product'     => (object) [
						'version'      => '10.0',
						'name'         => 'Extension',
						'slug'         => 'yoast-seo-wordpress-premium',
						'last_updated' => 'yesterday',
						'store_url'    => 'https://example.org/store',
						'download'     => 'https://example.org/extension.zip',
						'changelog'    => 'changelog',
					],
				],
			],
			$this->instance->get_subscriptions_for_active_addons(),
		);
	}

	/**
	 * Tests the retrieval of addons and their filenames.
	 *
	 * @covers ::get_addon_filenames
	 *
	 * @return void
	 */
	public function test_get_addon_filenames() {
		$actual = $this->instance->get_addon_filenames();

		$this->assertSame(
			[
				'wp-seo-premium.php'    => 'yoast-seo-wordpress-premium',
				'wpseo-news.php'        => 'yoast-seo-news',
				'video-seo.php'         => 'yoast-seo-video',
				'wpseo-woocommerce.php' => 'yoast-seo-woocommerce',
				'local-seo.php'         => 'yoast-seo-local',
			],
			$actual,
		);
	}

	/**
	 * Tests the lookup of a plugin slug to a plugin file.
	 *
	 * @covers ::get_plugin_file
	 *
	 * @return void
	 */
	public function test_get_plugin_file() {
		$this->instance
			->expects( 'get_plugins' )
			->once()
			->andReturn(
				[
					'wp-seo-premium.php'         => [ 'Version' => '10.0' ],
					'no-yoast-seo-extension-php' => [ 'Version' => '10.0' ],
					'wpseo-news.php'             => [ 'Version' => '9.5' ],
				],
			);

		$actual = $this->instance->get_plugin_file( 'yoast-seo-news' );

		$this->assertSame( 'wpseo-news.php', $actual );
	}

	/**
	 * Tests the lookup of a plugin slug to a plugin file.
	 *
	 * @covers ::get_plugin_file
	 *
	 * @return void
	 */
	public function test_get_plugin_file_nonexistent_plugin() {
		$this->instance
			->expects( 'get_plugins' )
			->once()
			->andReturn(
				[
					'wp-seo-premium.php'         => [ 'Version' => '10.0' ],
					'no-yoast-seo-extension-php' => [ 'Version' => '10.0' ],
					'wpseo-news.php'             => [ 'Version' => '9.5' ],
				],
			);

		$actual = $this->instance->get_plugin_file( 'some-other-plugin-slug' );

		$this->assertFalse( $actual );
	}

	/**
	 * Tests the retrieval of installed addon versions.
	 *
	 * @covers ::get_installed_addons_versions
	 *
	 * @return void
	 */
	public function test_get_installed_addons_versions() {
		$this->instance
			->expects( 'get_installed_addons' )
			->once()
			->andReturn(
				[
					'wp-seo-premium.php' => [
						'Version' => '10.0',
					],
				],
			);

		$product_helper_mock = Mockery::mock( Product_Helper::class );
		$product_helper_mock->expects( 'is_premium' )->once()->andReturn( false );

		$container = $this->create_container_with(
			[
				Product_Helper::class => $product_helper_mock,
			],
		);

		Monkey\Functions\expect( 'YoastSEO' )
			->once()
			->andReturn( (object) [ 'helpers' => $this->create_helper_surface( $container ) ] );

		$this->assertEquals(
			[
				'yoast-seo-wordpress-premium' => '10.0',
			],
			$this->instance->get_installed_addons_versions(),
		);
	}

	/**
	 * Tests retrieval of the plugin information.
	 *
	 * @dataProvider get_plugin_information_provider
	 *
	 * @covers       ::get_plugin_information
	 *
	 * @param string $action   The action to use.
	 * @param array  $args     The arguments to pass to the method.
	 * @param mixed  $expected Expected value.
	 * @param string $message  The message when test fails.
	 *
	 * @return void
	 */
	public function test_get_plugin_information( $action, $args, $expected, $message ) {
		$this->stubTranslationFunctions();

		$this->instance
			->shouldReceive( 'get_subscriptions' )
			->atMost()
			->times( 1 )
			->andReturn( $this->get_subscriptions() );

		Monkey\Functions\expect( 'get_plugin_updates' )
			->andReturn(
				[
					'wordpress-seo/wp-seo.php' => [
						'update' => [
							'tested'       => \YOAST_SEO_WP_TESTED,
							'requires_php' => \YOAST_SEO_PHP_REQUIRED,
							'requires'     => \YOAST_SEO_WP_REQUIRED,
						],
					],
				],
			);

		$this->assertEquals(
			$expected,
			$this->instance->get_plugin_information( false, $action, (object) $args ),
			$message,
		);
	}

	/**
	 * Tests the validation of a valid subscription.
	 *
	 * @covers ::has_valid_subscription
	 *
	 * @return void
	 */
	public function test_has_valid_subscription() {
		$this->instance
			->expects( 'get_subscriptions' )
			->once()
			->andReturn( $this->get_subscriptions() );

		$this->assertEquals(
			true,
			$this->instance->has_valid_subscription( 'yoast-seo-wordpress-premium' ),
		);
	}

	/**
	 * Tests the validation of an invalid subscription.
	 *
	 * @covers ::has_valid_subscription
	 *
	 * @return void
	 */
	public function test_has_valid_subscription_with_an_expired_subscription() {
		$this->instance
			->expects( 'get_subscriptions' )
			->once()
			->andReturn( $this->get_subscriptions() );

		$this->assertEquals(
			false,
			$this->instance->has_valid_subscription( 'yoast-seo-news' ),
		);
	}

	/**
	 * Tests the validation of an unknown subscription.
	 *
	 * @covers ::has_valid_subscription
	 *
	 * @return void
	 */
	public function test_has_valid_subscription_with_an_unknown_subscription() {
		$this->instance
			->expects( 'get_subscriptions' )
			->once()
			->andReturn( $this->get_subscriptions() );

		$this->assertEquals(
			false,
			$this->instance->has_valid_subscription( 'unknown-slug' ),
		);
	}

	/**
	 * Tests the check for updates when no data has been given.
	 *
	 * @dataProvider check_for_updates_provider
	 *
	 * @covers ::check_for_updates
	 *
	 * @param array  $addons   The 'installed' addons.
	 * @param array  $data     Data being send to the method.
	 * @param mixed  $expected The expected value.
	 * @param string $message  Message to show when test fails.
	 *
	 * @return void
	 */
	public function test_check_for_updates( $addons, $data, $expected, $message ) {
		$this->stubTranslationFunctions();

		$this->instance
			->shouldReceive( 'get_installed_addons' )
			->atMost()
			->times( 2 )
			->andReturn( $addons );

		$this->instance
			->shouldReceive( 'get_subscriptions' )
			->andReturn( $this->get_subscriptions() );

		$this->instance
			->shouldReceive( 'extract_yoast_data' )
			->with( $data )
			->andReturn(
				(object) [
					'requires' => \YOAST_SEO_WP_REQUIRED,
				],
			);

		if ( ! empty( $addons ) ) {
			$product_helper_mock = Mockery::mock( Product_Helper::class );
			$product_helper_mock->shouldReceive( 'is_premium' )->atMost()->times( 2 )->andReturn( false );

			$container = $this->create_container_with(
				[
					Product_Helper::class => $product_helper_mock,
				],
			);

			Monkey\Functions\expect( 'YoastSEO' )
				->atMost()->times( 2 )
				->andReturn( (object) [ 'helpers' => $this->create_helper_surface( $container ) ] );
		}

		Monkey\Functions\expect( 'get_plugin_updates' )
			->andReturn(
				[
					'wordpress-seo/wp-seo.php' => [
						'update' => [
							'tested'       => \YOAST_SEO_WP_REQUIRED,
							'requires_php' => '7.4',
						],
					],
				],
			);

		global $wp_version;
		$wp_version = \YOAST_SEO_WP_REQUIRED;
		$this->assertEquals( $expected, $this->instance->check_for_updates( $data ), $message );

		// Now check that the Premium plugin won't show updates, if the requirement for the WP version coming from Yoast free, is not met.
		if ( isset( $addons['wp-seo-premium.php'] ) ) {
			$wp_version = '6.9';
			$updates    = $this->instance->check_for_updates( $data );

			$this->assertTrue( isset( $updates->no_update['wp-seo-premium.php'] ) );
			$this->assertFalse( isset( $updates->response['wp-seo-premium.php'] ) );
		}
	}

	/**
	 * Tests that a Premium update is held back until the matching Yoast SEO version is available,
	 * and that an add-on without an update does not keep an earlier offer.
	 *
	 * @dataProvider holds_back_premium_provider
	 *
	 * @covers ::check_for_updates
	 * @covers ::is_held_back_until_free_available
	 * @covers ::get_yoast_seo_version
	 * @covers ::get_major_minor
	 *
	 * @param string      $plugin_file            The add-on plugin file.
	 * @param string      $slug                   The add-on subscription slug.
	 * @param string      $installed_version      The installed add-on version.
	 * @param string      $offered_version        The add-on version offered by the My Yoast API.
	 * @param string|null $installed_free_version The Yoast SEO version on disk, null when unknown.
	 * @param string|null $free_new_version       The latest Yoast SEO version the site can see, null when unknown.
	 * @param string      $expected_location      Where the add-on should end up: 'response' or 'no_update'.
	 * @param string      $message                Message to show when the test fails.
	 *
	 * @return void
	 */
	public function test_check_for_updates_holds_back_premium_until_free_available( $plugin_file, $slug, $installed_version, $offered_version, $installed_free_version, $free_new_version, $expected_location, $message ) {
		$addons = [ $plugin_file => [ 'Version' => $installed_version ] ];

		$this->instance
			->shouldReceive( 'get_installed_addons' )
			->andReturn( $addons );

		$this->instance
			->shouldReceive( 'get_subscriptions' )
			->andReturn( $this->build_subscriptions( $plugin_file, $slug, $offered_version ) );

		$plugins = [];
		if ( $installed_free_version !== null ) {
			$plugins[ \WPSEO_BASENAME ] = [ 'Version' => $installed_free_version ];
		}

		$this->instance
			->shouldReceive( 'get_plugins' )
			->andReturn( $plugins );

		$yoast_free_data = [ 'requires' => \YOAST_SEO_WP_REQUIRED ];
		if ( $free_new_version !== null ) {
			$yoast_free_data['new_version'] = $free_new_version;
		}

		$this->instance
			->shouldReceive( 'extract_yoast_data' )
			->andReturn( (object) $yoast_free_data );

		$product_helper_mock = Mockery::mock( Product_Helper::class );
		$product_helper_mock->shouldReceive( 'is_premium' )->andReturn( false );

		$container = $this->create_container_with(
			[
				Product_Helper::class => $product_helper_mock,
			],
		);

		Monkey\Functions\expect( 'YoastSEO' )
			->zeroOrMoreTimes()
			->andReturn( (object) [ 'helpers' => $this->create_helper_surface( $container ) ] );

		global $wp_version;
		$wp_version = \YOAST_SEO_WP_REQUIRED;

		$data = (object) [
			'response'  => [
				$plugin_file => (object) [ 'new_version' => 'earlier-offer' ],
			],
			'no_update' => [],
		];

		$result = $this->instance->check_for_updates( $data );

		if ( $expected_location === 'response' ) {
			$this->assertArrayHasKey( $plugin_file, $result->response, $message );
			$this->assertSame( $offered_version, $result->response[ $plugin_file ]->new_version, $message );
			$this->assertArrayNotHasKey( $plugin_file, $result->no_update, $message );
		}
		else {
			$this->assertArrayHasKey( $plugin_file, $result->no_update, $message );
			$this->assertArrayNotHasKey( $plugin_file, $result->response, $message );
		}
	}

	/**
	 * Provides data to the Premium hold-back test.
	 *
	 * @return array<string, array<string, string|null>> Values for the test.
	 */
	public static function holds_back_premium_provider() {
		return [
			'Premium ahead of Free is hidden'                      => [
				'plugin_file'            => 'wp-seo-premium.php',
				'slug'                   => 'yoast-seo-wordpress-premium',
				'installed_version'      => '9.0',
				'offered_version'        => '10.0',
				'installed_free_version' => '9.0',
				'free_new_version'       => '9.0',
				'expected_location'      => 'no_update',
				'message'                => 'Premium 10.0 must be hidden while Free is only 9.0.',
			],
			'Premium matching the Free on offer is shown'          => [
				'plugin_file'            => 'wp-seo-premium.php',
				'slug'                   => 'yoast-seo-wordpress-premium',
				'installed_version'      => '9.0',
				'offered_version'        => '10.0',
				'installed_free_version' => '9.0',
				'free_new_version'       => '10.0',
				'expected_location'      => 'response',
				'message'                => 'Premium 10.0 must be shown once Free 10.0 is available.',
			],
			'Premium matching the installed Free is shown'         => [
				'plugin_file'            => 'wp-seo-premium.php',
				'slug'                   => 'yoast-seo-wordpress-premium',
				'installed_version'      => '9.0',
				'offered_version'        => '10.0',
				'installed_free_version' => '10.0',
				'free_new_version'       => '9.0',
				'expected_location'      => 'response',
				'message'                => 'Premium 10.0 must be shown when Free 10.0 is already installed.',
			],
			'Premium matching an installed Free pre-release is shown' => [
				'plugin_file'            => 'wp-seo-premium.php',
				'slug'                   => 'yoast-seo-wordpress-premium',
				'installed_version'      => '9.0',
				'offered_version'        => '10.0',
				'installed_free_version' => '10.0-RC1',
				'free_new_version'       => '9.0',
				'expected_location'      => 'response',
				'message'                => 'Premium 10.0 must be shown when a Free 10.0 pre-release is installed.',
			],
			'Loaded Free is used when the one on disk is unknown'  => [
				'plugin_file'            => 'wp-seo-premium.php',
				'slug'                   => 'yoast-seo-wordpress-premium',
				'installed_version'      => '9.0',
				'offered_version'        => '10.0',
				'installed_free_version' => null,
				'free_new_version'       => '9.0',
				'expected_location'      => 'no_update',
				'message'                => 'Premium 10.0 must be hidden when the Free version on disk is unknown and the loaded Free is older.',
			],
			'Premium patch on the installed Premium line is shown' => [
				'plugin_file'            => 'wp-seo-premium.php',
				'slug'                   => 'yoast-seo-wordpress-premium',
				'installed_version'      => '10.0',
				'offered_version'        => '10.0.1',
				'installed_free_version' => '9.0',
				'free_new_version'       => '9.0',
				'expected_location'      => 'response',
				'message'                => 'Premium patch 10.0.1 must be shown to a site that already runs Premium 10.0.',
			],
			'Premium is shown when the Free on offer is unknown'   => [
				'plugin_file'            => 'wp-seo-premium.php',
				'slug'                   => 'yoast-seo-wordpress-premium',
				'installed_version'      => '9.0',
				'offered_version'        => '10.0',
				'installed_free_version' => '9.0',
				'free_new_version'       => null,
				'expected_location'      => 'response',
				'message'                => 'Premium 10.0 must be shown when the Free version on offer is unknown.',
			],
			'Non-Premium add-on ahead of Free is shown'            => [
				'plugin_file'            => 'wpseo-news.php',
				'slug'                   => 'yoast-seo-news',
				'installed_version'      => '9.0',
				'offered_version'        => '10.0',
				'installed_free_version' => '9.0',
				'free_new_version'       => '9.0',
				'expected_location'      => 'response',
				'message'                => 'Only Premium is held back, so News must still be shown.',
			],
			'Up-to-date add-on does not keep an earlier offer'     => [
				'plugin_file'            => 'wpseo-news.php',
				'slug'                   => 'yoast-seo-news',
				'installed_version'      => '10.0',
				'offered_version'        => '10.0',
				'installed_free_version' => '9.0',
				'free_new_version'       => '9.0',
				'expected_location'      => 'no_update',
				'message'                => 'An add-on without an update must not keep an earlier offer.',
			],
		];
	}

	/**
	 * Tests checking if given value is a Yoast addon.
	 *
	 * @covers ::is_yoast_addon
	 *
	 * @return void
	 */
	public function test_is_yoast_addon() {
		$product_helper_mock = Mockery::mock( Product_Helper::class );
		$product_helper_mock->expects( 'is_premium' )->twice()->andReturn( false );

		$container = $this->create_container_with(
			[
				Product_Helper::class => $product_helper_mock,
			],
		);

		Monkey\Functions\expect( 'YoastSEO' )
			->twice()
			->andReturn( (object) [ 'helpers' => $this->create_helper_surface( $container ) ] );

		$this->assertTrue( $this->instance->is_yoast_addon( 'wp-seo-premium.php' ) );
		$this->assertFalse( $this->instance->is_yoast_addon( 'non-wp-seo-addon.php' ) );
	}

	/**
	 * Tests retrieval of slug for given plugin file.
	 *
	 * @covers ::get_slug_by_plugin_file
	 *
	 * @return void
	 */
	public function test_get_slug_by_plugin_file() {
		$product_helper_mock = Mockery::mock( Product_Helper::class );
		$product_helper_mock->expects( 'is_premium' )->twice()->andReturn( false );

		$container = $this->create_container_with(
			[
				Product_Helper::class => $product_helper_mock,
			],
		);

		Monkey\Functions\expect( 'YoastSEO' )
			->twice()
			->andReturn( (object) [ 'helpers' => $this->create_helper_surface( $container ) ] );

		$this->assertEquals( 'yoast-seo-wordpress-premium', $this->instance->get_slug_by_plugin_file( 'wp-seo-premium.php' ) );
		$this->assertEquals( '', $this->instance->get_slug_by_plugin_file( 'non-wp-seo-addon.php' ) );
	}

	/**
	 * Tests the conversion from a subscription to a plugin array.
	 *
	 * @dataProvider convert_subscription_to_plugin_dataprovider
	 *
	 * @covers ::convert_subscription_to_plugin
	 *
	 * @param object $subscription    The subscription to convert.
	 * @param object $expected_result The expected result.
	 *
	 * @return void
	 */
	public function test_convert_subscription_to_plugin( $subscription, $expected_result ) {

		$result = $this->instance->convert_subscription_to_plugin( $subscription );
		$this->assertEquals( $expected_result, $result );
	}

	/**
	 * Data provider for test_convert_subscription_to_plugin.
	 *
	 * @return array<string, array<string, object>> The data for test_convert_subscription_to_plugin.
	 */
	public static function convert_subscription_to_plugin_dataprovider() {
		$full_subscription    = [
			'version'      => '10.0',
			'name'         => 'Extension',
			'slug'         => 'yoast-seo-wordpress-premium',
			'last_updated' => 'yesterday',
			'store_url'    => 'https://example.org/store',
			'download'     => 'https://example.org/extension.zip',
			'changelog'    => 'changelog',
		];
		$partial_subscription = $full_subscription;
		unset( $partial_subscription['changelog'] );
		unset( $partial_subscription['version'] );

		$expected_plugin_conversion_with_proper_subscription_data  = [
			'new_version'      => '10.0',
			'name'             => 'Extension',
			'slug'             => 'yoast-seo-wordpress-premium',
			'plugin'           => '',
			'url'              => 'https://example.org/store',
			'last_update'      => 'yesterday',
			'homepage'         => 'https://example.org/store',
			'download_link'    => 'https://example.org/extension.zip',
			'package'          => 'https://example.org/extension.zip',
			'sections'         => [
				'changelog' => 'changelog',
				'support'   => '<h4>Need support?</h4><p>You can probably find an answer to your question in our <a href="https://yoast.com/help/">help center</a>. If you still need support and have an active subscription for this product, please email <a href="mailto:support@yoast.com">support@yoast.com</a>.</p>',
			],
			'icons'            => [
				'2x' => 'https://yoa.st/yoast-seo-icon',
			],
			'update_supported' => true,
			'banners'          => [
				'high' => 'https://yoa.st/yoast-seo-banner-premium',
				'low'  => 'https://yoa.st/yoast-seo-banner-low-premium',
			],
			'tested'           => \YOAST_SEO_WP_TESTED,
			'requires_php'     => \YOAST_SEO_PHP_REQUIRED,
			'requires'         => null,
		];
		$expected_plugin_conversion_with_partial_subscription_data = $expected_plugin_conversion_with_proper_subscription_data;

		$expected_plugin_conversion_with_partial_subscription_data['sections']['changelog'] = '';
		$expected_plugin_conversion_with_partial_subscription_data['new_version']           = '';

		return [
			'Converting a subscription with full data'    => [
				'subscription'    => (object) [
					'product' => (object) $full_subscription,
				],
				'expected_result' => (object) $expected_plugin_conversion_with_proper_subscription_data,
			],
			'Converting a subscription with partial data' => [
				'subscription'    => (object) [
					'product' => (object) $partial_subscription,
				],
				'expected_result' => (object) $expected_plugin_conversion_with_partial_subscription_data,
			],
		];
	}

	/**
	 * Tests get_installed_plugins with no Yoast addons installed.
	 *
	 * @covers ::get_installed_addons
	 *
	 * @return void
	 */
	public function test_get_installed_addons_with_no_yoast_addons_installed() {
		$this->instance
			->expects( 'get_plugins' )
			->once()
			->andReturn(
				[
					'no-yoast-seo-extension-php' => [
						'Version' => '10.0',
					],
				],
			);

		$product_helper_mock = Mockery::mock( Product_Helper::class );
		$product_helper_mock->expects( 'is_premium' )->once()->andReturn( false );

		$container = $this->create_container_with(
			[
				Product_Helper::class => $product_helper_mock,
			],
		);

		Monkey\Functions\expect( 'YoastSEO' )
			->once()
			->andReturn( (object) [ 'helpers' => $this->create_helper_surface( $container ) ] );

		$this->assertEquals(
			[],
			$this->instance->get_installed_addons(),
		);
	}

	/**
	 * Tests get_installed_plugins with no Yoast addons installed.
	 *
	 * @covers ::has_installed_addons
	 *
	 * @return void
	 */
	public function test_has_installed_addons() {
		$this->instance
			->expects( 'get_installed_addons' )
			->once()
			->andReturn(
				[
					'wp-seo-premium.php' => [
						'Version' => '10.0',
					],
				],
			);

		$this->assertTrue( $this->instance->has_installed_addons() );
	}

	/**
	 * Tests get_installed_plugins with one Yoast addon installed.
	 *
	 * @covers WPSEO_Addon_Manager::get_installed_addons
	 *
	 * @return void
	 */
	public function test_get_installed_addons_with_yoast_addon_installed() {
		$this->instance
			->expects( 'get_plugins' )
			->once()
			->andReturn(
				[
					'wp-seo-premium.php' => [
						'Version' => '10.0',
					],
				],
			);

		$product_helper_mock = Mockery::mock( Product_Helper::class );
		$product_helper_mock->expects( 'is_premium' )->once()->andReturn( false );

		$container = $this->create_container_with(
			[
				Product_Helper::class => $product_helper_mock,
			],
		);

		Monkey\Functions\expect( 'YoastSEO' )
			->once()
			->andReturn( (object) [ 'helpers' => $this->create_helper_surface( $container ) ] );

		$this->assertEquals(
			[
				'wp-seo-premium.php' => [
					'Version' => '10.0',
				],
			],
			$this->instance->get_installed_addons(),
		);
	}

	/**
	 * Tests get_installed_plugins with no Yoast addons installed.
	 *
	 * @covers ::get_active_addons
	 *
	 * @return void
	 */
	public function test_get_active_addons() {
		$this->instance
			->expects( 'get_plugins' )
			->once()
			->andReturn(
				[
					'wp-seo-premium.php'         => [ 'Version' => '10.0' ],
					'no-yoast-seo-extension-php' => [ 'Version' => '10.0' ],
					'wpseo-news.php'             => [ 'Version' => '9.5' ],
				],
			);

		$this->instance
			->expects( 'is_plugin_active' )
			->times( 2 )
			->andReturn( true, false );

		$product_helper_mock = Mockery::mock( Product_Helper::class );
		$product_helper_mock->expects( 'is_premium' )->times( 3 )->andReturn( false );

		$container = $this->create_container_with(
			[
				Product_Helper::class => $product_helper_mock,
			],
		);

		Monkey\Functions\expect( 'YoastSEO' )
			->times( 3 )
			->andReturn( (object) [ 'helpers' => $this->create_helper_surface( $container ) ] );

		$this->assertEquals(
			[
				'wp-seo-premium.php' => [
					'Version' => '10.0',
				],
			],
			$this->instance->get_active_addons(),
		);
	}

	/**
	 * Provides data to the check_for_updates test.
	 *
	 * @return array Values for the test.
	 */
	public static function check_for_updates_provider() {
		return [
			[
				'addons'   => [],
				'data'     => false,
				'expected' => false,
				'message'  => 'Tests with false given as data',
			],
			[
				'addons'   => [],
				'data'     => [],
				'expected' => [],
				'message'  => 'Tests with empty array given as data',
			],
			[
				'addons'   => [],
				'data'     => null,
				'expected' => null,
				'message'  => 'Tests with null given as data',
			],
			[
				'addons'   => [],
				'data'     => (object) [ 'response' => [] ],
				'expected' => (object) [ 'response' => [] ],
				'message'  => 'Tests with no installed addons',
			],
			[
				'addons'   => [
					[
						'wpseo-news.php' => [
							'Version' => '9.5',
						],
					],
				],
				'data'     => (object) [ 'response' => [] ],
				'expected' => (object) [ 'response' => [] ],
				'message'  => 'Tests an addon without a subscription',
			],
			[
				'addons'   => [
					[
						'wps-seo-premium.php' => [
							'Version' => '10.0',
						],
					],
				],
				'data'     => (object) [ 'response' => [] ],
				'expected' => (object) [ 'response' => [] ],
				'message'  => 'Tests an addon with a subscription and no updates available',
			],
			[
				'addons'   => [
					'wp-seo-premium.php' => [
						'Version' => '9.0',
					],
				],
				'data'     => (object) [ 'response' => [] ],
				'expected' => (object) [
					'response' => [
						'wp-seo-premium.php' => (object) [
							'new_version'      => '10.0',
							'name'             => 'Extension',
							'slug'             => 'yoast-seo-wordpress-premium',
							'plugin'           => 'wp-seo-premium.php',
							'url'              => 'https://example.org/store',
							'last_update'      => 'yesterday',
							'homepage'         => 'https://example.org/store',
							'download_link'    => 'https://example.org/extension.zip',
							'package'          => 'https://example.org/extension.zip',
							'sections'         => [
								'changelog' => 'changelog',
								'support'   => '<h4>Need support?</h4><p>You can probably find an answer to your question in our <a href="https://yoast.com/help/">help center</a>. If you still need support and have an active subscription for this product, please email <a href="mailto:support@yoast.com">support@yoast.com</a>.</p>',
							],
							'icons'            => [
								'2x' => 'https://yoa.st/yoast-seo-icon',
							],
							'update_supported' => true,
							'banners'          => [
								'high' => 'https://yoa.st/yoast-seo-banner-premium',
								'low'  => 'https://yoa.st/yoast-seo-banner-low-premium',
							],
							'tested'           => \YOAST_SEO_WP_TESTED,
							'requires_php'     => \YOAST_SEO_PHP_REQUIRED,
							'requires'         => \YOAST_SEO_WP_REQUIRED,
						],
					],
				],
				'message'  => 'Tests an addon with a subscription and an update available',
			],
		];
	}

	/**
	 * Provides data to the get_plugin_information test.
	 *
	 * @return array Values for the test.
	 */
	public static function get_plugin_information_provider() {
		return [
			[
				'action'   => 'wrong_action',
				'args'     => [],
				'expected' => false,
				'message'  => 'Tests with an unexpected action.',
			],
			[
				'action'   => 'plugin_information',
				'args'     => [],
				'expected' => false,
				'message'  => 'Tests with slug missing in the arguments.',
			],
			[
				'action'   => 'plugin_information',
				'args'     => [ 'slug' => 'unkown_slug' ],
				'expected' => false,
				'message'  => 'Tests with a non Yoast addon slug given as argument.',
			],
			[
				'action'   => 'plugin_information',
				'args'     => [ 'slug' => 'yoast-seo-wordpress-premium' ],
				'expected' => (object) [
					'new_version'      => '10.0',
					'name'             => 'Extension',
					'slug'             => 'yoast-seo-wordpress-premium',
					'plugin'           => '',
					'url'              => 'https://example.org/store',
					'last_update'      => 'yesterday',
					'homepage'         => 'https://example.org/store',
					'download_link'    => 'https://example.org/extension.zip',
					'package'          => 'https://example.org/extension.zip',
					'sections'         => [
						'changelog' => 'changelog',
						'support'   => '<h4>Need support?</h4><p>You can probably find an answer to your question in our <a href="https://yoast.com/help/">help center</a>. If you still need support and have an active subscription for this product, please email <a href="mailto:support@yoast.com">support@yoast.com</a>.</p>',
					],
					'icons'            => [
						'2x' => 'https://yoa.st/yoast-seo-icon',
					],
					'update_supported' => true,
					'banners'          => [
						'high' => 'https://yoa.st/yoast-seo-banner-premium',
						'low'  => 'https://yoa.st/yoast-seo-banner-low-premium',
					],
					'tested'           => \YOAST_SEO_WP_TESTED,
					'requires_php'     => \YOAST_SEO_PHP_REQUIRED,
					'requires'         => \YOAST_SEO_WP_REQUIRED,
				],
				'message'  => 'Tests with a Yoast addon slug given as argument.',
			],
		];
	}

	/**
	 * Returns a list of 'subscription'.
	 *
	 * Created this method to keep a good readability.
	 *
	 * This method converts an array to an object by json encoding.
	 *
	 * @return stdClass Subscriptions.
	 */
	protected function get_subscriptions() {
		return \json_decode(
			WPSEO_Utils::format_json_encode(
				[
					'wp-seo-premium.php' => [
						'expiry_date' => $this->get_future_date(),
						'product'     => [
							'version'      => '10.0',
							'name'         => 'Extension',
							'slug'         => 'yoast-seo-wordpress-premium',
							'last_updated' => 'yesterday',
							'store_url'    => 'https://example.org/store',
							'download'     => 'https://example.org/extension.zip',
							'changelog'    => 'changelog',
						],
					],
					'wpseo-news.php'     => [
						'expiry_date' => $this->get_past_date(),
						'product'     => [
							'version'      => '10.0',
							'name'         => 'Extension',
							'slug'         => 'yoast-seo-news',
							'last_updated' => 'yesterday',
							'store_url'    => 'https://example.org/store',
							'download'     => 'https://example.org/extension.zip',
							'changelog'    => 'changelog',
						],
					],
				],
			),
			false,
		);
	}

	/**
	 * Builds a single-subscription object mirroring the My Yoast API response.
	 *
	 * @param string $plugin_file The add-on plugin file.
	 * @param string $slug        The add-on subscription slug.
	 * @param string $version     The add-on version offered by the API.
	 *
	 * @return stdClass The subscriptions object.
	 */
	protected function build_subscriptions( $plugin_file, $slug, $version ) {
		return \json_decode(
			WPSEO_Utils::format_json_encode(
				[
					$plugin_file => [
						'expiry_date' => $this->get_future_date(),
						'product'     => [
							'version'      => $version,
							'name'         => 'Extension',
							'slug'         => $slug,
							'last_updated' => 'yesterday',
							'store_url'    => 'https://example.org/store',
							'download'     => 'https://example.org/extension.zip',
							'changelog'    => 'changelog',
						],
					],
				],
			),
			false,
		);
	}

	/**
	 * Gets a date string that lies in the future.
	 *
	 * @return string Future date.
	 */
	protected function get_future_date() {
		$this->future_date ??= \gmdate( 'Y-m-d\TH:i:s\Z', ( \time() + \DAY_IN_SECONDS ) );

		return $this->future_date;
	}

	/**
	 * Gets a date string that lies in the past.
	 *
	 * @return string Past date.
	 */
	protected function get_past_date() {
		$this->past_date ??= \gmdate( 'Y-m-d\TH:i:s\Z', ( \time() - \DAY_IN_SECONDS ) );

		return $this->past_date;
	}

	/**
	 * Test get_myyoast_site_information function.
	 *
	 * Note that this only tests when a transient can be retrieved.
	 *
	 * @dataProvider get_myyoast_site_information_dataprovider
	 *
	 * @covers ::get_myyoast_site_information
	 *
	 * @param string $pagenow_new      What the value of global pagenow should be.
	 * @param mixed  $page             What the value of $_GET['page'] should be.
	 * @param bool   $call_quick       Whether the quick transient will be used.
	 * @param mixed  $transient_return The value the transient should return.
	 * @param mixed  $return_value     The return value.
	 *
	 * @return void
	 */
	public function test_get_myyoast_site_information( $pagenow_new, $page, $call_quick, $transient_return, $return_value ) {
		global $pagenow;
		$pagenow      = $pagenow_new;
		$_GET['page'] = $page;
		if ( $call_quick ) {
			Monkey\Functions\expect( 'get_transient' )
				->with( 'wpseo_site_information_quick' )
				->andReturn( $transient_return );
		}
		else {
			Monkey\Functions\expect( 'get_transient' )
				->with( 'wpseo_site_information' )
				->andReturn( $transient_return );
		}
		$this->assertEquals( $return_value, $this->instance->get_myyoast_site_information() );
	}

	/**
	 * Data provider for test_get_myyoast_site_information.
	 *
	 * @return array[] The data for test_get_myyoast_site_information.
	 */
	public static function get_myyoast_site_information_dataprovider() {
		$normal_call            = [
			'pagenow_new'      => 'plugins.php',
			'page'             => 'wpseo_licences',
			'call_quick'       => true,
			'transient_return' => 'test',
			'return_value'     => 'test',
		];
		$pagenow_other          = [
			'pagenow_new'      => 'non-existent.php',
			'page'             => 'wpseo_licences',
			'call_quick'       => true,
			'transient_return' => 'test',
			'return_value'     => 'test',
		];
		$no_quick_call          = [
			'pagenow_new'      => 'non-existent.php',
			'page'             => 'non_existent',
			'call_quick'       => false,
			'transient_return' => 'test',
			'return_value'     => 'test',
		];
		$page_null              = [
			'pagenow_new'      => 'non-existent.php',
			'page'             => null,
			'call_quick'       => false,
			'transient_return' => 'test',
			'return_value'     => 'test',
		];
		$page_other_than_string = [
			'pagenow_new'      => 'non-existent.php',
			'page'             => 13,
			'call_quick'       => false,
			'transient_return' => 'test',
			'return_value'     => 'test',
		];
		return [
			'Normal call'                        => $normal_call,
			'Pagenow set to something else than plugins.php or update-core.php' => $pagenow_other,
			'No quick call'                      => $no_quick_call,
			'Page is set to null'                => $page_null,
			'Page is something else than string' => $page_other_than_string,
		];
	}

	/**
	 * Data provider for create_notification
	 *
	 * @return array
	 */
	public static function data_provider_create_notification() {
		return [
			'Notification for Yoast SEO Premium' => [
				'product_name' => 'Yoast SEO Premium',
				'short_link'   => 'https://yoa.st/13j',
			],
			'Notification for Yoast Local SEO' => [
				'product_name' => 'Yoast Local SEO',
				'short_link'   => 'https://yoa.st/4xp',
			],
			'Notification for Yoast Video SEO' => [
				'product_name' => 'Yoast Video SEO',
				'short_link'   => 'https://yoa.st/4xq',
			],
			'Notification for Yoast News SEO' => [
				'product_name' => 'Yoast News SEO',
				'short_link'   => 'https://yoa.st/4xr',
			],
		];
	}

	/**
	 * Tests create_notification method.
	 *
	 * @covers ::create_notification
	 *
	 * @dataProvider data_provider_create_notification
	 *
	 * @param string $product_name The product name.
	 * @param string $short_link   The short link.
	 *
	 * @return void
	 */
	public function test_create_notification( $product_name, $short_link ) {

		Monkey\Functions\expect( 'sanitize_title_with_dashes' )
			->with( $product_name, null, 'save' )
			->once()
			->andReturn( $product_name );

		$short_link_mock = Mockery::mock( Short_Link_Helper::class );

		$short_link_mock->expects( 'get' )
			->once()
			->andReturn( $short_link );

		$container = $this->create_container_with(
			[
				Short_Link_Helper::class => $short_link_mock,
			],
		);

		$admin_user     = Mockery::mock( WP_User::class );
		$admin_user->ID = 1;

		Monkey\Functions\expect( 'get_current_user_id' )
			->twice()
			->andReturn( $admin_user->ID );

		Monkey\Functions\expect( 'YoastSEO' )
			->once()
			->andReturn( (object) [ 'helpers' => $this->create_helper_surface( $container ) ] );

		$notification = $this->instance->create_notification( $product_name, $short_link );

		$notification_options = [
			'type'         => 'error',
			'id'           => 'wpseo-dismiss-' . $product_name,
			'capabilities' => 'wpseo_manage_options',
		];

		$expected = new Yoast_Notification(
			'<strong> ' . $product_name . ' isn\'t working as expected </strong> and you are not receiving updates or support! Make sure to <a href="' . $short_link . '" target="_blank"> activate your product subscription in MyYoast</a> to unlock all the features of ' . $product_name . '.',
			$notification_options,
		);
		$this->assertEquals( $expected, $notification );
	}
}
