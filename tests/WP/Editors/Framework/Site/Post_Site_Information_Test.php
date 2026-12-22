<?php

// @phpcs:disable Yoast.NamingConventions.NamespaceName.TooLong -- This namespace should reflect the namespace of the original class.
namespace Yoast\WP\SEO\Tests\WP\Editors\Framework\Site;

use Mockery;
use WP_Post;
use Yoast\WP\SEO\Actions\Alert_Dismissal_Action;
use Yoast\WP\SEO\Alerts\Infrastructure\Default_SEO_Data\Default_SEO_Data_Collector;
use Yoast\WP\SEO\Editors\Framework\Site\Post_Site_Information;
use Yoast\WP\SEO\Helpers\Options_Helper;
use Yoast\WP\SEO\Helpers\Product_Helper;
use Yoast\WP\SEO\Helpers\Short_Link_Helper;
use Yoast\WP\SEO\Introductions\Infrastructure\Wistia_Embed_Permission_Repository;
use Yoast\WP\SEO\Promotions\Application\Promotion_Manager;
use Yoast\WP\SEO\Surfaces\Meta_Surface;
use Yoast\WP\SEO\Tests\WP\TestCase;

/**
 * Class Post_Site_Information_Test
 *
 * @group editors
 *
 * @coversDefaultClass \Yoast\WP\SEO\Editors\Framework\Site\Post_Site_Information
 */
final class Post_Site_Information_Test extends TestCase {

	/**
	 * Holds the Alert_Dismissal_Action instance.
	 *
	 * @var Mockery\MockInterface|Alert_Dismissal_Action
	 */
	protected $alert_dismissal_action;

	/**
	 * Holds the Promotion_Manager instance.
	 *
	 * @var Mockery\MockInterface|Promotion_Manager
	 */
	private $promotion_manager;

	/**
	 * Holds the Short_Link_Helper instance.
	 *
	 * @var Mockery\MockInterface|Short_Link_Helper
	 */
	private $short_link_helper;

	/**
	 * Holds the Wistia_Embed_Permission_Repository instance.
	 *
	 * @var Mockery\MockInterface|Wistia_Embed_Permission_Repository
	 */
	private $wistia_embed_repo;

	/**
	 * Holds the Meta_Surface instance.
	 *
	 * @var Mockery\MockInterface|Meta_Surface
	 */
	private $meta_surface;

	/**
	 * Holds the Product_Helper instance.
	 *
	 * @var Mockery\MockInterface|Product_Helper
	 */
	private $product_helper;

	/**
	 * The options helper.
	 *
	 * @var Mockery\MockInterface|Options_Helper
	 */
	private $options_helper;

	/**
	 * The default SEO data collector.
	 *
	 * @var Mockery\MockInterface|Default_SEO_Data_Collector
	 */
	private $default_seo_data_collector;

	/**
	 * The Post_Site_Information container.
	 *
	 * @var Post_Site_Information
	 */
	private $instance;

	/**
	 * Set up the test.
	 *
	 * @return void
	 */
	public function set_up() {
		parent::set_up();
		$this->promotion_manager = Mockery::mock( Promotion_Manager::class );
		$this->promotion_manager->expects( 'get_current_promotions' )->andReturn( [] );
		$this->short_link_helper = \YoastSEO()->helpers->short_link;
		$this->wistia_embed_repo = Mockery::mock( Wistia_Embed_Permission_Repository::class );
		$this->wistia_embed_repo->expects( 'get_value_for_user' )->with( 0 )->andReturnTrue();
		$this->meta_surface               = \YoastSEO()->meta;
		$this->product_helper             = \YoastSEO()->helpers->product;
		$this->options_helper             = \YoastSEO()->helpers->options;
		$this->alert_dismissal_action     = \YoastSEO()->classes->get( Alert_Dismissal_Action::class );
		$this->default_seo_data_collector = \YoastSEO()->classes->get( Default_SEO_Data_Collector::class );

		$this->instance = new Post_Site_Information( $this->short_link_helper, $this->wistia_embed_repo, $this->meta_surface, $this->product_helper, $this->alert_dismissal_action, $this->options_helper, $this->promotion_manager, $this->default_seo_data_collector, \YoastSEO()->helpers->language );
		$this->instance->set_permalink( 'perma' );
	}

