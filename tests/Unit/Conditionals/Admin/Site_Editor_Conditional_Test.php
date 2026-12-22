<?php

namespace Yoast\WP\SEO\Tests\Unit\Conditionals\Admin;

use Yoast\WP\SEO\Conditionals\Admin\Site_Editor_Conditional;
use Yoast\WP\SEO\Tests\Unit\TestCase;

/**
 * Tests the site editor conditional.
 *
 * @group conditionals
 *
 * @coversDefaultClass \Yoast\WP\SEO\Conditionals\Admin\Site_Editor_Conditional
 */
final class Site_Editor_Conditional_Test extends TestCase {

	/**
	 * Holds the test instance.
	 *
	 * @var Site_Editor_Conditional
	 */
	private $instance;

	/**
	 * Sets up the test fixtures.
	 *
	 * @return void
	 */
	public function set_up() {
		parent::set_up();

		$this->instance = new Site_Editor_Conditional();
	}

	/**
	 * Tests the conditional `is_met`.
	 *
	 * @covers ::is_met
	 *
	 * @dataProvider is_met_data
	 *
	 * @param string $pagenow  The value of the `$pagenow` global.
	 * @param bool   $expected The expected result.
	 *
	 * @return void
	 */
	public function test_is_met( $pagenow, $expected ) {
		$GLOBALS['pagenow'] = $pagenow;

		$this->assertSame( $expected, $this->instance->is_met() );
	}

	/**
	 * Provides the data for `test_is_met`.
	 *
	 * @return array<string, array<string, mixed>>
	 */
	public static function is_met_data() {
		return [
			'on the site editor page' => [
				'pagenow'  => 'site-editor.php',
				'expected' => true,
			],
			'on the post edit page' => [
				'pagenow'  => 'post.php',
				'expected' => false,
			],
			'on the new post page' => [
				'pagenow'  => 'post-new.php',
				'expected' => false,
			],
			'on the admin page' => [
				'pagenow'  => 'admin.php',
				'expected' => false,
			],
		];
	}
}
