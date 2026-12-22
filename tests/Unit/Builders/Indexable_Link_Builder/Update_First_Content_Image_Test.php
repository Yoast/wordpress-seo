<?php

namespace Yoast\WP\SEO\Tests\Unit\Builders\Indexable_Link_Builder;

use Yoast\WP\SEO\Tests\Unit\Doubles\Models\Indexable_Mock;

/**
 * Class Update_First_Content_Image_Test.
 *
 * @group indexables
 * @group builders
 *
 * @coversDefaultClass \Yoast\WP\SEO\Builders\Indexable_Link_Builder
 */
final class Update_First_Content_Image_Test extends Abstract_TestCase {

	/**
	 * The local URL of the image, as stored in the unfiltered post content.
	 *
	 * @var string
	 */
	private const LOCAL_URL = 'https://example.com/wp-content/uploads/2026/09/image-1024x618.jpg';

	/**
	 * The URL of the same image after the content was filtered by an offload plugin.
	 *
	 * @var string
	 */
	private const OFFLOADED_URL = 'https://cdn.example.com/wp-content/uploads/2026/09/30163223/image-1024x618.jpg';

	/**
	 * Creates an indexable that uses the first content image for both social images.
	 *
	 * @param string $image_url The stored image URL.
	 *
	 * @return Indexable_Mock The indexable.
	 */
	private function get_indexable( $image_url ) {
		$indexable                          = new Indexable_Mock();
		$indexable->open_graph_image        = $image_url;
		$indexable->open_graph_image_source = 'first-content-image';
		$indexable->open_graph_image_id     = null;
		$indexable->twitter_image           = $image_url;
		$indexable->twitter_image_source    = 'first-content-image';
		$indexable->twitter_image_id        = null;

		return $indexable;
	}

	/**
	 * Tests that the image IDs are set when the stored URL is the URL of the first content image.
	 *
	 * @covers ::update_first_content_image
	 * @covers ::is_first_content_image
	 *
	 * @return void
	 */
	public function test_sets_ids_when_urls_match() {
		$indexable = $this->get_indexable( self::LOCAL_URL );

		$this->image_helper->expects( 'get_attachment_by_url' )->never();

		$this->instance->update_first_content_image( $indexable, [ self::LOCAL_URL => 42 ] );

		$this->assertSame( 42, $indexable->open_graph_image_id );
		$this->assertSame( 42, $indexable->twitter_image_id );
	}

	/**
	 * Tests that the image IDs are set when the content filters rewrote the image URL to another domain.
	 *
	 * @covers ::update_first_content_image
	 * @covers ::is_first_content_image
	 *
	 * @return void
	 */
	public function test_sets_ids_when_url_was_rewritten_for_the_same_attachment() {
		$indexable = $this->get_indexable( self::LOCAL_URL );

		$this->image_helper
			->expects( 'get_attachment_by_url' )
			->twice()
			->with( self::LOCAL_URL, false )
			->andReturn( 42 );

		$this->instance->update_first_content_image( $indexable, [ self::OFFLOADED_URL => 42 ] );

		$this->assertSame( 42, $indexable->open_graph_image_id );
		$this->assertSame( 42, $indexable->twitter_image_id );
	}

	/**
	 * Tests that the image IDs are not set when the stored URL belongs to another attachment.
	 *
	 * @covers ::update_first_content_image
	 * @covers ::is_first_content_image
	 *
	 * @return void
	 */
	public function test_does_not_set_ids_for_another_attachment() {
		$indexable = $this->get_indexable( self::LOCAL_URL );

		$this->image_helper
			->expects( 'get_attachment_by_url' )
			->twice()
			->with( self::LOCAL_URL, false )
			->andReturn( 7 );

		$this->instance->update_first_content_image( $indexable, [ self::OFFLOADED_URL => 42 ] );

		$this->assertNull( $indexable->open_graph_image_id );
		$this->assertNull( $indexable->twitter_image_id );
	}

	/**
	 * Tests that nothing is looked up when the first content image has no attachment ID.
	 *
	 * @covers ::update_first_content_image
	 *
	 * @return void
	 */
	public function test_does_nothing_when_first_image_has_no_id() {
		$indexable = $this->get_indexable( self::LOCAL_URL );

		$this->image_helper->expects( 'get_attachment_by_url' )->never();

		$this->instance->update_first_content_image( $indexable, [ self::OFFLOADED_URL => 0 ] );

		$this->assertNull( $indexable->open_graph_image_id );
		$this->assertNull( $indexable->twitter_image_id );
	}

	/**
	 * Tests that the image IDs are not touched when the social images don't come from the content.
	 *
	 * @covers ::update_first_content_image
	 *
	 * @return void
	 */
	public function test_does_not_set_ids_for_other_image_sources() {
		$indexable                          = $this->get_indexable( self::LOCAL_URL );
		$indexable->open_graph_image_source = 'featured-image';
		$indexable->twitter_image_source    = 'featured-image';

		$this->image_helper->expects( 'get_attachment_by_url' )->never();

		$this->instance->update_first_content_image( $indexable, [ self::OFFLOADED_URL => 42 ] );

		$this->assertNull( $indexable->open_graph_image_id );
		$this->assertNull( $indexable->twitter_image_id );
	}

	/**
	 * Tests that an empty stored URL is not looked up.
	 *
	 * @covers ::update_first_content_image
	 * @covers ::is_first_content_image
	 *
	 * @return void
	 */
	public function test_does_not_set_ids_when_stored_url_is_empty() {
		$indexable = $this->get_indexable( '' );

		$this->image_helper->expects( 'get_attachment_by_url' )->never();

		$this->instance->update_first_content_image( $indexable, [ self::OFFLOADED_URL => 42 ] );

		$this->assertNull( $indexable->open_graph_image_id );
		$this->assertNull( $indexable->twitter_image_id );
	}
}
