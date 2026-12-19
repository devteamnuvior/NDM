/**
 * Before & after cases. Every card is a square (user, 2026-12-16). Two kinds of case:
 * a slider is two photos (`before`, `after`), or one combined photo that already holds both (`src` with `dir`),
 * and the visitor drags across it; a single image (`img`) is one square image designed with before and after in
 * it (before on top, after below), shown whole. No prescription-drug cases: those are not allowed in consumer
 * advertising. Every before/after asset must carry "Individual results may vary".
 */

export interface BeforeAfterCase {
  /** Running number, and the same as a two-digit label ("01"). */
  n: number;
  id: string;
  view: string;
  /** Horizontal focus of the crop, in percent, so the face stays in frame (50 when left out). */
  fx?: number;
  /** Vertical focus of the crop, in percent (50 when left out). */
  fy?: number;
  /** A slider's two photos. */
  before?: string;
  after?: string;
  /** Or one combined photo holding both: side by side (`dir` "x", before on the left) or stacked ("y", before on top). */
  src?: string;
  dir?: "x" | "y";
  /** Or a single designed image with before on top and after below: shown whole, nothing to drag. */
  img?: string;
  treat: string;
  /** The card's caption; empty: "Model" and `id`. */
  name?: string;
}

/** A case shown as one still image: it has a designed image, or it is a thread lift case with two separate photos. */
export const isStillCase = (c: BeforeAfterCase): boolean => !!c.img || (!c.src && (!c.treat || /thread/i.test(c.treat)));

/* the gallery's combined photos that are stacked (before on top); every other one is side by side. From the prototype's
   src/before-after-data.json: WordPress has no field for it yet, so the photo is known by its file name */
const STACKED = ["Belkyra-56068-e1762377630364", "Belkyra-56068-2-e1762377694914", "Botox-2-1-e1762377732143", "Botox-3-1-e1762377757277", "Botox-99249-1-e1762377779571", "Stretch-Marks-2-e1762378395380", "Stretch-Marks-3-e1762378413913"];

/** What a before and after photo of a prescription neuromodulator is called on the site. */
export const NEUROMODULATOR_RESULT = "Anti-wrinkle treatment";

/**
 * The name shown with a before and after photo: its treatment, except that a prescription drug is never named beside
 * results (Health Canada C.01.044; the CEO, 2026-12-18): a photo filed under Botox, Dysport and the like is labelled
 * "Anti-wrinkle treatment", whatever the category or case is called in WordPress. Use it for every label, filter and
 * alt text of a result photo.
 */
export const resultLabel = (name: string): string => (/\b(botox|dysport|xeomin|nuceiva|neuromodulator)/i.test(name) ? NEUROMODULATOR_RESULT : name);

/**
 * A gallery photo that is one designed image (before on top, after below), told from its shape: those are square,
 * while the combined photos that get split into a slider are wide (431 x 310). Shown whole, nothing to drag.
 */
export const isDesignedPhoto = (width: number, height: number): boolean => width > 0 && height > 0 && Math.abs(width / height - 1) < 0.08;

/** How a combined gallery photo is laid out, told from its file name. */
export function comboDir(src: string): "x" | "y" {
  const file = (src.split(/[?#]/)[0].split("/").pop() ?? "").replace(/\.[a-z0-9]+$/i, "");
  return STACKED.some((name) => file === name || file.startsWith(`${name}-`)) ? "y" : "x";
}

const DIR = "/assets/before-after/";
const thread = (k: number) => ({ img: `${DIR}aptos-sample-${k}.webp`, treat: "Aptos thread lift" });
const gallery = (file: string, treat: string) => ({ src: `${DIR}${file}`, dir: "x" as const, treat });

/**
 * The home row when WordPress has no card (user, 2026-12-16): three thread lift cases as still images between real
 * gallery cases of other treatments as sliders.
 */
export const BA_MODELS: BeforeAfterCase[] = [
  thread(1),
  gallery("Laser-Acne-1-e1762378021592.webp", "Laser acne"),
  thread(3),
  gallery("Chemical-peel-1-e1762377797976.webp", "Chemical peel"),
  gallery("Lip-fillers-1-e1762378082190.webp", "Lip fillers"),
  thread(5),
  gallery("Microneedling-1-e1762378144199.webp", "Microneedling"),
  gallery("Dermamelan-1-e1762377822853.webp", "Dermamelan®"),
].map((c, i) => ({ ...c, view: "", fx: 50, n: i + 1, id: String(i + 1).padStart(2, "0") }));


export const BA_DISCLAIMER = "Photos show individual cases and are shared for illustration only. Individual results may vary.";
