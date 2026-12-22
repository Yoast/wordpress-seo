<?php

// phpcs:disable Yoast.NamingConventions.NamespaceName.TooLong -- Needed in the folder structure.
namespace Yoast\WP\SEO\Tests\Unit\Abilities\User_Interface\Abilities;

use stdClass;
use Yoast\WP\SEO\Abilities\User_Interface\Abilities\Abstract_Score_Ability;
use Yoast\WP\SEO\Abilities\User_Interface\Abilities\Get_Readability_Scores_Ability;
use Yoast\WP\SEO\Editors\Framework\Readability_Analysis;

/**
 * Tests the Get_Readability_Scores_Ability class.
 *
 * @group abilities
 *
 * @covers \Yoast\WP\SEO\Abilities\User_Interface\Abilities\Get_Readability_Scores_Ability
 * @covers \Yoast\WP\SEO\Abilities\User_Interface\Abilities\Abstract_Score_Ability
 */
final class Get_Readability_Scores_Ability_Test extends Abstract_Score_Ability_Test {

	/**
	 * Creates the instance under test.
	 *
	 * @return Abstract_Score_Ability The instance under test.
	 */
	protected function create_instance(): Abstract_Score_Ability {
		return new Get_Readability_Scores_Ability(
			$this->score_retriever,
			$this->capability_helper,
			$this->enabled_analysis_features_repository,
			$this->should_index_indexables_conditional,
		);
	}

	/**
	 * Tests that get_name returns the prefixed ability name.
	 *
	 * @return void
	 */
	public function test_get_name() {
		$this->assertSame( 'yoast-seo/get-readability-scores', $this->instance->get_name() );
	}

	/**
	 * Tests that is_available is false when the indexables are not being built, without consulting the analysis features.
	 *
	 * @return void
	 */
	public function test_is_available_when_indexables_are_not_indexed() {
		$this->should_index_indexables_conditional->expects( 'is_met' )->once()->andReturnFalse();
		$this->enabled_analysis_features_repository->expects( 'get_features_by_keys' )->never();

		$this->assertFalse( $this->instance->is_available() );
	}

	/**
	 * Tests that is_available follows the enabled state of the readability analysis when the indexables are being built.
	 *
	 * @dataProvider provide_boolean_outcomes
	 *
	 * @param bool $enabled Whether the readability analysis is enabled.
	 *
	 * @return void
	 */
	public function test_is_available( bool $enabled ) {
		$this->mock_available_features( Readability_Analysis::NAME, [ Readability_Analysis::NAME => $enabled ] );

		$this->assertSame( $enabled, $this->instance->is_available() );
	}

	/**
	 * Tests that is_available returns false when the readability analysis is unknown to the repository.
	 *
	 * @return void
	 */
	public function test_is_available_with_unknown_feature() {
		$this->mock_available_features( Readability_Analysis::NAME, [] );

		$this->assertFalse( $this->instance->is_available() );
	}

	/**
	 * Tests that can_manage_seo checks the manage options capability and returns its result.
	 *
	 * @dataProvider provide_boolean_outcomes
	 *
	 * @param bool $allowed Whether the capability is granted.
	 *
	 * @return void
	 */
	public function test_can_manage_seo( bool $allowed ) {
		$this->capability_helper
			->expects( 'current_user_can' )
			->once()
			->with( 'wpseo_manage_options' )
			->andReturn( $allowed );

		$this->assertSame( $allowed, $this->instance->can_manage_seo() );
	}

	/**
	 * Tests that get_args returns the expected registration arguments.
	 *
	 * @return void
	 */
	public function test_get_args() {
		// The default input is a new object, so it can only be compared by value.
		$this->assertEquals(
			\array_merge(
				[
					'label'       => 'Get Readability Scores',
					'description' => 'Get the readability scores for the most recently modified posts.',
				],
				$this->get_expected_shared_args( $this->get_expected_item_schema() ),
			),
			$this->instance->get_args(),
		);
	}

	/**
	 * Tests that execute passes the input on to the score retriever as an array and returns its result.
	 *
	 * @dataProvider provide_execute_input
	 *
	 * @param array<string, int>|stdClass $input    The input of the ability.
	 * @param array<string, int>          $expected The input the score retriever should receive.
	 *
	 * @return void
	 */
	public function test_execute( $input, array $expected ) {
		$scores = [ [ 'title' => 'Post' ] ];

		$this->score_retriever->expects( 'get_readability_scores' )->once()->with( $expected )->andReturn( $scores );

		$this->assertSame( $scores, $this->instance->execute( $input ) );
	}
}
