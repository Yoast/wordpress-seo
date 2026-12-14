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

/**
 * The pattern the `nonDescriptiveAltText` research tests German alt texts against.
 */
export default new RegExp(
	`^(?:(?:${ createAlternation( articles ) })\\s+)?(?:${ createAlternation( phrases ) }|${ abbreviation })$`,
	"iu"
);
