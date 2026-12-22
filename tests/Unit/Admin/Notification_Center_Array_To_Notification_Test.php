<?php

namespace Yoast\WP\SEO\Tests\Unit\Admin;

use Brain\Monkey;
use Mockery;
use ReflectionMethod;
use Yoast\WP\SEO\Presenters\Abstract_Presenter;
use Yoast\WP\SEO\Tests\Unit\TestCase;
use Yoast_Notification;
use Yoast_Notification_Center;

/**
 * Tests converting stored notification data back into notifications.
 *
 * @coversDefaultClass Yoast_Notification_Center
 */
final class Notification_Center_Array_To_Notification_Test extends TestCase {

	/**
	 * Stubs the WordPress functions used when reading a notification message.
	 *
	 * @return void
	 */
	protected function set_up() {
		parent::set_up();

		Monkey\Functions\stubs(
			[
				'wpautop' => static function ( $text ) {
					return $text;
				},
			],
		);
	}

	/**
	 * Tests that a plain string message is kept as is.
	 *
	 * @covers ::array_to_notification
	 *
	 * @return void
	 */
	public function test_array_to_notification_keeps_a_string_message() {
		$notification = $this->array_to_notification(
			[
				'message' => 'A plain message',
				'options' => [
					'id'      => 'plain-notice',
					'user_id' => 1,
				],
			],
		);

		$this->assertInstanceOf( Yoast_Notification::class, $notification );
		$this->assertSame( 'A plain message', $notification->get_message() );
	}

	/**
	 * Tests that a stored presenter is rendered into its message.
	 *
	 * @covers ::array_to_notification
	 *
	 * @return void
	 */
	public function test_array_to_notification_presents_a_presenter_message() {
		$presenter = Mockery::mock( Abstract_Presenter::class );
		$presenter->expects( 'present' )->once()->andReturn( 'Presented message' );

		$notification = $this->array_to_notification(
			[
				'message' => $presenter,
				'options' => [
					'id'      => 'presenter-notice',
					'user_id' => 1,
				],
			],
		);

		$this->assertSame( 'Presented message', $notification->get_message() );
	}

	/**
	 * Calls the private array_to_notification() method.
	 *
	 * @param array<string, mixed> $notification_data The stored notification data.
	 *
	 * @return Yoast_Notification The converted notification.
	 */
	private function array_to_notification( $notification_data ) {
		$center = Mockery::mock( Yoast_Notification_Center::class )->makePartial();

		$method = new ReflectionMethod( Yoast_Notification_Center::class, 'array_to_notification' );
		if ( \PHP_VERSION_ID < 80_100 ) {
			$method->setAccessible( true );
		}

		return $method->invoke( $center, $notification_data );
	}
}
