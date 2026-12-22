/*
 * The Japanese non-descriptive alt texts: a phrase that says nothing about the image. Japanese has no articles and
 * no spaces between words, so every reviewed compound is listed. "メイン" (main) is not in the list on its own: like
 * the English "main", it only counts with a noun after it. The research normalizes the alt text to NFKC first, so
 * half-width katakana and full-width Latin letters match these forms. The English phrases are checked as well (see
 * `inOtherLanguages` in the English config).
 *
 * The screenshot names that macOS and Windows generate in Japanese ("スクリーンショット 2026-03-14 10.32.45",
 * "スクリーンショット 2026-03-14 103245") are checked here, not with the English names in the research: they are
 * only expected on a Japanese site.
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

// The date and time after a screenshot name, as the research passes it: without the trailing number, so
// "スクリーンショット 2026-03-14 10.32.45" arrives as "スクリーンショット 2026-03-14 10.32.". Only digits and
// separators are allowed, so a description after the number ("スクリーンショット 2 設定画面") is not matched.
const screenshotName = "スクリーンショット[\\s_(-]*\\p{N}[\\p{N}\\s.:_-]*";

/**
 * The pattern the `nonDescriptiveAltText` research tests Japanese alt texts against.
 */
export default new RegExp( `^(?:${ phrases.join( "|" ) }|${ screenshotName })$`, "iu" );
