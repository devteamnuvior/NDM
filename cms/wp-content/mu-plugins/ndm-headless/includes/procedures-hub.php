<?php
/**
 * The treatments hub of the Next.js site (/procedures).
 *
 * - It is a standard WordPress page (Pages in the admin), like the About page. The page is recognised by
 *   its template "Procedures page" (`ndm-procedures-hub`, chosen under Page Attributes), so it can be
 *   renamed safely; a top-level page without that template whose slug is `procedures` is recognised
 *   too, and gets the template the next time it is saved. Its address on the site is always /procedures.
 * - On that one page the block editor is switched off and the text editor hidden: its content is the
 *   boxes under the title, one per section of the page (one post meta, `_ndm_procedures_hub`). The
 *   fields are listed once, in ndm_headless_hub_schema(); the edit screen, the saving, the REST answer
 *   and the import all read that list. The fields themselves are the ones of the Concerns post type
 *   (includes/concerns.php).
 * - A treatment or a concern is named by its slug, the last part of its page's address ("botox"). Its
 *   name, its address and (unless a photo is chosen here) its photo always come from its own page, so
 *   nothing is typed twice. A slug with no published page is left out of the site.
 * - The fields are part of the page's revisions, like the About page's.
 * - What the page shares with the rest of the site lives in the site's code: the two clinics
 *   (addresses, phones, hours, maps), the booking buttons and the section bar.
 * - `GET ndm/v1/procedures-page` gives the published page. When there is no such page, or it is not
 *   published, the answer is 404 and the site shows its built-in copy; the admin says so on the Pages
 *   screen.
 * - When the page changes, the Next.js site is told to drop its cached copy (tag `procedures-hub`).
 * - `wp ndm procedures-hub-import` creates the page once, from the site's built-in content.
 *
 * @package NDM_Headless
 */

defined( 'ABSPATH' ) || exit;

define( 'NDM_HUB_META', '_ndm_procedures_hub' );
// The value of the page's "Template" (post meta `_wp_page_template`).
define( 'NDM_HUB_TEMPLATE', 'ndm-procedures-hub' );
define( 'NDM_HUB_SLUG', 'procedures' );

/*
 * ---------------------------------------------------------------------------------------------
 * Which page is the Procedures page
 * ---------------------------------------------------------------------------------------------
 */

/**
 * The pages that carry the "Procedures page" template (the trash left out): a published one first,
 * then the oldest. There should be exactly one.
 *
 * @return int[]
 */
function ndm_headless_hub_templated() {
	$ids = get_posts(
		array(
			'post_type'        => 'page',
			'post_status'      => array( 'publish', 'draft', 'pending', 'private', 'future' ),
			'numberposts'      => 20,
			'orderby'          => 'ID',
			'order'            => 'ASC',
			'fields'           => 'ids',
			'meta_key'         => '_wp_page_template', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- a handful of pages.
			'meta_value'       => NDM_HUB_TEMPLATE, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- a handful of pages.
			'suppress_filters' => true,
		)
	);
	$ids = array_map( 'intval', $ids );

	usort(
		$ids,
		function ( $a, $b ) {
			$published = (int) ( 'publish' === get_post_status( $b ) ) - (int) ( 'publish' === get_post_status( $a ) );

			return $published ? $published : $a - $b;
		}
	);

	return $ids;
}

/**
 * The Procedures page: the page with the "Procedures page" template, else the top-level page whose
 * slug is `procedures`. 0 when there is none.
 *
 * @return int
 */
function ndm_headless_hub_page_id() {
	$templated = ndm_headless_hub_templated();
	if ( $templated ) {
		return $templated[0];
	}

	$by_slug = get_posts(
		array(
			'post_type'        => 'page',
			'name'             => NDM_HUB_SLUG,
			'post_parent'      => 0,
			'post_status'      => array( 'publish', 'draft', 'pending', 'private', 'future' ),
			'numberposts'      => 1,
			'orderby'          => 'ID',
			'order'            => 'ASC',
			'fields'           => 'ids',
			'suppress_filters' => true,
		)
	);

	return $by_slug ? (int) $by_slug[0] : 0;
}

/**
 * Whether this post is the Procedures page.
 *
 * @param WP_Post|int|null $post Post or post ID.
 * @return bool
 */
function ndm_headless_is_hub_page( $post ) {
	$post = get_post( $post );

	return $post instanceof WP_Post && 'page' === $post->post_type && ndm_headless_hub_page_id() === (int) $post->ID;
}

/**
 * "Procedures page" is offered as a template of pages (Page Attributes), whatever the active theme.
 *
 * @param string[] $templates Templates by file name.
 * @return string[]
 */
function ndm_headless_hub_template( $templates ) {
	$templates[ NDM_HUB_TEMPLATE ] = 'Procedures page';

	return $templates;
}
add_filter( 'theme_page_templates', 'ndm_headless_hub_template' );

/**
 * The Procedures page has no block editor; every other page keeps its own.
 *
 * @param bool    $use  Whether the block editor is used.
 * @param WP_Post $post The post being edited.
 * @return bool
 */
function ndm_headless_hub_no_block_editor( $use, $post ) {
	return $use && $post instanceof WP_Post && 'page' === $post->post_type && ndm_headless_is_hub_page( $post ) ? false : $use;
}
add_filter( 'use_block_editor_for_post', 'ndm_headless_hub_no_block_editor', 20, 2 );

/**
 * The edit screen uses the fields of the Concerns post type: their styles and script load on the
 * Procedures page's edit screen.
 *
 * @param string[] $types Post types.
 * @return string[]
 */
function ndm_headless_hub_field_types( $types ) {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;

	if ( $screen && 'page' === $screen->post_type && ndm_headless_is_hub_page( get_post() ) ) {
		$types[] = 'page';
	}

	return $types;
}
add_filter( 'ndm_headless_field_post_types', 'ndm_headless_hub_field_types' );

