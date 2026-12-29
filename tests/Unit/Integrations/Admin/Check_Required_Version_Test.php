<?php

namespace Yoast\WP\SEO\Tests\Unit\Integrations\Admin;

use Brain\Monkey;
use Mockery;
use Plugin_Upgrader;
use WP_Error;
use Yoast\WP\SEO\Integrations\Admin\Check_Required_Version;
use Yoast\WP\SEO\Tests\Unit\TestCase;

/**
 * Class Check_Required_Version_Test.
 *
 * @coversDefaultClass \Yoast\WP\SEO\Integrations\Admin\Check_Required_Version
 *
 * @group integrations
 */
final class Check_Required_Version_Test extends TestCase {

	/**
	 * Represents the instance we are testing.
	 *
	 * @var Check_Required_Version
	 */
	private $instance;

	/**
	 * The folder that stands in for the unpacked package.
	 *
	 * @var string
	 */
	private $package_directory;

	/**
	 * Sets up the tests.
	 *
	 * @return void
	 */
	protected function set_up() {
		parent::set_up();

		$this->stubTranslationFunctions();
		$this->stubEscapeFunctions();

		if ( ! \defined( 'WP_CONTENT_DIR' ) ) {
			\define( 'WP_CONTENT_DIR', '/wp-content' );
		}

		Monkey\Functions\stubs(
			[
				'is_wp_error'     => static function ( $thing ) {
					return $thing instanceof WP_Error;
				},
				'trailingslashit' => static function ( $value ) {
					return \rtrim( $value, '/' ) . '/';
				},
			],
		);

		global $wp_filesystem;
		$wp_filesystem = Mockery::mock();
		$wp_filesystem->shouldReceive( 'wp_content_dir' )->andReturn( '/remote/wp-content/' );

		$this->package_directory = \sys_get_temp_dir() . '/' . \uniqid( 'yoast-seo-package-', true ) . '/';
		\mkdir( $this->package_directory );

		$this->instance = new Check_Required_Version();
	}

	/**
	 * Cleans up after the tests.
	 *
	 * @return void
	 */
	protected function tear_down() {
		global $wp_filesystem;
		$wp_filesystem = null;

		foreach ( \glob( $this->package_directory . '*' ) as $entry ) {
			\rmdir( $entry );
		}
		\rmdir( $this->package_directory );

		parent::tear_down();
	}

	/**
	 * Tests that the check is active on every site.
	 *
	 * @covers ::get_conditionals
	 *
	 * @return void
	 */
	public function test_get_conditionals() {
		$this->assertSame( [], Check_Required_Version::get_conditionals() );
	}

	/**
	 * Tests the registration of the hooks.
	 *
	 * @covers ::register_hooks
	 *
	 * @return void
	 */
	public function test_register_hooks() {
		$this->instance->register_hooks();

		$this->assertNotFalse( \has_filter( 'upgrader_source_selection', [ $this->instance, 'check_required_version' ] ), 'Does not have expected upgrader_source_selection filter' );
		$this->assertNotFalse( \has_filter( 'install_plugin_overwrite_comparison', [ $this->instance, 'update_comparison_table' ] ), 'Does not have expected install_plugin_overwrite_comparison filter' );
	}

	/**
	 * Tests the check on a plugin package.
	 *
	 * The check finds the main file of the package by name and reads its headers with get_plugin_data(),
	 * which is faked here. A folder is therefore enough to stand in for that file.
	 *
	 * @dataProvider check_required_version_provider
	 *
	 * @covers ::check_required_version
	 * @covers ::check_requirement
	 * @covers ::get_yoast_seo_version
	 *
	 * @param string       $package_file     The main file of the package.
	 * @param string       $required_version The Yoast SEO version the package requires, empty when it requires none.
	 * @param string       $version_on_disk  The Yoast SEO version on disk, empty when it cannot be read.
	 * @param string|false $refused_for      The Yoast SEO version the refusal mentions, false when the package is accepted.
	 * @param string       $message          Message to show when the test fails.
	 *
	 * @return void
	 */
	public function test_check_required_version( $package_file, $required_version, $version_on_disk, $refused_for, $message ) {
		\mkdir( $this->package_directory . $package_file );

		Monkey\Functions\expect( 'get_plugin_data' )
			->andReturnUsing(
				static function ( $file ) use ( $required_version, $version_on_disk ) {
					if ( $file === \WPSEO_FILE ) {
						return [
							'Name'    => 'Yoast SEO',
							'Version' => $version_on_disk,
						];
					}

					return [
						'Name'               => 'Add-on',
						'Requires Yoast SEO' => $required_version,
					];
				},
			);

		Mockery::mock( 'overload:' . Plugin_Upgrader::class );

		$result = $this->instance->check_required_version( $this->package_directory, null, new Plugin_Upgrader() );

		if ( $refused_for === false ) {
			$this->assertSame( $this->package_directory, $result, $message );

			return;
		}

		$this->assertInstanceOf( WP_Error::class, $result, $message );
		$this->assertSame( 'incompatible_yoast_seo_required_version', $result->get_error_code(), $message );
		$this->assertSame(
			\sprintf( 'The Yoast SEO version on your site is %1$s, however the uploaded plugin requires %2$s.', $refused_for, $required_version ),
			$result->get_error_data(),
			$message,
		);
	}

