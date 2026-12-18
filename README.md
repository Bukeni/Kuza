# Kuza Kreative Website

A standalone, multi-page website for Kuza Kreative. All site pages, styles, and interactions live in this folder.

## Run locally

From the workspace root:

```sh
python3 -m http.server 4174 --directory Kuza
```

Open <http://localhost:4174>.

## Pages

- `index.html` — Home
- `services.html` — Social media management and filming
- `work.html` — Diani Marine Diving Bases client spotlight
- `about.html` — Directors Abdullatif and Gatwiri
- `contact.html` — Contact details and email-preparing enquiry form

Place the Kuza logo at `logo.png` in this folder. The Diani Marine client mark is included locally as `diani-marine-logo.svg`. The animated character is rendered with Three.js from jsDelivr; Three.js and the homepage photography/fonts require an internet connection. The pages display text-based logo fallbacks if image assets are unavailable.

## Publish with GitHub Pages

The workflow in `.github/workflows/deploy.yml` deploys this folder as a static GitHub Pages site whenever `main` is updated. Create a GitHub repository with the **contents of this folder at its root**, push the `main` branch, then set the repository's Pages source to **GitHub Actions** under Settings → Pages. The workflow publishes the site and reports its URL in the Actions run.

This workspace is not connected to a GitHub remote, and GitHub CLI authentication is unavailable here, so the repository cannot be pushed or published from this session. The published site will include the directors’ contact details and will be publicly viewable.