/**
 * Every published treatment page a hub row can name: slug => title, the Aptos page included.
 *
 * @return string[]
 */
function ndm_headless_hub_treatments() {
	$posts = get_posts(
		array(
			'post_type'        => array_keys( ndm_headless_procedure_types() ),
			'post_status'      => 'publish',
			'numberposts'      => 500,
			'orderby'          => 'title',
			'order'            => 'ASC',
			'suppress_filters' => true,
		)
	);

	$found = array();
	foreach ( $posts as $post ) {
		$found[ $post->post_name ] = html_entity_decode( get_the_title( $post ), ENT_QUOTES, 'UTF-8' );
	}
	if ( defined( 'NDM_APTOS_SLUG' ) ) {
		$found[ NDM_APTOS_SLUG ] = 'Aptos Thread Lift';
	}

	return $found;
}

/**
 * The slugs of the published concern pages.
 *
 * @return string[]
 */
function ndm_headless_hub_concern_slugs() {
	$posts = get_posts(
		array(
			'post_type'        => NDM_CONCERN_POST_TYPE,
			'post_status'      => 'publish',
			'numberposts'      => 500,
			'orderby'          => 'title',
			'order'            => 'ASC',
			'suppress_filters' => true,
		)
	);

	return wp_list_pluck( $posts, 'post_name' );
}

/**
 * Every field of the Procedures page, grouped as the boxes of the edit screen, in page order.
 *
 * Field types are those of ndm_headless_concern_schema().
 *
 * @return array[]
 */