	/**
	 * Tests the get_legacy_site_information.
	 *
	 * @covers ::__construct
	 * @covers ::get_legacy_site_information
	 * @covers ::search_url
	 * @covers ::base_url_for_js
	 * @covers ::edit_url
	 * @covers ::set_permalink
	 *
	 * @return void
	 */
	public function test_legacy_site_information() {
		$expected = [
			'dismissedAlerts'             => false,
			'webinarIntroBlockEditorUrl'  => $this->short_link_helper->get( 'https://yoa.st/webinar-intro-block-editor' ),
			'metabox'                     => [
				'search_url'    => 'http://example.org/wp-admin/edit.php?seo_kw_filter={keyword}',
				'post_edit_url' => 'http://example.org/wp-admin/post.php?post={id}&action=edit',
				'base_url'      => 'http://example.org/',
				'site_name'     => 'Test Blog',
				'contentLocale' => 'en_US',
				'userLocale'    => 'en_US',
				'isRtl'         => false,
				'isPremium'     => false,
				'siteIconUrl'   => '',
				'showSocial'    => [
					'facebook' => true,
					'twitter'  => true,
				],
			],
			'isRecentTitlesDefault'       => false,
			'isRecentDescriptionsDefault' => false,
			'adminUrl'                    => 'http://example.org/wp-admin/admin.php',
			'linkParams'                  => $this->short_link_helper->get_query_params(),
			'pluginUrl'                   => 'http://example.org/wp-content/plugins/wordpress-seo',
			'wistiaEmbedPermission'       => true,
			'sitewideSocialImage'         => '',
			'isPrivateBlog'               => false,
			'currentPromotions'           => [],
		];

		$this->assertSame( $expected, $this->instance->get_legacy_site_information() );
	}

	/**
	 * Tests the get_site_information.
	 *
	 * @covers ::__construct
	 * @covers ::get_site_information
	 * @covers ::search_url
	 * @covers ::base_url_for_js
	 * @covers ::edit_url
	 * @covers ::set_permalink
	 *
	 * @return void
	 */
	public function test_site_information() {
		\update_option( 'blog_public', '0' );

		$expected = [
			'dismissedAlerts'             => false,
			'webinarIntroBlockEditorUrl'  => $this->short_link_helper->get( 'https://yoa.st/webinar-intro-block-editor' ),
			'search_url'                  => 'http://example.org/wp-admin/edit.php?seo_kw_filter={keyword}',
			'post_edit_url'               => 'http://example.org/wp-admin/post.php?post={id}&action=edit',
			'base_url'                    => 'http://example.org/',
			'isRecentTitlesDefault'       => false,
			'isRecentDescriptionsDefault' => false,
			'adminUrl'                    => 'http://example.org/wp-admin/admin.php',
			'linkParams'                  => $this->short_link_helper->get_query_params(),
			'pluginUrl'                   => 'http://example.org/wp-content/plugins/wordpress-seo',
			'wistiaEmbedPermission'       => true,
			'site_name'                   => 'Test Blog',
			'contentLocale'               => 'en_US',
			'userLocale'                  => 'en_US',
			'isRtl'                       => false,
			'isPremium'                   => false,
			'siteIconUrl'                 => '',
			'showSocial'                  => [
				'facebook' => true,
				'twitter'  => true,
			],
			'sitewideSocialImage'         => '',
			'isPrivateBlog'               => true,
			'currentPromotions'           => [],
		];

		$site_info = $this->instance->get_site_information();

		// Reset the blog_public option before the next test.
		\update_option( 'blog_public', '1' );

		$this->assertSame( $expected, $site_info );
	}

	/**
	 * Tests that the content locale filter changes the content locale of the edited post only.
	 *
	 * @covers ::get_legacy_site_information
	 *
	 * @return void
	 */
	public function test_legacy_site_information_with_content_locale_filter() {
		global $pagenow;

		$post_id          = self::factory()->post->create();
		$previous_pagenow = $pagenow;
		$filter           = static function ( $locale, $content_object ) use ( $post_id ) {
			return ( $content_object instanceof WP_Post && $content_object->ID === $post_id ) ? 'es_ES' : $locale;
		};

		// phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Reason: Mimics the post edit page.
		$pagenow      = 'post.php';
		$_GET['post'] = (string) $post_id;
		\add_filter( 'wpseo_content_locale', $filter, 10, 2 );

		$metabox = $this->instance->get_legacy_site_information()['metabox'];

		\remove_filter( 'wpseo_content_locale', $filter );
		unset( $_GET['post'] );
		// phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Reason: Restores the original value.
		$pagenow = $previous_pagenow;

		$this->assertSame( 'es_ES', $metabox['contentLocale'] );
		$this->assertSame( 'en_US', $metabox['userLocale'] );
	}
}
