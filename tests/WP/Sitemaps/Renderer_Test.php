<?php

namespace Yoast\WP\SEO\Tests\WP\Sitemaps;

use WPSEO_Sitemaps_Renderer;
use Yoast\WP\SEO\Tests\WP\Doubles\Inc\Sitemaps_Renderer_Double;
use Yoast\WP\SEO\Tests\WP\TestCase;

/**
 * Class Renderer_Test.
 *
 * @group sitemaps
 */
final class Renderer_Test extends TestCase {

	/**
	 * Holds the instance of the class being tested.
	 *
	 * @var WPSEO_Sitemaps_Renderer
	 */
	private static $class_instance;

	/**
	 * Set up our double class.
	 *
	 * @return void
	 */
	public function set_up() {
		parent::set_up();

		self::$class_instance = new WPSEO_Sitemaps_Renderer();
	}

	/**
	 * Tests retrieval of a sitemap index.
	 *
	 * @covers WPSEO_Sitemaps_Renderer::get_index
	 *
	 * @return void
	 */
	public function test_get_index() {

		$loc     = 'http://example.com/';
		$lastmod = \date( 'c' );
		$links   = [
			[
				'loc'     => $loc,
				'lastmod' => $lastmod,
			],
		];

		$index = self::$class_instance->get_index( $links );
		$this->assertStringContainsString( "<loc>{$loc}</loc>", $index );
		$this->assertStringContainsString( "<lastmod>{$lastmod}</lastmod>", $index );
	}

	/**
	 * Tests retrieval of a sitemap.
	 *
	 * @covers WPSEO_Sitemaps_Renderer::get_sitemap
	 *
	 * @return void
	 */
	public function test_get_sitemap() {

		$loc     = 'http://example.com/?s=keyword&p=2';
		$mod     = \date( 'c' );
		$image_a = 'http://example.com/image.jpg';
		$image_b = 'example.com/my category/my=page*without"enco@ding/';
		$image_c = '//example.com/my category?s=keyword&p=2';
		$links   = [
			[
				'loc'    => $loc,
				'mod'    => $mod,
				'chf'    => 'daily',
				'pri'    => 1,
				'images' => [
					[
						'src'   => $image_a,
					],
					[
						'src'   => $image_b,
					],
					[
						'src'   => $image_c,
					],
				],
			],
		];

		$expected_b = 'http://example.com/my%20category/my%3Dpage%2Awithout%22enco%40ding/';
		$expected_c = 'http://example.com/my%20category?s=keyword&amp;p=2';

		$index = self::$class_instance->get_sitemap( $links, 'post', 0 );
		$this->assertStringContainsString( '<loc>' . \str_replace( '&', '&amp;', $loc ) . '</loc>', $index );
		$this->assertStringContainsString( "<lastmod>{$mod}</lastmod>", $index );
		$this->assertStringContainsString( "<image:loc>{$image_a}</image:loc>", $index );
		$this->assertStringContainsString( "<image:loc>{$expected_b}</image:loc>", $index );
		$this->assertStringContainsString( "<image:loc>{$expected_c}</image:loc>", $index );
	}

	/**
	 * Tests correctly encoding and escaping URLs.
	 *
	 * @covers WPSEO_Sitemaps_Renderer::encode_and_escape
	 * @covers WPSEO_Sitemaps_Renderer::encode_url_rfc3986
	 *
	 * @dataProvider data_encode_and_escape
	 *
	 * @param string $loc      Page URL.
	 * @param string $expected Expected URL as used in the XML sitemap output.
	 *
	 * @return void
	 */
	public function test_encode_and_escape( $loc, $expected ) {
		$links = [ [ 'loc' => $loc ] ];
		$index = self::$class_instance->get_sitemap( $links, 'post', 0 );

		$this->assertStringContainsString( '<loc>' . $expected . '</loc>', $index );
	}

