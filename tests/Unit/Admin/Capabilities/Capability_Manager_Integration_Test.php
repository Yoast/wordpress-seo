<?php

namespace Yoast\WP\SEO\Tests\Unit\Admin\Capabilities;

use Brain\Monkey;
use Mockery;
use WPSEO_Capability_Manager;
use WPSEO_Capability_Manager_Integration;
use Yoast\WP\SEO\Tests\Unit\TestCase;

/**
 * Tests the capability group registered with Members.
 *
 * @coversDefaultClass \WPSEO_Capability_Manager_Integration
 *
 * @group capabilities
 */
final class Capability_Manager_Integration_Test extends TestCase {

	/**
	 * Tests that the group label retains the product name in every locale.
	 *
	 * @covers ::action_members_register_cap_group
	 *
	 * @return void
	 */
	public function test_members_group_preserves_product_name() {
		$manager = Mockery::mock( WPSEO_Capability_Manager::class );
		$manager->expects( 'get_capabilities' )->once()->andReturn( [] );

		Monkey\Functions\when( 'did_action' )->justReturn( 1 );
		Monkey\Functions\when( 'esc_html__' )->justReturn( 'Translated name' );
		Monkey\Functions\expect( 'members_register_cap_group' )
			->once()
			->with( 'wordpress-seo', Mockery::subset( [ 'label' => 'Yoast SEO' ] ) );

		$integration = new WPSEO_Capability_Manager_Integration( $manager );
		$integration->action_members_register_cap_group();
	}
}
