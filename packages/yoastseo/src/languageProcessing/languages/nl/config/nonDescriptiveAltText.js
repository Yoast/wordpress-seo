import createAlternation from "../../../helpers/regex/createAlternation.js";

/*
 * The Dutch non-descriptive alt texts: an optional article and a phrase that says nothing about the image. Dutch
 * writes most of these as one word ("productafbeelding"), so every reviewed spelling is listed: joined, split and
 * hyphenated. The English phrases are checked as well (see `inOtherLanguages` in the English config).
 */
const articles = [ "de", "het", "een" ];
const phrases = [
	"product", "artikel", "productafbeelding", "product afbeelding", "productfoto",
	"galerij", "galerie", "galerijafbeelding", "galerij afbeelding", "galerijfoto",
	"uitgelichte afbeelding", "uitgelichte foto",
	"hero-afbeelding", "hero afbeelding", "hero-foto", "banner", "bannerafbeelding",
	"hoofdafbeelding", "hoofd afbeelding", "hoofdfoto", "hoofdbeeld",
	"achtergrond", "achtergrondafbeelding", "achtergrond afbeelding", "achtergrondfoto",
	"header", "koptekst", "headerafbeelding", "header afbeelding", "headerfoto",
	"afbeelding", "beeld", "plaatje", "prentje", "foto",
	"schermafbeelding", "schermopname", "schermprint", "printscreen", "screen",
	"naamloos", "zonder titel", "zonder naam", "geen titel", "download", "bestand",
	"alternatieve tekst", "alt-tekst", "alttekst", "alt tekst", "alt",
	"afbeeldingsbeschrijving", "afbeeldingsomschrijving", "beschrijving afbeelding", "beschrijving", "omschrijving",
	"fotobeschrijving", "beschrijving foto",
];
// "afb." (as in "afb. 1"). The dot is optional: the research removes it when no number follows.
const abbreviation = "afb\\.?";

// The name macOS gives a screenshot in Dutch, as the research passes it: without the trailing number, so
// "Schermafbeelding 2026-03-14 om 10.32.45" arrives as "Schermafbeelding 2026-03-14 om 10.32.". Only digits, separators
// and the connecting word are allowed after the name, so a description after the number ("Schermafbeelding 3 kassa") is
// not matched. It is checked here, not with the English names in the research: it is only expected on a Dutch site.
const screenshotName = "schermafbeelding[\\s_(-]*\\p{N}[\\p{N}\\s.:_-]*(?:om\\s+[\\p{N}\\s.:_-]*)?";

// An optional article and a phrase, e.g. "de achtergrond".
const phrasePattern = `(?:(?:${ createAlternation( articles ) })\\s+)?(?:${ createAlternation( phrases ) }|${ abbreviation })`;

/**
 * The pattern the `nonDescriptiveAltText` research tests Dutch alt texts against.
 */
export default new RegExp( `^(?:${ phrasePattern }|${ screenshotName })$`, "iu" );