	/**
	 * Data provider.
	 *
	 * Note: the "expected" values should include any potential output escaping as per the `encode_and_escape()` method.
	 *
	 * @return array<string, array<string, string>>
	 */
	public static function data_encode_and_escape() {
		return [
			'Full URL which will validate with the filter - contains plain &' => [
				'loc'      => 'http://example.com/page-name?s=keyword&p=2#anchor',
				'expected' => 'http://example.com/page-name?s=keyword&amp;p=2#anchor',
			],
			'Full URL which will validate with the filter - contains &amp;' => [
				'loc'      => 'http://example.com/page-name?s=keyword&amp;p=2#anchor',
				'expected' => 'http://example.com/page-name?s=keyword&amp;p=2#anchor',
			],
			'Full URL which will validate with the filter - contains &#038;' => [
				'loc'      => 'http://example.com/page-name?s=keyword&#038;p=2#anchor',
				'expected' => 'http://example.com/page-name?s=keyword&amp;p=2#anchor',
			],
			'Full URL which will validate with the filter - contains &#039;' => [
				'loc'      => 'http://example.com/page-name?s=keyword&p=\'2&#039;#anchor',
				'expected' => 'http://example.com/page-name?s=keyword&amp;p=&apos;2&apos;#anchor',
			],

			/*
			 * All the below URLs will not validate with `FILTER_VALIDATE_URL` and will therefore
			 * fall through to the real logic in the function.
			 */
			'URL: no scheme, no path, no trailing slash either' => [
				'loc'      => 'example.com',
				'expected' => 'http://example.com',
			],
			'URL: no scheme, no path, with trailing slash' => [
				'loc'      => '//example.com/',
				'expected' => 'http://example.com/',
			],
			'URL: no scheme, has path, no encoding needed' => [
				'loc'      => '//example.com/my-category/my-page/',
				'expected' => 'http://example.com/my-category/my-page/',
			],
			'URL: no scheme, has path, encoding needed, not pre-encoded' => [
				'loc'      => '//example.com/my category/my=page*without"enco@ding/',
				'expected' => 'http://example.com/my%20category/my%3Dpage%2Awithout%22enco%40ding/',
			],
			'URL: no scheme, has path, encoding needed, pre-encoded' => [
				'loc'      => '//example.com/my%20category/my%3Dpage%2Awithout%22enco%40ding/',
				'expected' => 'http://example.com/my%20category/my%3Dpage%2Awithout%22enco%40ding/',
			],
			'URL: no scheme, no path, has query' => [
				'loc'      => '//example.com/?s=keyword&p=2',
				'expected' => 'http://example.com/?s=keyword&amp;p=2',
			],
			'URL: no scheme, has path, has query' => [
				'loc'      => '//example.com/page-name?s=keyword&p=2',
				'expected' => 'http://example.com/page-name?s=keyword&amp;p=2',
			],
			'URL: no scheme, has path, has query, path needs encoding' => [
				'loc'      => '//example.com/my category?s=keyword&p=2',
				'expected' => 'http://example.com/my%20category?s=keyword&amp;p=2',
			],
		];
	}

	/**
	 * Helper function to set plugin url to a different domain.
	 *
	 * @param string $url The plugin URL.
	 *
	 * @return string
	 */
	public function change_plugin_url( $url ) {
		return \str_replace( 'http://example.org', 'http://test.com', $url );
	}

	/**
	 * Helper function to set the site URL to a subdirectory of the home URL.
	 *
	 * @return string
	 */
	public function change_site_url() {
		return 'http://example.org/wp';
	}

	/**
	 * Helper function to add a query argument to the stylesheet URL.
	 *
	 * @param string $url The stylesheet URL.
	 *
	 * @return string
	 */
	public function change_stylesheet_url( $url ) {
		return $url . '?filtered=1';
	}

	/**
	 * Tests getting the URL of the stylesheet file if the plugin is loaded from a different domain.
	 *
	 * @covers WPSEO_Sitemaps_Renderer::get_stylesheet_url
	 *
	 * @return void
	 */
	public function test_get_stylesheet_url_with_plugins_on_different_domain() {
		$class_instance = new Sitemaps_Renderer_Double();
		$expected       = 'http://test.com' . \wp_parse_url( \plugin_dir_url( \WPSEO_FILE ), \PHP_URL_PATH ) . 'css/main-sitemap.css';

		\add_filter( 'plugins_url', [ $this, 'change_plugin_url' ] );
		$stylesheet_url = $class_instance->get_stylesheet_url();
		\remove_filter( 'plugins_url', [ $this, 'change_plugin_url' ] );

		$this->assertSame( $expected, $stylesheet_url );
	}

	/**
	 * Tests getting the URL of the stylesheet file if the site URL differs from the home URL.
	 *
	 * @covers WPSEO_Sitemaps_Renderer::get_stylesheet_url
	 *
	 * @return void
	 */
	public function test_get_stylesheet_url_with_different_site_url() {
		$class_instance = new Sitemaps_Renderer_Double();
		$expected       = \plugin_dir_url( \WPSEO_FILE ) . 'css/main-sitemap.css';

		\add_filter( 'site_url', [ $this, 'change_site_url' ] );
		$stylesheet_url = $class_instance->get_stylesheet_url();
		\remove_filter( 'site_url', [ $this, 'change_site_url' ] );

		$this->assertSame( $expected, $stylesheet_url );
	}

