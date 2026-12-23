<?php

namespace Yoast\WP\SEO\Tests\Unit\Helpers;

use Brain\Monkey;
use Mockery;
use WP_Error;
use WP_Post;
use WP_Term;
use Yoast\WP\SEO\Helpers\Language_Helper;
use Yoast\WP\SEO\Tests\Unit\TestCase;

/**
 * Class Language_Helper_Test.
 *
 * @coversDefaultClass \Yoast\WP\SEO\Helpers\Language_Helper
 *
 * @group helpers
 */
final class Language_Helper_Test extends TestCase {

	/**
	 * The language helper.
	 *
	 * @var Language_Helper
	 */
	private $instance;

	/**
	 * The value of the `$pagenow` global before the test.
	 *
	 * @var string|null
	 */
	private $original_pagenow;

	/**
	 * Sets up the tests.
	 *
	 * @return void
	 */
	protected function set_up() {
		parent::set_up();
		$this->instance = new Language_Helper();

		$this->original_pagenow = ( $GLOBALS['pagenow'] ?? null );
	}

	/**
	 * Restores the request globals.
	 *
	 * @return void
	 */
	protected function tear_down() {
		// phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Reason: Restores the original value.
		$GLOBALS['pagenow'] = $this->original_pagenow;
		$_GET               = [];
		$_POST              = [];

		parent::tear_down();
	}

	/**
	 * Tests that a given language has word form recognition support.
	 *
	 * @covers ::is_word_form_recognition_active
	 *
	 * @dataProvider supported_language_provider
	 *
	 * @param string $language The language to test.
	 *
	 * @return void
	 */
	public function test_is_word_form_recognition_active( $language ) {
		$this->assertTrue( $this->instance->is_word_form_recognition_active( $language ) );
	}

	/**
	 * Data provider for the test_is_word_form_recognition_active test.
	 *
	 * @return string[][] The dataset.
	 */
	public static function supported_language_provider() {
		return [ [ 'de' ], [ 'en' ], [ 'es' ], [ 'fr' ], [ 'it' ], [ 'nl' ], [ 'ru' ], [ 'id' ], [ 'pt' ], [ 'pl' ], [ 'ar' ], [ 'sv' ], [ 'he' ], [ 'hu' ], [ 'nb' ], [ 'tr' ], [ 'cs' ], [ 'sk' ], [ 'el' ], [ 'ja' ] ];
	}

	/**
	 * Tests that a given language has function word support.
	 *
	 * @covers ::has_function_word_support
	 *
	 * @dataProvider language_with_function_word_support_provider
	 *
	 * @param string $language The language to test.
	 *
	 * @return void
	 */
	public function test_has_function_word_support( $language ) {
		$this->assertTrue( $this->instance->has_function_word_support( $language ) );
	}

	/**
	 * Data provider for the test_is_word_form_recognition_active test.
	 *
	 * @return string[][] The dataset.
	 */
	public static function language_with_function_word_support_provider() {
		return [
			[ 'en' ],
			[ 'de' ],
			[ 'nl' ],
			[ 'fr' ],
			[ 'es' ],
			[ 'it' ],
			[ 'pt' ],
			[ 'ru' ],
			[ 'pl' ],
			[ 'sv' ],
			[ 'id' ],
			[ 'he' ],
			[ 'ar' ],
			[ 'hu' ],
			[ 'nb' ],
			[ 'tr' ],
			[ 'cs' ],
			[ 'sk' ],
			[ 'fa' ],
			[ 'el' ],
			[ 'ja' ],
		];
	}

	/**
	 * Tests if all the languages that have inclusive language support are
	 * set to be supported in the code.
	 *
	 * @covers ::has_inclusive_language_support
	 *
	 * @return void
	 */
	public function test_has_inclusive_language_support() {
		$this->assertTrue( $this->instance->has_inclusive_language_support( 'en' ) );
	}

	/**
	 * Tests that the researcher language is based on the site locale when no locale is given.
	 *
	 * @covers ::get_researcher_language
	 *
	 * @return void
	 */
	public function test_get_researcher_language_without_locale() {
		Monkey\Functions\expect( 'get_locale' )->once()->andReturn( 'nl_NL' );

		$this->assertSame( 'nl', $this->instance->get_researcher_language() );
	}

	/**
	 * Tests that the researcher language is based on the given locale.
	 *
	 * @covers ::get_researcher_language
	 *
	 * @dataProvider researcher_language_provider
	 *
	 * @param string $locale   The locale.
	 * @param string $expected The expected researcher language.
	 *
	 * @return void
	 */
	public function test_get_researcher_language_with_locale( $locale, $expected ) {
		Monkey\Functions\expect( 'get_locale' )->never();

		$this->assertSame( $expected, $this->instance->get_researcher_language( $locale ) );
	}

