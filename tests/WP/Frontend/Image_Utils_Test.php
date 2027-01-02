<?php

namespace Yoast\WP\SEO\Tests\WP\Frontend;

use WPSEO_Image_Utils;
use Yoast\WP\SEO\Tests\WP\TestCase;

/**
 * Tests WPSEO_Image_Utils.
 */
final class Image_Utils_Test extends TestCase {

	/**
	 * Removes the uploaded images.
	 *
	 * @return void
	 */
	public function tear_down() {
		$this->remove_added_uploads();

		parent::tear_down();
	}

	/**
	 * Tests that the ID of a logo that only has a URL is found without saving the titles option.
	 *
	 * @covers \WPSEO_Image_Utils::get_attachment_id_from_settings
	 *
	 * @return void
	 */
	public function test_get_attachment_id_from_settings_does_not_save_the_option() {
		$logo = self::factory()->attachment->create_upload_object( \dirname( __DIR__ ) . '/Assets/yoast.png' );

		// Stores the logo with only its URL, without the filters that add the ID when the option is saved.
		\remove_all_filters( 'pre_update_option_wpseo_titles' );

		$titles                    = \get_option( 'wpseo_titles' );
		$titles['company_logo']    = \wp_get_attachment_url( $logo );
		$titles['company_logo_id'] = 0;

		\update_option( 'wpseo_titles', $titles );

		$saves = 0;
		\add_filter(
			'pre_update_option_wpseo_titles',
			static function ( $value ) use ( &$saves ) {
				++$saves;

				return $value;
			},
		);

		$this->assertSame( $logo, WPSEO_Image_Utils::get_attachment_id_from_settings( 'company_logo' ) );
		$this->assertSame( 0, $saves );
		$this->assertSame( 0, \get_option( 'wpseo_titles' )['company_logo_id'] );
	}

	/**
	 * Tests getting the full image for an existing attachment.
	 *
	 * @covers \WPSEO_Image_Utils::get_image
	 *
	 * @return void
	 */
	public function test_get_full_image() {
		$attachment = self::factory()->attachment->create();
		\update_post_meta(
			$attachment,
			'_wp_attachment_metadata',
			[
				'width'  => 1000,
				'height' => 1000,
			],
		);

		$this->assertEquals(
			[
				'width'  => 1000,
				'height' => 1000,
				'url'    => false,
				'path'   => '',
				'size'   => 'full',
				'id'     => $attachment,
				'alt'    => '',
				'pixels' => 1_000_000,
				'type'   => '',
			],
			WPSEO_Image_Utils::get_image( $attachment, 'full' ),
		);
	}

	/**
	 * Tests getting a medium image.
	 *
	 * @covers \WPSEO_Image_Utils::get_image
	 *
	 * @return void
	 */
	public function test_get_medium_image() {
		$attachment = self::factory()->attachment->create();
		\update_post_meta(
			$attachment,
			'_wp_attachment_metadata',
			[
				'width'  => 1000,
				'height' => 1000,
			],
		);

		$this->assertFalse( WPSEO_Image_Utils::get_image( $attachment, 'medium' ) );
	}

	/**
	 * Tests getting a non-existent medium image.
	 *
	 * @covers \WPSEO_Image_Utils::get_image
	 *
	 * @return void
	 */
	public function test_get_image_for_non_existent_medium_image() {
		$this->assertFalse( WPSEO_Image_Utils::get_image( 0, 'medium' ) );
	}

	/**
	 * Returns getting the image for an existing attachment.
	 *
	 * @covers \WPSEO_Image_Utils::get_image
	 *
	 * @return void
	 */
	public function test_get_image_for_unexisting_attachment() {
		$this->assertFalse( WPSEO_Image_Utils::get_image( 0, 'full' ) );
	}

	/**
	 * Tests different calls of get_data.
	 *
	 * @dataProvider get_data_provider
	 *
	 * @covers \WPSEO_Image_Utils::get_data
	 *
	 * @param mixed  $image         The image data.
	 * @param mixed  $expected      Expected value.
	 * @param int    $attachment_id The attachment id.
	 * @param string $message       Message to show when test fails.
	 *
	 * @return void
	 */
	public function test_get_data( $image, $expected, $attachment_id, $message ) {
		$this->assertEquals(
			$expected,
			WPSEO_Image_Utils::get_data( $image, $attachment_id ),
			$message,
		);
	}

