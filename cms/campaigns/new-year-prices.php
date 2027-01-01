<?php
/**
 * New Year Sale prices as WooCommerce's own prices and labels (user, 2027-01-01), from the "Price list and offers"
 * tab (New Year side) of the team's sheet "NDM Boxing Day: team plan, website material and pricing", read 2027-01-01.
 *
 * What the sheet changes against the Boxing Day list that WooCommerce holds:
 *   1. 176 packages become "Buy 1 get 1 free": the sale price is taken off (the package is paid at its regular
 *      price and the clinic gives the second one free) and the label reads "BUY 1 GET 1 FREE".
 *      Each line below: variation => regular price expected. Regular prices are never changed; a line whose
 *      regular price is not the expected one stops everything.
 *   2. One new treatment, "Microneedling with PRP + Exosomes", one option "1 PRP + 1 Exosome session", at the sum of
 *      the regular single-session prices of "Microneedling with PRP - Face" and "Microneedling with Exosomes - Face"
 *      as WooCommerce holds them (the script stops if that sum is not the sheet's $1590), label "BUY 1 GET 1 FREE",
 *      placed after "Microneedling with PRP - Face".
 * Every other line of the price list stays exactly as it is ("Same as Boxing Day" on the sheet).
 *
 *   wp eval-file cms/campaigns/new-year-prices.php          (dry run)
 *   wp eval-file cms/campaigns/new-year-prices.php list     (dry run, every line)
 *   wp eval-file cms/campaigns/new-year-prices.php apply
 *
 * With "apply" the earlier values are first written to a JSON file (its path is printed):
 *   wp eval-file cms/campaigns/new-year-prices.php restore=<file>
 * puts every sale price and label back and sets the new treatment to draft (nothing is deleted).
 * Safe to run again: a line that is already set is left alone, and the new treatment is found by its name.
 */
$apply   = in_array( 'apply', $args ?? array(), true );
$list    = in_array( 'list', $args ?? array(), true );
$restore = '';
foreach ( $args ?? array() as $a ) {
	if ( 0 === strpos( $a, 'restore=' ) ) {
		$restore = substr( $a, 8 );
	}
}
$label = 'BUY 1 GET 1 FREE';

if ( $restore ) {
	$old = json_decode( (string) file_get_contents( $restore ), true );
	if ( ! is_array( $old ) || ! isset( $old['lines'] ) ) {
		WP_CLI::error( 'Could not read the backup.' );
	}
	$n = 0;
	foreach ( $old['lines'] as $id => $was ) {
		$v = wc_get_product( (int) $id );
		if ( ! $v ) {
			continue;
		}
		$v->set_sale_price( $was['sale'] );
		$v->update_meta_data( NDM_PRICING_LABEL, $was['label'] );
		$v->update_meta_data( NDM_PRICING_LABEL_ON, $was['label_on'] );
		$v->save();
		++$n;
	}
	if ( ! empty( $old['created'] ) ) {
		$p = wc_get_product( (int) $old['created'] );
		if ( $p ) {
			$p->set_status( 'draft' );
			$p->save();
			WP_CLI::log( "The new treatment #{$old['created']} is a draft again." );
		}
	}
	if ( ! empty( $old['order'] ) && is_array( $old['order'] ) ) {
		update_term_meta( (int) $old['order']['term'], NDM_PRICING_TERM_PRODUCT_ORDER, $old['order']['ids'] );
	}
	ndm_pricing_flush();
	WP_CLI::success( "$n lines put back." );
	return;
}