	/**
	 * Data provider for the test_get_researcher_language_with_locale test.
	 *
	 * @return array<string, array<string>> The dataset.
	 */
	public static function researcher_language_provider() {
		return [
			'supported language'           => [ 'es_ES', 'es' ],
			'supported locale, no region'  => [ 'ca', 'ca' ],
			'language without researcher'  => [ 'fi', 'default' ],
		];
	}

	/**
	 * Tests that the site locale is returned when there is no filter.
	 *
	 * @covers ::get_content_locale
	 *
	 * @return void
	 */
	public function test_get_content_locale_without_filter() {
		Monkey\Functions\expect( 'get_locale' )->once()->andReturn( 'nl_NL' );

		$this->assertSame( 'nl_NL', $this->instance->get_content_locale( Mockery::mock( WP_Post::class ) ) );
	}

	/**
	 * Tests that the filter gets the given object and that its result is used.
	 *
	 * @covers ::get_content_locale
	 *
	 * @return void
	 */
	public function test_get_content_locale_with_given_object() {
		$post = Mockery::mock( WP_Post::class );

		$this->expect_filter( $post, 'es_ES' );

		$this->assertSame( 'es_ES', $this->instance->get_content_locale( $post ) );
	}

	/**
	 * Tests that an invalid filter result falls back to the site locale.
	 *
	 * @covers ::get_content_locale
	 *
	 * @dataProvider invalid_locale_provider
	 *
	 * @param mixed $invalid_locale The invalid filter result.
	 *
	 * @return void
	 */
	public function test_get_content_locale_with_invalid_filter_result( $invalid_locale ) {
		$post = Mockery::mock( WP_Post::class );

		$this->expect_filter( $post, $invalid_locale );

		$this->assertSame( 'en_US', $this->instance->get_content_locale( $post ) );
	}

	/**
	 * Data provider for the test_get_content_locale_with_invalid_filter_result test.
	 *
	 * @return array<string, array<mixed>> The dataset.
	 */
	public static function invalid_locale_provider() {
		return [
			'empty string' => [ '' ],
			'null'         => [ null ],
			'false'        => [ false ],
			'array'        => [ [ 'es_ES' ] ],
		];
	}

	/**
	 * Tests that the post is resolved from the request.
	 *
	 * @covers ::get_content_locale
	 * @covers ::get_object_from_request
	 * @covers ::get_post_by_id
	 *
	 * @dataProvider post_request_provider
	 *
	 * @param string                $page The current admin page.
	 * @param array<string, string> $get  The GET parameters.
	 * @param array<string, string> $post The POST parameters.
	 *
	 * @return void
	 */
	public function test_get_content_locale_resolves_post( $page, $get, $post ) {
		$this->set_request( $page, $get, $post );
		$wp_post = Mockery::mock( WP_Post::class );

		Monkey\Functions\expect( 'get_post' )->once()->with( 12 )->andReturn( $wp_post );
		$this->expect_filter( $wp_post, 'es_ES' );

		$this->assertSame( 'es_ES', $this->instance->get_content_locale() );
	}

	/**
	 * Data provider for the test_get_content_locale_resolves_post test.
	 *
	 * @return array<string, array<string|array<string, string>>> The dataset.
	 */
	public static function post_request_provider() {
		return [
			'edit page'      => [ 'post.php', [ 'post' => '12' ], [] ],
			'Elementor'      => [
				'post.php',
				[
					'post'   => '12',
					'action' => 'elementor',
				],
				[],
			],
			'classic save'   => [ 'post.php', [], [ 'post_ID' => '12' ] ],
			'Elementor save' => [
				'admin-ajax.php',
				[],
				[
					'action'  => 'wpseo_elementor_save',
					'post_id' => '12',
				],
			],
		];
	}

	/**
	 * Tests that the term is resolved from the request.
	 *
	 * @covers ::get_content_locale
	 * @covers ::get_object_from_request
	 * @covers ::get_term_by_id
	 *
	 * @dataProvider term_request_provider
	 *
	 * @param string                $page The current admin page.
	 * @param array<string, string> $get  The GET parameters.
	 * @param array<string, string> $post The POST parameters.
	 *
	 * @return void
	 */
	public function test_get_content_locale_resolves_term( $page, $get, $post ) {
		$this->set_request( $page, $get, $post );
		$wp_term = Mockery::mock( WP_Term::class );

		Monkey\Functions\expect( 'get_term' )->once()->with( 7, 'category' )->andReturn( $wp_term );
		$this->expect_filter( $wp_term, 'es_ES' );

		$this->assertSame( 'es_ES', $this->instance->get_content_locale() );
	}

