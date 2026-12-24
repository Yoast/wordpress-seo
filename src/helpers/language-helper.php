<?php

namespace Yoast\WP\SEO\Helpers;

use WP_Post;
use WP_Term;
use WPSEO_Language_Utils;
use Yoast\WP\SEO\Config\Researcher_Languages;

/**
 * A helper object for language features.
 */
class Language_Helper {

	/**
	 * The languages with inclusive language analysis support.
	 *
	 * @var string[]
	 */
	public static $languages_with_inclusive_language_support = [ 'en' ];

	/**
	 * Checks whether word form recognition is active for the used language.
	 *
	 * @param string $language The used language.
	 *
	 * @return bool Whether word form recognition is active for the used language.
	 */
	public function is_word_form_recognition_active( $language ) {
		$supported_languages = [ 'de', 'en', 'es', 'fr', 'it', 'nl', 'ru', 'id', 'pt', 'pl', 'ar', 'sv', 'he', 'hu', 'nb', 'tr', 'cs', 'sk', 'el', 'ja' ];

		return \in_array( $language, $supported_languages, true );
	}

	/**
	 * Checks whether the given language has function word support.
	 * (E.g. function words are used or filtered out for this language when doing some SEO and readability assessments).
	 *
	 * @param string $language The language to check.
	 *
	 * @return bool Whether the language has function word support.
	 */
	public function has_function_word_support( $language ) {
		$supported_languages = [ 'en', 'de', 'nl', 'fr', 'es', 'it', 'pt', 'ru', 'pl', 'sv', 'id', 'he', 'ar', 'hu', 'nb', 'tr', 'cs', 'sk', 'fa', 'el', 'ja' ];

		return \in_array( $language, $supported_languages, true );
	}

	/**
	 * Checks whether the given language has inclusive language support.
	 *
	 * @param string $language The language to check if inclusive language is supported.
	 *
	 * @return bool Whether the language has inclusive language support.
	 */
	public function has_inclusive_language_support( $language ) {
		return \in_array( $language, self::$languages_with_inclusive_language_support, true );
	}

	/**
	 * Checks whether we have a specific researcher for the given locale and returns that language.
	 * If there is no researcher for the given locale, returns default as the researcher.
	 *
	 * @param string|null $locale The locale to get the researcher language for. Defaults to the site locale.
	 *
	 * @return string The language to use to select a researcher.
	 */
	public function get_researcher_language( $locale = null ) {
		$researcher_language = WPSEO_Language_Utils::get_language( ( $locale ?? \get_locale() ) );
		$supported_languages = Researcher_Languages::SUPPORTED_LANGUAGES;

		if ( ! \in_array( $researcher_language, $supported_languages, true ) ) {
			$researcher_language = 'default';
		}
		return $researcher_language;
	}

	/**
	 * Returns The site language code without region
	 * (e.g. 'en' for 'en_US' or 'en_GB').
	 *
	 * @return string The site language code without region.
	 */
	public function get_language() {
		return WPSEO_Language_Utils::get_language( \get_locale() );
	}

	/**
	 * Returns the locale of the content of a post or term.
	 *
	 * When no object is given, the post or term that is edited or saved in the current request is used.
	 *
	 * @param WP_Post|WP_Term|null $content_object The post or term to get the content locale for.
	 *
	 * @return string The content locale, e.g. 'en_US'.
	 */
	public function get_content_locale( $content_object = null ): string {
		$site_locale = \get_locale();

		if ( $content_object === null ) {
			$content_object = $this->get_object_from_request();
		}

		/**
		 * Filter: 'wpseo_content_locale' - Allows changing the locale that Yoast SEO uses for the content of a post or term.
		 *
		 * This does not change the language of the admin interface.
		 * Return the given locale when there is no object and the content language is not known.
		 *
		 * @param string               $locale         The content locale. Defaults to the site locale.
		 * @param WP_Post|WP_Term|null $content_object The post or term, or null when there is none, e.g. for a new post.
		 */
		$locale = \apply_filters( 'wpseo_content_locale', $site_locale, $content_object );

		if ( ! \is_string( $locale ) || $locale === '' ) {
			return $site_locale;
		}

		return $locale;
	}

	/**
	 * Retrieves the post or term that is edited or saved in the current request.
	 *
	 * Reads the request instead of the global post, because the global post is not set yet at `admin_init`.
	 *
	 * @return WP_Post|WP_Term|null The post or term, null if there is none.
	 */
	private function get_object_from_request() {
		global $pagenow;

		// phpcs:disable WordPress.Security.NonceVerification,WordPress.Security.ValidatedSanitizedInput -- Reason: We are not processing form information, the called methods validate and sanitize the values.
		switch ( $pagenow ) {
			case 'post.php':
				return $this->get_post_by_id( ( $_GET['post'] ?? $_POST['post_ID'] ?? null ) );
			case 'term.php':
				return $this->get_term_by_id( ( $_GET['tag_ID'] ?? null ), ( $_GET['taxonomy'] ?? null ) );
			case 'edit-tags.php':
				return $this->get_term_by_id( ( $_POST['tag_ID'] ?? null ), ( $_POST['taxonomy'] ?? null ) );
			case 'admin-ajax.php':
				if ( isset( $_POST['action'] ) && $_POST['action'] === 'wpseo_elementor_save' ) {
					return $this->get_post_by_id( ( $_POST['post_id'] ?? null ) );
				}
		}
		// phpcs:enable WordPress.Security.NonceVerification,WordPress.Security.ValidatedSanitizedInput

		return null;
	}

	/**
	 * Retrieves a post by an ID from the request.
	 *
	 * @param string|string[]|null $post_id The unvalidated post ID.
	 *
	 * @return WP_Post|null The post, null if not found.
	 */
	private function get_post_by_id( $post_id ): ?WP_Post {
		// An ID of 0 would make `get_post` return the global post.
		if ( ! \is_numeric( $post_id ) || (int) $post_id <= 0 ) {
			return null;
		}

		$post = \get_post( (int) $post_id );

		return ( $post instanceof WP_Post ) ? $post : null;
	}

	/**
	 * Retrieves a term by an ID and taxonomy from the request.
	 *
	 * @param string|string[]|null $term_id  The unvalidated term ID.
	 * @param string|string[]|null $taxonomy The unvalidated taxonomy.
	 *
	 * @return WP_Term|null The term, null if not found.
	 */
	private function get_term_by_id( $term_id, $taxonomy ): ?WP_Term {
		if ( ! \is_numeric( $term_id ) || (int) $term_id <= 0 || ! \is_string( $taxonomy ) || $taxonomy === '' ) {
			return null;
		}

		$term = \get_term( (int) $term_id, \sanitize_text_field( \wp_unslash( $taxonomy ) ) );

		return ( $term instanceof WP_Term ) ? $term : null;
	}
}
