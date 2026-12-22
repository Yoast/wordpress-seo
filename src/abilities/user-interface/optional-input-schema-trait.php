<?php

// phpcs:disable Yoast.NamingConventions.NamespaceName.TooLong -- Needed in the folder structure.
namespace Yoast\WP\SEO\Abilities\User_Interface;

use stdClass;

/**
 * Builds the input schema of an ability that can be called without input, and normalizes the input it then receives.
 */
trait Optional_Input_Schema_Trait {

	// phpcs:disable SlevomatCodingStandard.TypeHints.DisallowMixedTypeHint.DisallowedMixedTypeHint -- The JSON schema arrays are heterogeneous by nature.

	/**
	 * Returns an object input schema with the given properties, all of them optional.
	 *
	 * Core rejects any input for an ability without an input schema, and some callers always send `{}`, so abilities
	 * without properties need a schema too. The default lets a call without input pass validation, and is an object so
	 * that it serializes to `{}` where the schema is output as is, like in the REST API.
	 *
	 * @param array<string, array<string, mixed>> $properties The input properties, keyed by name.
	 *
	 * @return array<string, mixed> The input schema.
	 */
	protected function get_optional_input_schema( array $properties = [] ): array {
		$schema = [
			'type'                 => 'object',
			'additionalProperties' => false,
			'default'              => new stdClass(),
		];

		if ( $properties !== [] ) {
			$schema['properties'] = $properties;
		}

		return $schema;
	}

	/**
	 * Converts the input of the ability to an array.
	 *
	 * Core passes the default of the input schema, which is an object, when the ability is called without input.
	 *
	 * @param array<string, mixed>|stdClass $input The input of the ability.
	 *
	 * @return array<string, mixed> The input as an array.
	 */
	protected function to_input_array( $input ): array {
		return (array) $input;
	}

	// phpcs:enable SlevomatCodingStandard.TypeHints.DisallowMixedTypeHint.DisallowedMixedTypeHint
}