// variation => regular price expected.
$plan = array(
	103 => '1470', // Microneedling: Microneedling-Face, Package of 3 (was 735 "50% OFF")
	102 => '2940', // Microneedling: Microneedling-Face, Package of 6 (was 1470 "50% OFF")
	107 => '3000', // Microneedling: Microneedling with PRP - Face, Package of 3 (was 1500 "50% OFF")
	106 => '6000', // Microneedling: Microneedling with PRP - Face, Package of 6 (was 1800 "70% OFF")
	111 => '1770', // Microneedling: Microneedling with PDRN (Salmon DNA) - Face, Package of 3 (was 885 "50% OFF")
	110 => '3540', // Microneedling: Microneedling with PDRN (Salmon DNA) - Face, Package of 6 (was 1770 "50% OFF")
	115 => '1770', // Microneedling: Microneedling with Exosomes - Face, Package of 3 (was 885 "50% OFF")
	114 => '3540', // Microneedling: Microneedling with Exosomes - Face, Package of 6 (was 1770 "50% OFF")
	119 => '1470', // Microneedling: Microneedling - Neck, Package of 3 (was 735 "50% OFF")
	118 => '2940', // Microneedling: Microneedling - Neck, Package of 6 (was 1470 "50% OFF")
	124 => '1125', // Laser Acne Treatment: Laser Acne Full Face, Package of 3 (was 562.50 "50% OFF")
	122 => '2250', // Laser Acne Treatment: Laser Acne Full Face, Package of 6 (was 1125 "50% OFF")
	128 => '2250', // Laser Acne Treatment: Laser Acne Upper Back, Package of 3 (was 1125 "50% OFF")
	126 => '4500', // Laser Acne Treatment: Laser Acne Upper Back, Package of 6 (was 2250 "50% OFF")
	132 => '2970', // Laser Skin Resurfacing: Laser Skin Resurfacing Face, Package of 3 (was 1485 "50% OFF")
	130 => '5940', // Laser Skin Resurfacing: Laser Skin Resurfacing Face, Package of 6 (was 2970 "50% OFF")
	136 => '5400', // Laser Skin Resurfacing: Laser Skin Resurfacing Face & Neck, Package of 3 (was 2700 "50% OFF")
	134 => '10800', // Laser Skin Resurfacing: Laser Skin Resurfacing Face & Neck, Package of 6 (was 5400 "50% OFF")
	156 => '3810', // Laser Skin Resurfacing: Fractional Laser Skin Resurfacing Face, Package of 3 (was 1905 "50% OFF")
	154 => '7620', // Laser Skin Resurfacing: Fractional Laser Skin Resurfacing Face, Package of 6 (was 3810 "50% OFF")
	160 => '6240', // Laser Skin Resurfacing: Fractional Laser Skin Resurfacing Face & Neck, Package of 3 (was 3120 "50% OFF")
	158 => '12480', // Laser Skin Resurfacing: Fractional Laser Skin Resurfacing Face & Neck, Package of 6 (was 6240 "50% OFF")
	179 => '2037', // Laser Skin Resurfacing: Micro Laser Peel Face, Package of 3 (was 1018.50 "50% OFF")
	178 => '4074', // Laser Skin Resurfacing: Micro Laser Peel Face, Package of 6 (was 2037 "50% OFF")
	183 => '3534', // Laser Skin Resurfacing: Micro Laser Peel Face + Neck, Package of 3 (was 1767 "50% OFF")
	182 => '7068', // Laser Skin Resurfacing: Micro Laser Peel Face + Neck, Package of 6 (was 3534 "50% OFF")
	187 => '900', // Laser Skin Resurfacing: Micro Laser Peel Extra Small, Package of 3 (was 450 "50% OFF")
	186 => '1800', // Laser Skin Resurfacing: Micro Laser Peel Extra Small, Package of 6 (was 900 "50% OFF")
	191 => '1767', // Laser Skin Resurfacing: Micro Laser Peel Small, Package of 3 (was 883.50 "50% OFF")
	190 => '3534', // Laser Skin Resurfacing: Micro Laser Peel Small, Package of 6 (was 1767 "50% OFF")
	195 => '2700', // Laser Skin Resurfacing: Micro Laser Peel Medium, Package of 3 (was 1350 "50% OFF")
	194 => '5400', // Laser Skin Resurfacing: Micro Laser Peel Medium, Package of 6 (was 2700 "50% OFF")
	199 => '3540', // Laser Skin Resurfacing: Micro Laser Peel Large, Package of 3 (was 1770 "50% OFF")
	198 => '7080', // Laser Skin Resurfacing: Micro Laser Peel Large, Package of 6 (was 3540 "50% OFF")
	203 => '1467', // Laser Skin Resurfacing: Ultra Laser Peel Face, Package of 3 (was 733.50 "50% OFF")
	202 => '2934', // Laser Skin Resurfacing: Ultra Laser Peel Face, Package of 6 (was 1467 "50% OFF")
	284 => '447', // Chemical Peel: PURIFYING Light Peel, Package of 3 (was 219.03 "30% OFF + EXTRA 30%")
	283 => '894', // Chemical Peel: PURIFYING Light Peel, Package of 6 (was 438.06 "30% OFF + EXTRA 30%")
	288 => '897', // Chemical Peel: BRIGHTENING Medium Peel, Package of 3 (was 439.53 "30% OFF + EXTRA 30%")
	287 => '1794', // Chemical Peel: BRIGHTENING Medium Peel, Package of 6 (was 879.06 "30% OFF + EXTRA 30%")
	292 => '1197', // Chemical Peel: PRO Deep Peel, Package of 3 (was 586.53 "30% OFF + EXTRA 30%")
	291 => '2394', // Chemical Peel: PRO Deep Peel, Package of 6 (was 1173.06 "30% OFF + EXTRA 30%")
	295 => '747', // Chemical Peel: Acnelan, Package of 3 (was 366.03 "30% OFF + EXTRA 30%")
	294 => '1494', // Chemical Peel: Acnelan, Package of 6 (was 732.06 "30% OFF + EXTRA 30%")
	303 => '3000', // Hair Loss: PRP Scalp, Package of 3 (was 1500 "50% OFF")
	302 => '6000', // Hair Loss: PRP Scalp, Package of 6 (was 1800 "70% OFF")
	320 => '570', // Laser Hair Removal: LHR - Abdomen, Package of 3 (was 279.30 "30% OFF + EXTRA 30%")
	319 => '950', // Laser Hair Removal: LHR - Abdomen, Package of 5 (was 465.50 "30% OFF + EXTRA 30%")
	318 => '1520', // Laser Hair Removal: LHR - Abdomen, Package of 8 (was 744.80 "30% OFF + EXTRA 30%")
	325 => '870', // Laser Hair Removal: LHR - Arms (Full), Package of 3 (was 426.30 "30% OFF + EXTRA 30%")
	324 => '1450', // Laser Hair Removal: LHR - Arms (Full), Package of 5 (was 710.50 "30% OFF + EXTRA 30%")
	323 => '2320', // Laser Hair Removal: LHR - Arms (Full), Package of 8 (was 1136.80 "30% OFF + EXTRA 30%")
	330 => '570', // Laser Hair Removal: LHR - Arms (Lower), Package of 3 (was 279.30 "30% OFF + EXTRA 30%")
	329 => '950', // Laser Hair Removal: LHR - Arms (Lower), Package of 5 (was 465.50 "30% OFF + EXTRA 30%")
	328 => '1520', // Laser Hair Removal: LHR - Arms (Lower), Package of 8 (was 744.80 "30% OFF + EXTRA 30%")
	335 => '657', // Laser Hair Removal: LHR - Arms (Upper), Package of 3 (was 321.93 "30% OFF + EXTRA 30%")
	334 => '1095', // Laser Hair Removal: LHR - Arms (Upper), Package of 5 (was 536.55 "30% OFF + EXTRA 30%")
	333 => '1752', // Laser Hair Removal: LHR - Arms (Upper), Package of 8 (was 858.48 "30% OFF + EXTRA 30%")
	341 => '450', // Laser Hair Removal: Hands & Fingers, Package of 3 (was 220.50 "30% OFF + EXTRA 30%")
	340 => '750', // Laser Hair Removal: Hands & Fingers, Package of 5 (was 367.50 "30% OFF + EXTRA 30%")
	339 => '1200', // Laser Hair Removal: Hands & Fingers, Package of 8 (was 588 "30% OFF + EXTRA 30%")
	345 => '1170', // Laser Hair Removal: LHR - Back (Full), Package of 3 (was 573.30 "30% OFF + EXTRA 30%")
	344 => '1950', // Laser Hair Removal: LHR - Back (Full), Package of 5 (was 955.50 "30% OFF + EXTRA 30%")
	343 => '3120', // Laser Hair Removal: LHR - Back (Full), Package of 8 (was 1528.80 "30% OFF + EXTRA 30%")
	350 => '750', // Laser Hair Removal: LHR - Back (Lower), Package of 3 (was 367.50 "30% OFF + EXTRA 30%")
	349 => '1250', // Laser Hair Removal: LHR - Back (Lower), Package of 5 (was 612.50 "30% OFF + EXTRA 30%")
	348 => '2000', // Laser Hair Removal: LHR - Back (Lower), Package of 8 (was 980 "30% OFF + EXTRA 30%")
	355 => '750', // Laser Hair Removal: LHR - Back (Upper), Package of 3 (was 367.50 "30% OFF + EXTRA 30%")
	354 => '1250', // Laser Hair Removal: LHR - Back (Upper), Package of 5 (was 612.50 "30% OFF + EXTRA 30%")
	353 => '2000', // Laser Hair Removal: LHR - Back (Upper), Package of 8 (was 980 "30% OFF + EXTRA 30%")
	361 => '1560', // Laser Hair Removal: Full Back & Shoulders, Package of 3 (was 764.40 "30% OFF + EXTRA 30%")
	360 => '2600', // Laser Hair Removal: Full Back & Shoulders, Package of 5 (was 1274 "30% OFF + EXTRA 30%")
	359 => '4160', // Laser Hair Removal: Full Back & Shoulders, Package of 8 (was 2038.40 "30% OFF + EXTRA 30%")
	366 => '1350', // Laser Hair Removal: Upper Back & Shoulders, Package of 3 (was 661.50 "30% OFF + EXTRA 30%")
	365 => '2250', // Laser Hair Removal: Upper Back & Shoulders, Package of 5 (was 1102.50 "30% OFF + EXTRA 30%")
	364 => '3600', // Laser Hair Removal: Upper Back & Shoulders, Package of 8 (was 1764 "30% OFF + EXTRA 30%")
	371 => '870', // Laser Hair Removal: LHR - Chest, Package of 3 (was 426.30 "30% OFF + EXTRA 30%")
	370 => '1450', // Laser Hair Removal: LHR - Chest, Package of 5 (was 710.50 "30% OFF + EXTRA 30%")
	368 => '2320', // Laser Hair Removal: LHR - Chest, Package of 8 (was 1136.80 "30% OFF + EXTRA 30%")
	376 => '1350', // Laser Hair Removal: Chest & Abdomen, Package of 3 (was 661.50 "30% OFF + EXTRA 30%")
	375 => '2250', // Laser Hair Removal: Chest & Abdomen, Package of 5 (was 1102.50 "30% OFF + EXTRA 30%")
	374 => '3600', // Laser Hair Removal: Chest & Abdomen, Package of 8 (was 1764 "30% OFF + EXTRA 30%")
	381 => '1650', // Laser Hair Removal: Chest, Abdomen & Shoulders, Package of 3 (was 808.50 "30% OFF + EXTRA 30%")
	380 => '2750', // Laser Hair Removal: Chest, Abdomen & Shoulders, Package of 5 (was 1347.50 "30% OFF + EXTRA 30%")
	379 => '4400', // Laser Hair Removal: Chest, Abdomen & Shoulders, Package of 8 (was 2156 "30% OFF + EXTRA 30%")
	386 => '1470', // Laser Hair Removal: LHR - Legs (Full), Package of 3 (was 720.30 "30% OFF + EXTRA 30%")
	385 => '2450', // Laser Hair Removal: LHR - Legs (Full), Package of 5 (was 1200.50 "30% OFF + EXTRA 30%")
	383 => '3920', // Laser Hair Removal: LHR - Legs (Full), Package of 8 (was 1920.80 "30% OFF + EXTRA 30%")
	391 => '870', // Laser Hair Removal: LHR - Legs (Upper), Package of 3 (was 426.30 "30% OFF + EXTRA 30%")
	390 => '1450', // Laser Hair Removal: LHR - Legs (Upper), Package of 5 (was 710.50 "30% OFF + EXTRA 30%")
	388 => '2320', // Laser Hair Removal: LHR - Legs (Upper), Package of 8 (was 1136.80 "30% OFF + EXTRA 30%")
	396 => '870', // Laser Hair Removal: LHR - Legs (Lower), Package of 3 (was 426.30 "30% OFF + EXTRA 30%")
	395 => '1450', // Laser Hair Removal: LHR - Legs (Lower), Package of 5 (was 710.50 "30% OFF + EXTRA 30%")
	393 => '2320', // Laser Hair Removal: LHR - Legs (Lower), Package of 8 (was 1136.80 "30% OFF + EXTRA 30%")
	401 => '1950', // Laser Hair Removal: Full Legs & Brazilian, Package of 3 (was 955.50 "30% OFF + EXTRA 30%")
	400 => '3250', // Laser Hair Removal: Full Legs & Brazilian, Package of 5 (was 1592.50 "30% OFF + EXTRA 30%")
	399 => '5200', // Laser Hair Removal: Full Legs & Brazilian, Package of 8 (was 2548 "30% OFF + EXTRA 30%")
	406 => '1860', // Laser Hair Removal: Full Legs & Bikini, Package of 3 (was 911.40 "30% OFF + EXTRA 30%")
	405 => '3100', // Laser Hair Removal: Full Legs & Bikini, Package of 5 (was 1519 "30% OFF + EXTRA 30%")
	404 => '4960', // Laser Hair Removal: Full Legs & Bikini, Package of 8 (was 2430.40 "30% OFF + EXTRA 30%")
	410 => '570', // Laser Hair Removal: LHR - Brazilian, Package of 3 (was 279.30 "30% OFF + EXTRA 30%")
	409 => '950', // Laser Hair Removal: LHR - Brazilian, Package of 5 (was 465.50 "30% OFF + EXTRA 30%")
	408 => '1520', // Laser Hair Removal: LHR - Brazilian, Package of 8 (was 744.80 "30% OFF + EXTRA 30%")
	416 => '450', // Laser Hair Removal: Bikini, Package of 3 (was 220.50 "30% OFF + EXTRA 30%")
	415 => '750', // Laser Hair Removal: Bikini, Package of 5 (was 367.50 "30% OFF + EXTRA 30%")
	413 => '1200', // Laser Hair Removal: Bikini, Package of 8 (was 588 "30% OFF + EXTRA 30%")
	421 => '1050', // Laser Hair Removal: LHR - Buttocks, Package of 3 (was 514.50 "30% OFF + EXTRA 30%")
	420 => '1750', // Laser Hair Removal: LHR - Buttocks, Package of 5 (was 857.50 "30% OFF + EXTRA 30%")
	418 => '2800', // Laser Hair Removal: LHR - Buttocks, Package of 8 (was 1372 "30% OFF + EXTRA 30%")
	426 => '360', // Laser Hair Removal: Linea Alba, Package of 3 (was 176.40 "30% OFF + EXTRA 30%")
	425 => '600', // Laser Hair Removal: Linea Alba, Package of 5 (was 294 "30% OFF + EXTRA 30%")
	424 => '960', // Laser Hair Removal: Linea Alba, Package of 8 (was 470.40 "30% OFF + EXTRA 30%")
	430 => '870', // Laser Hair Removal: Full face, Package of 3 (was 426.30 "30% OFF + EXTRA 30%")
	429 => '1450', // Laser Hair Removal: Full face, Package of 5 (was 710.50 "30% OFF + EXTRA 30%")
	428 => '2320', // Laser Hair Removal: Full face, Package of 8 (was 1136.80 "30% OFF + EXTRA 30%")
	436 => '570', // Laser Hair Removal: Half Face, Package of 3 (was 279.30 "30% OFF + EXTRA 30%")
	435 => '950', // Laser Hair Removal: Half Face, Package of 5 (was 465.50 "30% OFF + EXTRA 30%")
	434 => '1520', // Laser Hair Removal: Half Face, Package of 8 (was 744.80 "30% OFF + EXTRA 30%")
	441 => '360', // Laser Hair Removal: Chin, Package of 3 (was 176.40 "30% OFF + EXTRA 30%")
	440 => '600', // Laser Hair Removal: Chin, Package of 5 (was 294 "30% OFF + EXTRA 30%")
	439 => '960', // Laser Hair Removal: Chin, Package of 8 (was 470.40 "30% OFF + EXTRA 30%")
	446 => '570', // Laser Hair Removal: LHR - Chin & Anterior Neck, Package of 3 (was 279.30 "30% OFF + EXTRA 30%")
	445 => '950', // Laser Hair Removal: LHR - Chin & Anterior Neck, Package of 5 (was 465.50 "30% OFF + EXTRA 30%")
	443 => '1520', // Laser Hair Removal: LHR - Chin & Anterior Neck, Package of 8 (was 744.80 "30% OFF + EXTRA 30%")
	451 => '360', // Laser Hair Removal: LHR - Lip (Upper & Lower), Package of 3 (was 176.40 "30% OFF + EXTRA 30%")
	450 => '600', // Laser Hair Removal: LHR - Lip (Upper & Lower), Package of 5 (was 294 "30% OFF + EXTRA 30%")
	448 => '960', // Laser Hair Removal: LHR - Lip (Upper & Lower), Package of 8 (was 470.40 "30% OFF + EXTRA 30%")
	456 => '270', // Laser Hair Removal: LHR - Lip (Upper), Package of 3 (was 132.30 "30% OFF + EXTRA 30%")
	455 => '450', // Laser Hair Removal: LHR - Lip (Upper), Package of 5 (was 220.50 "30% OFF + EXTRA 30%")
	453 => '720', // Laser Hair Removal: LHR - Lip (Upper), Package of 8 (was 352.80 "30% OFF + EXTRA 30%")
	461 => '360', // Laser Hair Removal: LHR - Sideburns, Package of 3 (was 176.40 "30% OFF + EXTRA 30%")
	460 => '600', // Laser Hair Removal: LHR - Sideburns, Package of 5 (was 294 "30% OFF + EXTRA 30%")
	458 => '960', // Laser Hair Removal: LHR - Sideburns, Package of 8 (was 470.40 "30% OFF + EXTRA 30%")
	466 => '360', // Laser Hair Removal: Eyebrows, Package of 3 (was 176.40 "30% OFF + EXTRA 30%")
	465 => '600', // Laser Hair Removal: Eyebrows, Package of 5 (was 294 "30% OFF + EXTRA 30%")
	471 => '750', // Laser Hair Removal: Entire Neck, Package of 3 (was 367.50 "30% OFF + EXTRA 30%")
	470 => '1250', // Laser Hair Removal: Entire Neck, Package of 5 (was 612.50 "30% OFF + EXTRA 30%")
	469 => '2000', // Laser Hair Removal: Entire Neck, Package of 8 (was 980 "30% OFF + EXTRA 30%")
	476 => '450', // Laser Hair Removal: LHR - Neck (Front), Package of 3 (was 220.50 "30% OFF + EXTRA 30%")
	475 => '750', // Laser Hair Removal: LHR - Neck (Front), Package of 5 (was 367.50 "30% OFF + EXTRA 30%")
	473 => '1200', // Laser Hair Removal: LHR - Neck (Front), Package of 8 (was 588 "30% OFF + EXTRA 30%")
	481 => '450', // Laser Hair Removal: LHR - Neck (Back), Package of 3 (was 220.50 "30% OFF + EXTRA 30%")
	480 => '750', // Laser Hair Removal: LHR - Neck (Back), Package of 5 (was 367.50 "30% OFF + EXTRA 30%")
	478 => '1200', // Laser Hair Removal: LHR - Neck (Back), Package of 8 (was 588 "30% OFF + EXTRA 30%")
	486 => '360', // Laser Hair Removal: Areola, Package of 3 (was 176.40 "30% OFF + EXTRA 30%")
	485 => '600', // Laser Hair Removal: Areola, Package of 5 (was 294 "30% OFF + EXTRA 30%")
	483 => '960', // Laser Hair Removal: Areola, Package of 8 (was 470.40 "30% OFF + EXTRA 30%")
	491 => '450', // Laser Hair Removal: LHR - Feet & Toes, Package of 3 (was 220.50 "30% OFF + EXTRA 30%")
	490 => '750', // Laser Hair Removal: LHR - Feet & Toes, Package of 5 (was 367.50 "30% OFF + EXTRA 30%")
	488 => '1200', // Laser Hair Removal: LHR - Feet & Toes, Package of 8 (was 588 "30% OFF + EXTRA 30%")
	496 => '570', // Laser Hair Removal: LHR - Shoulders, Package of 3 (was 279.30 "30% OFF + EXTRA 30%")
	495 => '950', // Laser Hair Removal: LHR - Shoulders, Package of 5 (was 465.50 "30% OFF + EXTRA 30%")
	493 => '1520', // Laser Hair Removal: LHR - Shoulders, Package of 8 (was 744.80 "30% OFF + EXTRA 30%")
	501 => '450', // Laser Hair Removal: LHR - Underarms, Package of 3 (was 220.50 "30% OFF + EXTRA 30%")
	500 => '750', // Laser Hair Removal: LHR - Underarms, Package of 5 (was 367.50 "30% OFF + EXTRA 30%")
	498 => '1200', // Laser Hair Removal: LHR - Underarms, Package of 8 (was 588 "30% OFF + EXTRA 30%")
	504 => '3750', // Laser Vaginal Tightening: Vaginal Tightening, Package of 3 (was 1837.50 "30% OFF + EXTRA 30%")
	503 => '7500', // Laser Vaginal Tightening: Vaginal Tightening, Package of 6 (was 3675 "30% OFF + EXTRA 30%")
	509 => '1700', // Coolsculpting & Tight Sculpting: Regular Treatment Zone, 2 zones (was 850 "50% OFF")
	507 => '6800', // Coolsculpting & Tight Sculpting: Regular Treatment Zone, 8 zones (was 3400 "50% OFF")
	514 => '2000', // Coolsculpting & Tight Sculpting: Coolsculpting Mini, 2 zones (was 1000 "50% OFF")
	512 => '8000', // Coolsculpting & Tight Sculpting: Coolsculpting Mini, 8 zones (was 4000 "50% OFF")
	519 => '2000', // Coolsculpting & Tight Sculpting: Coolsculpting Smooth, 2 zones (was 1000 "50% OFF")
	517 => '8000', // Coolsculpting & Tight Sculpting: Coolsculpting Smooth, 8 zones (was 4000 "50% OFF")
	524 => '3200', // Coolsculpting & Tight Sculpting: Coolsculpting Double, 2 zones (was 1600 "50% OFF")
	522 => '12800', // Coolsculpting & Tight Sculpting: Coolsculpting Double, 8 zones (was 6400 "50% OFF")
	529 => '1800', // Coolsculpting & Tight Sculpting: Tight Sculpting - Small Area, Package of 3 (was 900 "50% OFF")
	528 => '3600', // Coolsculpting & Tight Sculpting: Tight Sculpting - Small Area, Package of 6 (was 1800 "50% OFF")
	527 => '4800', // Coolsculpting & Tight Sculpting: Tight Sculpting - Small Area, Package of 8 (was 2400 "50% OFF")
	534 => '2400', // Coolsculpting & Tight Sculpting: Tight Sculpting - Medium Area, Package of 3 (was 1200 "50% OFF")
	533 => '4800', // Coolsculpting & Tight Sculpting: Tight Sculpting - Medium Area, Package of 6 (was 2400 "50% OFF")
	532 => '6400', // Coolsculpting & Tight Sculpting: Tight Sculpting - Medium Area, Package of 8 (was 3200 "50% OFF")
	508 => '3400', // Coolsculpting & Tight Sculpting: Regular Treatment Zone, 4 zones and more (was 1700 "50% OFF")
	513 => '4000', // Coolsculpting & Tight Sculpting: Coolsculpting Mini, 4 zones and more (was 2000 "50% OFF")
	518 => '4000', // Coolsculpting & Tight Sculpting: Coolsculpting Smooth, 4 zones and more (was 2000 "50% OFF")
	523 => '6400', // Coolsculpting & Tight Sculpting: Coolsculpting Double, 4 zones and more (was 3200 "50% OFF")
);