	/**
	 * Tests that get_data prefers an explicit mime-type on the size array over the attachment's post_mime_type.
	 *
	 * @covers \WPSEO_Image_Utils::get_data
	 *
	 * @return void
	 */
	public function test_get_data_prefers_image_mime_type_over_post_mime_type() {
		$attachment = self::factory()->attachment->create(
			[
				'post_mime_type' => 'image/jpeg',
			],
		);

		$data = WPSEO_Image_Utils::get_data(
			[
				'width'     => 1024,
				'height'    => 683,
				'mime-type' => 'image/avif',
				'url'       => 'https://example.org/wp-content/uploads/hero-1024x683.avif',
			],
			$attachment,
		);

		$this->assertSame( 'image/avif', $data['type'] );
	}

	/**
	 * Tests that an AVIF full image resolves to its compatible JPEG fallback from metadata sources.
	 *
	 * @covers \WPSEO_Image_Utils::get_image
	 * @covers \WPSEO_Image_Utils::resolve_compatible_source
	 * @covers \WPSEO_Image_Utils::detect_image_mime_type
	 * @covers \WPSEO_Image_Utils::replace_basename
	 *
	 * @return void
	 */
	public function test_get_image_resolves_full_avif_to_jpeg_from_sources() {
		$attachment = self::factory()->attachment->create(
			[
				'post_mime_type' => 'image/avif',
			],
		);
		$uploads    = \wp_get_upload_dir();

		\update_post_meta( $attachment, '_wp_attached_file', '2026/01/hero-jpg.avif' );
		\update_post_meta(
			$attachment,
			'_wp_attachment_metadata',
			[
				'width'   => 1200,
				'height'  => 630,
				'file'    => '2026/01/hero-jpg.avif',
				'sources' => [
					'image/jpeg' => [
						'file'     => 'hero.jpg',
						'filesize' => 54_321,
					],
					'image/avif' => [
						'file'     => 'hero-jpg.avif',
						'filesize' => 18_000,
					],
				],
			],
		);

		$result = WPSEO_Image_Utils::get_image( $attachment, 'full' );

		$this->assertIsArray( $result );
		$this->assertSame( $uploads['baseurl'] . '/2026/01/hero.jpg', $result['url'] );
		$this->assertSame( $uploads['basedir'] . '/2026/01/hero.jpg', $result['path'] );
		$this->assertSame( 'image/jpeg', $result['type'] );
		$this->assertSame( 54_321, $result['filesize'] );
	}

	/**
	 * Tests that an AVIF intermediate sub-size resolves to its compatible JPEG fallback from size sources.
	 *
	 * @covers \WPSEO_Image_Utils::get_image
	 * @covers \WPSEO_Image_Utils::resolve_compatible_source
	 * @covers \WPSEO_Image_Utils::detect_image_mime_type
	 * @covers \WPSEO_Image_Utils::replace_basename
	 *
	 * @return void
	 */
	public function test_get_image_resolves_subsize_avif_to_jpeg_from_size_sources() {
		$attachment = self::factory()->attachment->create(
			[
				'post_mime_type' => 'image/jpeg',
			],
		);
		$uploads    = \wp_get_upload_dir();

		\update_post_meta( $attachment, '_wp_attached_file', '2026/01/hero.jpg' );
		\update_post_meta(
			$attachment,
			'_wp_attachment_metadata',
			[
				'width'  => 1600,
				'height' => 900,
				'file'   => '2026/01/hero.jpg',
				'sizes'  => [
					'large' => [
						'file'      => 'hero-1024x576-jpg.avif',
						'width'     => 1024,
						'height'    => 576,
						'mime-type' => 'image/avif',
						'sources'   => [
							'image/jpeg' => [
								'file'     => 'hero-1024x576.jpg',
								'filesize' => 31_000,
							],
							'image/avif' => [
								'file'     => 'hero-1024x576-jpg.avif',
								'filesize' => 11_000,
							],
						],
					],
				],
			],
		);

		$result = WPSEO_Image_Utils::get_image( $attachment, 'large' );

		$this->assertIsArray( $result );
		$this->assertSame( $uploads['baseurl'] . '/2026/01/hero-1024x576.jpg', $result['url'] );
		$this->assertSame( '2026/01/hero-1024x576.jpg', $result['path'] );
		$this->assertSame( 'image/jpeg', $result['type'] );
		$this->assertSame( 31_000, $result['filesize'] );
	}