function ndm_headless_hub_schema() {
	$tag       = array( 'label' => 'Section tag', 'type' => 'text', 'help' => 'The small label above the heading.' );
	$heading_1 = array( 'label' => 'Heading, first line', 'type' => 'text' );
	$heading_2 = array( 'label' => 'Heading, second line (blue)', 'type' => 'text' );
	$slug_help = 'The last part of the treatment page\'s address, for example "botox" for /injectables/botox. Start typing and pick from the list.';

	// The list of concern slugs is only needed on the edit screen, where it is shown as a reminder.
	static $concerns = null;
	if ( null === $concerns ) {
		$concerns = is_admin() && ! wp_doing_ajax() ? implode( ', ', ndm_headless_hub_concern_slugs() ) : '';
	}

	return array(
		array(
			'id'     => 'header',
			'title'  => 'Header',
			'help'   => 'The top of the page. The "Book Free Consultation" button is the site\'s. The three numbers on the photo are counted by the site.',
			'fields' => array(
				array( 'key' => 'header_tag' ) + $tag,
				array( 'key' => 'heading_1', 'help' => 'For example "Cosmetic & laser treatments".' ) + $heading_1,
				array( 'key' => 'heading_2', 'help' => 'For example "in Toronto".' ) + $heading_2,
				array( 'key' => 'intro', 'label' => 'Text under the heading', 'type' => 'textarea', 'rows' => 4, 'help' => 'Write {{count}} where the number of treatments on the page should show.' ),
				array( 'key' => 'header_button', 'label' => 'Words on the second button', 'type' => 'text', 'help' => 'It scrolls down to the treatments. For example "Explore treatments".' ),
				array(
					'key'    => 'proof',
					'label'  => 'Points under the buttons',
					'type'   => 'repeater',
					'add'    => 'Add a point',
					'title'  => 'label',
					'help'   => 'Four fit two rows.',
					'fields' => array(
						array( 'key' => 'label', 'label' => 'Words', 'type' => 'text' ),
						array( 'key' => 'icon', 'label' => 'Icon', 'type' => 'select', 'options' => array( 'Doctor', 'Award', 'Map pin', 'Sparkle' ) ),
					),
				),
				array( 'key' => 'hero_image', 'label' => 'Photo', 'type' => 'image', 'help' => 'Empty: the clinic reception photo. The description read by screen readers is the photo\'s "Alternative text" in the media library.' ),
				array( 'key' => 'stat_treatments', 'label' => 'Word under the number of treatments', 'type' => 'text', 'help' => 'For example "Treatments".' ),
				array( 'key' => 'stat_concerns', 'label' => 'Word under the number of concerns', 'type' => 'text', 'help' => 'For example "Concerns".' ),
				array( 'key' => 'stat_clinics', 'label' => 'Words under the number of clinics', 'type' => 'text', 'help' => 'For example "Toronto clinics".' ),
			),
		),
		array(
			'id'     => 'seo',
			'title'  => 'Search Engines',
			'fields' => array(
				array( 'key' => 'seo_title', 'label' => 'Page title', 'type' => 'text' ),
				array( 'key' => 'seo_description', 'label' => 'Description', 'type' => 'textarea' ),
			),
		),
		array(
			'id'     => 'treatments',
			'title'  => 'Treatments',
			'help'   => 'The search card and the treatment cards, group by group. A treatment\'s name and address come from its own page; a treatment page that is published but in no group shows by itself under "More treatments", so a new page is never missing.',
			'fields' => array(
				array( 'key' => 'find_tag', 'label' => 'Search card, small label', 'type' => 'text', 'help' => 'For example "Find your treatment".' ),
				array( 'key' => 'find_lead', 'label' => 'Search card heading, first line', 'type' => 'text', 'help' => 'Write {{count}} where the number of treatments should show: "Search {{count}} treatments,".' ),
				array( 'key' => 'find_strong', 'label' => 'Search card heading, second line (blue)', 'type' => 'text' ),
				array( 'key' => 'find_placeholder', 'label' => 'Words inside the empty search box', 'type' => 'text' ),
				array(
					'key'    => 'groups',
					'label'  => 'Groups of treatments',
					'type'   => 'repeater',
					'add'    => 'Add a group',
					'title'  => 'title',
					'fields' => array(
						array( 'key' => 'title', 'label' => 'Group title', 'type' => 'text', 'help' => 'For example "Injectables & fillers".' ),
						array( 'key' => 'anchor', 'label' => 'Short name in the address', 'type' => 'text', 'help' => 'One lowercase word: "injectables" makes /procedures#injectables. Links from other pages use it, so change it with care. Empty: made from the title.' ),
						array( 'key' => 'intro', 'label' => 'Sentence beside the title', 'type' => 'textarea', 'rows' => 2 ),
						array(
							'key'    => 'items',
							'label'  => 'Treatments',
							'type'   => 'repeater',
							'add'    => 'Add a treatment',
							'title'  => 'slug',
							'fields' => array(
								array( 'key' => 'slug', 'label' => 'Treatment page', 'type' => 'text', 'help' => $slug_help ),
								array( 'key' => 'text', 'label' => 'Text on the card', 'type' => 'textarea', 'rows' => 2, 'help' => 'One line, under 120 characters.' ),
								array( 'key' => 'area_face', 'label' => 'Area: Face', 'type' => 'checkbox' ),
								array( 'key' => 'area_skin', 'label' => 'Area: Skin', 'type' => 'checkbox' ),
								array( 'key' => 'area_body', 'label' => 'Area: Body', 'type' => 'checkbox' ),
								array( 'key' => 'area_hair', 'label' => 'Area: Hair', 'type' => 'checkbox' ),
								array( 'key' => 'area_veins', 'label' => 'Area: Legs & veins', 'type' => 'checkbox', 'help' => 'The areas decide under which filter chips the card shows.' ),
								array( 'key' => 'concerns', 'label' => 'Small tags on the card', 'type' => 'lines', 'rows' => 2, 'help' => 'One per line, three at most show. The search box matches them too.' ),
								array( 'key' => 'image', 'label' => 'Card photo', 'type' => 'image', 'help' => 'Empty: the photo of this treatment\'s card on the home page, else the header photo of the treatment\'s own page.' ),
							),
						),
					),
				),
				array( 'key' => 'more_title', 'label' => 'Title of the group for treatments in no group', 'type' => 'text', 'help' => 'For example "More treatments".' ),
				array( 'key' => 'more_intro', 'label' => 'Sentence beside that title', 'type' => 'text' ),
				array( 'key' => 'more_text', 'label' => 'Text on the cards of that group', 'type' => 'text' ),
				array(
					'key'    => 'more_items',
					'label'  => 'Photos and text of the cards in that group',
					'type'   => 'repeater',
					'add'    => 'Add a card',
					'title'  => 'slug',
					'help'   => 'Only for treatment pages that are in no group above. A page with no row here keeps the text above and its automatic photo.',
					'fields' => array(
						array( 'key' => 'slug', 'label' => 'Treatment page', 'type' => 'text', 'help' => $slug_help ),
						array( 'key' => 'image', 'label' => 'Card photo', 'type' => 'image', 'help' => 'Empty: the photo of this treatment\'s card on the home page, else the header photo of the treatment\'s own page.' ),
						array( 'key' => 'text', 'label' => 'Text on the card', 'type' => 'textarea', 'rows' => 2, 'help' => 'Empty: the text above.' ),
					),
				),
				array( 'key' => 'skip', 'label' => 'Treatment pages never shown', 'type' => 'lines', 'help' => 'One per line, by the last part of the address. For parent pages that only hold other pages, such as "double-chin".' ),
			),
		),
		array(
			'id'     => 'concerns',
			'title'  => 'By Concern',
			'help'   => 'The lists of concern pages. A concern\'s name and address come from its own page; a published concern in no list shows by itself under "More".',
			'fields' => array(
				array( 'key' => 'concerns_tag' ) + $tag,
				array( 'key' => 'concerns_lead' ) + $heading_1,
				array( 'key' => 'concerns_strong' ) + $heading_2,
				array( 'key' => 'concerns_text', 'label' => 'Text under the heading', 'type' => 'textarea' ),
				array( 'key' => 'concerns_link', 'label' => 'Words of the link to all concerns', 'type' => 'text', 'help' => 'For example "See all concerns".' ),
				array(
					'key'    => 'concern_groups',
					'label'  => 'Lists',
					'type'   => 'repeater',
					'add'    => 'Add a list',
					'title'  => 'title',
					'fields' => array(
						array( 'key' => 'title', 'label' => 'Title', 'type' => 'text', 'help' => 'For example "Face".' ),
						array( 'key' => 'slugs', 'label' => 'Concern pages', 'type' => 'lines', 'rows' => 6, 'help' => 'One per line, in the order shown, by the last part of the concern page\'s address ("thin-lips" for /concerns/thin-lips).' . ( '' !== $concerns ? ' Published now: ' . $concerns . '.' : '' ) ),
					),
				),
			),
		),
		array(
			'id'     => 'compare',
			'title'  => 'Compare',
			'help'   => 'One tab per comparison: two or three treatments side by side. A comparison that names a treatment with no published page is left out; no comparison: no section.',
			'fields' => array(
				array( 'key' => 'compare_tag' ) + $tag,
				array( 'key' => 'compare_lead' ) + $heading_1,
				array( 'key' => 'compare_strong' ) + $heading_2,
				array(
					'key'    => 'comparisons',
					'label'  => 'Comparisons',
					'type'   => 'repeater',
					'add'    => 'Add a comparison',
					'title'  => 'title',
					'fields' => array(
						array( 'key' => 'title', 'label' => 'Name on the tab', 'type' => 'text' ),
						array( 'key' => 'question', 'label' => 'Sentence above the table', 'type' => 'textarea', 'rows' => 2 ),
						array( 'key' => 'col_1', 'label' => 'First treatment page', 'type' => 'text', 'help' => $slug_help ),
						array( 'key' => 'col_2', 'label' => 'Second treatment page', 'type' => 'text' ),
						array( 'key' => 'col_3', 'label' => 'Third treatment page (optional)', 'type' => 'text' ),
						array(
							'key'    => 'rows',
							'label'  => 'Rows of the table',
							'type'   => 'repeater',
							'add'    => 'Add a row',
							'title'  => 'label',
							'fields' => array(
								array( 'key' => 'label', 'label' => 'Row name', 'type' => 'text', 'help' => 'For example "How it works".' ),
								array( 'key' => 'value_1', 'label' => 'First treatment', 'type' => 'textarea', 'rows' => 2 ),
								array( 'key' => 'value_2', 'label' => 'Second treatment', 'type' => 'textarea', 'rows' => 2 ),
								array( 'key' => 'value_3', 'label' => 'Third treatment', 'type' => 'textarea', 'rows' => 2 ),
							),
						),
					),
				),
			),
		),
		array(
			'id'     => 'technology',
			'title'  => 'Technology',
			'fields' => array(
				array( 'key' => 'tech_tag' ) + $tag,
				array( 'key' => 'tech_lead' ) + $heading_1,
				array( 'key' => 'tech_strong' ) + $heading_2,
				array( 'key' => 'tech_text', 'label' => 'Text beside the heading', 'type' => 'textarea' ),
				array(
					'key'    => 'tech',
					'label'  => 'Cards',
					'type'   => 'repeater',
					'add'    => 'Add a card',
					'title'  => 'name',
					'fields' => array(
						array( 'key' => 'name', 'label' => 'Name', 'type' => 'text' ),
						array( 'key' => 'what', 'label' => 'Text', 'type' => 'textarea', 'rows' => 2 ),
						array( 'key' => 'slugs', 'label' => 'Treatment pages linked under the text', 'type' => 'lines', 'help' => 'One per line, by the last part of the treatment page\'s address ("coolsculpting").' ),
					),
				),
			),
		),
		array(
			'id'     => 'visit',
			'title'  => 'Your Visit',
			'fields' => array(
				array( 'key' => 'visit_tag' ) + $tag,
				array( 'key' => 'visit_lead' ) + $heading_1,
				array( 'key' => 'visit_strong' ) + $heading_2,
				array( 'key' => 'visit_image', 'label' => 'Photo under the heading', 'type' => 'image', 'help' => 'Empty: the VISIA consultation photo.' ),
				array(
					'key'    => 'steps',
					'label'  => 'Steps',
					'type'   => 'repeater',
					'add'    => 'Add a step',
					'title'  => 'title',
					'help'   => 'Numbered in this order.',
					'fields' => array(
						array( 'key' => 'title', 'label' => 'Title', 'type' => 'text' ),
						array( 'key' => 'text', 'label' => 'Text', 'type' => 'textarea', 'rows' => 2 ),
					),
				),
				array(
					'key'    => 'trust',
					'label'  => 'Link cards under the steps',
					'type'   => 'repeater',
					'add'    => 'Add a card',
					'title'  => 'title',
					'help'   => 'Three fit the row.',
					'fields' => array(
						array( 'key' => 'title', 'label' => 'Title', 'type' => 'text' ),
						array( 'key' => 'text', 'label' => 'Text', 'type' => 'textarea', 'rows' => 2 ),
						array( 'key' => 'link', 'label' => 'Opens', 'type' => 'text', 'help' => 'An address of the site, for example "/before-after".' ),
						array( 'key' => 'cta', 'label' => 'Words of the link', 'type' => 'text', 'help' => 'For example "See before & after".' ),
					),
				),
			),
		),
		array(
			'id'     => 'clinics',
			'title'  => 'Our Clinics',
			'help'   => 'The heading above the two clinic cards. Addresses, phone numbers and hours are the site\'s (the same on every page).',
			'fields' => array(
				array( 'key' => 'clinics_tag' ) + $tag,
				array( 'key' => 'clinics_lead' ) + $heading_1,
				array( 'key' => 'clinics_strong' ) + $heading_2,
			),
		),
		array(
			'id'     => 'faqs',
			'title'  => 'FAQ',
			'help'   => 'No question: the section is left out.',
			'fields' => array(
				array( 'key' => 'faq_tag' ) + $tag,
				array( 'key' => 'faq_lead' ) + $heading_1,
				array( 'key' => 'faq_strong' ) + $heading_2,
				array( 'key' => 'faq_intro', 'label' => 'Text under the heading', 'type' => 'textarea' ),
				array(
					'key'    => 'faqs',
					'label'  => 'Questions',
					'type'   => 'repeater',
					'add'    => 'Add a question',
					'title'  => 'q',
					'fields' => array(
						array( 'key' => 'q', 'label' => 'Question', 'type' => 'text' ),
						array( 'key' => 'a', 'label' => 'Answer', 'type' => 'textarea' ),
					),
				),
			),
		),
		array(
			'id'     => 'book',
			'title'  => 'Closing Card',
			'help'   => 'The dark card at the end of the page. Its buttons (Book Free Consultation, Call Uptown, Call Downtown) are the site\'s.',
			'fields' => array(
				array( 'key' => 'book_tag' ) + $tag,
				array( 'key' => 'book_lead' ) + $heading_1,
				array( 'key' => 'book_strong', 'label' => 'Heading, second line', 'type' => 'text' ),
				array( 'key' => 'book_text', 'label' => 'Text under the heading', 'type' => 'textarea' ),
				array( 'key' => 'book_image', 'label' => 'Photo behind the right half (wide screens)', 'type' => 'image', 'help' => 'Empty: the clinic at night.' ),
			),
		),
	);
}