$before = array( 'lines' => array(), 'created' => 0, 'order' => null );
$todo   = array();
$set    = 0;
foreach ( $plan as $id => $expected ) {
	$v = wc_get_product( $id );
	if ( ! $v || ! $v->is_type( 'variation' ) ) {
		WP_CLI::error( "Variation $id not found. Nothing was changed." );
	}
	$regular = (string) $v->get_regular_price( 'edit' );
	if ( (float) $regular !== (float) $expected ) {
		WP_CLI::error( "Variation $id: regular price is $regular, expected $expected. Nothing was changed." );
	}
	$was = array( 'sale' => (string) $v->get_sale_price( 'edit' ), 'label' => (string) $v->get_meta( NDM_PRICING_LABEL ), 'label_on' => (string) $v->get_meta( NDM_PRICING_LABEL_ON ) );
	$done = '' === $was['sale'] && $label === $was['label'] && '1' === $was['label_on'];
	if ( $done ) {
		++$set;
	} else {
		$before['lines'][ $id ] = $was;
		$todo[ $id ]            = $v;
	}
	if ( $list ) {
		WP_CLI::log( sprintf( '%5d %s/%s [%s] -> %s/ [%s]%s', $id, $regular, $was['sale'], '1' === $was['label_on'] ? $was['label'] : '', $regular, $label, $done ? '  (already set)' : '' ) );
	}
}
WP_CLI::log( count( $plan ) . ' lines checked, all regular prices as expected: ' . count( $todo ) . ' to change, ' . $set . ' already set.' );

