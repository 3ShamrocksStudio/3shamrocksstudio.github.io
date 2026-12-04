# 3Shamrocks Studio — Website

**Live:** https://3shamrocksstudio.github.io/

House-branded studio site. Cosmic indigo sky + cream paper interior + living shamrock heart. Not a dark template.

## Brand (locked)

- Navy `#2d3f54` · Shamrock `#52cc7a` / `#7cfc90` / `#18895b` · Cream `#e8e7ea` · Indigo `#5f4fcc`
- Type: Space Grotesk × Inter
- Real logo files only (`assets/studio/3shamrocks*.png`, `3S_logo.png`). Never boxed, recoloured, or faked.
- Client brands (AposHealth, Vibrant Gastro) stay authentic.

## Structure

| Path | What |
|---|---|
| `index.html` | Cosmic intro (three heart-leaves → real 3S mark) + cream studio |
| `work.html` | Selected worlds |
| `work/shomer.html` `trashure.html` `aposhealth.html` `vibrant.html` | Case studies |
| `method.html` | 3SDS live brand switcher |
| `about.html` `contact.html` | Studio + contact |
| `css/tokens.css` `css/brands.css` | 3SDS v3.0 |

## Search and AI visibility (ops)

- `robots.txt` allows all crawlers and names the search and AI answer bots (Googlebot, Bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Google-Extended, Applebot and others). Only `/drafts/` is blocked.
- `llms.txt` (llmstxt.org) lists who Dave is, each tool with its live price, and the guides. Update it when a price or tool changes.
- `sitemap.xml`: every indexable money page and guide with `lastmod`. Pages with `noindex` (`/listd/`, `work-with-me.html`) stay out.
- IndexNow (feeds Bing, which ChatGPT search uses): key file `c539e174720ed66e45a8e66dd62c3cdd.txt` in the repo root. The key is public by design; it is also saved in J8NIX memory (tags `seo`, `indexnow`). After publishing or changing a page, POST `{host, key, keyLocation, urlList}` to `https://api.indexnow.org/indexnow`. Do not delete the key file.
- Google Search Console verification file: `google1d1ecdc4e1a5f29e.html` (do not delete).
- Curb guides (English answer pages): `/curb/european-accessibility-act/`, `/curb/ada-website-lawsuits/`, `/curb/free-accessibility-check/`, styled by `curb/guide.css`.

## Preview

```bash
python3 -m http.server 4321 --directory "/Users/davemarkovich/Desktop/3S Projects/3Shamrocks-Studio/github-io"
# http://localhost:4321
```

© 2026 3Shamrocks Studio. All rights reserved.
