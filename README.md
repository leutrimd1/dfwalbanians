# dfwalbanians.org

DFW Albanians — a community group site for Albanians in Dallas–Fort Worth. Static, no backend,
no cookies, no analytics. This is the informal v0.1; a more formal organization site will replace
it later. The copy is deliberately light, but the structure (who we are, what we do, events,
newcomer FAQ, contact) is ready to grow.

## Layout

```
public/
  index.html
  assets/
    style.css
    favicon.svg     red rounded square with the double-headed eagle
    icon-180.png    apple-touch-icon
  CNAME
  .nojekyll
  robots.txt
.github/workflows/pages.yaml
```

The eagle is the public-domain Albanian flag emblem (mirrored half-paths), recoloured for the site.

## Local preview

```bash
python3 -m http.server 4173 --bind 0.0.0.0 --directory public
```

Open `http://localhost:4173` or `http://<lan-ip>:4173`.

## Deploy

Static site on GitHub Pages. Push to `main`; `.github/workflows/pages.yaml` uploads `public/` and
deploys it to the `github-pages` environment. Pages is set to **GitHub Actions** as the source.

DNS at Porkbun:

| Name | Type | Content |
| --- | --- | --- |
| `@` | A | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
| `@` | AAAA | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |
| `www` | CNAME | `leutrimd1.github.io` |

Custom domain: `dfwalbanians.org`, certificate issued by GitHub Pages, HTTPS enforced.

## Open placeholders

- `hello@dfwalbanians.org` is shown as the contact address; the mailbox is not set up yet.
- Event dates are samples until the calendar is final.
