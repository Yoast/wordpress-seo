import createAlternation from "../../../helpers/regex/createAlternation.js";

/*
 * The Indonesian non-descriptive alt texts: a phrase that says nothing about the image. Indonesian has no articles.
 * "Utama" (main) is not in the list on its own: like the English "main", it only counts with a noun after it.
 * "Citra" (image) is left out: it is rare in this sense, and common as a name and a brand.
 * The English phrases are checked as well (see `inOtherLanguages` in the English config).
 */
const phrases = [
	"produk", "gambar produk", "foto produk",
	"gambar galeri", "foto galeri",
	"gambar andalan", "gambar unggulan", "thumbnail",
	"gambar hero", "banner", "gambar banner",
	"gambar utama", "foto utama",
	"latar belakang", "latar", "gambar latar", "gambar latar belakang", "foto latar belakang", "gambar background",
	"header", "tajuk", "gambar header", "gambar tajuk",
	"gambar", "ilustrasi", "gambar ilustrasi", "foto ilustrasi", "foto", "potret",
	"tangkapan layar", "cuplikan layar", "ss",
	"tanpa judul", "tanpa nama", "tidak berjudul", "unduhan", "berkas", "file",
	"teks alternatif", "teks alt", "alt teks", "atribut alt", "tag alt", "alt",
	"deskripsi gambar", "keterangan gambar", "deskripsi foto", "keterangan foto", "deskripsi", "keterangan",
];
// "gbr." (as in "gbr. 1"). The dot is optional: the research removes it when no number follows.
const abbreviation = "gbr\\.?";

/**
 * The pattern the `nonDescriptiveAltText` research tests Indonesian alt texts against.
 */
export default new RegExp( `^(?:${ createAlternation( phrases ) }|${ abbreviation })$`, "iu" );