/**
 * Cleans the whole page: every field of the schema, nothing else.
 *
 * @param mixed $input Raw values by field key.
 * @return array
 */
function ndm_headless_hub_clean_all( $input ) {
	$input = is_array( $input ) ? $input : array();
	$clean = array();

	foreach ( ndm_headless_hub_schema() as $group ) {
		foreach ( $group['fields'] as $field ) {
			$clean[ $field['key'] ] = ndm_headless_concern_clean( $field, isset( $input[ $field['key'] ] ) ? $input[ $field['key'] ] : null );
		}
	}

	return $clean;
}

/**
 * The stored content of the page (or of one of its revisions), complete (missing fields come back empty).
 *
 * @param int $post_id Post ID.
 * @return array
 */
function ndm_headless_hub_content( $post_id ) {
	return ndm_headless_hub_clean_all( get_post_meta( $post_id, NDM_HUB_META, true ) );
}

/*
 * ---------------------------------------------------------------------------------------------
 * The edit screen
 * ---------------------------------------------------------------------------------------------
 */

/**
 * On the Procedures page: one box per section of the page under the title, and no text editor.
 *
 * @param WP_Post $post The page being edited.
 */
function ndm_headless_hub_meta_boxes( $post ) {
	if ( ! ndm_headless_is_hub_page( $post ) ) {
		return;
	}

	// For this request only: the page's content is the boxes, not the text editor.
	remove_post_type_support( 'page', 'editor' );

	$stored = null;

	foreach ( ndm_headless_hub_schema() as $group ) {
		add_meta_box(
			'ndm-hub-' . $group['id'],
			$group['title'],
			function ( $post ) use ( $group, &$stored ) {
				if ( null === $stored ) {
					$stored = ndm_headless_hub_content( $post->ID );
					wp_nonce_field( 'ndm_hub_save', 'ndm_hub_nonce' );
				}

				if ( ! empty( $group['help'] ) ) {
					echo '<p class="ndm-cn-note">' . esc_html( $group['help'] ) . '</p>';
				}

				foreach ( $group['fields'] as $field ) {
					ndm_headless_concern_field( $field, 'ndm_hub[' . $field['key'] . ']', $stored[ $field['key'] ] );
				}
			},
			'page',
			'normal',
			'high'
		);
	}
}
add_action( 'add_meta_boxes_page', 'ndm_headless_hub_meta_boxes' );

