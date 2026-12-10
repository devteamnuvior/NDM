<?php
/**
 * December offers (user, 2026-12-09): Botox packages at 10 / 20 / 30% off, dermal fillers "buy one, get the
 * second 50% off", Skin Booster kept at its promotional price. The lines leave the holiday campaign (or, for the
 * Skin Booster, get the campaign's price as WooCommerce's own sale price, so it stays after the campaign ends).
 * Prices are worked out from WooCommerce's own regular prices, never typed, except the Skin Booster's, which
 * is read from its campaign line. The biostimulators are not touched (waiting for the user's answer).
 *
 *   wp eval-file cms/campaigns/december-offers.php          (dry run)
 *   wp eval-file cms/campaigns/december-offers.php apply
 */
$apply = in_array( 'apply', $args ?? array(), true );
$bogo  = 'Buy 1 get 50% off 2nd';
// variation => what to do: 'own' keeps WooCommerce's own prices, 'bogo' two for one and a half, 'keep' the campaign price.
$plan = array(
	28 => 'own', 26 => 'own', 24 => 'own', // Botox Cosmetic 60, 120, 180 units
	52 => 'bogo', 57 => 'bogo',            // Lip Enhancement, Standard Contour Areas: 2 Syringes
	80 => 'keep', 79 => 'keep',            // Skin Booster: 1 syringe, 2 Syringes
);
$before = array();
foreach ( $plan as $id => $how ) {
	$v = wc_get_product( $id );
	if ( ! $v || ! $v->is_type( 'variation' ) ) {
		WP_CLI::error( "Variation $id not found. Nothing was changed." );
	}
	$line    = $v->get_meta( NDM_CAMPAIGN_META );
	$regular = (float) $v->get_regular_price( 'edit' );
	$sale    = (float) $v->get_sale_price( 'edit' );
	$before[ $id ] = array( 'regular' => $v->get_regular_price( 'edit' ), 'sale' => $v->get_sale_price( 'edit' ), 'label' => $v->get_meta( NDM_PRICING_LABEL ), 'label_on' => $v->get_meta( NDM_PRICING_LABEL_ON ), 'campaign' => $line );
	$drop = true;
	if ( 'bogo' === $how ) {
		$sale  = round( $regular * 0.75, 2 );
		$label = $bogo;
	} elseif ( 'keep' === $how ) {
		if ( ! is_array( $line ) || empty( $line['price'] ) || (float) $line['regular'] !== $regular ) {
			WP_CLI::error( "Variation $id has no matching campaign line. Nothing was changed." );
		}
		$sale  = (float) $line['price'];
		$label = (int) round( ( 1 - $sale / $regular ) * 100 ) . '% OFF';
		$drop  = false;
	} else {
		$label = (int) round( ( 1 - $sale / $regular ) * 100 ) . '% OFF';
	}
	if ( $regular <= 0 || $sale <= 0 || $sale >= $regular ) {
		WP_CLI::error( "Variation $id: prices do not make an offer ($regular / $sale). Nothing was changed." );
	}
	$todo[ $id ] = array( $v, $sale, $label, $drop );
	WP_CLI::log( sprintf( '%5d %-28s %-11s own %s/%s -> %s/%s [%s]%s', $id, substr( get_the_title( $v->get_parent_id() ), 0, 28 ), implode( ',', $v->get_attributes() ), $before[ $id ]['regular'], $before[ $id ]['sale'], $regular, $sale, $label, $drop && is_array( $line ) ? ' leaves the campaign (was ' . $line['price'] . ')' : '' ) );
}
if ( ! $apply ) {
	return;
}
$file = getenv( 'HOME' ) . '/ndm-backups/december-offers-before-' . gmdate( 'Ymd-His' ) . '.json';
if ( false === file_put_contents( $file, wp_json_encode( $before ) ) ) {
	WP_CLI::error( "Could not write $file. Nothing was changed." );
}
WP_CLI::log( "Earlier values saved to $file" );
foreach ( $todo as $id => list( $v, $sale, $label, $drop ) ) {
	$v->set_sale_price( (string) $sale );
	$v->update_meta_data( NDM_PRICING_LABEL, $label );
	$v->update_meta_data( NDM_PRICING_LABEL_ON, '1' );
	if ( $drop ) {
		$v->delete_meta_data( NDM_CAMPAIGN_META );
	}
	$v->save();
}
ndm_pricing_flush();
WP_CLI::success( count( $todo ) . ' options saved.' );
