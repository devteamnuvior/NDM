<?php
/**
 * Moves the before and after cards of the home page (also shown on Pricing and Promotion) and of the
 * Aptos page onto the "Before & After" post type (user, 2026-12-27). Nothing is deleted.
 *
 * - Home: every card typed in the "Before And After" box (`results_cases` in `_ndm_home`) becomes a picked
 *   case (`results_picks`), in the same order. A card with one image is the case whose photo it is; a card
 *   with two photos hands them, its treatment and its focus to its case (`_ndm_ba_card`). The one pair with
 *   no case (before-container-1 / after-container-1) becomes a new case without a gallery photo, so it stays
 *   out of the gallery.
 * - Aptos: the seven photos built into the site become picked cases (`cases` in `_ndm_aptos`). Six are in
 *   the gallery already; the first is not, so it becomes a new case, last of the Aptos cases in the gallery.
 *
 * The old cards stay stored under `results_cases` until the home page is next saved, and in its revisions.
 *
 * wp eval-file ba-cases-everywhere.php <aptos-sample-1.webp> [apply | restore=<file>]
 * Without "apply" it only reports. "apply" first saves both pages' fields beside the photo file and prints where.
 * Order on the live site: the Next.js site, then this script, then the mu-plugin files.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$photo = isset( $args[0] ) ? (string) $args[0] : '';
$mode  = isset( $args[1] ) ? (string) $args[1] : '';
$apply = 'apply' === $mode;

$home  = (int) get_option( 'page_on_front' );
$aptos = get_page_by_path( 'aptos-thread-lift', OBJECT, 'page' );
if ( ! $home || ! $aptos ) {
	WP_CLI::error( 'The home page or the Aptos page was not found.' );
}

if ( 0 === strpos( $mode, 'restore=' ) ) {
	$saved = json_decode( (string) file_get_contents( substr( $mode, 8 ) ), true );
	if ( ! is_array( $saved ) || empty( $saved['home'] ) || empty( $saved['aptos'] ) ) {
		WP_CLI::error( 'Not a file saved by this script.' );
	}
	update_post_meta( $home, '_ndm_home', wp_slash( $saved['home'] ) );
	update_post_meta( $aptos->ID, '_ndm_aptos', wp_slash( $saved['aptos'] ) );
	WP_CLI::success( 'Both pages are as they were. The cases keep their card photos.' );
	return;
}

if ( ! is_readable( $photo ) ) {
	WP_CLI::error( 'Give the file aptos-sample-1.webp.' );
}

$words       = get_post_meta( $home, '_ndm_home', true );
$aptos_words = get_post_meta( $aptos->ID, '_ndm_aptos', true );
if ( ! is_array( $words ) || empty( $words['results_cases'] ) || ! is_array( $aptos_words ) ) {
	WP_CLI::error( 'The home page has no cards, or the Aptos page no words.' );
}
if ( ! empty( $words['results_picks'] ) ) {
	WP_CLI::error( 'The home page already has picked cases: nothing to do.' );
}

/** File name of a photo, without its size suffix or extension. */
$file = function ( $id ) {
	return pathinfo( (string) get_post_meta( $id, '_wp_attached_file', true ), PATHINFO_FILENAME );
};

$by_title = array();
$by_photo = array();
$last     = 0;
foreach ( get_posts(
	array(
		'post_type'   => 'ndm_before_after',
		'post_status' => 'publish',
		'numberposts' => -1,
	)
) as $case ) {
	// Titles are compared exactly: "Laser Acne 1" and "Laser acne 1" are two cases.
	$by_title[ $case->post_title ] = $case->ID;
	$thumb                         = (int) get_post_thumbnail_id( $case );
	if ( $thumb ) {
		$by_photo[ $thumb ]           = $case->ID;
		$by_photo[ $file( $thumb ) ] = $case->ID;
	}
	if ( 0 === strpos( $case->post_title, 'Aptos thread lift ' ) ) {
		$last = max( $last, (int) $case->menu_order );
	}
}

$names = array(
	'Belkyra'    => 'Belkyra',
	'Botox'      => 'Botox',
	'Dermamelan' => 'Dermamelan',
	'Fractional' => 'Fractional skin resurfacing',
	'LACP'       => 'Laser acne Chemical peels',
	'Laser-acne' => 'Laser acne',
	'Lip'        => 'Lip fillers',
	'MN'         => 'Microneedling',
	'Mole'       => 'Mole removal',
	'PRP'        => 'PRP Hair',
	'SM'         => 'Stretch Marks',
	'TT'         => 'Tear Troughs',
);

$new_gallery = 'Aptos thread lift 27';
$new_pair    = 'Aptos thread lift 28';
$picks       = array();
$cards       = array(); // Case ID or new title => card fields.
$problems    = array();

