# dfwalbanians.org

DFW Albanians — a small, static, Albanian-flavoured corner of the internet. No backend, no
cookies, no analytics. A caption builder renders to a canvas at 1080×1080 and downloads locally;
the gallery copies a caption to the clipboard.

## Layout

```
public/
  index.html
  assets/
    app.js        caption renderer, download, copy buttons
    style.css
    favicon.svg   red square, black double-headed eagle
    icon-180.png  apple-touch-icon
    eagle.svg     watermark used by the canvas
    eagle-light.svg
  CNAME           dfwalbanians.org
  .nojekyll
.github/workflows/pages.yaml
```

## Local preview

```bash
python3 -m http.server 4173 --bind 0.0.0.0 --directory public
```

Open `http://localhost:4173` or `http://<lan-ip>:4173`.

## Deploy

Static site on GitHub Pages. Push to `main`; `.github/workflows/pages.yaml` uploads `public/` and
deploys it to the `github-pages` environment. Pages must be set to **GitHub Actions** as the source.

DNS at Porkbun:

| Name | Type | Content |
| --- | --- | --- |
| `@` | A | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
| `@` | AAAA | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |
| `www` | CNAME | `leutrimd1.github.io` |

Set the custom domain to `dfwalbanians.org` in the repository's Pages settings; GitHub provisions
the certificate. Enforce HTTPS once the certificate is issued.