	/**
	 * Tests that an AVIF full image falls back to original_image when sources are not generated.
	 *
	 * @covers \WPSEO_Image_Utils::get_image
	 * @covers \WPSEO_Image_Utils::resolve_compatible_source
	 * @covers \WPSEO_Image_Utils::detect_image_mime_type
	 *
	 * @return void
	 */
	public function test_get_image_resolves_full_avif_to_original_image_when_sources_absent() {
		$attachment = self::factory()->attachment->create(
			[
				'post_mime_type' => 'image/avif',
			],
		);
		$uploads    = \wp_get_upload_dir();

		\update_post_meta( $attachment, '_wp_attached_file', '2026/01/hero-jpg.avif' );
		\update_post_meta(
			$attachment,
			'_wp_attachment_metadata',
			[
				'width'          => 1200,
				'height'         => 630,
				'file'           => '2026/01/hero-jpg.avif',
				'filesize'       => 15_000,
				'original_image' => 'hero.jpg',
			],
		);

		$result = WPSEO_Image_Utils::get_image( $attachment, 'full' );

		$this->assertIsArray( $result );
		$this->assertSame( $uploads['baseurl'] . '/2026/01/hero.jpg', $result['url'] );
		$this->assertSame( $uploads['basedir'] . '/2026/01/hero.jpg', $result['path'] );
		$this->assertSame( 'image/jpeg', $result['type'] );
		$this->assertArrayNotHasKey( 'filesize', $result );
	}

	/**
	 * Tests that get_variations skips unresolved AVIF sub-sizes instead of leaking them into Open Graph.
	 *
	 * @covers \WPSEO_Image_Utils::get_variations
	 * @covers \WPSEO_Image_Utils::get_image
	 * @covers \WPSEO_Image_Utils::resolve_compatible_source
	 *
	 * @return void
	 */
	public function test_get_variations_skips_unresolved_avif_subsizes() {
		$attachment = self::factory()->attachment->create(
			[
				'post_mime_type' => 'image/avif',
			],
		);
		$uploads    = \wp_get_upload_dir();

		\update_post_meta( $attachment, '_wp_attached_file', '2026/01/hero-jpg.avif' );
		\update_post_meta(
			$attachment,
			'_wp_attachment_metadata',
			[
				'width'          => 1200,
				'height'         => 630,
				'file'           => '2026/01/hero-jpg.avif',
				'original_image' => 'hero.jpg',
				'sizes'          => [
					'large' => [
						'file'      => 'hero-1024x538-jpg.avif',
						'width'     => 1024,
						'height'    => 538,
						'mime-type' => 'image/avif',
					],
				],
			],
		);

		$variations = WPSEO_Image_Utils::get_variations( $attachment );

		$this->assertCount( 1, $variations );
		$this->assertSame( $uploads['baseurl'] . '/2026/01/hero.jpg', $variations[0]['url'] );
		$this->assertSame( 'image/jpeg', $variations[0]['type'] );
	}

	/**
	 * Tests the usable dimensions method.
	 *
	 * @dataProvider data_get_usable_dimensions
	 *
	 * @covers \WPSEO_Image_Utils::filter_usable_dimensions
	 *
	 * @param int    $width       Width of the image.
	 * @param int    $height      Height of the image.
	 * @param bool   $is_usable   If these dimensions are usable or not.
	 * @param string $description Description for the data being tested.
	 *
	 * @return void
	 */
	public function test_get_usable_dimensions( $width, $height, $is_usable, $description = '' ) {
		$expected = [];
		if ( $is_usable ) {
			$expected[] = [
				'width'  => $width,
				'height' => $height,
			];
		}

		$input = [
			[
				'width'  => $width,
				'height' => $height,
			],
		];

		$requirements = [
			'min_width'  => 200,
			'max_width'  => 2000,
			'min_height' => 200,
			'max_height' => 2000,
			'min_ratio'  => 0.333,
			'max_ratio'  => 3,
		];

		$actual = WPSEO_Image_Utils::filter_usable_dimensions( $requirements, $input );

		$this->assertEquals( $expected, $actual, $description );
	}