	/**
	 * Provides data to the check_required_version test.
	 *
	 * The Yoast SEO version that is loaded in the unit tests is 1.0.
	 *
	 * @return array<string, array<string, string|false>> Values for the test.
	 */
	public static function check_required_version_provider() {
		return [
			'A package that requires a newer version is refused' => [
				'package_file'     => 'addon.php',
				'required_version' => '2.0',
				'version_on_disk'  => '1.5',
				'refused_for'      => '1.5',
				'message'          => 'A package that requires 2.0 must be refused when 1.5 is on disk.',
			],
			'The version on disk is used, not the loaded one' => [
				'package_file'     => 'addon.php',
				'required_version' => '1.5',
				'version_on_disk'  => '1.5',
				'refused_for'      => false,
				'message'          => 'A package that requires 1.5 must be accepted when 1.5 is on disk.',
			],
			'A package that requires an older version is accepted' => [
				'package_file'     => 'addon.php',
				'required_version' => '1.2',
				'version_on_disk'  => '1.5',
				'refused_for'      => false,
				'message'          => 'A package that requires 1.2 must be accepted when 1.5 is on disk.',
			],
			'A pre-release of the required version is accepted' => [
				'package_file'     => 'addon.php',
				'required_version' => '1.5',
				'version_on_disk'  => '1.5-RC1',
				'refused_for'      => false,
				'message'          => 'A package that requires 1.5 must be accepted when 1.5-RC1 is on disk.',
			],
			'A package without a requirement is accepted' => [
				'package_file'     => 'addon.php',
				'required_version' => '',
				'version_on_disk'  => '1.5',
				'refused_for'      => false,
				'message'          => 'A package that requires no Yoast SEO version must be accepted.',
			],
			'The loaded version is used when the one on disk is unknown' => [
				'package_file'     => 'addon.php',
				'required_version' => '1.5',
				'version_on_disk'  => '',
				'refused_for'      => '1.0',
				'message'          => 'A package that requires 1.5 must be refused when only the loaded 1.0 is known.',
			],
			'The package of Premium is accepted' => [
				'package_file'     => 'wp-seo-premium.php',
				'required_version' => '2.0',
				'version_on_disk'  => '1.5',
				'refused_for'      => false,
				'message'          => 'The package of Premium must be accepted, also when it requires a newer version.',
			],
		];
	}

	/**
	 * Tests that the check leaves anything alone that is not a plugin package.
	 *
	 * @covers ::check_required_version
	 *
	 * @return void
	 */
	public function test_check_required_version_without_plugin_upgrader() {
		Monkey\Functions\expect( 'get_plugin_data' )->never();

		$this->assertSame( $this->package_directory, $this->instance->check_required_version( $this->package_directory ) );
	}

	/**
	 * Tests that the check passes on an error from an earlier step.
	 *
	 * @covers ::check_required_version
	 *
	 * @return void
	 */
	public function test_check_required_version_with_an_earlier_error() {
		Monkey\Functions\expect( 'get_plugin_data' )->never();

		Mockery::mock( 'overload:' . Plugin_Upgrader::class );

		$error = new WP_Error( 'earlier_error' );

		$this->assertSame( $error, $this->instance->check_required_version( $error, null, new Plugin_Upgrader() ) );
	}
}
