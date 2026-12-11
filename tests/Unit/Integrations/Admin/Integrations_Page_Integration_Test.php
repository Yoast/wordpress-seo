<?php

namespace Yoast\WP\SEO\Tests\Unit\Integrations\Admin;

use Brain\Monkey;
use Mockery;
use WPSEO_Admin_Asset_Manager;
use Yoast\WP\SEO\Conditionals\Abilities_API_Conditional;
use Yoast\WP\SEO\Conditionals\Admin_Conditional;
use Yoast\WP\SEO\Conditionals\Jetpack_Conditional;
use Yoast\WP\SEO\Conditionals\Third_Party\Elementor_Activated_Conditional;
use Yoast\WP\SEO\Dashboard\Infrastructure\Endpoints\Site_Kit_Consent_Management_Endpoint;
use Yoast\WP\SEO\Dashboard\Infrastructure\Integrations\Site_Kit;
use Yoast\WP\SEO\Helpers\Options_Helper;
use Yoast\WP\SEO\Integrations\Admin\Integrations_Page;
use Yoast\WP\SEO\MyYoast_Client\User_Interface\Integrations_Page_Script_Data;
use Yoast\WP\SEO\Schema\Application\Configuration\Schema_Configuration;
use Yoast\WP\SEO\Tests\Unit\TestCase;

/**
 * Class Integrations_Page_Integration_Test.
 *
 * @coversDefaultClass \Yoast\WP\SEO\Integrations\Admin\Integrations_Page
 * @covers \Yoast\WP\SEO\Integrations\Admin\Integrations_Page
 *
 * @group  integrations
 */
final class Integrations_Page_Integration_Test extends TestCase {

	/**
	 * The options' helper.
	 *
	 * @var Mockery\MockInterface|Options_Helper
	 */
	private $options_helper;

	/**
	 * The admin asset manager.
	 *
	 * @var Mockery\MockInterface|WPSEO_Admin_Asset_Manager
	 */
	private $admin_asset_manager;

	/**
	 * The elementor conditional.
	 *
	 * @var Mockery\MockInterface|Elementor_Activated_Conditional
	 */
	private $elementor_conditional;

	/**
	 * The jetpack conditional.
	 *
	 * @var Mockery\MockInterface|Jetpack_Conditional
	 */
	private $jetpack_conditional;

	/**
	 * The Site Kit configuration object.
	 *
	 * @var Mockery\MockInterface|Site_Kit
	 */
	private $site_kit_configuration;

	/**
	 * The Site Kit consent management endpoint object.
	 *
	 * @var Mockery\MockInterface|Site_Kit_Consent_Management_Endpoint
	 */
	private $site_kit_consent_management_endpoint;

	/**
	 * The schema configuration.
	 *
	 * @var Mockery\MockInterface|Schema_Configuration
	 */
	private $schema_configuration;

	/**
	 * The MyYoast connection script-data provider.
	 *
	 * @var Mockery\MockInterface|Integrations_Page_Script_Data
	 */
	private $myyoast_connection_script_data;

	/**
	 * The Abilities API conditional.
	 *
	 * @var Mockery\MockInterface|Abilities_API_Conditional
	 */
	private $abilities_api_conditional;

	/**
	 * The instance under test.
	 *
	 * @var Integrations_Page
	 */
	protected $instance;