	/**
	 * Data provider for the test_get_content_locale_resolves_term test.
	 *
	 * @return array<string, array<string|array<string, string>>> The dataset.
	 */
	public static function term_request_provider() {
		$params = [
			'tag_ID'   => '7',
			'taxonomy' => 'category',
		];

		return [
			'edit page' => [ 'term.php', $params, [] ],
			'save'      => [ 'edit-tags.php', [], $params ],
		];
	}

	/**
	 * Tests that the filter gets null when the request has no valid object.
	 *
	 * @covers ::get_content_locale
	 * @covers ::get_object_from_request
	 * @covers ::get_post_by_id
	 * @covers ::get_term_by_id
	 *
	 * @dataProvider no_object_request_provider
	 *
	 * @param string               $page The current admin page.
	 * @param array<string, mixed> $get  The GET parameters.
	 * @param array<string, mixed> $post The POST parameters.
	 *
	 * @return void
	 */
	public function test_get_content_locale_without_object( $page, $get, $post ) {
		$this->set_request( $page, $get, $post );

		Monkey\Functions\expect( 'get_post' )->never();
		Monkey\Functions\expect( 'get_term' )->never();
		$this->expect_filter( null, 'es_ES' );

		$this->assertSame( 'es_ES', $this->instance->get_content_locale() );
	}

	/**
	 * Data provider for the test_get_content_locale_without_object test.
	 *
	 * @return array<string, array<string|array<string, mixed>>> The dataset.
	 */
	public static function no_object_request_provider() {
		return [
			'new post'              => [ 'post-new.php', [ 'post_type' => 'page' ], [] ],
			'post overview'         => [ 'edit.php', [ 'post' => [ '12' ] ], [] ],
			'post ID is zero'       => [ 'post.php', [ 'post' => '0' ], [] ],
			'post ID is an array'   => [ 'post.php', [ 'post' => [ '12' ] ], [] ],
			'term without taxonomy' => [ 'term.php', [ 'tag_ID' => '7' ], [] ],
			'other AJAX action'     => [
				'admin-ajax.php',
				[],
				[
					'action'  => 'other',
					'post_id' => '12',
				],
			],
		];
	}

	/**
	 * Tests that the filter gets null when the post or term does not exist.
	 *
	 * @covers ::get_content_locale
	 * @covers ::get_post_by_id
	 * @covers ::get_term_by_id
	 *
	 * @dataProvider missing_object_provider
	 *
	 * @param string                $page          The current admin page.
	 * @param array<string, string> $get           The GET parameters.
	 * @param string                $function_name The WordPress function that retrieves the object.
	 * @param bool                  $is_error      Whether the function returns an error instead of null.
	 *
	 * @return void
	 */
	public function test_get_content_locale_with_missing_object( $page, $get, $function_name, $is_error ) {
		$this->set_request( $page, $get, [] );

		Monkey\Functions\expect( $function_name )
			->once()
			->andReturn( ( $is_error ) ? Mockery::mock( WP_Error::class ) : null );
		$this->expect_filter( null, 'en_US' );

		$this->assertSame( 'en_US', $this->instance->get_content_locale() );
	}

	/**
	 * Data provider for the test_get_content_locale_with_missing_object test.
	 *
	 * @return array<string, array<string|bool|array<string, string>>> The dataset.
	 */
	public static function missing_object_provider() {
		return [
			'post' => [ 'post.php', [ 'post' => '12' ], 'get_post', false ],
			'term' => [
				'term.php',
				[
					'tag_ID'   => '7',
					'taxonomy' => 'unknown',
				],
				'get_term',
				true,
			],
		];
	}

	/**
	 * Sets the current request.
	 *
	 * @param string               $page The current admin page.
	 * @param array<string, mixed> $get  The GET parameters.
	 * @param array<string, mixed> $post The POST parameters.
	 *
	 * @return void
	 */
	private function set_request( $page, $get, $post ) {
		// phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Reason: Mimics the current admin page.
		$GLOBALS['pagenow'] = $page;
		$_GET               = $get;
		$_POST              = $post;
	}

	/**
	 * Expects the content locale filter to be applied once, on an English site.
	 *
	 * @param WP_Post|WP_Term|null $content_object The object the filter should get.
	 * @param mixed                $result         The filter result.
	 *
	 * @return void
	 */
	private function expect_filter( $content_object, $result ) {
		Monkey\Functions\expect( 'get_locale' )->once()->andReturn( 'en_US' );
		Monkey\Filters\expectApplied( 'wpseo_content_locale' )
			->once()
			->with( 'en_US', $content_object )
			->andReturn( $result );
	}
}
