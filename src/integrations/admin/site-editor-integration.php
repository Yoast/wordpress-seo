<?php

namespace Yoast\WP\SEO\Integrations\Admin;

use WPSEO_Utils;
use WPSEO_Admin_Asset_Manager;
use WPSEO_Capability_Utils;
use WPSEO_Options;
use Yoast\WP\SEO\Conditionals\Admin\Site_Editor_Conditional;
use Yoast\WP\SEO\Editors\Application\Site\Website_Information_Repository;
use Yoast\WP\SEO\Integrations\Integration_Interface;

/**
 * Enqueues the Yoast SEO editor store in the WordPress site editor.
 *
 * The site editor is a SPA and does not load the standard post-edit script,
 * so the `yoast-seo/editor` Redux store would otherwise be undefined there.
 * This integration enqueues the site-editor script and localizes `wpseoScriptData`
 * with the site-wide values that the store's `populateStore` function expects,
 * using empty defaults for the fields that are post-specific.
 */
class Site_Editor_Integration implements Integration_Interface {

	/**
	 * Represents the admin asset manager.
	 *
	 * @var WPSEO_Admin_Asset_Manager
	 */
	protected $asset_manager;

	/**
	 * The website information repository.
	 *
	 * @var Website_Information_Repository
	 */
	protected $website_information_repository;

	/**
	 * {@inheritDoc}
	 *
	 * @return array<Site_Editor_Conditional>
	 */
	public static function get_conditionals() {
		return [ Site_Editor_Conditional::class ];
	}

	/**
	 * Constructor.
	 *
	 * @param WPSEO_Admin_Asset_Manager      $asset_manager                  The asset manager.
	 * @param Website_Information_Repository $website_information_repository The website information repository.
	 */
	public function __construct(
		WPSEO_Admin_Asset_Manager $asset_manager,
		Website_Information_Repository $website_information_repository
	) {
		$this->asset_manager                  = $asset_manager;
		$this->website_information_repository = $website_information_repository;
	}

	/**
	 * Initializes the integration.
	 *
	 * This is the place to register hooks and filters.
	 *
	 * @return void
	 */
	public function register_hooks() {
		\add_action( 'admin_enqueue_scripts', [ $this, 'enqueue' ] );
	}

	/**
	 * Enqueues the site editor script and localizes the store data.
	 *
	 * @return void
	 */
	public function enqueue() {
		$this->asset_manager->enqueue_script( 'site-editor' );
		$this->asset_manager->localize_script( 'site-editor', 'wpseoScriptData', $this->get_script_data() );
		$this->asset_manager->localize_script( 'site-editor', 'wpseoAdminL10n', $this->get_admin_l10n() );

		$this->asset_manager->enqueue_style( 'metabox-css' );
		if ( WPSEO_Options::get( 'content_analysis_active', true ) ) {
			$this->asset_manager->enqueue_style( 'scoring' );
		}
		$this->asset_manager->enqueue_style( 'monorepo' );
		$this->asset_manager->enqueue_style( 'ai-generator' );
		$this->asset_manager->enqueue_style( 'ai-fix-assessments' );
		$this->asset_manager->enqueue_style( 'admin-css' );
	}

	/**
	 * Builds the `wpseoAdminL10n` object for the site editor.
	 *
	 * Provides only the site-wide fields from the admin L10n object. The
	 * post-type-specific fields (label, noIndex, etc.) are omitted because
	 * there is no active post type in the site editor context.
	 *
	 * @return array<string, bool>
	 */
	public function get_admin_l10n() {
		return [
			'displayAdvancedTab'    => WPSEO_Capability_Utils::current_user_can( 'wpseo_edit_advanced_metadata' ) || ! WPSEO_Options::get( 'disableadvanced_meta' ),
			'isBreadcrumbsDisabled' => WPSEO_Options::get( 'breadcrumbs-enable', false ) !== true && ! \current_theme_supports( 'yoast-seo-breadcrumbs' ),
			'isAiFeatureActive'     => (bool) WPSEO_Options::get( 'enable_ai_generator' ),
		];
	}

	/**
	 * Builds the `wpseoScriptData` object for the site editor.
	 *
	 * Merges site-wide values from the website information repository with
	 * empty defaults for the post-specific fields that `populateStore` reads.
	 *
	 * @return array<string, string|int|bool|array<string, string|bool|array<string, string|string[]>>>
	 */
	public function get_script_data() {
		$site_information = $this->website_information_repository->get_post_site_information();
		// Set a site-level permalink so Post_Site_Information::base_url_for_js() does
		// not pass null to preg_match(), which produces deprecation notices on PHP 8.1+.
		$site_information->set_permalink( \home_url( '/' ) );
		$script_data = $site_information->get_legacy_site_information();

		return \array_merge_recursive(
			$script_data,
			[
				'postId'   => 0,
				'metabox'  => [
					'first_content_image'              => '',
					'twitterCardType'                  => '',
					'metaDescriptionDate'              => '',
					'countryCode'                      => '',
					'SEMrushLoginStatus'               => false,
					'wincherLoginStatus'               => false,
					'wincherWebsiteId'                 => '',
					'wincherAutoAddKeyphrases'         => false,
					'title_template'                   => '',
					'metadesc_template'                => '',
					'schema'                           => [
						'displayFooter' => false,
					],
					'contentAnalysisActive'            => (bool) WPSEO_Options::get( 'content_analysis_active', true ),
					'keywordAnalysisActive'            => (bool) WPSEO_Options::get( 'keyword_analysis_active', true ),
					'inclusiveLanguageAnalysisActive'  => (bool) WPSEO_Options::get( 'inclusive_language_analysis_active', false ),
					'cornerstoneActive'                => (bool) WPSEO_Options::get( 'enable_cornerstone_content', false ),
					'semrushIntegrationActive'         => (bool) WPSEO_Options::get( 'semrush_integration_active', false ),
					'wincherIntegrationActive'         => (bool) WPSEO_Options::get( 'wincher_integration_active', false ),
				],
				'analysis' => [
					'worker'  => [
						'url'                     => YoastSEO()->helpers->asset->get_asset_url( 'yoast-seo-analysis-worker' ),
						'dependencies'            => YoastSEO()->helpers->asset->get_dependency_urls_by_handle( 'yoast-seo-analysis-worker' ),
						'keywords_assessment_url' => YoastSEO()->helpers->asset->get_asset_url( 'yoast-seo-used-keywords-assessment' ),
						'log_level'               => WPSEO_Utils::get_analysis_worker_log_level(),
					],
					'plugins' => [
						'replaceVars' => [
							'replace_vars'             => [],
							'hidden_replace_vars'      => [],
							'recommended_replace_vars' => [],
						],
					],
				],
			],
		);
	}
}