/**
 * Under the title: where the page is on the site, what the site fills in by itself, and the list of
 * treatment pages the "Treatment page" fields suggest while typing.
 *
 * @param WP_Post $post The page.
 */
function ndm_headless_hub_intro( $post ) {
	if ( ! ndm_headless_is_hub_page( $post ) ) {
		return;
	}

	$site = untrailingslashit( esc_url_raw( ndm_headless_setting( 'NDM_FRONTEND_URL' ), array( 'http', 'https' ) ) );

	echo '<div class="ndm-cn-intro">';
	if ( '' !== $site ) {
		$url = $site . '/procedures';
		echo '<p><strong>Page on the site:</strong> <a href="' . esc_url( $url ) . '" target="_blank" rel="noopener">' . esc_html( $url ) . '</a>' . ( 'publish' === $post->post_status ? '' : ' (shows these words once published; until then the site shows its built-in copy)' ) . '</p>';
	}
	echo '<p>This is the site\'s Procedures page (the treatments hub): it is recognised by its template "Procedures page" (Page Attributes), so the title and the slug above are only its name in the admin; the address on the site is always /procedures. A treatment or a concern is named here by the last part of its page\'s address; its name, address and photo come from its own page. Filled in by the site, not typed here: the two clinics (addresses, phones, hours), the booking buttons and the bar of sections.</p>';
	echo '<p>A single field left empty shows the site\'s built-in words. Every save is kept under Revisions, fields included: an earlier version can be compared and restored there.</p>';
	echo '</div>';

	// The treatment pages a "Treatment page" field can name, offered by the browser while typing.
	echo '<datalist id="ndm-hub-treatment-list">';
	foreach ( ndm_headless_hub_treatments() as $slug => $title ) {
		echo '<option value="' . esc_attr( $slug ) . '">' . esc_html( $title ) . '</option>';
	}
	echo '</datalist>';
	// Rows added later come from a template, so the list is attached when a field is first focused.
	echo "<script>document.addEventListener('focusin',function(e){var t=e.target;if(!t||!t.matches||!t.matches('input[type=text]'))return;var f=t.closest('.ndm-cn-field');if(f&&/^(slug|col_[123])$/.test(f.getAttribute('data-key')||'')&&/^ndm_hub\\[/.test(t.name))t.setAttribute('list','ndm-hub-treatment-list');});</script>";
}
add_action( 'edit_form_after_title', 'ndm_headless_hub_intro' );

/**
 * Saves the fields of the edit screen. It runs on `post_updated` before WordPress stores the page's
 * revision (priority 10), so the revision made by this save holds the fields as they were just saved.
 *
 * @param int $post_id Post ID.
 */
function ndm_headless_hub_save( $post_id ) {
	if ( ! isset( $_POST['ndm_hub_nonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['ndm_hub_nonce'] ) ), 'ndm_hub_save' ) ) {
		return;
	}

	if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || wp_is_post_revision( $post_id ) || ! current_user_can( 'edit_post', $post_id ) || ! ndm_headless_is_hub_page( $post_id ) ) {
		return;
	}

	// PHP keeps only the first max_input_vars fields of a form and drops the rest without a word. A form
	// that reached the limit may have lost some of its rows: keep the saved words rather than lose them.
	$limit = (int) ini_get( 'max_input_vars' );
	if ( $limit > 0 && ndm_headless_home_count_inputs( $_POST ) >= $limit ) {
		add_filter(
			'redirect_post_location',
			function ( $location ) {
				return add_query_arg( 'ndm_hub_cut', 1, $location );
			}
		);
		return;
	}

	// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- every field is cleaned by its type in ndm_headless_hub_clean_all().
	$input = isset( $_POST['ndm_hub'] ) ? wp_unslash( $_POST['ndm_hub'] ) : array();

	update_post_meta( $post_id, NDM_HUB_META, wp_slash( ndm_headless_hub_clean_all( $input ) ) );

	// A page recognised by its slug alone gets the template, so a later rename cannot lose it.
	if ( NDM_HUB_TEMPLATE !== get_post_meta( $post_id, '_wp_page_template', true ) ) {
		update_post_meta( $post_id, '_wp_page_template', NDM_HUB_TEMPLATE );
	}
}
add_action( 'post_updated', 'ndm_headless_hub_save', 5 );

/**
 * After a save that was not stored because the form was cut short: says so on the page's edit screen.
 */
function ndm_headless_hub_cut_notice() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- only shows a message.
	if ( empty( $_GET['ndm_hub_cut'] ) || ! ndm_headless_is_hub_page( get_post() ) ) {
		return;
	}

	echo '<div class="notice notice-error"><p><strong>The Procedures page\'s words were not saved.</strong> The page has more fields than this server accepts in one save (PHP\'s max_input_vars is ' . esc_html( (string) ini_get( 'max_input_vars' ) ) . '), so some could have been lost; the words as they were before are kept. Remove a few rows, or ask for max_input_vars to be raised, and save again.</p></div>';
}
add_action( 'admin_notices', 'ndm_headless_hub_cut_notice' );