foreach ( $words['results_cases'] as $i => $row ) {
	$n = $i + 1;
	if ( ! empty( $row['image'] ) ) {
		$image = (int) $row['image'];
		$case  = isset( $by_photo[ $image ] ) ? $by_photo[ $image ] : ( isset( $by_photo[ $file( $image ) ] ) ? $by_photo[ $file( $image ) ] : 0 );
		if ( ! $case ) {
			$problems[] = "Card $n: no case has the photo " . $file( $image ) . '.';
			continue;
		}
	} else {
		$name = $file( (int) $row['before'] );
		if ( 'before-container-1' === $name ) {
			$case = $new_pair;
		} elseif ( preg_match( '/^NDM-Home-(.+)-(\d+)-before$/', $name, $m ) && isset( $names[ $m[1] ], $by_title[ $names[ $m[1] ] . ' ' . $m[2] ] ) ) {
			$case = $by_title[ $names[ $m[1] ] . ' ' . $m[2] ];
		} else {
			$problems[] = "Card $n: no case matches the photo $name.";
			continue;
		}
		$cards[ $case ] = array(
			'before'    => (int) $row['before'],
			'after'     => (int) $row['after'],
			'treatment' => isset( $row['treatment'] ) ? (string) $row['treatment'] : '',
			'focus'     => isset( $row['focus'] ) ? (string) $row['focus'] : '',
			'view'      => '',
		);
	}
	if ( in_array( $case, $picks, true ) ) {
		$problems[] = "Card $n: its case is already picked by another card.";
	}
	$picks[] = $case;
	WP_CLI::line( sprintf( '%02d  %-30s <- %s', $n, is_string( $case ) ? $case . ' (new)' : get_the_title( $case ), isset( $row['treatment'] ) ? $row['treatment'] : '' ) );
}

// The seven photos built into the Aptos page, matched to the gallery by comparing the pictures.
$views = array(
	$new_gallery           => 'Side view',
	'Aptos thread lift 16' => 'Side view',
	'Aptos thread lift 9'  => 'Angled view',
	'Aptos thread lift 23' => 'Angled view',
	'Aptos thread lift 10' => 'Angled view',
	'Aptos thread lift 11' => 'Side view',
	'Aptos thread lift 19' => 'Front view',
);
foreach ( array_keys( $views ) as $title ) {
	if ( $title !== $new_gallery && ! isset( $by_title[ $title ] ) ) {
		$problems[] = "Aptos page: no case \"$title\".";
	}
}
foreach ( array( $new_gallery, $new_pair ) as $title ) {
	if ( isset( $by_title[ $title ] ) ) {
		$problems[] = "A case \"$title\" already exists.";
	}
}
if ( ! empty( $aptos_words['cases'] ) ) {
	$problems[] = 'The Aptos page already has picked cases.';
}

if ( $problems ) {
	WP_CLI::error_multi_line( $problems );
	WP_CLI::error( 'Nothing was changed.' );
}

WP_CLI::line( 'Aptos page: ' . implode( ', ', array_keys( $views ) ) );
WP_CLI::line( count( $picks ) . ' home cards, ' . count( $cards ) . ' with two photos.' );
if ( ! $apply ) {
	WP_CLI::success( 'Dry run: nothing was changed.' );
	return;
}

$backup = dirname( $photo ) . '/ba-cases-before-' . gmdate( 'Ymd-His' ) . '.json';
if ( ! file_put_contents( $backup, wp_json_encode( array( 'home' => $words, 'aptos' => $aptos_words ) ) ) ) {
	WP_CLI::error( "Could not write $backup. Nothing was changed." );
}
WP_CLI::line( "Saved the fields as they were: $backup" );

require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

$copy = wp_tempnam( 'aptos-sample-1.webp' );
copy( $photo, $copy );
$image = media_handle_sideload(
	array(
		'name'     => 'NDM-BA-Aptos-thread-lift-27.webp',
		'tmp_name' => $copy,
	),
	0,
	'Aptos thread lift, before and after'
);
if ( is_wp_error( $image ) ) {
	WP_CLI::error( $image->get_error_message() );
}
update_post_meta( $image, '_wp_attachment_image_alt', 'Aptos thread lift, before and after' );

$terms = wp_get_object_terms( $by_title['Aptos thread lift 9'], 'ndm_ba_category', array( 'fields' => 'ids' ) );
foreach ( array( $new_gallery, $new_pair ) as $k => $title ) {
	$id = wp_insert_post(
		array(
			'post_type'   => 'ndm_before_after',
			'post_status' => 'publish',
			'post_title'  => $title,
			// The same place as the last Aptos case: with one place for all, the older date puts it after them.
			'menu_order'  => $last,
			'post_date'   => '2025-01-01 00:0' . $k . ':00',
		),
		true
	);
	if ( is_wp_error( $id ) ) {
		WP_CLI::error( $id->get_error_message() );
	}
	wp_set_object_terms( $id, array_map( 'intval', $terms ), 'ndm_ba_category' );
	$by_title[ $title ] = $id;
}
set_post_thumbnail( $by_title[ $new_gallery ], $image );

foreach ( $cards as $case => $card ) {
	update_post_meta( isset( $by_title[ $case ] ) ? $by_title[ $case ] : (int) $case, '_ndm_ba_card', wp_slash( $card ) );
}

$aptos_words['cases'] = array();
foreach ( $views as $title => $view ) {
	$id   = $by_title[ $title ];
	$card = get_post_meta( $id, '_ndm_ba_card', true );
	update_post_meta( $id, '_ndm_ba_card', wp_slash( array_merge( is_array( $card ) ? $card : array(), array( 'view' => $view ) ) ) );
	$aptos_words['cases'][] = $id;
}

$words['results_picks'] = array_map(
	function ( $case ) use ( $by_title ) {
		return is_string( $case ) ? $by_title[ $case ] : $case;
	},
	$picks
);
update_post_meta( $home, '_ndm_home', wp_slash( $words ) );
update_post_meta( $aptos->ID, '_ndm_aptos', wp_slash( $aptos_words ) );

WP_CLI::success( count( $words['results_picks'] ) . ' cases picked for the home page, ' . count( $aptos_words['cases'] ) . ' for the Aptos page.' );
