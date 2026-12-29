<?php

// phpcs:disable Yoast.NamingConventions.NamespaceName.TooLong -- Needed in the folder structure.
namespace Yoast\WP\SEO\Tests\Unit\Dashboard\User_Interface\Setup;

/**
 * Test add_removable_query_args method.
 *
 * @group site_kit_setup_flow
 *
 * @covers Yoast\WP\SEO\Dashboard\User_Interface\Setup\Setup_Flow_Interceptor::add_removable_query_args
 */
final class Flow_Interceptor_Removable_Args_Test extends Abstract_Flow_Interceptor_Test {

	/**
	 * Tests the Site Kit redirect flag is added to the removable query args.
	 *
	 * @return void
	 */
	public function test_add_removable_query_args() {
		$this->assertSame(
			[ 'updated', 'redirected_from_site_kit' ],
			$this->instance->add_removable_query_args( [ 'updated' ] ),
		);
	}
}