/**
 * The list of pages marks the Procedures page.
 *
 * @param string[] $states Labels after the title.
 * @param WP_Post  $post   The page.
 * @return string[]
 */
function ndm_headless_hub_post_state( $states, $post ) {
	if ( 'page' === $post->post_type && ndm_headless_is_hub_page( $post ) ) {
		$states['ndm_hub'] = 'Procedures page of the site';
	}

	return $states;
}
add_filter( 'display_post_states', 'ndm_headless_hub_post_state', 10, 2 );

/**
 * What is wrong with the Procedures page, in words for the admin; empty when it is in order.
 *
 * @return string[]
 */
function ndm_headless_hub_problems() {
	$id = ndm_headless_hub_page_id();

	if ( ! $id ) {
		return array( 'The site\'s Procedures page was not found, so /procedures shows the site\'s built-in copy. Create a page, choose the template "Procedures page" under Page Attributes (or give it the slug "procedures"), and publish it.' );
	}

	$problems  = array();
	$templated = ndm_headless_hub_templated();
	$name      = '"' . get_the_title( $id ) . '"';

	if ( 'publish' !== get_post_status( $id ) ) {
		$problems[] = 'The Procedures page ' . $name . ' is not published, so /procedures shows the site\'s built-in copy until it is.';
	}

	if ( count( $templated ) > 1 ) {
		$problems[] = count( $templated ) . ' pages have the template "Procedures page". The site shows ' . $name . ' (page ' . $id . '); set the others to another template.';
	}

	if ( ! $templated ) {
		$problems[] = 'The Procedures page ' . $name . ' is recognised by its slug "procedures" only. Save it once (or choose the template "Procedures page") so that renaming it cannot lose it.';
	}

	if ( ! array_filter( ndm_headless_hub_content( $id ) ) ) {
		$problems[] = 'The Procedures page ' . $name . ' has no content yet, so /procedures shows the site\'s built-in copy: fill in the boxes under its title.';
	}

	// A treatment named in a group that has no published page is left out of the site: say which.
	if ( 'page' === ( function_exists( 'get_current_screen' ) && get_current_screen() ? get_current_screen()->id : '' ) ) {
		$known   = ndm_headless_hub_treatments();
		$unknown = array();
		foreach ( ndm_headless_hub_content( $id )['groups'] as $group ) {
			foreach ( $group['items'] as $item ) {
				if ( '' !== $item['slug'] && ! isset( $known[ $item['slug'] ] ) ) {
					$unknown[] = $item['slug'];
				}
			}
		}
		if ( $unknown ) {
			$problems[] = 'No published treatment page has ' . ( 1 === count( $unknown ) ? 'this address' : 'these addresses' ) . ', so the site leaves ' . ( 1 === count( $unknown ) ? 'it' : 'them' ) . ' out: ' . implode( ', ', array_unique( $unknown ) ) . '.';
		}
	}

	return $problems;
}

/**
 * The Pages screens say when the Procedures page is missing, unpublished, doubled or empty.
 */
function ndm_headless_hub_notices() {
	$screen = get_current_screen();

	if ( ! $screen || 'page' !== $screen->post_type || ! in_array( $screen->base, array( 'edit', 'post' ), true ) || ! current_user_can( 'edit_pages' ) ) {
		return;
	}

	// On a page's own edit screen only that page's trouble is shown, on the Procedures page itself.
	if ( 'post' === $screen->base && ( ! ndm_headless_hub_page_id() || ! ndm_headless_is_hub_page( get_post() ) ) ) {
		return;
	}

	foreach ( ndm_headless_hub_problems() as $problem ) {
		echo '<div class="notice notice-warning"><p><strong>Procedures page:</strong> ' . esc_html( $problem ) . '</p></div>';
	}
}
add_action( 'admin_notices', 'ndm_headless_hub_notices' );

/*
 * ---------------------------------------------------------------------------------------------
 * Revisions
 * ---------------------------------------------------------------------------------------------
 */

/**
 * The fields are kept with every revision of a page.
 *
 * @param string[] $keys      Meta keys kept in revisions.
 * @param string   $post_type Post type.
 * @return string[]
 */
function ndm_headless_hub_revision_keys( $keys, $post_type ) {
	if ( 'page' === $post_type ) {
		$keys[] = NDM_HUB_META;
	}

	return $keys;
}
add_filter( 'wp_post_revision_meta_keys', 'ndm_headless_hub_revision_keys', 10, 2 );

/**
 * The revisions screen of the Procedures page compares the fields too.
 *
 * @param string[] $fields Fields compared, by key.
 * @param array    $post   The page (or a revision of it).
 * @return string[]
 */
