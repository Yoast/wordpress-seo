<?php

namespace Yoast\WP\SEO\Tests\Unit\Admin\Metabox;

use Brain\Monkey;
use Mockery;
use WPSEO_Metabox_Analysis_Inclusive_Language;
use Yoast\WP\SEO\Helpers\Language_Helper;
use Yoast\WP\SEO\Helpers\Product_Helper;
use Yoast\WP\SEO\Tests\Unit\TestCase;

/**
 * Class Metabox_Analysis_Inclusive_Language_Test.
 *
 * @group metabox
 *
 * @coversDefaultClass WPSEO_Metabox_Analysis_Inclusive_Language
 */
final class Metabox_Analysis_Inclusive_Language_Test extends TestCase {

	/**
	 * Tests that the analysis is only enabled when the content locale is supported.
	 *
	 * @covers ::is_enabled
	 *
	 * @dataProvider content_locale_provider
	 *
	 * @param string $content_locale The content locale.
	 * @param bool   $expected       Whether the analysis should be enabled.
	 *
	 * @return void
	 */
	public function test_is_enabled_uses_content_locale( $content_locale, $expected ) {
		$language_helper = Mockery::mock( Language_Helper::class )->makePartial();
		$language_helper->expects( 'get_content_locale' )->once()->andReturn( $content_locale );

		$product_helper = Mockery::mock( Product_Helper::class );
		$product_helper->expects( 'is_premium' )->andReturnFalse();
		$product_helper->expects( 'get_premium_version' )->andReturnNull();

		$container = $this->create_container_with(
			[
				Language_Helper::class => $language_helper,
				Product_Helper::class  => $product_helper,
			],
		);

		Monkey\Functions\expect( 'YoastSEO' )
			->andReturn( (object) [ 'helpers' => $this->create_helper_surface( $container ) ] );
		Monkey\Functions\expect( 'get_current_user_id' )->andReturn( 1 );
		Monkey\Functions\expect( 'get_the_author_meta' )
			->with( 'wpseo_inclusive_language_analysis_disable', 1 )
			->andReturn( '' );

		$instance = Mockery::mock( WPSEO_Metabox_Analysis_Inclusive_Language::class )->makePartial();
		$instance->expects( 'is_globally_enabled' )->andReturnTrue();

		$this->assertSame( $expected, $instance->is_enabled() );
	}

	/**
	 * Data provider for the test_is_enabled_uses_content_locale test.
	 *
	 * @return array<string, array<string|bool>> The dataset.
	 */
	public static function content_locale_provider() {
		return [
			'English content' => [ 'en_GB', true ],
			'Spanish content' => [ 'es_ES', false ],
		];
	}
}
