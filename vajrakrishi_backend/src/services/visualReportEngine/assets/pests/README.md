# Pest visuals

Store reusable pest illustrations in this directory. Name each file with its
visual ID and use a lowercase PNG filename, for example:

`redgram_gram_pod_borer.png`

The first planned visual represents Gram Pod Borer / Helicoverpa on redgram
(pigeon pea) at the flower and young pod stage. Add the artwork only when it is
ready; this directory intentionally contains no image placeholder.

The report preview currently expects `advisory.pestVisualAsset` to contain a
browser-loadable image source (a URL or data URI), not a visual ID. When the
artwork is added, connect this file to that field through a browser-loadable
source. The backend does not currently serve files from this directory as
static URLs.