function ndm_headless_hub_revision_fields( $fields, $post ) {
	$id     = isset( $post['ID'] ) ? (int) $post['ID'] : 0;
	$parent = $id ? wp_is_post_revision( $id ) : 0;

	if ( $id && ndm_headless_is_hub_page( $parent ? $parent : $id ) ) {
		$fields['ndm_hub'] = 'Procedures page fields';
	}

	return $fields;
}
add_filter( '_wp_post_revision_fields', 'ndm_headless_hub_revision_fields', 10, 2 );

/**
 * The fields of a revision (or of the page as it is now) as text.
 *
 * @param string  $value    Unused: a page has no such column.
 * @param string  $field    Field key.
 * @param WP_Post $revision The revision, or the page.
 * @return string
 */
function ndm_headless_hub_revision_text( $value, $field, $revision ) {
	if ( ! $revision instanceof WP_Post ) {
		return '';
	}

	$content = ndm_headless_hub_content( $revision->ID );
	$lines   = array();

	foreach ( ndm_headless_hub_schema() as $group ) {
		$lines[] = '== ' . $group['title'] . ' ==';
		foreach ( $group['fields'] as $one ) {
			// The About page's lines: one per field, rows of a list indented.
			$lines = array_merge( $lines, ndm_headless_about_revision_lines( $one, $content[ $one['key'] ] ) );
		}
		$lines[] = '';
	}

	return implode( "\n", $lines );
}
add_filter( '_wp_post_revision_field_ndm_hub', 'ndm_headless_hub_revision_text', 10, 3 );

/*
 * ---------------------------------------------------------------------------------------------
 * What the site reads
 * ---------------------------------------------------------------------------------------------
 */

/**
 * The page as the site receives it.
 *
 * @param WP_Post $post The page.
 * @return array
 */
function ndm_headless_hub_answer( $post ) {
	$content = ndm_headless_hub_content( $post->ID );
	$filled  = (bool) array_filter( $content );

	foreach ( ndm_headless_hub_schema() as $group ) {
		$content = ndm_headless_concern_expand( $group['fields'], $content );
	}

	return array(
		'id'       => $post->ID,
		'slug'     => $post->post_name,
		'title'    => html_entity_decode( get_the_title( $post ), ENT_QUOTES, 'UTF-8' ),
		'modified' => mysql_to_rfc3339( $post->post_modified_gmt ),
		// False for a page whose boxes were never filled in: the site then shows its built-in copy.
		'filled'   => $filled,
		'content'  => $content,
	);
}

/**
 * Registers the route.
 */
function ndm_headless_hub_routes() {
	register_rest_route(
		NDM_HEADLESS_REST_NAMESPACE,
		'/procedures-page',
		array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => 'ndm_headless_hub_rest',
			// Public on purpose: it holds only what the public page shows.
			'permission_callback' => '__return_true',
		)
	);
}
add_action( 'rest_api_init', 'ndm_headless_hub_routes' );

/**
 * GET ndm/v1/procedures-page: the published Procedures page. 404 when there is no such page or it is
 * not published (the site then shows its built-in copy).
 *
 * @return WP_REST_Response|WP_Error
 */
function ndm_headless_hub_rest() {
	$post = get_post( ndm_headless_hub_page_id() );

	if ( ! $post instanceof WP_Post ) {
		return new WP_Error( 'ndm_hub_missing', 'No page has the template "Procedures page" or the slug "procedures".', array( 'status' => 404 ) );
	}

	// A page behind a password is not public either.
	if ( 'publish' !== $post->post_status || '' !== $post->post_password ) {
		return new WP_Error( 'ndm_hub_unpublished', 'The Procedures page is not published.', array( 'status' => 404 ) );
	}

	return rest_ensure_response( ndm_headless_hub_answer( $post ) );
}

/*
 * ---------------------------------------------------------------------------------------------
 * Telling the site about changes
 * ---------------------------------------------------------------------------------------------
 */

/**
 * Queues one "the Procedures page changed" call to the Next.js site for the end of this request.
 */
function ndm_headless_hub_changed() {
	static $queued = false;

	if ( $queued ) {
		return;
	}

	$queued = true;
	add_action( 'shutdown', 'ndm_headless_hub_notify_frontend' );
}

/**
 * A page was saved, trashed, restored or deleted: any of them can be, become or stop being the Procedures page.
 *
 * @param int $post_id Post ID.
 */
function ndm_headless_hub_post_changed( $post_id ) {
	if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
		return;
	}

	if ( 'page' === get_post_type( $post_id ) ) {
		ndm_headless_hub_changed();
	}
}
add_action( 'save_post', 'ndm_headless_hub_post_changed' );
add_action( 'trashed_post', 'ndm_headless_hub_post_changed' );
add_action( 'untrashed_post', 'ndm_headless_hub_post_changed' );
add_action( 'before_delete_post', 'ndm_headless_hub_post_changed' );

/**
 * The page's fields or its template changed (both are post meta), or the description of a photo in
 * the media library.
 *
 * @param int|string[] $meta_id  Meta ID (or IDs on delete).
 * @param int          $post_id  Post ID.
 * @param string       $meta_key Meta key.
 */
function ndm_headless_hub_meta_changed( $meta_id, $post_id, $meta_key ) {
	if ( in_array( $meta_key, array( NDM_HUB_META, '_wp_page_template', '_wp_attachment_image_alt' ), true ) && ! wp_is_post_revision( $post_id ) ) {
		ndm_headless_hub_changed();
	}
}
add_action( 'added_post_meta', 'ndm_headless_hub_meta_changed', 10, 3 );
add_action( 'updated_post_meta', 'ndm_headless_hub_meta_changed', 10, 3 );
add_action( 'deleted_post_meta', 'ndm_headless_hub_meta_changed', 10, 3 );

/**
 * Asks the Next.js server to clear its cached Procedures page. Fire and forget: a site that is down or
 * not configured never slows WordPress or fails a save.
 */
