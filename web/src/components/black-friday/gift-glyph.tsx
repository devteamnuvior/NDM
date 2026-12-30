/** A small wrapped gift: the mark of the Boxing Day tab, badge and price-list tag. */
export const GiftGlyph = ({ size = 18 }: { size?: number }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12v8h16v-8M3 8h18v4H3zM12 8v12" />
    <path d="M12 8c-1.2-3.300-5.500-4-5.500-1.500C6.500 8 9 8 12 8zm0 0c1.2-3.300 5.500-4 5.500-1.500C17.500 8 15 8 12 8z" />
  </svg>
);
