import gift from "@/config/boxing-gift.json";

/*
 * Which packages of the price list include the Boxing Day gift (user, 2026-12-24): the rows the team's sheet marks,
 * found by the names of the category, the treatment and the option (letters and digits only, so a dash or a capital
 * that changes in WooCommerce does not lose the row). Only the mark is kept here, never a price.
 */
const ROWS = new Set(gift.rows);
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

export const hasBoxingGift = (category: string, treatment: string, option: string) => ROWS.has(`${norm(category)}|${norm(treatment)}|${norm(option)}`);
