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

// The name macOS gives a screenshot in Norwegian, as the research passes it: without the trailing number, so
// "Skjermbilde 2026-03-14 kl. 10.32.45" arrives as "Skjermbilde 2026-03-14 kl. 10.32.". Only digits, separators and the
// connecting word are allowed after the name, so a description after the number ("Skjermbilde 1 kasse") is not matched.
// It is checked here, not with the English names in the research: it is only expected on a Norwegian site.
const screenshotName = "skjermbilde[\\s_(-]*\\p{N}[\\p{N}\\s.:_-]*(?:kl\\.?\\s+[\\p{N}\\s.:_-]*)?";

// An optional article and a phrase, e.g. "et bilde".
const phrasePattern = `(?:(?:${ createAlternation( articles ) })\\s+)?(?:${ createAlternation( phrases ) })`;

/**
 * The pattern the `nonDescriptiveAltText` research tests Norwegian alt texts against.
 */
export default new RegExp( `^(?:${ phrasePattern }|${ screenshotName })$`, "iu" );
