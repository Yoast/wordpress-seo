import createAlternation from "../../../helpers/regex/createAlternation.js";

/*
 * The Norwegian non-descriptive alt texts: an optional indefinite article and a phrase that says nothing about the
 * image. The definite article is a suffix ("bilde", "bildet"), so the definite forms are listed. Norwegian writes most
 * of these as one word ("produktbilde"), so every reviewed spelling is listed: joined, split and hyphenated. The
 * English phrases are checked as well (see `inOtherLanguages` in the English config).
 */
const articles = [ "en", "ei", "et" ];
const phrases = [
	"produkt", "produktet", "vare", "varen",
	"produktbilde", "produktbildet", "produktfoto", "produktfotoet", "varebilde", "varebildet",
	"galleribilde", "galleribildet",
	"fremhevet bilde", "det fremhevede bildet", "fremhevet foto", "utvalgt bilde",
	"hero-bilde", "hero-bildet", "herobilde", "herobildet", "hero bilde",
	"banner", "banneret", "bannerbilde", "bannerbildet",
	"hovedbilde", "hovedbildet", "hovedfoto", "hovedfotoet",
	"bakgrunn", "bakgrunnen", "bakgrunnsbilde", "bakgrunnsbildet", "bakgrunnsfoto", "bakgrunnsfotoet",
	"topptekst", "toppteksten", "header", "headeren", "toppbilde", "toppbildet", "headerbilde", "headerbildet",
	"header-bilde",
	"bilde", "bildet", "foto", "fotoet", "fotografi", "fotografiet",
	"skjermbilde", "skjermbildet", "skjermdump", "skjermdumpen", "skjermklipp", "skjermklippet",
	"uten navn", "uten tittel", "ingen tittel", "navnløs",
	"nedlasting", "nedlastingen", "fil", "filen", "fila",
	"alternativ tekst", "alternativtekst", "alt-tekst", "alt-teksten", "alttekst", "alt tekst", "alt",
	"bildebeskrivelse", "bildebeskrivelsen", "beskrivelse", "beskrivelsen", "bildetekst", "bildeteksten",
	"fotobeskrivelse",
];

/**
 * The pattern the `nonDescriptiveAltText` research tests Norwegian alt texts against.
 */
export default new RegExp( `^(?:(?:${ createAlternation( articles ) })\\s+)?(?:${ createAlternation( phrases ) })$`, "iu" );