// The new treatment.
$name     = 'Microneedling with PRP + Exosomes';
$note     = 'One package only: 1 PRP session and 1 Exosome session';
$option   = '1 PRP + 1 Exosome session';
$sheet    = 1590.0;
$term     = get_term_by( 'slug', 'microneedling', 'product_cat' );
if ( ! $term ) {
	WP_CLI::error( 'No product category with the slug microneedling. Nothing was changed.' );
}
$find = static function ( $wanted ) use ( $term ) {
	foreach ( wc_get_products( array( 'status' => array( 'publish', 'draft', 'private' ), 'limit' => -1, 'type' => 'variable', 'category' => array( $term->slug ) ) ) as $p ) {
		if ( 0 === strcasecmp( trim( ndm_pricing_plain( $p->get_name() ) ), $wanted ) ) {
			return $p;
		}
	}
	return null;
};
$single = static function ( $product ) {
	foreach ( $product->get_children() as $child ) {
		$v = wc_get_product( $child );
		// The option's name as the price list shows it: a shared attribute keeps a slug ("single-session") on the variation.
		if ( $v && 'publish' === $v->get_status() && 'single session' === mb_strtolower( implode( ', ', wp_list_pluck( ndm_pricing_variation_attributes( $v, $product ), 'value' ) ) ) ) {
			return (float) $v->get_regular_price( 'edit' );
		}
	}
	return 0.0;
};
$prp = $find( 'Microneedling with PRP - Face' );
$exo = $find( 'Microneedling with Exosomes - Face' );
if ( ! $prp || ! $exo ) {
	WP_CLI::error( 'Could not find the PRP and Exosomes treatments in Microneedling. Nothing was changed.' );
}
$sum = $single( $prp ) + $single( $exo );
if ( abs( $sum - $sheet ) > 0.001 ) {
	WP_CLI::error( "PRP single ({$single( $prp )}) + Exosomes single ({$single( $exo )}) is $sum, the sheet says $sheet. Nothing was changed." );
}
$price   = (string) ( floor( $sum ) === $sum ? (int) $sum : $sum );
$product = $find( $name );
// The new treatment's one option hangs on an attribute of its own, written on the product. It takes the name of the PRP
// treatment's option attribute, which on the live site is a shared one ("pa_..."): its terms are not touched.
$attr      = ndm_pricing_option_attribute( $prp );
$attr_name = $attr ? $attr->get_name() : '';
if ( '' === $attr_name ) {
	foreach ( $prp->get_attributes( 'edit' ) as $key => $a ) {
		if ( $a instanceof WC_Product_Attribute && $a->get_variation() ) {
			$attr_name = ndm_pricing_plain( wc_attribute_label( $key, $prp ) );
			break;
		}
	}
}
if ( '' === $attr_name ) {
	$attr_name = 'Package';
}
$ready = false;
if ( $product ) {
	$kids = array_filter( array_map( 'wc_get_product', $product->get_children() ) );
	$one  = 1 === count( $kids ) ? reset( $kids ) : null;
	$ready = $one && 'publish' === $product->get_status() && (float) $one->get_regular_price( 'edit' ) === $sum && '' === (string) $one->get_sale_price( 'edit' ) && $label === (string) $one->get_meta( NDM_PRICING_LABEL ) && '1' === (string) $one->get_meta( NDM_PRICING_LABEL_ON );
	if ( ! $ready && ! ( $one && 'draft' === $product->get_status() ) ) {
		WP_CLI::error( "\"$name\" (#{$product->get_id()}) exists but is not as this script makes it. Look at it in WooCommerce. Nothing was changed." );
	}
}
WP_CLI::log( $ready ? "\"$name\" (#{$product->get_id()}) is already set up at $price." : ( $product ? "Would publish \"$name\" (#{$product->get_id()}) again." : "Would create \"$name\": \"$option\" at $price (PRP single {$single( $prp )} + Exosomes single {$single( $exo )}), label \"$label\", after \"{$prp->get_name()}\"." ) );