	/**
	 * Sets up the tests.
	 *
	 * @return void
	 */
	protected function set_up() {
		parent::set_up();
		if ( ! \defined( 'WP_PLUGIN_DIR' ) ) {
			\define( 'WP_PLUGIN_DIR', '/' );
		}
		$this->options_helper                       = Mockery::mock( Options_Helper::class );
		$this->admin_asset_manager                  = Mockery::mock( WPSEO_Admin_Asset_Manager::class );
		$this->elementor_conditional                = Mockery::mock( Elementor_Activated_Conditional::class );
		$this->jetpack_conditional                  = Mockery::mock( Jetpack_Conditional::class );
		$this->site_kit_configuration               = Mockery::mock( Site_Kit::class );
		$this->site_kit_consent_management_endpoint = Mockery::mock( Site_Kit_Consent_Management_Endpoint::class );
		$this->schema_configuration                 = Mockery::mock( Schema_Configuration::class );
		$this->myyoast_connection_script_data       = Mockery::mock( Integrations_Page_Script_Data::class );
		$this->abilities_api_conditional            = Mockery::mock( Abilities_API_Conditional::class );

		$this->instance = new Integrations_Page(
			$this->admin_asset_manager,
			$this->options_helper,
			$this->elementor_conditional,
			$this->jetpack_conditional,
			$this->site_kit_configuration,
			$this->site_kit_consent_management_endpoint,
			$this->schema_configuration,
			$this->myyoast_connection_script_data,
			$this->abilities_api_conditional,
		);
	}

	/**
	 * Tests get_conditionals.
	 *
	 * @covers ::get_conditionals
	 *
	 * @return void
	 */
	public function test_get_conditionals() {
		$this->assertEquals(
			[ Admin_Conditional::class ],
			$this->instance->get_conditionals(),
		);
	}

	/**
	 * Tests the registration of the hooks.
	 *
	 * @covers ::register_hooks
	 *
	 * @return void
	 */
	public function test_register_hooks() {

		Monkey\Filters\expectAdded( 'wpseo_submenu_pages' );
		Monkey\Actions\expectAdded( 'admin_enqueue_scripts' );
		Monkey\Filters\expectAdded( 'removable_query_args' );

		$this->instance->register_hooks();

		$this->assertNotFalse( Monkey\Filters\has( 'wpseo_submenu_pages', [ $this->instance, 'add_submenu_page' ] ) );
		$this->assertNotFalse( Monkey\Actions\has( 'admin_enqueue_scripts', [ $this->instance, 'enqueue_assets' ] ) );
		$this->assertNotFalse( Monkey\Filters\has( 'removable_query_args', [ $this->instance, 'add_removable_query_args' ] ) );
	}

	/**
	 * Tests the MyYoast auto-connect trigger and its nonce are added to the removable query args.
	 *
	 * @covers ::add_removable_query_args
	 *
	 * @return void
	 */
	public function test_add_removable_query_args_with_myyoast_connection_trigger() {
		$_GET['start-myyoast-connection'] = '1';

		$this->assertSame(
			[ 'updated', 'start-myyoast-connection', '_wpnonce' ],
			$this->instance->add_removable_query_args( [ 'updated' ] ),
		);

		unset( $_GET['start-myyoast-connection'] );
	}

	/**
	 * Tests the generic nonce is left alone when the MyYoast auto-connect trigger is absent.
	 *
	 * @covers ::add_removable_query_args
	 *
	 * @return void
	 */
	public function test_add_removable_query_args_without_myyoast_connection_trigger() {
		$this->assertSame(
			[ 'updated' ],
			$this->instance->add_removable_query_args( [ 'updated' ] ),
		);
	}

