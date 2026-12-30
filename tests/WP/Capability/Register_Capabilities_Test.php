<?php

namespace Yoast\WP\SEO\Tests\WP\Capability;

use WPSEO_Capability_Manager_Factory;
use WPSEO_Options;
use WPSEO_Register_Capabilities;
use Yoast\WP\SEO\Tests\WP\TestCase;

/**
 * Unit Test Class.
 */
final class Register_Capabilities_Test extends TestCase {

	/**
	 * Tests whether the list of registered capabilities contains the correct capabilities.
	 *
	 * @covers WPSEO_Register_Capabilities::register
	 *
	 * @return void
	 */
	public function test_register() {
		$manager = WPSEO_Capability_Manager_Factory::get();

		$register = new WPSEO_Register_Capabilities();
		$register->register();

		$registered = $manager->get_capabilities();

		$this->assertContains( 'wpseo_bulk_edit', $registered );
		$this->assertContains( 'wpseo_edit_advanced_metadata', $registered );
		$this->assertContains( 'wpseo_manage_options', $registered );
	}

	/**
	 * Tests that privacy capability mapping uses the requested user.
	 *
	 * @group ms-excluded
	 * @covers WPSEO_Register_Capabilities::map_meta_cap_for_seo_manager
	 *
	 * @return void
	 */
	public function test_map_meta_cap_for_seo_manager_uses_target_user() {
		$this->skipWithMultisite();

		$register = new WPSEO_Register_Capabilities();
		$manager  = self::factory()->user->create( [ 'role' => 'wpseo_manager' ] );
		$editor   = self::factory()->user->create( [ 'role' => 'editor' ] );
		$caps     = [ 'manage_options' ];

		\wp_set_current_user( $manager );
		$this->assertSame( $caps, $register->map_meta_cap_for_seo_manager( $caps, 'manage_privacy_options', $editor ) );
		$this->assertSame( $caps, $register->map_meta_cap_for_seo_manager( $caps, 'manage_privacy_options', 0 ) );
		$this->assertSame( [], $register->map_meta_cap_for_seo_manager( $caps, 'manage_privacy_options' ) );

		\wp_set_current_user( $editor );
		$this->assertSame( [], $register->map_meta_cap_for_seo_manager( $caps, 'manage_privacy_options', $manager ) );
		$this->assertSame( $caps, $register->map_meta_cap_for_seo_manager( $caps, 'manage_options', $manager ) );
	}

	/**
	 * Tests that capabilities are correctly unset if only super admins have access.
	 *
	 * @group ms-required
	 *
	 * @dataProvider data_filter_user_has_wpseo_manage_options_cap
	 *
	 * @covers WPSEO_Register_Capabilities::filter_user_has_wpseo_manage_options_cap
	 *
	 * @param string $role             Which role to test. 'network_administrator' is also allowed.
	 * @param string $access           Access setting value to test. Either 'admin' or 'superadmin'.
	 * @param bool   $expected_has_cap Whether the expected capability check result is true or false.
	 *
	 * @return void
	 */
	public function test_filter_user_has_wpseo_manage_options_cap( $role, $access, $expected_has_cap ) {
		$this->skipWithoutMultisite();

		WPSEO_Options::get_instance();

		$options           = \get_site_option( 'wpseo_ms', [] );
		$options['access'] = $access;
		\update_site_option( 'wpseo_ms', $options );

		WPSEO_Options::clear_cache();

		$register = new WPSEO_Register_Capabilities();
		$register->register();

		if ( $role === 'network_administrator' ) {
			$user = self::factory()->user->create_and_get( [ 'role' => 'administrator' ] );
			\grant_super_admin( $user->ID );
		}
		else {
			$user = self::factory()->user->create_and_get( [ 'role' => $role ] );
		}

		$allcaps = $register->filter_user_has_wpseo_manage_options_cap( $user->allcaps, [ 'wpseo_manage_options' ], [], $user );

		$this->assertSame( $expected_has_cap, ! empty( $allcaps['wpseo_manage_options'] ) );
	}

	/**
	 * Provides test data for the `test_filter_user_has_wpseo_manage_options_cap()` test.
	 *
	 * The format for each record is:
	 * [0] string: The role to test.
	 * [1] string: The access setting value to test.
	 * [2] bool:   The expected test result.
	 *
	 * @return array<array<string|bool>>
	 */
	public static function data_filter_user_has_wpseo_manage_options_cap() {
		return [
			[ 'wpseo_manager', 'superadmin', true ],
			[ 'administrator', 'superadmin', false ],
			[ 'network_administrator', 'superadmin', true ],
			[ 'wpseo_manager', 'admin', true ],
			[ 'administrator', 'admin', true ],
			[ 'network_administrator', 'admin', true ],
		];
	}
}
