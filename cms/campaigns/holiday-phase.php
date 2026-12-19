<?php
/**
 * The Holiday Sale as a further phase of the 2026 campaign (user, 2026-12-08): the campaign ended on Dec 7, and the
 * same prices and checkout code go on under the name "Holiday Sale" until the day given here.
 *
 *   wp eval-file cms/campaigns/holiday-phase.php 2026-12-24          (dry run: prints what would change)
 *   wp eval-file cms/campaigns/holiday-phase.php 2026-12-24 apply
 *
 * Only the stored campaign (its end and its list of phases) and the coupon's expiry day change. No price, no
 * label and no line of the campaign is touched: the lines kept on each variation since the campaign was applied
 * come back into force the moment the window is open again. With "apply" the earlier option is first printed
 * as JSON (keep the output). Safe to run again, also with a later day.
 */
$day   = '';
$apply = false;
foreach ( $args ?? array() as $arg ) {
	if ( 'apply' === $arg ) {
		$apply = true;
	} elseif ( preg_match( '/^\d{4}-\d{2}-\d{2}$/', $arg ) ) {
		$day = $arg;
	}
}

$stored = get_option( NDM_CAMPAIGN_OPTION );
if ( ! is_array( $stored ) || empty( $stored['code'] ) || empty( $stored['end'] ) ) {
	WP_CLI::error( 'No campaign is stored.' );
}

$end = $day . ' 23:59';
if ( ! $day || ! ndm_campaign_time( $end ) ) {
	WP_CLI::error( 'Give the last day of the Holiday Sale as YYYY-MM-DD.' );
}
if ( ndm_campaign_time( $end ) <= time() ) {
	WP_CLI::error( 'That day is already over.' );
}

$phases = array();
foreach ( is_array( $stored['phases'] ?? null ) ? $stored['phases'] : array() as $phase ) {
	if ( 'holiday' !== ( $phase['id'] ?? '' ) ) {
		$phases[] = $phase;
	}
}
// It starts the minute after the campaign's earlier last day, so no moment lies between the two.
$phases[] = array(
	'id'    => 'holiday',
	'from'  => '2026-12-08 00:00',
	'label' => 'Holiday Sale',
	'badge' => 'HOLIDAY SALE',
);

$next           = $stored;
$next['end']    = $end;
$next['phases'] = $phases;

$lines = (int) $GLOBALS['wpdb']->get_var( "SELECT COUNT(*) FROM {$GLOBALS['wpdb']->postmeta} WHERE meta_key = '_ndm_campaign'" );
$coupon = new WC_Coupon( wc_format_coupon_code( $stored['code'] ) );

WP_CLI::log( sprintf( 'Campaign %s, code %s', $stored['id'] ?? '', $stored['code'] ) );
WP_CLI::log( sprintf( 'End: %s  ->  %s', $stored['end'], $end ) );
WP_CLI::log( 'Phases: ' . implode( ', ', array_map( static fn( $p ) => $p['id'] . ' from ' . $p['from'], $phases ) ) );
WP_CLI::log( sprintf( 'Lines kept on variations: %d', $lines ) );
WP_CLI::log( sprintf( 'Coupon %s: post %d, expires %s', $stored['code'], $coupon->get_id(), $coupon->get_date_expires() ? $coupon->get_date_expires()->date( 'Y-m-d H:i' ) : 'never' ) );

if ( ! $apply ) {
	WP_CLI::success( 'Dry run: nothing changed. Add "apply" to store it.' );
	return;
}

WP_CLI::log( 'Earlier values: ' . wp_json_encode( array( 'option' => $stored, 'coupon_expires' => $coupon->get_date_expires() ? $coupon->get_date_expires()->getTimestamp() : null ) ) );

update_option( NDM_CAMPAIGN_OPTION, $next, false );

if ( $coupon->get_id() ) {
	$coupon->set_date_expires( ndm_campaign_time( $end ) + 60 );
	$coupon->save();
}

wp_clear_scheduled_hook( 'ndm_campaign_change' );
ndm_pricing_flush();

WP_CLI::success( 'The Holiday Sale phase is stored; the price list was cleared and the site told.' );
