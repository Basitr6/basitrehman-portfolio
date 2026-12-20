![Basit Rehman · Engineering portfolio](docs/cover.svg)

[![Project checks](https://github.com/Basitr6/basitrehman-portfolio/actions/workflows/project-checks.yml/badge.svg)](https://github.com/Basitr6/basitrehman-portfolio/actions/workflows/project-checks.yml) · [Portfolio](https://basitrehman.tech/) · [GitHub profile](https://github.com/Basitr6)

# Basit Rehman · Engineering portfolio

[Visit basitrehman.tech](https://basitrehman.tech/) · [GitHub profile](https://github.com/Basitr6)

My portfolio brings together network design, Python automation, processor simulation and traffic research. Visitors can filter projects and expand individual case studies.

## Preview locally

From the repository root run `python -m http.server 8000 --bind 127.0.0.1 --directory public` and open [the local preview](http://127.0.0.1:8000).

## Where to edit

| File | Purpose |
| --- | --- |
| [Homepage](public/index.html) | Page content and linked assets |
| [Styles](public/style.css) | Layout and typography |
| [Project interactions](public/portfolio.js) | Portfolio behavior |
| [Assets](public/assets) | Images, fonts and documents |

## Checks before publishing

Run `python verify_project.py` to check local homepage images, scripts and stylesheets. Then review the mobile layout, project filters, keyboard navigation and résumé download in the browser. Cloudflare Pages serves the `public` directory.
