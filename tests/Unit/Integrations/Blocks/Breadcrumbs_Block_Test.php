<?php

namespace Yoast\WP\SEO\Tests\Unit\Integrations\Blocks;

use Brain\Monkey;
use Mockery;
use WPSEO_Replace_Vars;
use Yoast\WP\SEO\Helpers\Options_Helper;
use Yoast\WP\SEO\Integrations\Blocks\Breadcrumbs_Block;
use Yoast\WP\SEO\Memoizers\Meta_Tags_Context_Memoizer;
use Yoast\WP\SEO\Presentations\Indexable_Presentation;
use Yoast\WP\SEO\Repositories\Indexable_Repository;
use Yoast\WP\SEO\Surfaces\Helpers_Surface;
use Yoast\WP\SEO\Surfaces\Open_Graph_Helpers_Surface;
use Yoast\WP\SEO\Surfaces\Schema_Helpers_Surface;
use Yoast\WP\SEO\Surfaces\Twitter_Helpers_Surface;
use Yoast\WP\SEO\Tests\Unit\Doubles\Context\Meta_Tags_Context_Mock;
use Yoast\WP\SEO\Tests\Unit\TestCase;

/**
 * Class Breadcrumbs_Block_Test.
 *
 * @coversDefaultClass \Yoast\WP\SEO\Integrations\Blocks\Breadcrumbs_Block
 *
 * @group integrations
 * @group breadcrumbs
 */
final class Breadcrumbs_Block_Test extends TestCase {

	/**
	 * The context memoizer.
	 *
	 * @var Mockery\MockInterface|Meta_Tags_Context_Memoizer
	 */
	private $context_memoizer;

	/**
	 * The options helper.
	 *
	 * @var Mockery\MockInterface|Options_Helper
	 */
	private $options;

	/**
	 * The instance under test.
	 *
	 * @var Breadcrumbs_Block
	 */
	private $instance;

	/**
	 * Sets up the test fixtures.
	 *
	 * @return void
	 */
	protected function set_up() {
		parent::set_up();

		$this->context_memoizer = Mockery::mock( Meta_Tags_Context_Memoizer::class );
		$this->options          = Mockery::mock( Options_Helper::class );

		$helpers = new Helpers_Surface(
			$this->create_container_with( [ Options_Helper::class => $this->options ] ),
			Mockery::mock( Open_Graph_Helpers_Surface::class ),
			Mockery::mock( Schema_Helpers_Surface::class ),
			Mockery::mock( Twitter_Helpers_Surface::class ),
		);

		$this->instance = new Breadcrumbs_Block(
			$this->context_memoizer,
			Mockery::mock( WPSEO_Replace_Vars::class ),
			$helpers,
			Mockery::mock( Indexable_Repository::class ),
		);
	}

	/**
	 * Tests that square brackets in the breadcrumbs are encoded, so the block output cannot run shortcodes.
	 *
	 * @covers ::present
	 *
	 * @return void
	 */
	public function test_present_encodes_square_brackets() {
		$this->stubEscapeFunctions();

		$presentation              = new Indexable_Presentation();
		$presentation->breadcrumbs = [
			[
				'url'  => 'https://example.com/?filter[]=1',
				'text' => 'Home',
			],
			[
				'url'  => 'https://example.com/search/',
				'text' => '[caption]CANARY[/caption]',
			],
		];

		$context               = Mockery::mock( Meta_Tags_Context_Mock::class );
		$context->presentation = $presentation;

		Monkey\Functions\when( 'tag_escape' )->returnArg();
		Monkey\Functions\when( 'wp_is_serving_rest_request' )->justReturn( false );
		Monkey\Functions\when( 'is_admin' )->justReturn( false );

		$this->context_memoizer
			->expects( 'for_current_page' )
			->once()
			->andReturn( $context );

		$this->options->allows( 'get' )->with( 'breadcrumbs-sep' )->andReturn( '»' );
		$this->options->allows( 'get' )->with( 'breadcrumbs-boldlast' )->andReturnFalse();
		$this->options->allows( 'get' )->with( 'breadcrumbs-prefix' )->andReturn( '' );

		$this->assertSame(
			'<div class="yoast-breadcrumbs"><span><span><a href="https://example.com/?filter&#91;&#93;=1">Home</a></span> » <span class="breadcrumb_last" aria-current="page">&#91;caption&#93;CANARY&#91;/caption&#93;</span></span></div>',
			$this->instance->present( [] ),
		);
	}
}
