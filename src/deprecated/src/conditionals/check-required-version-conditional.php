<?php

namespace Yoast\WP\SEO\Conditionals;

/**
 * Conditional for the CHECK_REQUIRED_VERSION feature flag.
 *
 * @deprecated 29.3
 * @codeCoverageIgnore
 */
class Check_Required_Version_Conditional extends Feature_Flag_Conditional {

	/**
	 * Constructs the deprecated conditional.
	 *
	 * @deprecated 29.3
	 * @codeCoverageIgnore
	 */
	public function __construct() {
		\_deprecated_function( __METHOD__, 'Yoast SEO 29.3' );
	}

	/**
	 * Returns `true`: the check of the required Yoast SEO version is active on every site.
	 *
	 * @deprecated 29.3
	 * @codeCoverageIgnore
	 *
	 * @return bool `true`.
	 */
	public function is_met() {
		\_deprecated_function( __METHOD__, 'Yoast SEO 29.3' );
		return true;
	}

	/**
	 * Returns the feature name.
	 *
	 * @deprecated 29.3
	 * @codeCoverageIgnore
	 *
	 * @return string The name of the feature flag.
	 */
	public function get_feature_name() {
		\_deprecated_function( __METHOD__, 'Yoast SEO 29.3' );
		return $this->get_feature_flag();
	}

	/**
	 * Returns the name of the feature flag.
	 *
	 * @deprecated 29.3
	 * @codeCoverageIgnore
	 *
	 * @return string The name of the feature flag.
	 */
	protected function get_feature_flag() {
		return 'CHECK_REQUIRED_VERSION';
	}
}
