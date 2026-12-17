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

/**
 * The pattern the `nonDescriptiveAltText` research tests Dutch alt texts against.
 */
export default new RegExp(
	`^(?:(?:${ createAlternation( articles ) })\\s+)?(?:${ createAlternation( phrases ) }|${ abbreviation })$`,
	"iu"
);
