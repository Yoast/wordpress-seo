import createAlternation from "../../../helpers/regex/createAlternation.js";

/*
 * The Swedish non-descriptive alt texts: an optional indefinite article and a phrase that says nothing about the
 * image. The definite article is a suffix ("bild", "bilden"), so the definite forms are listed. Swedish writes most
 * of these as one word ("produktbild"), so every reviewed spelling is listed: joined, split and hyphenated. The
 * English phrases are checked as well (see `inOtherLanguages` in the English config).
 */
const articles = [ "en", "ett" ];
const phrases = [
	"produkt", "produkten", "vara", "varan",
	"produktbild", "produktbilden", "produktfoto", "produktfotot",
	"galleribild", "galleribilden",
	"utvald bild", "den utvalda bilden", "utvalt foto",
	"hero-bild", "hero-bilden", "herobild", "herobilden", "hero bild",
	"banner", "bannern", "bannerbild", "bannerbilden",
	"huvudbild", "huvudbilden", "huvudfoto", "huvudfotot",
	"bakgrund", "bakgrunden", "bakgrundsbild", "bakgrundsbilden", "bakgrundsfoto", "bakgrundsfotot",
	"sidhuvud", "sidhuvudet", "header", "headern", "sidhuvudbild", "sidhuvudbilden", "headerbild", "headerbilden",
	"bild", "bilden", "foto", "fotot", "fotografi", "fotografiet",
	"skärmdump", "skärmdumpen", "skärmbild", "skärmbilden", "skärmavbild", "skärmavbilden", "skärmklipp", "skärmklippet",
	"namnlös", "utan namn", "utan titel", "ingen titel", "utan rubrik", "ingen rubrik",
	"nedladdning", "nedladdningen", "fil", "filen",
	"alternativ text", "alternativtext", "alt-text", "alt-texten", "alttext", "alt text", "alt",
	"bildbeskrivning", "bildbeskrivningen", "beskrivning", "beskrivningen", "bildtext", "bildtexten", "fotobeskrivning",
];

/**
 * The pattern the `nonDescriptiveAltText` research tests Swedish alt texts against.
 */
export default new RegExp( `^(?:(?:${ createAlternation( articles ) })\\s+)?(?:${ createAlternation( phrases ) })$`, "iu" );