if ( ! $apply ) {
	WP_CLI::log( 'Dry run: nothing was changed.' );
	return;
}
if ( ! $todo && $ready ) {
	WP_CLI::success( 'Nothing to change.' );
	return;
}

$saved_order     = ndm_pricing_product_order( (int) $term->term_id );
$before['order'] = array( 'term' => (int) $term->term_id, 'ids' => $saved_order );
$dir             = is_dir( getenv( 'HOME' ) . '/ndm-backups' ) ? getenv( 'HOME' ) . '/ndm-backups' : sys_get_temp_dir();
$file            = $dir . '/new-year-prices-before-' . gmdate( 'Ymd-His' ) . '.json';
if ( false === file_put_contents( $file, wp_json_encode( $before ) ) ) {
	WP_CLI::error( "Could not write the backup to $file. Nothing was changed." );
}
WP_CLI::log( "Earlier values saved to $file" );

foreach ( $todo as $id => $v ) {
	$v->set_sale_price( '' );
	$v->set_date_on_sale_from( '' );
	$v->set_date_on_sale_to( '' );
	$v->update_meta_data( NDM_PRICING_LABEL, $label );
	$v->update_meta_data( NDM_PRICING_LABEL_ON, '1' );
	$v->save();
}

if ( ! $ready ) {
	if ( $product ) {
		$product->set_status( 'publish' );
		$product->save();
		$product_id = $product->get_id();
	} else {
		$attribute = new WC_Product_Attribute();
		$attribute->set_name( $attr_name );
		$attribute->set_options( array( $option ) );
		$attribute->set_visible( true );
		$attribute->set_variation( true );

		$product = new WC_Product_Variable();
		$product->set_name( $name );
		$product->set_status( 'publish' );
		$product->set_short_description( $note );
		$product->set_category_ids( array( (int) $term->term_id ) );
		$product->set_attributes( array( $attribute ) );
		$product_id = $product->save();

		$variation = new WC_Product_Variation();
		$variation->set_parent_id( $product_id );
		$variation->set_attributes( array( sanitize_title( $attr_name ) => $option ) );
		$variation->set_status( 'publish' );
		$variation->set_menu_order( 0 );
		$variation->set_regular_price( $price );
		$variation->update_meta_data( NDM_PRICING_LABEL, $label );
		$variation->update_meta_data( NDM_PRICING_LABEL_ON, '1' );
		$variation->save();
		WC_Product_Variable::sync( $product_id );
	}
	// Its place in the category: right after the PRP treatment, in the order the Pricing page shows.
	$ids = ndm_pricing_category_product_ids( (int) $term->term_id );
	$ids = array_values( array_diff( $ids, array( $product_id ) ) );
	$at  = array_search( $prp->get_id(), $ids, true );
	array_splice( $ids, false === $at ? count( $ids ) : $at + 1, 0, array( $product_id ) );
	update_term_meta( (int) $term->term_id, NDM_PRICING_TERM_PRODUCT_ORDER, $ids );
	$before['created'] = $product_id;
	file_put_contents( $file, wp_json_encode( $before ) );
	WP_CLI::log( "\"$name\" is #$product_id." );
}

ndm_pricing_flush();
WP_CLI::success( count( $todo ) . ' lines set to their regular price with the label "' . $label . '".' );
