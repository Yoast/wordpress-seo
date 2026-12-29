<?php

namespace Yoast\WP\SEO\Initializers;

use stdClass;
use WPSEO_Addon_Manager;
use Yoast\WP\SEO\Conditionals\No_Conditionals;
use YoastSEO_Vendor\Symfony\Component\DependencyInjection\ContainerInterface;

/**
 * Adds the updates of the Yoast add-ons to the plugin updates that WordPress stores.
 */
class Addon_Updates implements Initializer_Interface {

	use No_Conditionals;

	/**
	 * The container.
	 *
	 * @var ContainerInterface
	 */
	private $container;

	/**
	 * Addon_Updates constructor.
	 *
	 * @param ContainerInterface $service_container The DI container.
	 */
	public function __construct( ContainerInterface $service_container ) {
		$this->container = $service_container;
	}

	/**
	 * Hooks into the storing of the plugin updates.
	 *
	 * @return void
	 */
	public function initialize() {
		\add_filter( 'pre_set_site_transient_update_plugins', [ $this, 'check_for_updates' ] );
	}

	/**
	 * Checks if there are addon updates.
	 *
	 * @param stdClass|false $data The current data for update_plugins.
	 *
	 * @return stdClass|false Extended data for update_plugins.
	 */
	public function check_for_updates( $data ) {
		if ( ! \is_object( $data ) ) {
			return $data;
		}

		return $this->container->get( WPSEO_Addon_Manager::class )->check_for_updates( $data );
	}
}
