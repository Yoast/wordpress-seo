<?php

namespace Yoast\WP\SEO\Tests\Unit\Integrations\Admin;

use Brain\Monkey\Functions;
use Mockery;
use WPSEO_Admin_Asset_Manager;
use WPSEO_Replace_Vars;
use Yoast\WP\SEO\Conditionals\Admin\Site_Editor_Conditional;
use Yoast\WP\SEO\Editors\Application\Analysis_Features\Enabled_Analysis_Features_Repository;
use Yoast\WP\SEO\Editors\Application\Site\Website_Information_Repository;
use Yoast\WP\SEO\Editors\Domain\Analysis_Features\Analysis_Features_List;
use Yoast\WP\SEO\Editors\Framework\Site\Post_Site_Information;
use Yoast\WP\SEO\Integrations\Admin\Site_Editor_Integration;
use Yoast\WP\SEO\Tests\Unit\TestCase;

/**
 * Test class for the site editor integration.
 *
 * @coversDefaultClass \Yoast\WP\SEO\Integrations\Admin\Site_Editor_Integration
 *
 * @group integrations
 */
final class Site_Editor_Integration_Test extends TestCase {

	/**
	 * Holds the test instance.
	 *
	 * @var Site_Editor_Integration
	 */
	protected $instance;

	/**
	 * Holds the asset manager mock.
	 *
	 * @var Mockery\MockInterface|WPSEO_Admin_Asset_Manager
	 */
	protected $asset_manager;

	/**
	 * Holds the website information repository mock.
	 *
	 * @var Mockery\MockInterface|Website_Information_Repository
	 */
	protected $website_information_repository;

	/**
	 * Holds the replace vars mock.
	 *
	 * @var Mockery\MockInterface|WPSEO_Replace_Vars
	 */
	protected $replace_vars;

	/**
	 * Holds the enabled analysis features repository mock.
	 *
	 * @var Mockery\MockInterface|Enabled_Analysis_Features_Repository
	 */
	protected $enabled_analysis_features_repository;

	/**
	 * Sets an instance for testing.
	 *
	 * @return void
	 */
	public function set_up() {
		parent::set_up();

		$this->asset_manager                        = Mockery::mock( WPSEO_Admin_Asset_Manager::class );
		$this->website_information_repository       = Mockery::mock( Website_Information_Repository::class );
		$this->replace_vars                         = Mockery::mock( WPSEO_Replace_Vars::class );
		$this->enabled_analysis_features_repository = Mockery::mock( Enabled_Analysis_Features_Repository::class );
		$this->instance                             = new Site_Editor_Integration(
			$this->asset_manager,
			$this->website_information_repository,
			$this->replace_vars,
			$this->enabled_analysis_features_repository,
		);
	}

	/**
	 * Tests that the integration is loaded only on the site editor screen.
	 *
	 * @covers ::get_conditionals
	 *
	 * @return void
	 */
	public function test_get_conditionals() {
		$this->assertEquals(
			[ Site_Editor_Conditional::class ],
			Site_Editor_Integration::get_conditionals(),
		);
	}

	/**
	 * Tests that the constructor stores the injected dependencies.
	 *
	 * @covers ::__construct
	 *
	 * @return void
	 */
	public function test_constructor() {
		$this->assertInstanceOf(
			WPSEO_Admin_Asset_Manager::class,
			$this->getPropertyValue( $this->instance, 'asset_manager' ),
		);
		$this->assertInstanceOf(
			Website_Information_Repository::class,
			$this->getPropertyValue( $this->instance, 'website_information_repository' ),
		);
		$this->assertInstanceOf(
			WPSEO_Replace_Vars::class,
			$this->getPropertyValue( $this->instance, 'replace_vars' ),
		);
		$this->assertInstanceOf(
			Enabled_Analysis_Features_Repository::class,
			$this->getPropertyValue( $this->instance, 'enabled_analysis_features_repository' ),
		);
	}

	/**
	 * Tests that register_hooks registers the expected hooks.
	 *
	 * @covers ::register_hooks
	 *
	 * @return void
	 */
	public function test_register_hooks() {
		Functions\expect( 'add_action' )
			->once()
			->with( 'admin_enqueue_scripts', [ $this->instance, 'enqueue' ] );

		$this->instance->register_hooks();
	}

