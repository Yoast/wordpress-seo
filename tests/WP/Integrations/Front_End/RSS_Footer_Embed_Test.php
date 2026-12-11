<?php

declare( strict_types = 1 );

namespace Yoast\WP\SEO\Tests\WP\Integrations\Front_End;

use Yoast\WP\SEO\Helpers\Options_Helper;
use Yoast\WP\SEO\Integrations\Front_End\RSS_Footer_Embed;
use Yoast\WP\SEO\Tests\WP\TestCase;

/**
 * Integration Test Class for the RSS_Footer_Embed class.
 *
 * @coversDefaultClass \Yoast\WP\SEO\Integrations\Front_End\RSS_Footer_Embed
 *
 * @group integrations
 * @group front-end
 */
final class RSS_Footer_Embed_Test extends TestCase {

	/**
	 * The options helper.
	 *
	 * @var Options_Helper
	 */
	private $options;

	/**
	 * The original value of the RSS footer option.
	 *
	 * @var string
	 */
	private $original_rssafter;

	/**
	 * Sets up the test fixtures.
	 *
	 * @return void
	 */
	public function set_up() {
		parent::set_up();

		$this->options           = \YoastSEO()->helpers->options;
		$this->original_rssafter = $this->options->get( 'rssafter' );
	}

	/**
	 * Restores the RSS footer option.
	 *
	 * @return void
	 */
	public function tear_down() {
		$this->options->set( 'rssafter', $this->original_rssafter );

		parent::tear_down();
	}

	/**
	 * Tests that markup in the post title and author name is stripped rather than shown as escaped text.
	 *
	 * The `the_author` filter stands in for plugins such as Microformats 2, which wrap author names in markup.
	 *
	 * @covers ::embed_rssfooter
	 * @covers ::get_replace_vars
	 *
	 * @return void
	 */
	public function test_embed_rssfooter_strips_markup_from_title_and_author() {
		$author_id = self::factory()->user->create( [ 'display_name' => 'Jane Doe' ] );
		$post      = self::factory()->post->create_and_get(
			[
				'post_title'  => 'Reading <em>Dune</em> again',
				'post_author' => $author_id,
			],
		);

		$this->options->set( 'rssafter', '%%POSTLINK%% by %%AUTHORLINK%%' );

		$this->go_to( \get_feed_link() );
		$GLOBALS['post'] = $post;
		\setup_postdata( $post );

		\add_filter(
			'the_author',
			static function ( $author ) {
				return "<span class='p-author h-card'>" . $author . '</span>';
			},
		);

		$instance = new RSS_Footer_Embed( $this->options );

		$expected = 'Content.<p><a href="' . \get_permalink( $post ) . '">Reading Dune again</a>'
			. ' by <a href="' . \get_author_posts_url( $author_id ) . '">Jane Doe</a></p>' . "\n";

		$this->assertSame( $expected, $instance->embed_rssfooter( 'Content.' ) );
	}
}
