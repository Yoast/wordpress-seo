<?php

// phpcs:disable Yoast.NamingConventions.NamespaceName.TooLong -- Needed in the folder structure.
namespace Yoast\WP\SEO\Tests\Unit\Tracking\Infrastructure\Tracking_On_Page_Load;

/**
 * Tests the Tracking_On_Page_Load_Integration add_removable_query_args method.
 *
 * @group tracking
 *
 * @covers Yoast\WP\SEO\Tracking\Infrastructure\Tracking_On_Page_Load_Integration::add_removable_query_args
 */
final class Add_Removable_Query_Args_Test extends Abstract_Test {

	/**
	 * Tests the tracking args are added to the removable query args.
	 *
	 * @return void
	 */
	public function test_add_removable_query_args() {
		$this->assertSame(
			[ 'updated', 'wpseo_tracked_action', 'wpseo_tracking_nonce' ],
			$this->instance->add_removable_query_args( [ 'updated' ] ),
		);
	}
}
