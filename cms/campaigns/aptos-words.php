<?php
/**
 * The Aptos Thread Lift page's words, brought to those of the site's own copy (2026-12-15, after the page
 * was rebuilt from the user's brief). The import (`wp ndm aptos-import`) only creates the page or fills its
 * empty fields; this replaces the text fields of the page that exists.
 *
 *   node web/scripts/export-aptos.mjs > /tmp/aptos.json
 *   wp eval-file cms/campaigns/aptos-words.php /tmp/aptos.json          (dry run: lists the fields that differ)
 *   wp eval-file cms/campaigns/aptos-words.php /tmp/aptos.json apply
 *
 * Text only. Left as they are: every photo, the header photo, the price list's products and the before
 * and after cases. With "apply" the fields as they were are first written beside the JSON file
 * (<file>.before-<time>.json), a revision is saved and the site is told the page changed. Safe to run again.
 */
$file  = $args[0] ?? '';
$apply = in_array( 'apply', $args ?? array(), true );
$page  = is_readable( $file ) ? json_decode( (string) file_get_contents( $file ), true ) : null;
if ( ! is_array( $page ) || empty( $page['content'] ) || ! is_array( $page['content'] ) ) {
	WP_CLI::error( 'Give the exported page as a JSON file: { "content": { ... } }.' );
}
$id = ndm_headless_aptos_page_id();
if ( ! $id ) {
	WP_CLI::error( 'This WordPress has no Aptos page.' );
}

$skip   = array( 'hero_mobile', 'what_image', 'product_image', 'fit_image', 'pair_links', 'price_list', 'cases' );
$stored = ndm_headless_aptos_content( $id );
$trim   = static function ( $value ) use ( &$trim ) {
	if ( is_array( $value ) ) {
		return array_map( $trim, $value );
	}
	return is_string( $value ) ? trim( $value ) : $value;
};
$new    = array();
foreach ( $page['content'] as $key => $value ) {
	if ( in_array( $key, $skip, true ) || ! array_key_exists( $key, $stored ) ) {
		continue;
	}
	if ( $trim( $stored[ $key ] ) !== $trim( $value ) ) {
		$new[ $key ] = $value;
	}
}
if ( ! $new ) {
	WP_CLI::success( "Nothing to change: page {$id} already holds these words." );
	return;
}
WP_CLI::log( "Page {$id}: " . count( $new ) . ' fields differ: ' . implode( ', ', array_keys( $new ) ) . '.' );
if ( ! $apply ) {
	WP_CLI::log( 'Dry run: nothing was changed. Add "apply" to write.' );
	return;
}

$before = $file . '.before-' . gmdate( 'Ymd-His' ) . '.json';
if ( false === file_put_contents( $before, wp_json_encode( get_post_meta( $id, NDM_APTOS_META, true ) ) ) ) {
	WP_CLI::error( "Could not write {$before}: nothing was changed." );
}
update_post_meta( $id, NDM_APTOS_META, wp_slash( ndm_headless_aptos_clean_all( array_merge( $stored, $new ) ) ) );
wp_save_post_revision( $id );
ndm_headless_aptos_notify_frontend();

$after = ndm_headless_aptos_content( $id );
$left  = array();
foreach ( $new as $key => $value ) {
	if ( $trim( $after[ $key ] ) !== $trim( $value ) ) {
		$left[] = $key;
	}
}
if ( $left ) {
	WP_CLI::warning( 'Stored differently than given (cleaned by their field type): ' . implode( ', ', $left ) . '.' );
}
WP_CLI::success( "Updated page {$id}. The fields as they were: {$before}" );
