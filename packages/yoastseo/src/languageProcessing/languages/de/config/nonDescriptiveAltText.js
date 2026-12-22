import createAlternation from "../../../helpers/regex/createAlternation.js";

/*
 * The German non-descriptive alt texts: an optional article and a phrase that says nothing about the image. German
 * writes most of these as one word ("Produktbild"), so every reviewed spelling is listed: joined, split and
 * hyphenated. Only nominative articles: a placeholder alt text is not inflected. The English phrases are checked as
 * well (see `inOtherLanguages` in the English config).
 */
const articles = [ "der", "die", "das", "ein", "eine" ];
const phrases = [
	"produkt", "artikel", "produktbild", "produktfoto", "galeriebild", "galeriefoto",
	"beitragsbild", "vorschaubild", "titelbild",
	"hero-bild", "herobild", "hero bild", "hero-image", "banner", "bannerbild",
	"hauptbild", "hauptfoto",
	"hintergrund", "hintergrundbild", "hintergrundfoto", "hintergrundgrafik",
	"header", "kopfbereich", "kopfbild", "header-bild", "headerbild", "header bild",
	"bild", "abbildung", "grafik", "foto", "aufnahme",
	"bildschirmfoto", "bildschirmaufnahme", "bildschirmausschnitt",
	"ohne titel", "kein titel", "unbenannt", "ohne namen", "download", "datei",
	"alternativtext", "alternativer text", "alt-text", "alttext", "alt text", "alt-attribut", "alt",
	"bildbeschreibung", "fotobeschreibung", "beschreibung",
];
// "Abb." (as in "Abb. 1"). The dot is optional: the research removes it when no number follows.
const abbreviation = "abb\\.?";

// The name macOS gives a screenshot in German, as the research passes it: without the trailing number, so
// "Bildschirmfoto 2026-03-14 um 10.32.45" arrives as "Bildschirmfoto 2026-03-14 um 10.32.". Only digits, separators and
// the connecting word are allowed after the name, so a description after the number ("Bildschirmfoto 2 Kasse") is not
// matched. It is checked here, not with the English names in the research: it is only expected on a German site.
const screenshotName = "bildschirmfoto[\\s_(-]*\\p{N}[\\p{N}\\s.:_-]*(?:um\\s+[\\p{N}\\s.:_-]*)?";

// An optional article and a phrase, e.g. "das Produktbild".
const phrasePattern = `(?:(?:${ createAlternation( articles ) })\\s+)?(?:${ createAlternation( phrases ) }|${ abbreviation })`;

/**
 * The pattern the `nonDescriptiveAltText` research tests German alt texts against.
 */
export default new RegExp( `^(?:${ phrasePattern }|${ screenshotName })$`, "iu" );