	/**
	 * Tests that the URL of the stylesheet file goes through the filter.
	 *
	 * @covers WPSEO_Sitemaps_Renderer::get_stylesheet_url
	 *
	 * @return void
	 */
	public function test_get_stylesheet_url_is_filtered() {
		$class_instance = new Sitemaps_Renderer_Double();
		$expected       = \plugin_dir_url( \WPSEO_FILE ) . 'css/main-sitemap.css?filtered=1';

		\add_filter( 'wpseo_sitemap_public_url', [ $this, 'change_stylesheet_url' ] );
		$stylesheet_url = $class_instance->get_stylesheet_url();
		\remove_filter( 'wpseo_sitemap_public_url', [ $this, 'change_stylesheet_url' ] );

		$this->assertSame( $expected, $stylesheet_url );
	}

	/**
	 * Tests that the output links the CSS stylesheet instead of an XSLT one.
	 *
	 * @covers WPSEO_Sitemaps_Renderer::get_output
	 *
	 * @return void
	 */
	public function test_get_output_links_css_stylesheet() {
		$output         = self::$class_instance->get_output( '<urlset></urlset>' );
		$stylesheet_url = '//example.org' . \wp_parse_url( \plugin_dir_url( \WPSEO_FILE ), \PHP_URL_PATH ) . 'css/main-sitemap.css';

		$this->assertStringContainsString( '<?xml-stylesheet type="text/css" href="' . $stylesheet_url . '"?>', $output );
		$this->assertStringNotContainsString( 'text/xsl', $output );
	}

	/**
	 * Tests that the output has a custom CSS stylesheet when one is set.
	 *
	 * @covers WPSEO_Sitemaps_Renderer::get_output
	 * @covers WPSEO_Sitemaps_Renderer::is_css_stylesheet
	 *
	 * @return void
	 */
	public function test_get_output_links_custom_css_stylesheet() {
		$renderer = new WPSEO_Sitemaps_Renderer();
		$renderer->set_stylesheet( '<?xml-stylesheet type="text/css" href="http://example.org/custom-sitemap.css"?>' );

		$output = $renderer->get_output( '<urlset></urlset>' );

		$this->assertStringContainsString( '<?xml-stylesheet type="text/css" href="http://example.org/custom-sitemap.css"?>', $output );
	}

	/**
	 * Tests that the output has no stylesheet processing instruction when the stylesheet that is set is not a CSS one.
	 *
	 * @covers WPSEO_Sitemaps_Renderer::get_output
	 * @covers WPSEO_Sitemaps_Renderer::is_css_stylesheet
	 *
	 * @dataProvider data_non_css_stylesheets
	 *
	 * @param string $stylesheet The stylesheet processing instruction to set.
	 *
	 * @return void
	 */
	public function test_get_output_skips_non_css_stylesheet( $stylesheet ) {
		$renderer = new WPSEO_Sitemaps_Renderer();
		$renderer->set_stylesheet( $stylesheet );

		$output = $renderer->get_output( '<urlset></urlset>' );

		$this->assertStringNotContainsString( '<?xml-stylesheet', $output );
		$this->assertStringStartsWith( '<?xml version="1.0" encoding="UTF-8"?><urlset></urlset>', $output );
	}

	/**
	 * Data provider for test_get_output_skips_non_css_stylesheet.
	 *
	 * @return array<string, array<string>> The stylesheet processing instructions.
	 */
	public static function data_non_css_stylesheets() {
		return [
			'text/xsl'                         => [ '<?xml-stylesheet type="text/xsl" href="http://example.org/custom-sitemap.xsl"?>' ],
			'text/xsl with a leading new line' => [ "\n" . '<?xml-stylesheet type="text/xsl" href="http://example.org/custom-sitemap.xsl"?>' ],
			'text/xsl with single quotes'      => [ "<?xml-stylesheet type='text/xsl' href='http://example.org/custom-sitemap.xsl'?>" ],
			'application/xslt+xml'             => [ '<?xml-stylesheet type="application/xslt+xml" href="http://example.org/custom-sitemap.xsl"?>' ],
			'text/xml'                         => [ '<?xml-stylesheet type="text/xml" href="http://example.org/custom-sitemap.xsl"?>' ],
			'no type'                          => [ '<?xml-stylesheet href="http://example.org/custom-sitemap.xsl"?>' ],
		];
	}
}