	/**
	 * Tests that enqueue enqueues the script and localizes both data objects.
	 *
	 * @covers ::enqueue
	 *
	 * @return void
	 */
	public function test_enqueue() {
		$post_site_information = Mockery::mock( Post_Site_Information::class );
		$this->website_information_repository
			->expects( 'get_post_site_information' )
			->once()
			->andReturn( $post_site_information );
		$post_site_information
			->expects( 'set_permalink' )
			->once()
			->with( Mockery::type( 'string' ) );
		$post_site_information
			->expects( 'get_legacy_site_information' )
			->once()
			->andReturn( [] );

		$this->asset_manager->expects( 'enqueue_script' )
			->once()
			->with( 'site-editor' );
		$this->asset_manager->expects( 'localize_script' )
			->once()
			->with( 'site-editor', 'wpseoScriptData', Mockery::type( 'array' ) );
		$this->asset_manager->expects( 'localize_script' )
			->once()
			->with( 'site-editor', 'wpseoAdminL10n', Mockery::type( 'array' ) );
		$this->asset_manager->allows( 'enqueue_style' );

		$this->replace_vars->expects( 'get_hidden_replace_vars' )->once()->andReturn( [] );

		$features_list = Mockery::mock( Analysis_Features_List::class );
		$this->enabled_analysis_features_repository
			->expects( 'get_enabled_features' )
			->once()
			->andReturn( $features_list );
		$features_list->expects( 'parse_to_legacy_array' )->once()->andReturn( [] );

		$asset_helper = Mockery::mock();
		$asset_helper->allows( 'get_asset_url' )->andReturn( '' );
		$asset_helper->allows( 'get_dependency_urls_by_handle' )->andReturn( [] );
		Functions\when( 'YoastSEO' )->justReturn( (object) [ 'helpers' => (object) [ 'asset' => $asset_helper ] ] );

		Functions\when( 'current_user_can' )->justReturn( false );
		Functions\when( 'current_theme_supports' )->justReturn( false );
		Functions\when( 'home_url' )->justReturn( 'https://example.com/' );
		Functions\when( 'wpseo_replace_vars' )->justReturn( '' );
		Functions\when( 'wp_create_nonce' )->justReturn( 'test-nonce' );

		$this->instance->enqueue();
	}

	/**
	 * Tests that get_script_data merges site-wide data with post-specific defaults.
	 *
	 * @covers ::get_script_data
	 *
	 * @return void
	 */
	public function test_get_script_data() {
		$site_wide_data = [
			'adminUrl'          => 'https://example.com/wp-admin/admin.php',
			'pluginUrl'         => 'https://example.com/wp-content/plugins/wordpress-seo',
			'currentPromotions' => [],
			'metabox'           => [
				'site_name' => 'My Site',
				'isPremium' => false,
			],
		];

		$post_site_information = Mockery::mock( Post_Site_Information::class );
		$this->website_information_repository
			->expects( 'get_post_site_information' )
			->once()
			->andReturn( $post_site_information );
		$post_site_information
			->expects( 'set_permalink' )
			->once()
			->with( Mockery::type( 'string' ) );
		$post_site_information
			->expects( 'get_legacy_site_information' )
			->once()
			->andReturn( $site_wide_data );

		$this->replace_vars->expects( 'get_hidden_replace_vars' )->once()->andReturn( [] );

		$features_list = Mockery::mock( Analysis_Features_List::class );
		$this->enabled_analysis_features_repository
			->expects( 'get_enabled_features' )
			->once()
			->andReturn( $features_list );
		$features_list->expects( 'parse_to_legacy_array' )->once()->andReturn( [] );

		$asset_helper = Mockery::mock();
		$asset_helper->allows( 'get_asset_url' )->andReturn( '' );
		$asset_helper->allows( 'get_dependency_urls_by_handle' )->andReturn( [] );
		Functions\when( 'YoastSEO' )->justReturn( (object) [ 'helpers' => (object) [ 'asset' => $asset_helper ] ] );

		Functions\when( 'home_url' )->justReturn( 'https://example.com/' );
		Functions\when( 'wpseo_replace_vars' )->justReturn( '' );
		Functions\when( 'wp_create_nonce' )->justReturn( 'test-nonce' );

		$result = $this->instance->get_script_data();

		$this->assertSame( 0, $result['postId'] );
		$this->assertSame( 'My Site', $result['metabox']['site_name'] );
		$this->assertSame( '', $result['metabox']['twitterCardType'] );
		$this->assertSame( '', $result['metabox']['title_template'] );
		$this->assertSame( 'post', $result['analysis']['plugins']['replaceVars']['scope'] );
	}
}
