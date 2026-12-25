# Overview of the SEO assessments scoring criteria
## How are individual and overall traffic lights assigned?
| Individual score	                            | Rating	                       |
|----------------------------------------------|-------------------------------|
| <0		                                         | Very bad (red traffic light)  |
| 0 (if it is not explicitly set as a score)		 | Feedback (gray traffic light) |
| ≤4		                                         | Bad (red traffic light)       |
| 5-7		                                        | OK (orange traffic light)     |
| 8-9		                                        | Good (green traffic light)    |

## How is the overall score calculated?

* Overall score<sup>1</sup> = ( sum of individual scores from each assessment ) / ( number of individual scores * 9 ) * 100
* Round this number
* Example with three individual scores of 3, 6, and 9:

( 3 + 6 + 9 ) / ( 3 * 9 ) * 100 = **66.67** ---> rounded to **67**

<sup>1</sup>The logic behind the formula is as follows:
* The overall score is the mean of individual scores adjusted to fit a 0-100 scale.
* Multiplying the result by 100 is necessary to fit a 0-100 instead of a 0-10 scale.
* Dividing the sum of individual scores by the number of scores * 9 (rather than simply by the number of scores) is necessary because the maximum score an individual assessment can have is 9.
Thus, this calculation make the overall score work on a 0-100/0-10 scale rather than a 0-90/0-9 scale.
* For reference in the code, see [this file](https://github.com/Yoast/wordpress-seo/blob/ef27594180f1477166b5c0cd29d606e9d82ed8fe/packages/yoastseo/src/scoring/assessor.js#L228)

## Keyphrase-based SEO assessments scoring criteria

Some of the SEO assessments are language-independent (e.g. keyphrase in introduction, keyphrase density), but others are language-specific (e.g. keyphrase length, text length).

### 1) Keyphrase in introduction
**What it does**: Checks whether words from the keyphrase can be found in the first paragraph of the text.

**Uses synonyms**: yes

**When it applies**: Always.

**Name in code**: IntroductionKeywordAssessment

**Title URL**: [https://yoa.st/33e](https://yoast.com/focus-keyphrase-in-introduction/#utm_source=yoast-seo&utm_medium=software&utm_term=introduction-has-keyword-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/33f](https://yoast.com/focus-keyphrase-in-introduction/#utm_source=yoast-seo&utm_medium=software&utm_term=introduction-has-keyword-cta&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	 | Score	 | Criterion                                                                                              | Feedback                                                                                                                                            |
|-------------------|--------|--------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| Red   	           | 3	     | There is no keyphrase and/or content	                                                                  | **Keyphrase in introduction**: **Please add both a keyphrase and an introduction containing the keyphrase**.                                        |
| Red   	           | 3	     | Not all content words are found in the first paragraph	                                                | **Keyphrase in introduction**: Your keyphrase or its synonyms do not appear in the first paragraph. **Make sure the topic is clear immediately**.   |
| Orange   	        | 6	     | All content words are found in the first paragraph, but not in the same sentence	                      | **Keyphrase in introduction**: Your keyphrase or its synonyms appear in the first paragraph of the copy, but not within one sentence. **Fix that**! |
| Green   	         | 9	     | All content words from the keyphrase or synonym phrase are within one sentence in the first paragraph	 | **Keyphrase in introduction**: Well done!                                                                                                           |

### 2) Keyphrase length
**What it does**: Checks whether the number of (content) words in the keyphrase is within the recommended limit. For languages with function word support only content words are considered. For languages without function word support all words are considered.

**Uses synonyms**: no

**When it applies**: Always.

**Name in code**: KeyphraseLengthAssessment

**Title URL**: [https://yoa.st/33i](https://yoast.com/why-keyphrase-length-matters/#utm_source=yoast-seo&utm_medium=software&utm_term=keyphrase-length-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/33j](https://yoast.com/why-keyphrase-length-matters/#utm_source=yoast-seo&utm_medium=software&utm_term=keyphrase-length-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	 | Score	 | Criterion                                                                                                          | Feedback                                                                                                                                                                      |
|-------------------|--------|--------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Red   	           | -999	  | No focus keyphrase set		                                                                                           | **Keyphrase length**: No focus keyphrase was set for this page. **Set a focus keyphrase in order to calculate your SEO score**.                                               |
| Red   	           | 3		    | Keyphrase length > 8 words (> 9 for languages without function words support)	          | **Keyphrase length**: The keyphrase contains X (content) words/characters. That's way more than the recommended maximum of X (content) words/characters. **Make it shorter!** |
| Orange   	        | 6	     | Keyphrase length between 5-8 words (7-9 for languages without function words support)		 | **Keyphrase length**: The keyphrase contains X (content) words/characters. That's more than the recommended maximum of X (content) words/characters. **Make it shorter!**     |
| Green   	         | 9	     | Keyphrase length between 1-4 words (1-6 for languages without function words support)		 | **Keyphrase length**: Good job!                                                                                                                                               |

### 3) Keyphrase density
**What it does**: Checks whether the (content) words from the keyphrase are used in the text and whether they are used often enough (but not too often). For a match to be found, all content words should occur in one sentence. Multiple occurrences of all content words within one sentence are considered multiple matches.

**Uses synonyms**: no

**When it applies**: Always.

**Name in code**: KeywordDensityAssessment

**Title URL**: [https://yoa.st/33v](https://yoast.com/what-is-keyphrase-density-and-why-is-it-important/#utm_source=yoast-seo&utm_medium=software&utm_term=keyworddensity-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/33w](https://yoast.com/what-is-keyphrase-density-and-why-is-it-important/#utm_source=yoast-seo&utm_medium=software&utm_term=keyworddensity-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	    | Score	 | Criterion                                              | Feedback                                                                                                                                                           |
|----------------------|--------|--------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Red	                 | -50	   | No keyphrase and/or content		                          | **Keyphrase density**: **Please add both a keyphrase and some text containing the keyphrase.**                                                                     |
| Red	                 | 4	     | Keyphrase not found in content		                       | **Keyphrase density**: The keyphrase was found 0 times. That's less than the recommended minimum of X times for a text of this length. **Focus on your keyphrase!** |
| **Texts 100+ words** |
| Red	                 | -50	   | kd > 4		                                               | **Keyphrase density**: The keyphrase was found X times. That's way more than the recommended maximum of X times for a text of this length. **Don't overoptimize!** |
| Red	                 | -10	   | 3 < kd ≤ 4 (3.5 < kd ≤ 4 for multiple word forms)		    | **Keyphrase density**: The keyphrase was found X times. That's more than the recommended maximum of X times for a text of this length. **Don't overoptimize!**     |
| Red	                 | 4	     | 0 < kd < 0.5		                                         | **Keyphrase density**: The keyphrase was found X times. That's less than the recommended minimum of X times for a text of this length. **Focus on your keyphrase!** |
| Green	               | 9	     | 0.5 ≤ kd ≤ 3 (0.5 ≤ kd ≤ 3.5 for multiple word forms)	 | **Keyphrase density**: The keyphrase was found X times. This is great!                                                                                             |
| **Texts 51-99 words** |
| Red	                 | -50	   | Keyphrase found 4+ times		                             | **Keyphrase density**: The keyphrase was found X times. That's way more than the recommended maximum of X times for a text of this length. **Don't overoptimize!** |
| Red	                 | -10	   | Keyphrase found 3 times	                               | **Keyphrase density**: The keyphrase was found X times. That's more than the recommended maximum of X times for a text of this length. **Don't overoptimize!**     |
| Green	               | 9	     | Keyphrase found 1-2 times                              | **Keyphrase density**: The keyphrase was found X times. This is great!                                                                                             |
| **Texts <51 words**  |
| Red	                 | -50	   | Keyphrase found 3+ times		                             | **Keyphrase density**: The keyphrase was found X times. That's way more than the recommended maximum of X times for a text of this length. **Don't overoptimize!** |
| Red	                 | -10	   | Keyphrase found 2 times	                               | **Keyphrase density**: The keyphrase was found X times. That's more than the recommended maximum of X times for a text of this length. **Don't overoptimize!**     |
| Green	               | 9	     | Keyphrase found once		                                 | **Keyphrase density**: The keyphrase was found 1 time. This is great!                                                                                              |


#### More on our minimal keyphrase usage requirements
A simple model shows that as the text length (in words) goes up, the keyphrase density assessment requires a larger number of keyphrase usages. This happens in steps, which are determined by keyphrase length (shorter step for shorter keyphrases) and which do not depend on text length. The step size for the shortest keyphrase (1 word) is 214 words.

### 4) Keyphrase in meta description
**What it does**: Checks whether all (content) words from the keyphrase are used in the meta description. A match is counted if all words from the keyphrase appear in a sentence. Multiple matches per sentence are counted multiple times.

**Uses synonyms**: yes

**When it applies**: Always.

**Name in code**: MetaDescriptionKeywordAssessment

**Title URL**: [https://yoa.st/33k](https://yoast.com/meta-descriptions/#utm_source=yoast-seo&utm_medium=software&utm_term=metadescriptionkeyword-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/33l](https://yoast.com/meta-descriptions/#utm_source=yoast-seo&utm_medium=software&utm_term=metadescriptionkeyword-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	 | Score	 | Criterion                                       | Feedback                                                                                                                                               |
|-------------------|--------|-------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------|
| Red	              | 3	     | There is no keyphrase and/or meta description		 | **Keyphrase in meta description**: **Please add both a keyphrase and a meta description containing the keyphrase.**                                    |
| Red	              | 3	     | 0 keyphrase matches		                           | **Keyphrase in meta description**: The meta description has been specified, but it does not contain the keyphrase. **Fix that!**                       |
| Red	              | 3	     | >2 found matches		                              | **Keyphrase in meta description**: The meta description contains the keyphrase __ times, which is over the advised maximum of 2 times. **Limit that!** |
| Green	            | 9	     | 1-2 sentences with a found match		              | **Keyphrase in meta description**: Keyphrase or synonym appear in the meta description. Well done!                                                     |

### 5) Keyphrase in subheadings
**What it does**: Checks whether H2 and H3 subheadings reflect the topic of the copy (based on keyphrase or synonyms). For languages with function word support, a subheading is considered to reflect the topic if at least half of words from the keyphrase are used in it. For languages without function word support, a subheading is considered to reflect the topic if all content words from the keyphrase are used in it.

**Uses synonyms**: yes

**When it applies**: Always applicable, except in taxonomies.

**Name in code**: SubHeadingsKeywordAssessment

**Title URL**: [https://yoa.st/33k](https://yoast.com/how-to-use-headings-on-your-site/#utm_source=yoast-seo&utm_medium=software&utm_term=subheadingskeyword-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/33l](https://yoast.com/how-to-use-headings-on-your-site/#utm_source=yoast-seo&utm_medium=software&utm_term=subheadingskeyword-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	 | Score	 | Criterion                                                                                                                                                                                            | Feedback                                                                                                                                          |
|-------------------|--------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| Red	              | 1	     | No focus keyphrase set an/or no content			                                                                                                                                                           | **Keyphrase in subheading**: **Please add both a keyphrase and some text to receive relevant feedback**.                                                 |
| Red	              | 2	     | A text with more than 300 words (cornerstone: 250) and no subheading is present. <br> | **Keyphrase in subheading**: You are not using any higher-level subheadings containing the keyphrase or its synonyms. **Fix that!**                                                |
| Red	              | 3	     | Less than 30% of H2/H3 headings reflect the topic		                                                                                                                                                  | **Keyphrase in subheading**: **Use more keyphrases or synonyms in your higher-level subheadings!**                                                |
| Red	              | 3	     | More than 75% of H2/H3 headings reflect the topic		                                                                                                                                                  | **Keyphrase in subheading**: More than 75% of your higher-level subheadings reflect the topic of your copy. That's too much. **Don't over-optimize!** |
| Green	            | 9	     | Between 30 and 75% of H2/H3 headings reflect the topic		                                                                                                                                             | **Keyphrase in subheading**: (X of) your higher-level subheading(s) reflects the topic of your copy. Good job!                                    |
| Green	            | 9	     | The only H2/H3 subheading used in the text reflects the topic		                                                                                                                                      | **Keyphrase in subheading**: Your higher-level subheading reflects the topic of your copy. Good job!                                              |
| Green	            | 9	     | A text with 300 (cornerstone: 250) or less words and no subheading is present. <br>	| **Keyphrase in subheading**: You are not using any higher-level subheadings containing the keyphrase or its synonyms, but your text is short enough and probably doesn't need them.                                              |

### 6) Competing links
**What it does**: Checks if there are any links in the text, which use the keyphrase or its synonym as the anchor text.

**Uses synonyms**: yes

**When it applies**: Always. Does not apply to taxonomies (in WordPress) or to collection pages and store blogs (in Shopify).

**Name in code**: TextCompetingLinksAssessment

**Title URL**: [https://yoa.st/34l](https://yoast.com/what-is-anchor-text/#utm_source=yoast-seo&utm_medium=software&utm_term=competing-links-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/34m](https://yoast.com/what-is-anchor-text/#utm_source=yoast-seo&utm_medium=software&utm_term=competing-links-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	 | Score	 | Criterion                                                 | Feedback                                                                                                            |
|-------------------|--------|-----------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------|
| Red	              | 2	     | There’s a link attached to the keyphrase or synonym		     | **Competing links**: You have a link which uses your keyphrase or synonym as its anchor text. **Fix that** |
| Green	            | 8	     | There are no links attached to the keyphrase or synonym		 | **Competing links**: There are no links which use your keyphrase or synonym as their anchor text. Nice! |

With the example keyphrase `cat and dog` the following criteria would apply to count as a competing link:

| Link text	   	    | Regarded as competing link		 | Notes                                                                                                     |
|-------------------|------------------------------|-----------------------------------------------------------------------------------------------------------|
| cat and dog		     | yes	                         | full match                                                                                                |
| cat		             | no	                          | partial match of keyphrase not regarded as competing link                                                 |
| cat and dog food	 | no 	                         | full match of keyphrase not regarded as competing link if the link text contains additional content words |

### 7) Keyphrase in SEO title
**What it does**: Checks if the keyphrase is used in the page title (when function words precede the keyphrase in the title they are filtered out when determining the position of the keyphrase in the title).

**Uses synonyms**: no

**When it applies**: Always.

**Name in code**: TitleKeywordAssessment

**Title URL**: [https://yoa.st/33g](https://yoast.com/page-titles-seo/#utm_source=yoast-seo&utm_medium=software&utm_term=title-keyword-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/33h](https://yoast.com/page-titles-seo/#utm_source=yoast-seo&utm_medium=software&utm_term=title-keyword-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	 | Score	 | Criterion                                                                                              | Feedback                                                                                                                                                                                                                                                     |
|-------------------|--------|--------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Red	              | 2	     | There is no keyphrase and/or SEO title		                                                               | **Keyphrase in SEO title**: **Please add both a keyphrase and an SEO title beginning with the keyphrase**.                                                                                                                                                   |
| Red	              | 2	     | You haven't used all the content words from your keyphrase and your keyphrase isn’t at the beginning		 | **Keyphrase in SEO title**: Not all the words from your keyphrase 'your_keyphrase_here' appear in the SEO title. **For the best SEO results write the exact match of your keyphrase in the SEO title, and put the keyphrase at the beginning of the title.** |
| Red	              | 2	     | You haven’t used your exact keyphrase, when the keyphrase is enclosed in quotation marks		             | **Keyphrase in SEO title**: Does not contain the exact match. **Try to write the exact match of your keyphrase in the SEO title and put it at the beginning of the title.**                                                                                  |
| Orange	           | 6	     | The exact match of the keyphrase doesn’t appear at the beginning of the SEO title		                    | **Keyphrase in SEO title**: The exact match of the focus keyphrase appears in the SEO title, but not at the beginning. **Move it to the beginning for the best results.**                                                                                    |
| Orange	           | 6	     | SEO title does not contain an exact match of your keyphrase		                                          | **Keyphrase in SEO title**: Does not contain the exact match. **Try to write the exact match of your keyphrase in the SEO title and put it at the beginning of the title.**                                                                                  |
| Green	            | 9	     | SEO title contains the exact match of the focus keyphrase at beginning		                               | **Keyphrase in SEO title**: The exact match of the focus keyphrase appears at the beginning of the SEO title. Good job!                                                                                                                                      |

### 8) Keyphrase in slug
**What it does**: Checks if the keyphrase is used in the slug.

**Uses synonyms**: no

**When it applies**: Always.

**Name in code**: SlugKeywordAssessment

**Title URL**: [https://yoa.st/33o](https://yoast.com/slug/#utm_source=yoast-seo&utm_medium=software&utm_term=urlkeyword-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/33p](https://yoast.com/slug/#utm_source=yoast-seo&utm_medium=software&utm_term=urlkeyword-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	              | Score	                  | Criterion                                                                                | Feedback                                                                                      |
|--------------------------------|-------------------------|------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------|
| Red		                          | 3		                     | There is no keyphrase and/or slug		                                                      | **Keyphrase in slug**: **Please add both a keyphrase and a slug containing the keyphrase**.   |
| Orange (in cornerstone: Red)		 | 6 (in cornerstone: 3)		 | Not all content words are in the slug		                                                  | **Keyphrase in slug**: (Part of) your keyphrase does not appear in the slug. **Change that!** |
| Green	                         | 9	                      | For short keyphrases (1-2 content words): All content words are in the slug			           | **Keyphrase in slug**: Great work!                                                            |
| Green	                         | 9	                      | For longer keyphrases (>2 content words): More than half content words are in the slug		 | **Keyphrase in slug**: More than half of your keyphrase appears in the slug. That's great!    |

### 9) Previously used keyphrase

**What it does**: Checks if the words from the keyphrase were previously used in a keyphrase for a different post.

**Uses synonyms**: no

**When it applies**: Always.

**Name in code**: PreviouslyUsedKeyword

**Title URL**: [https://yoa.st/33x](https://yoast.com/use-focus-keyword-once/#utm_source=yoast-seo&utm_medium=software&utm_term=previously-used-keywords-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/33y](https://yoast.com/use-focus-keyword-once/#utm_source=yoast-seo&utm_medium=software&utm_term=previously-used-keywords-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	 | Score	 | Criterion                                        | Feedback                                                                                                                                             |
|-------------------|--------|--------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| Red	              | 1	     | There is no keyphrase	                           | **Previously used keyphrase**: No focus keyphrase was set for this page. **Please add a focus keyphrase you haven't used before on other content**.	 |
| Red	              | 1	     | The keyphrase is previously used more than once	 | **Previously used keyphrase**: You've used this keyphrase X times before. **Do not use your keyphrase more than once.**	                             |
| Orange	           | 6	     | The keyphrase is previously used once	           | **Previously used keyphrase**: You've used this keyphrase once before. **Do not use your keyphrase more than once.**	                                |
| Green	            | 9	     | The keyphrase hasn't been used before	           | **Previously used keyphrase**: You've not used this keyphrase before, very good.	                                                                    |

### 10) Keyphrase distribution (only in Premium)
**What it does**: Checks how well the words from the keyphrase are distributed throughout the text. For exact implementation check out https://github.com/Yoast/YoastSEO.js/issues/1558 and https://github.com/Yoast/YoastSEO.js/issues/1868.

**Uses synonyms**: yes

**When it applies**: Always.

**Name in code**: KeyphraseDistribution

**Title URL**: [https://yoa.st/33q](https://yoast.com/keyphrase-distribution-what-it-is-and-how-to-balance-it/#utm_source=yoast-seo&utm_medium=software&utm_term=keyworddistribution-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/33u](https://yoast.com/keyphrase-distribution-what-it-is-and-how-to-balance-it/#utm_source=yoast-seo&utm_medium=software&utm_term=keyworddistribution-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	 | Score	 | Criterion                                                                           | Feedback                                                                                                                                         |
|-------------------|--------|-------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| Red	              | 1	     | Keyphrase was not set and/or keyphrase not found in the text		                      | **Keyphrase distribution**: **Please add both a keyphrase and some text containing the keyphrase or its synonyms.**                    |
| Red	              | 1	     | Texts 15 sentences or longer: The score<sup>1</sup> is >0.5	                        | **Keyphrase distribution**: Very uneven. Large parts of your text do not contain the keyphrase or its synonyms. **Distribute them more evenly.** |
| Orange	           | 6	     | Texts 15 sentences or longer: The score is between 0.3 and 0.5		                    | **Keyphrase distribution**: Uneven. Some parts of your text do not contain your keyphrase or its synonyms. **Distribute them more evenly.**	     |
| Green	            | 9	     | Texts 15 sentences or longer: The score is <0.3		                                   | **Keyphrase distribution**: Good job!                                                                                                            |
| Green	            | 9	     | Texts shorter than 15 sentences: The keyphrase is found in the text at least once		 | **Keyphrase distribution**: Good job!                                                                                                            |


<sup>1</sup> The score is calculated using the following formula:

(maximum number of consecutive sentences that don't contain the keyphrase)/(total number of sentences) * 100.

Example: 6/15*100 = 0.4

### 12) Keyphrase stuffing in alt text
**What it does**: Checks whether the alt text of the assessed images uses the topic phrase (the keyphrase or its synonyms) too often. By default, it assesses the images in the text; a platform can scope all image assessments to the item's own images by providing the Paper's `providedImages` attribute.

**Uses synonyms**: yes. The keyphrase and synonym matches in one alt text are added up, so the keyphrase once plus a synonym once counts as 2. Words that one topic phrase matched are not matched again by the next one.

**What is counted as a keyphrase match**: all (content) words of the keyphrase or of a synonym, within one sentence of the alt text. With exact matching (keyphrase in double quotes), the exact phrase.

**When it applies**: Only when a keyphrase is set and at least one assessed image overuses it. Using the keyphrase once does not prove that the alt text is good: it can still read unnaturally, which we cannot judge without the context. A missing keyphrase is not good either. So there is no green traffic light: when nothing is flagged the assessment returns a result without a score and without a text, which `Assessor.isValidResult` drops, and the assessment is not shown at all. Red criteria are checked first.

**Name in code**: KeyphraseStuffingInAltTextAssessment

**Feedback strings**: a platform can supply its own through `callbacks.getResultTexts`. It receives
`urlTitleAnchorOpeningTag`, `urlActionAnchorOpeningTag`, `overusedCount`, `twiceCount` and `exactMatchRequested`, and must
return all four of `moreThanTwice`, `multipleTimes`, `twice` and `twiceOrMore`. The returned object is used as is, so an
omitted key renders as an empty result text rather than falling back to the default.

**Title URL**: https://yoa.st/alt-text-keyphrase-stuffing (link placement is in bold in the feedback strings)

**Call to action URL**: https://yoa.st/alt-text-keyphrase-stuffing-cta (link placement is in bold in the feedback strings)

X is the number of images, not the number of keyphrase occurrences.

| Traffic light | Score | Criterion                                                                         | Feedback                                                                                                                                                       |
|---------------|-------|-----------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Red           | 3     | Images with more than 2 occurrences and images with exactly 2 on the same page    | **Keyphrase stuffing in alt text**: X of your images have alt text that uses the keyphrase or its synonym twice or more. **Do not overuse the keyphrase!**      |
| Red           | 3     | X images with more than 2 occurrences                                             | **Keyphrase stuffing in alt text**: X of your images have alt text that uses the keyphrase or its synonym more than twice. **Do not overuse the keyphrase!**    |
| Red           | 3     | X images with more than 1 occurrence, and exact matching is requested             | **Keyphrase stuffing in alt text**: X of your images have alt text that uses the keyphrase or its synonym multiple times. **Do not overuse the keyphrase!**     |
| Orange        | 6     | X images with exactly 2 occurrences                                               | **Keyphrase stuffing in alt text**: X of your images have alt text that uses the keyphrase or its synonym twice. **Do not overuse the keyphrase!**               |


## Other SEO assessments scoring criteria
### 1) Text length
**What it does**: Checks if the text is long enough.

**When it applies**: Always.

**Name in code**: TextLengthAssessment

**Title URL**: [https://yoa.st/34n](https://yoast.com/blog-post-word-count-seo/#utm_source=yoast-seo&utm_medium=software&utm_term=text-length-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/34o](https://yoast.com/blog-post-word-count-seo/#utm_source=yoast-seo&utm_medium=software&utm_term=text-length-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	 | Score	                   | Criterion                                                                                                                               | Feedback                                                                                                                                                                                                                                                                                                                  |
|-------------------|--------------------------|-----------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Red	              | -20	                     | Between 0 and 99 words (_cornerstone_: between 0 and 0)		                                                            | **Text length**: The text contains X words/characters. This is far below the recommended minimum of 300 words (cornerstone: 900 words). **Add more content.**                                                                                                        |
| Red	              | -10 (cornerstone: -20)		 | Between 100 and 199 words (cornerstone: between 0 and 299)		      | **Text length**: The text contains X words/characters. This is far below the recommended minimum of X words/characters. **Add more content.**                                                                                                                                                                             |
| Red	              | 3 (cornerstone: -20)		   | Between 200 and 249 words (cornerstone: between 300 and 399)			 | **Text length**: The text contains X words/characters. This is below the recommended minimum of X words/characters. **Add more content.**                                                                                                                                                                                 |
| Orange	           | 6	                       | Between 250 and 299 words (cornerstone: between 400 and 899)		 | **Text length**: The text contains X words/characters. This is slightly below the recommended minimum of 300 words. **Add more content.** (cornerstone: **Text length**: The text contains X words. This is below the recommended minimum of 900 words. **Add more content.**) |
| Green	            | 9	                       | More than or exactly 300 words (cornerstone: 900)		                    | **Text length**: The text contains X words/characters. Good job!                                                                                                                                                                                                                                                          |

### 2) Outbound links
**What it does**: Checks if outbound links are present and followed.

**When it applies**: Always.

**Name in code**: OutboundLinksAssessment

**Title URL**: [https://yoa.st/34f](https://yoast.com/outbound-links/#utm_source=yoast-seo&utm_medium=software&utm_term=outbound-links-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/34g](https://yoast.com/outbound-links/#utm_source=yoast-seo&utm_medium=software&utm_term=outbound-links-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light | Score | Criterion                                     | Feedback                                                                                        |
|---------------|-------|-----------------------------------------------|-------------------------------------------------------------------------------------------------|
| Red           | 3     | No links                                      | **Outbound links**: No outbound links appear in this page. **Add some!**                        |
| Orange        | 7     | All links are no-followed                     | **Outbound links**: All outbound links on this page are nofollowed. **Add some normal links.**  |
| Green         | 8     | There are both followed and no-followed links | **Outbound links**: There are both nofollowed and normal outbound links on this page. Good job! |
| Green         | 9     | All links are followed                        | **Outbound links**: Good job!                                                                   |

### 3) Internal links
**What it does**: Checks if internal links are present and followed.

**When it applies**: Always.

**Name in code**: InternalLinksAssessment

**Title URL**: [https://yoa.st/33z](https://yoast.com/internal-linking-for-seo-why-and-how/#utm_source=yoast-seo&utm_medium=software&utm_term=internal-links-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/34a](https://yoast.com/internal-linking-for-seo-why-and-how/#utm_source=yoast-seo&utm_medium=software&utm_term=internal-links-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light | Score | Criterion                                              | Feedback                                                                                                  |
|---------------|-------|--------------------------------------------------------|-----------------------------------------------------------------------------------------------------------|
| Red           | 3     | No internal links                                      | **Internal links**: No internal links appear in this page, **make sure to add some!**                     |
| Orange        | 7     | Only no-followed internal links                        | **Internal links**: The internal links in this page are all nofollowed. **Add some good internal links.** |
| Green         | 8     | There are both followed and no-followed internal links | **Internal links**: There are both nofollowed and normal internal links on this page. Good job!           |
| Green         | 9     | All internal links are followed                        | **Internal links**: You have enough internal links. Good job!                                             |

### 4) SEO Title width
**What it does**: Checks if the SEO title has a good length. Note that this assessment checks the SEO title as it appears in the snippet preview. Therefore, it also takes into account the content from replacement variables. However, we exclude the separator and the site title replacement variables from the calculation.

**When it applies**: Always.

**Name in code**: PageTitleWidthAssessment

**Title URL**: [https://yoa.st/34h](https://yoast.com/page-titles-seo/#utm_source=yoast-seo&utm_medium=software&utm_term=title-width-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/34i](https://yoast.com/page-titles-seo/#utm_source=yoast-seo&utm_medium=software&utm_term=title-width-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	 | Score	 | Criterion                                 | Feedback                                                                                      |
|-------------------|--------|-------------------------------------------|-----------------------------------------------------------------------------------------------|
| Red	              | 1	     | No SEO title		                            | **SEO title width**: Please create an SEO title.                                              |
| Red	              | 3	     | SEO title width > 600 px		                | **SEO title width**: The SEO title wider than the viewable limit. **Try to make it shorter.** |
| Green	            | 9	     | SEO title width between 1 px and 600 px		 | **SEO title width**: Good job!                                                                |

### 5) Meta description length
**What it does**: Checks if the meta description has a good length. The date (and the separator ' - ') length are also included in the calculation, if the date is shown in the Google preview.

**When it applies**: Always.

**Name in code**: MetaDescriptionLengthAssessment

**Title URL**: [https://yoa.st/34d](https://yoast.com/meta-descriptions/#utm_source=yoast-seo&utm_medium=software&utm_term=length-meta-description-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/34e](https://yoast.com/meta-descriptions/#utm_source=yoast-seo&utm_medium=software&utm_term=length-meta-description-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	            | Score	                | Criterion                                                                              | Feedback                                                                                                                                                     |
|------------------------------|-----------------------|----------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Red	                         | 1	                    | No meta description		                                                                  | **Meta description length**: No meta description has been specified. Search engines will display copy from the page instead. **Make sure to write one!**     |
| Orange (corner stone: red)		 | 6 (corner stone: 3)		 | Meta description (incl. the date)  ≤ 120 characters		       | **Meta description length**: The meta description is too short (under X characters). Up to X characters are available. **Use the space!**                    |
| Orange (corner stone: red)		 | 6 (corner stone: 3)		 | Meta description (incl. the date)  ≥ 157 characters 		     | **Meta description length**: The meta description is over X characters. **To ensure the entire description will be visible, you should reduce the length!**	 |
| Green	                       | 9	                    | Meta description (incl. the date) > 120 and < 157 characters	 | **Meta description length**: Well done!                                                                                                                      |

### 6) Single title
**What it does**: Checks if there are multiple H1 headings present in the text.

**When it applies**: Always.

**Name in code**: SingleH1Assessment

**Title URL**: [https://yoa.st/3a6](https://yoast.com/one-h1-heading-per-post/#utm_source=yoast-seo&utm_medium=software&utm_term=single-h1-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/3a7](https://yoast.com/one-h1-heading-per-post/#utm_source=yoast-seo&utm_medium=software&utm_term=single-h1-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	 | Score	 | Criterion                                          | Feedback                                                                                                                                                          |
|-------------------|--------|----------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Red	              | 1	     | There are at least two H1 headings in the text<sup>1</sup>		   | **Single title**: H1s should only be used as your main title. **Find all H1s in your text that aren't your main title and change them to a lower heading level!** |
| Green	            | 8	     | There are less than two H1 headings in the text<sup>1</sup>	 	 | **Single title**: You don't have multiple H1 headings, well done! |

<sup>1</sup> In case of the Google Docs add-on, an H1 at the top of the document is excluded from the count, since we treat it as the title.

### 7) Function words in keyphrase
**What it does**: Checks if the keyphrase consists of only function words.

**When it applies**: When the keyphrase consists of only function words (and the language has function word support).

**Name in code**: FunctionWordsInKeyphraseAssessment

**Title URL**: [https://yoa.st/functionwordskeyphrase-1](https://yoast.com/focus-keyword/#utm_source=yoast-seo&utm_medium=software&utm_term=function-words-in-keyphrase-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/functionwordskeyphrase-2](https://yoast.com/focus-keyword/#utm_source=yoast-seo&utm_medium=software&utm_term=function-words-in-keyphrase-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light   	 | Score	 | Criterion                                                 | Feedback                                                                                                                          |
|-------------------|--------|-----------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------|
| Grey	             | 0	     | There is a keyphrase consisting only of function words			 | **Function words in keyphrase**: Your keyphrase X contains function words only. **Learn more about what makes a good keyphrase.** |

### 8) Images
**What it does**: Checks the presence of images in the text.

**When it applies**: Always.

**Name in code**: ImageCountAssessment

**Feedback strings**: the strings below are the defaults. A platform can replace them by passing
`callbacks.getResultTexts` in the assessment config; see [Images on product pages](SCORING%20SEO%20PRODUCT.md#2-images).

**Title URL**: [https://yoa.st/4f4](https://yoast.com/using-images-in-your-blog-post/#utm_source=yoast-seo&utm_medium=software&utm_term=images-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/4f5](https://yoast.com/using-images-in-your-blog-post/#utm_source=yoast-seo&utm_medium=software&utm_term=images-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light | Score | Criterion                  | Feedback                                                 |
|---------------|-------|----------------------------|----------------------------------------------------------|
| Red           | 3     | No images                  | **Images**: No images appear on this page. **Add some!** |
| Green         | 9     | There are at least 1 image | **Images**: Good job!                                    |

### 9) Image alt attributes
**What it does**: Checks if all assessed images have an alt attribute. By default, it assesses the images in the text; a platform can scope all image assessments to the item's own images by providing the Paper's `providedImages` attribute.

An empty alt attribute (`alt=""`) or an alt text of only whitespace counts as missing. We cannot yet tell decorative images (where `alt=""` is correct) from meaningful ones.

**When it applies**: Always. With no images, it shows a red result next to the one from [Images](#8-images), the same as on product pages.

**Name in code**: ImageAltTagsAssessment

**Flagged items**: the result names the images without alt text in `flaggedItems`, each once, by their `id`, else their `src`. An image with neither is counted but not named.

**Feedback strings**: the strings below are the defaults. A platform can replace them through `callbacks.getResultTexts`; see [Image alt attributes on product pages](SCORING%20SEO%20PRODUCT.md#1-image-alt-attributes).

**Title URL**: https://yoa.st/33c (link placement is in bold in the feedback strings)

**Call to action URL**: https://yoa.st/33d (link placement is in bold in the feedback strings)

Shopify store posts and pages use https://yoa.st/shopify40 and https://yoa.st/shopify41 instead.

| Traffic light | Score | Criterion                                 | Feedback                                                                                                 |
|---------------|-------|-------------------------------------------|----------------------------------------------------------------------------------------------------------|
| Red           | 3     | No images                                 | **Image alt attributes**: This page does not have images with alt attributes. **Add some!**              |
| Red           | 3     | None of the images have alt attributes    | **Image alt attributes**: None of the images have alt attributes. **Add alt attributes to your images!** |
| Red           | 3     | Not all of the images have alt attributes | **Image alt attributes**: X image(s) out of Y don't have alt attributes. **Add alt attributes to your images!** |
| Green         | 9     | All of the images have alt attributes     | **Image alt attributes**: All images have alt attributes. Good job!                                      |

### 10) Alt text length
**What it does**: Checks whether the assessed images have alt text that is likely too short (10 characters or fewer; Japanese: 5) or too long (200 characters or more; Japanese: 100). By default, it assesses the images in the text; a platform can scope all image assessments to the item's own images by providing the Paper's `providedImages` attribute.

Images without alt text are not counted as too short: that case is covered by [Image alt attributes](#9-image-alt-attributes).

**When it applies**: Only when at least one assessed image has alt text that is too short or too long. There is no good range for alt text length, so there is no green traffic light: when nothing is flagged the assessment returns a result without a score and without a text, which `Assessor.isValidResult` drops, and the assessment is not shown at all.

**Name in code**: AltTextLengthAssessment

**Feedback strings**: a platform can supply its own through `callbacks.getResultTexts`. It receives
`urlTitleAnchorOpeningTag`, `urlActionAnchorOpeningTag`, `tooShortCount`, `tooLongCount`, `tooShortBoundary` and
`tooLongBoundary`, and must return all three of `tooShort`, `tooLong` and `both`. The returned object is used as is, so an omitted key
renders as an empty result text rather than falling back to the default.

Each feedback text is two separately translated sentences: the count, then the action with the character limit. For Japanese, the limits in the action sentence are 5 and 100.

**Title URL**: https://yoa.st/alt-text-length (link placement is in bold in the feedback strings)

**Call to action URL**: https://yoa.st/alt-text-length-cta (link placement is in bold in the feedback strings)

| Traffic light | Score | Criterion                                                    | Feedback                                                                                                                                                              |
|---------------|-------|--------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Orange        | 6     | X images have alt text of 10 characters or fewer             | **Alt text length**: X of your images have very short alt text. **Consider making the alt text longer than 10 characters.** |
| Orange        | 6     | X images have alt text of 200 characters or more             | **Alt text length**: X of your images have very long alt text. **Consider making the alt text shorter than 200 characters.** |
| Orange        | 6     | Both cases occur on the same page                            | **Alt text length**: X of your images have very short or very long alt text. **Consider making the alt text longer than 10 and shorter than 200 characters.** |

### 11) Duplicate alt text
**What it does**: Checks whether two or more different assessed images share the same alt text. Alt texts are compared trimmed and lowercased. By default it assesses the images in the text; a platform can scope all image assessments to the item's own images by providing the Paper's `providedImages` attribute.

Two entries count as the same image, not as a duplicate, when they have the same `id` (provided images only), or else the same `src`. An image with neither counts as a different image. On the text path, the same image in two sizes has two `src` values, so it counts as two images. Images without alt text are not counted: several decorative images with an empty alt text are correct.

X is the number of images that share their alt text with at least one other image. For example, three images with the same alt text count as 3.

**Flagged items**: the result names the flagged images in `flaggedItems`, by their `id`, else their `src`. An image with neither is counted but not named.

**When it applies**: Only when at least two different assessed images share the same alt text. There is no green traffic light: "all your images have unique alt text" would be misleading when some or all alt texts are empty. When nothing is flagged the assessment returns a result without a score and without a text, which `Assessor.isValidResult` drops, and the assessment is not shown at all.

**Name in code**: DuplicateAltTextAssessment

**Feedback strings**: a platform can supply its own through `callbacks.getResultTexts`. It receives
`urlTitleAnchorOpeningTag`, `urlActionAnchorOpeningTag` and `duplicateCount`, and must return `duplicate`. The
returned object is used as is, so an omitted key renders as an empty result text rather than falling back to the default.

**Title URL**: https://yoa.st/duplicate-alt-text (link placement is in bold in the feedback strings)

**Call to action URL**: https://yoa.st/duplicate-alt-text-cta (link placement is in bold in the feedback strings)

| Traffic light | Score | Criterion                                            | Feedback                                                                                                                 |
|---------------|-------|------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------|
| Orange        | 6     | Two or more different images share the same alt text | **Duplicate alt text**: X of your images don't have unique alt text. **Give each image its own alt text.** |

### 12) Redundant phrase in alt text
**What it does**: Checks whether the assessed images have alt text with a redundant phrase such as "Image of", "A picture showing" or "This image depicts" — usually opening the alt text, but sometimes occurring in the middle or at the end in some languages (Hungarian, Japanese, Turkish).

**When it applies**: Only when at least one assessed image has alt text with a redundant phrase.

**Name in code**: RedundantPhraseInAltTextAssessment

**Feedback strings**: a platform can supply its own through `callbacks.getResultTexts`. It receives
`urlTitleAnchorOpeningTag`, `urlActionAnchorOpeningTag` and `redundantPhraseCount`, and must return `redundantPhrase`. The returned object is used as is.

**Title URL**: https://yoa.st/redundant-phrase-in-alt-text (link placement is in bold in the feedback strings)

**Call to action URL**: https://yoa.st/redundant-phrase-in-alt-text-cta (link placement is in bold in the feedback strings)

| Traffic light | Score | Criterion                                             | Feedback                                                                                                                                                                                 |
|---------------|-------|-------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Orange        | 6     | At least 1 image has alt text with a redundant phrase | **Redundant phrase in alt text**: X of your images have alt text with a phrase like "Image of" or similar. **Remove it as screen readers already announce that it's an image. You may keep phrases that describe the type of image (e.g. “photograph”, “illustration”, “screenshot”) if the type is worth pointing out.** |

### 13) Non-descriptive alt text
**What it does**: Checks whether the assessed images have alt text that consists only of a meaningless phrase: a placeholder ("Untitled", "N/A", "Alt text"), a file name ("IMG_1234", "red-shoes.jpg", or the image's own file name), or a generic default that says nothing about the image ("Product image", "Image 1"). The whole alt text is matched: "Product image" is flagged, "Product image of a red bike on a beach" is not.

Some checks work in every language: only numbers or punctuation, a name ending in an image file extension, file names that cameras, phones or WhatsApp generate, English screenshot names ("Screenshot 2026-03-14 at 10.32.45"), and the image's own file name, also when the image is a resized, scaled or edited copy ("red-bike" for `red-bike-1024x576.jpg`). The English phrases are also checked in every other language that has a researcher of its own, without words that are ordinary words in other languages ("file", "pic", "alt", "null", "todo", "na"). Languages without a researcher of their own only get the checks above. Each language can add phrases of its own; only English has them for now.

**When it applies**: Only when at least one assessed image has non-descriptive alt text. Empty alt text is not flagged: that case is covered by the _image alt attributes_ assessment.

**Name in code**: NonDescriptiveAltTextAssessment

**Feedback strings**: a platform can supply its own through `callbacks.getResultTexts`. It receives
`urlTitleAnchorOpeningTag`, `urlActionAnchorOpeningTag` and `nonDescriptiveCount`, and must return `nonDescriptive`. The returned object is used as is.

**Title URL**: https://yoa.st/non-descriptive-alt-text (link placement is in bold in the feedback strings)

**Call to action URL**: https://yoa.st/non-descriptive-alt-text-cta (link placement is in bold in the feedback strings)

| Traffic light | Score | Criterion                                         | Feedback                                                                                                                                                              |
|---------------|-------|---------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Red           | 3     | At least 1 image has non-descriptive alt text     | **Non-descriptive alt text**: X of your images have alt text that doesn't describe the image. **Describe what the image shows, or leave the alt text empty if the image is decorative.** |

### 14) Title (only in Premium)
**What it does**: Checks for the presence of a title.

**When it applies**: Always. Does not apply to taxonomies.

**Name in code**: TextTitleAssessment

**Title URL**: [https://yoa.st/4nh](https://yoast.com/help/title-check/#utm_source=yoast-seo&utm_medium=software&utm_term=text-title-name&utm_content=content-analysis) (link placement is in bold in the feedback strings)

**Call to action URL**: [https://yoa.st/4ni](https://yoast.com/how-to-add-a-title/#utm_source=yoast-seo&utm_medium=software&utm_term=text-title-cta&utm_content=content-analysis) (link placement is in bold in the feedback strings)

| Traffic light | Score	  | Criterion          | Feedback                                                     |
|---------------|---------|--------------------|--------------------------------------------------------------|
| Red	          | -10000	 | No title		         | **Title**: Your page does not have a title yet. **Add one!** |
| Green	        | 9	      | There is a title		 | **Title**: Your page has a title. Well done!                 |
