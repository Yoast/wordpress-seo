<?php

namespace Yoast\WP\SEO\Tests\Unit\Integrations\Third_Party;

use ReflectionClass;
use Yoast\WP\SEO\Integrations\Third_Party\Elementor;
use Yoast\WP\SEO\Tests\Unit\TestCase;

/**
 * Class Elementor_Test.
 *
 * @group integrations
 * @group third-party
 *
 * @coversDefaultClass \Yoast\WP\SEO\Integrations\Third_Party\Elementor
 */
final class Elementor_Test extends TestCase {

	/**
	 * Tests that the V4 atomic gate short-circuits to false when Elementor is not loaded, rather
	 * than throwing — the defensive guard that keeps the V4 bundle from being enqueued on sites
	 * without Elementor.
	 *
	 * @covers ::is_elementor_v4_atomic_active
	 *
	 * @return void
	 */
	public function test_v4_atomic_inactive_when_elementor_is_not_loaded() {
		// Elementor is not loaded in the unit-test environment, so the gate must short-circuit.
		self::assertFalse( \class_exists( '\Elementor\Plugin' ) );

		$reflection = new ReflectionClass( Elementor::class );
		$instance   = $reflection->newInstanceWithoutConstructor();
		$method     = $reflection->getMethod( 'is_elementor_v4_atomic_active' );
		$method->setAccessible( true );

		self::assertFalse( $method->invoke( $instance ) );
	}

	/**
	 * Tests the is_elementor_atomic_panel_supported() version boundary.
	 *
	 * The gate must return false for versions that pre-date panel:'atomic' filtering
	 * (< 4.5.0) and true for 4.5.0 and later, including development-suffix strings.
	 *
	 * @covers ::is_elementor_atomic_panel_supported
	 * @covers ::get_elementor_version
	 *
	 * @dataProvider atomic_panel_support_provider
	 *
	 * @param string|null $version  Version string returned by get_elementor_version(), or null when Elementor is absent.
	 * @param bool        $expected Expected return value.
	 *
	 * @return void
	 */
	public function test_is_elementor_atomic_panel_supported( ?string $version, bool $expected ) {
		$instance = $this->getMockBuilder( Elementor::class )
			->disableOriginalConstructor()
			->onlyMethods( [ 'get_elementor_version' ] )
			->getMock();

		$instance->method( 'get_elementor_version' )->willReturn( $version );

		$reflection = new ReflectionClass( Elementor::class );
		$method     = $reflection->getMethod( 'is_elementor_atomic_panel_supported' );
		$method->setAccessible( true );

		self::assertSame( $expected, $method->invoke( $instance ) );
	}

	/**
	 * Data provider for test_is_elementor_atomic_panel_supported.
	 *
	 * @return array<string, array{string|null, bool}>
	 */
	public static function atomic_panel_support_provider(): array {
		return [
			'undefined — Elementor not loaded' => [ null, false ],
			'4.4.4 — below boundary'           => [ '4.4.4', false ],
			'4.4.9 — below boundary'           => [ '4.4.9', false ],
			'4.5.0 — exact boundary'           => [ '4.5.0', true ],
			'4.5.0-RC1 — development suffix'   => [ '4.5.0-RC1', true ],
			'4.6.0 — above boundary'           => [ '4.6.0', true ],
			'5.0.0 — major version bump'       => [ '5.0.0', true ],
		];
	}
}