	/**
	 * Tests the registration of the hooks.
	 *
	 * @covers ::enqueue_assets
	 *
	 * @return void
	 */
	public function test_enqueue_assets() {
		$_GET['page'] = 'wpseo_integrations';
		$this->admin_asset_manager->expects()->enqueue_style( 'admin-css' );
		$this->admin_asset_manager->expects()->enqueue_style( 'tailwind' );
		$this->admin_asset_manager->expects()->enqueue_style( 'monorepo' );
		$this->admin_asset_manager->expects()->enqueue_style( 'integrations-page' );
		$this->admin_asset_manager->expects()->enqueue_script( 'integrations-page' );

		$schema_api_integrations = [
			'woocommerce'     => [
				'isInstalled'          => false,
				'isActive'             => true,
				'isPrerequisiteActive' => false,
				'activationLink'       => 'nonce',
			],
			'tec'             => [
				'isActive' => false,
			],
			'ssp'             => [
				'isActive' => false,
			],
			'wp-recipe-maker' => [
				'isActive' => false,
			],
			'edd'             => [
				'isActive'  => false,
				'isPremium' => false,
			],
		];
		$this->schema_configuration->expects( 'get_schema_api_integrations' )->andReturn( $schema_api_integrations );

		Monkey\Functions\expect( 'get_site_url' )
			->andReturn( 'https://www.example.com' );

		Monkey\Functions\expect( 'is_plugin_active' )->times( 4 )->andReturnTrue();
		Monkey\Functions\expect( 'wp_nonce_url' )->times( 2 )->andReturn( 'nonce' );
		Monkey\Functions\expect( 'self_admin_url' )->times( 2 )->andReturn( 'https://www.example.com' );
		Monkey\Functions\expect( 'plugins_url' )->andReturn( 'https://www.example.com' );
		Monkey\Functions\expect( 'admin_url' )->andReturn( 'https://www.example.com' );

		$this->options_helper->expects( 'get' )->times( 7 )->andReturnTrue();

		$this->elementor_conditional->expects( 'is_met' )->andReturnFalse();
		$this->jetpack_conditional->expects( 'is_met' )->andReturnFalse();
		$site_kit_config = [
			'isInstalled'              => false,
			'isActive'                 => false,
			'isSetupCompleted'         => false,
			'isConnected'              => false,
			'isFeatureEnabled'         => false,
			'installUrl'               => 'example.com',
			'activateUrl'              => 'example.com',
			'setupUrl'                 => 'example.com',
			'capabilities'             => [
				'installPlugins'        => true,
				'viewSearchConsoleData' => true,
			],
		];
		$this->site_kit_configuration->expects( 'to_array' )->andReturn( $site_kit_config );
		$this->site_kit_consent_management_endpoint->expects( 'get_url' )
			->andReturn( 'https://www.example.com/manage-consent' );
		$this->schema_configuration->expects( 'is_schema_disabled_programmatically' )->andReturnFalse();
		$myyoast_connection = [ 'startConnection' => false ];
		$this->myyoast_connection_script_data->expects( 'present' )->andReturn( $myyoast_connection );
		$this->abilities_api_conditional->expects( 'is_met' )->andReturnTrue();

		$this->admin_asset_manager->expects( 'localize_script' )->with(
			'integrations-page',
			'wpseoIntegrationsData',
			[
				'semrush_integration_active'         => true,
				'allow_semrush_integration'          => true,
				'algolia_integration_active'         => true,
				'allow_algolia_integration'          => true,
				'wincher_integration_active'         => true,
				'allow_wincher_integration'          => null,
				'elementor_integration_active'       => false,
				'jetpack_integration_active'         => false,
				'woocommerce_seo_installed'          => false,
				'woocommerce_seo_active'             => true,
				'woocommerce_active'                 => false,
				'woocommerce_seo_activate_url'       => 'nonce',
				'acf_seo_installed'                  => false,
				'acf_seo_active'                     => true,
				'acf_active'                         => false,
				'acf_seo_activate_url'               => 'nonce',
				'acf_seo_install_url'                => 'nonce',
				'algolia_active'                     => true,
				'edd_integration_active'             => false,
				'ssp_integration_active'             => false,
				'tec_integration_active'             => false,
				'wp-recipe-maker_integration_active' => false,
				'mastodon_active'                    => false,
				'is_multisite'                       => false,
				'plugin_url'                         => 'https://www.example.com',
				'site_kit_configuration'             => $site_kit_config,
				'site_kit_consent_management_url'    => 'https://www.example.com/manage-consent',
				'schema_framework_enabled'           => true,
				'myyoast_connection'                 => $myyoast_connection,
				'schema_aggregation_active'          => true,
				'abilities_api_active'               => true,
			],
		);

		$this->instance->enqueue_assets();
	}
}
