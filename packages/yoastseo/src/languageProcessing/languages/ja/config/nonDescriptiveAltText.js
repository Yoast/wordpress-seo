/*
 * The Japanese non-descriptive alt texts: a phrase that says nothing about the image. Japanese has no articles and
 * no spaces between words, so every reviewed compound is listed. "メイン" (main) is not in the list on its own: like
 * the English "main", it only counts with a noun after it. The research normalizes the alt text to NFKC first, so
 * half-width katakana and full-width Latin letters match these forms. The English phrases are checked as well (see
 * `inOtherLanguages` in the English config).
 */
const phrases = [
	"商品", "製品", "商品画像", "商品写真", "商品イメージ", "製品画像",
	"ギャラリー画像", "ギャラリー写真",
	"アイキャッチ画像", "アイキャッチ", "サムネイル", "サムネイル画像", "サムネ",
	"ヒーロー画像", "ヒーローイメージ", "メインビジュアル", "キービジュアル", "バナー", "バナー画像",
	"メイン画像", "メイン写真", "メインイメージ", "主画像",
	"背景", "背景画像", "背景写真", "背景イメージ", "バックグラウンド画像",
	"ヘッダー", "ヘッダ", "ヘッダー画像", "ヘッダ画像",
	"画像", "イメージ", "図", "写真", "フォト", "イメージ画像", "画像イメージ",
	"スクリーンショット", "スクショ", "画面キャプチャ", "スクリーンキャプチャ", "キャプチャ", "キャプチャ画像",
	"無題", "名称未設定", "タイトルなし", "名前なし", "ダウンロード", "ファイル",
	"代替テキスト", "altテキスト", "alt属性", "オルトテキスト",
	"画像の説明", "画像説明", "写真の説明", "説明", "説明文",
];

/**
 * The pattern the `nonDescriptiveAltText` research tests Japanese alt texts against.
 */
export default new RegExp( `^(?:${ phrases.join( "|" ) })$`, "iu" );