	/**
	 * Provides data for the usable dimensions test.
	 *
	 * @return array<int, array<int, int|bool>> Data.
	 */
	public static function data_get_usable_dimensions() {
		return [
			[ 200, 200, true ],
			[ 200, 199, false ],
			[ 199, 200, false ],
			[ 600, 200, true ],
			[ 601, 200, true ],
			[ 200, 600, true ],
			[ 200, 601, true ],
			[ 2000, 2000, true ],
			[ 2000, 2001, false ],
			[ 2001, 2000, false ],
			[ 1000, 1000, true ],
		];
	}

	/**
	 * Tests if the absolute path is working as expected.
	 *
	 * @dataProvider data_get_absolute_path
	 *
	 * @covers \WPSEO_Image_Utils::get_absolute_path
	 *
	 * @param string $input    Data to use in execution.
	 * @param string $expected Expected result.
	 * @param string $message  Description of the tested data.
	 *
	 * @return void
	 */
	public function test_absolute_path( $input, $expected, $message = '' ) {
		$result = WPSEO_Image_Utils::get_absolute_path( $input );

		$this->assertEquals( $expected, $result, $message );
	}

	/**
	 * Provides data for the absolute path test.
	 *
	 * @return array<int, array<int, string>> Data.
	 */
	public static function data_get_absolute_path() {
		$uploads = \wp_get_upload_dir();

		return [
			[
				'/a',
				$uploads['basedir'] . '/a',
				'Relative path should receive basedir as prefix.',
			],
			[
				$uploads['basedir'] . '/b',
				$uploads['basedir'] . '/b',
				'Absolute path should be returned as is.',
			],
			[
				'/c' . $uploads['basedir'] . '/d',
				$uploads['basedir'] . '/c' . $uploads['basedir'] . '/d',
				'Relative path with absolute path inside should be prefixed with basedir.',
			],
		];
	}

	/**
	 * Provided data for the get data test.
	 *
	 * @return array<int, array<string, mixed>> The test data.
	 */
	public static function get_data_provider() {
		$attachment_id = self::factory()->attachment->create();
		return [
			[
				'image'         => 'This is a string',
				'expected'      => false,
				'attachment_id' => $attachment_id,
				'message'       => 'With a string given as image data',
			],
			[
				'image'         => [
					'with' => 'no image',
					'and'  => 'height keys given',
				],
				'expected'      => false,
				'attachment_id' => $attachment_id,
				'message'       => 'An array without the width and height keys',
			],
			[
				'image'         => [
					'width'  => '10',
					'height' => '10',
				],
				'expected'      => [
					'width'  => '10',
					'height' => '10',
					'id'     => $attachment_id,
					'alt'    => '',
					'pixels' => 100,
					'type'   => false,
				],
				'attachment_id' => $attachment_id,
				'message'       => 'With no attachment type given',
			],
			[
				'image'         => [
					'width'       => '10',
					'height'      => '10',
					'unnecessary' => 'key',
				],
				'expected'      => [
					'width'  => '10',
					'height' => '10',
					'id'     => $attachment_id,
					'alt'    => '',
					'pixels' => 100,
					'type'   => false,
				],
				'attachment_id' => $attachment_id,
				'message'       => 'With unwanted keys being stripped',
			],
			[
				'image'         => [
					'width'       => 100,
					'height'      => 0,
				],
				'expected'      => false,
				'attachment_id' => $attachment_id,
				'message'       => 'Empty height should not be parsed as valid image',
			],
			[
				'image'         => [
					'width'       => 0,
					'height'      => 100,
				],
				'expected'      => false,
				'attachment_id' => $attachment_id,
				'message'       => 'Empty width should not be parsed as valid image',
			],
			[
				'image'         => [
					'width'       => '10',
					'height'      => '10',
				],
				'expected'      => [
					'width'  => '10',
					'height' => '10',
					'id'     => 0,
					'alt'    => '',
					'pixels' => 100,
					'type'   => false,
				],
				'attachment_id' => 0,
				'message'       => 'With unexisting attachment id',
			],
			[
				'image'         => [
					'width'       => 'string',
					'height'      => 'string',
				],
				'expected'      => [
					'width'  => 'string',
					'height' => 'string',
					'id'     => 0,
					'alt'    => '',
					'pixels' => 0,
					'type'   => false,
				],
				'attachment_id' => 0,
				'message'       => 'With height and width not being an integer',
			],
		];
	}
}