function ndm_headless_hub_notify_frontend() {
	$url    = esc_url_raw( ndm_headless_setting( 'NDM_REVALIDATE_URL' ), array( 'http', 'https' ) );
	$secret = ndm_headless_setting( 'NDM_REVALIDATE_SECRET' );

	if ( '' === $url || '' === $secret ) {
		return;
	}

	wp_remote_post(
		$url,
		array(
			'timeout'  => 2,
			'blocking' => false,
			'headers'  => array(
				'Content-Type'     => 'application/json',
				'X-NDM-Revalidate' => $secret,
			),
			'body'     => wp_json_encode( array( 'tag' => 'procedures-hub' ) ),
		)
	);
}

/*
 * ---------------------------------------------------------------------------------------------
 * One-time import
 * ---------------------------------------------------------------------------------------------
 */

if ( defined( 'WP_CLI' ) && WP_CLI ) {
	/**
	 * Creates the Procedures page (a standard page with the template "Procedures page") from JSON on
	 * standard input:
	 *
	 *   { "title": "Procedures", "content": { ...the fields of the edit screen, without photos... } }
	 *
	 * No photo is imported: every photo field stays empty, which shows the site's own photos. When a
	 * Procedures page already exists, or a page with the slug "procedures" (in any state, the trash
	 * included), nothing is created, so running this again never overwrites an edit.
	 *
	 * ## OPTIONS
	 *
	 * [--fill-empty]
	 * : When the Procedures page already exists (an empty page saved before the import, for example),
	 *   fill in only its fields that are empty, and give it the template "Procedures page" when it has
	 *   none. A field that holds anything is never replaced; the page's title and state are left as
	 *   they are.
	 *
	 * [--draft]
	 * : Create the page as a draft: the site keeps its built-in copy until the page is published.
	 *
	 * ## EXAMPLES
	 *
	 *     node ../web/scripts/export-procedures-hub.mjs | docker compose run --rm -T cli wp ndm procedures-hub-import
	 */
	WP_CLI::add_command(
		'ndm procedures-hub-import',
		function ( $args, $assoc_args ) {
			$page = json_decode( (string) file_get_contents( 'php://stdin' ), true );
			if ( ! is_array( $page ) || empty( $page['content'] ) || ! is_array( $page['content'] ) ) {
				WP_CLI::error( 'Expected the page as JSON on standard input: { "title", "content" }.' );
			}

			$existing = ndm_headless_hub_page_id();
			if ( ! $existing ) {
				// A trashed page keeps its slug as "procedures__trashed".
				foreach ( array( NDM_HUB_SLUG, NDM_HUB_SLUG . '__trashed' ) as $name ) {
					$found    = $existing ? array() : get_posts(
						array(
							'post_type'   => 'page',
							'name'        => $name,
							'post_status' => 'any, trash',
							'numberposts' => 1,
							'fields'      => 'ids',
						)
					);
					$existing = $found ? (int) $found[0] : $existing;
				}
			}
			$fill = ! empty( $assoc_args['fill-empty'] );
			if ( $existing && ! $fill ) {
				WP_CLI::log( "Kept: the Procedures page (page {$existing}) already exists." );
				return;
			}
			if ( $existing && 'trash' === get_post_status( $existing ) ) {
				WP_CLI::error( "The Procedures page (page {$existing}) is in the trash: restore it first." );
			}

			$content = $page['content'];

			if ( $existing ) {
				$stored = ndm_headless_hub_content( $existing );
				// Only the fields that are empty on the page, and only from imported fields that hold something.
				$content = array_filter(
					array_intersect_key( $content, array_filter( $stored, 'ndm_headless_import_is_empty' ) ),
					function ( $value ) {
						return ! ndm_headless_import_is_empty( $value );
					}
				);

				$filled = array_keys( $content );
				if ( NDM_HUB_TEMPLATE !== get_post_meta( $existing, '_wp_page_template', true ) ) {
					update_post_meta( $existing, '_wp_page_template', NDM_HUB_TEMPLATE );
					$filled[] = 'template';
				}
				if ( ! $filled ) {
					WP_CLI::success( "Nothing to fill: every field of the Procedures page (page {$existing}) already holds something." );
					return;
				}
				update_post_meta( $existing, NDM_HUB_META, wp_slash( ndm_headless_hub_clean_all( array_merge( $stored, $content ) ) ) );
				wp_save_post_revision( $existing );
				WP_CLI::success( sprintf( 'Filled the Procedures page (page %d): %d empty fields%s.', $existing, count( $content ), in_array( 'template', $filled, true ) ? ' and its template' : '' ) );
				return;
			}

			$status = empty( $assoc_args['draft'] ) ? 'publish' : 'draft';
			$id     = wp_insert_post(
				array(
					'post_type'   => 'page',
					'post_status' => $status,
					'post_name'   => NDM_HUB_SLUG,
					'post_title'  => wp_slash( isset( $page['title'] ) && '' !== trim( (string) $page['title'] ) ? trim( (string) $page['title'] ) : 'Procedures' ),
				),
				true
			);
			if ( is_wp_error( $id ) ) {
				WP_CLI::error( 'Procedures page: ' . $id->get_error_message() );
			}

			update_post_meta( $id, '_wp_page_template', NDM_HUB_TEMPLATE );
			update_post_meta( $id, NDM_HUB_META, wp_slash( ndm_headless_hub_clean_all( $content ) ) );
			// The first revision, so the imported version can always be restored.
			wp_save_post_revision( $id );

			$stored = ndm_headless_hub_content( $id );
			$cards  = 0;
			foreach ( $stored['groups'] as $group ) {
				$cards += count( $group['items'] );
			}
			WP_CLI::success( sprintf( 'Created: the Procedures page (page %d, %s): %d groups with %d treatments, %d comparisons, %d questions.', $id, $status, count( $stored['groups'] ), $cards, count( $stored['comparisons'] ), count( $stored['faqs'] ) ) );
		}
	);
}
