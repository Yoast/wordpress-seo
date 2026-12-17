<?php

namespace Yoast\WP\SEO\Tests\Unit\Initializers;

use Mockery;
use WPSEO_Addon_Manager;
use Yoast\WP\SEO\Initializers\Addon_Updates;
use Yoast\WP\SEO\Tests\Unit\TestCase;
use YoastSEO_Vendor\Symfony\Component\DependencyInjection\ContainerInterface;

/**
 * Class Addon_Updates_Test.
 *
 * @coversDefaultClass \Yoast\WP\SEO\Initializers\Addon_Updates
 *
 * @group integrations
 */
final class Addon_Updates_Test extends TestCase {

	/**
	 * Represents the container.
	 *
	 * @var Mockery\MockInterface|ContainerInterface
	 */
	private $container;

	/**
	 * Represents the instance we are testing.
	 *
	 * @var Addon_Updates
	 */
	private $instance;

	/**
	 * Sets up the tests.
	 *
	 * @return void
	 */
	protected function set_up() {
		parent::set_up();

		$this->container = Mockery::mock( ContainerInterface::class );
		$this->instance  = new Addon_Updates( $this->container );
	}

	/**
	 * Tests that the initializer is active in every request.
	 *
	 * @covers ::get_conditionals
	 *
	 * @return void
	 */
	public function test_get_conditionals() {
		$this->assertSame( [], Addon_Updates::get_conditionals() );
	}

	/**
	 * Tests that the initialization registers the filter without loading the add-on manager.
	 *
	 * @covers ::__construct
	 * @covers ::initialize
	 *
	 * @return void
	 */
	public function test_initialize() {
		$this->container->expects( 'get' )->never();

		$this->instance->initialize();

		$this->assertNotFalse( \has_filter( 'pre_set_site_transient_update_plugins', [ $this->instance, 'check_for_updates' ] ), 'Does not have expected pre_set_site_transient_update_plugins filter' );
	}

	/**
	 * Tests that the add-on manager is retrieved from the container when the filter runs.
	 *
	 * @covers ::check_for_updates
	 *
	 * @return void
	 */
	public function test_check_for_updates() {
		$data     = (object) [ 'response' => [] ];
		$expected = (object) [
			'response' => [
				'wp-seo-premium.php' => (object) [ 'new_version' => '10.0' ],
			],
		];

		$addon_manager = Mockery::mock( WPSEO_Addon_Manager::class );
		$addon_manager
			->expects( 'check_for_updates' )
			->once()
			->with( $data )
			->andReturn( $expected );

		$this->container
			->expects( 'get' )
			->once()
			->with( WPSEO_Addon_Manager::class )
			->andReturn( $addon_manager );

		$this->assertSame( $expected, $this->instance->check_for_updates( $data ) );
	}

	/**
	 * Tests that the add-on manager is not retrieved when the filter passes something else than an object.
	 *
	 * @covers ::check_for_updates
	 *
	 * @dataProvider not_an_object_provider
	 *
	 * @param mixed $data The value that the filter passes.
	 *
	 * @return void
	 */
	public function test_check_for_updates_without_an_object( $data ) {
		$this->container->expects( 'get' )->never();

		$this->assertSame( $data, $this->instance->check_for_updates( $data ) );
	}

	/**
	 * Provides values that are not an object.
	 *
	 * @return array<string, array<int, mixed>> Values for the test.
	 */
	public static function not_an_object_provider() {
		return [
			'False'             => [ false ],
			'Null'              => [ null ],
			'An empty array'    => [ [] ],
			'A non-empty array' => [ [ 'response' => [] ] ],
		];
	}
}
