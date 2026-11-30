# VRSTK website — deployment

## GitHub Pages
1. Open https://github.com/vrstk/vrstk/settings/pages.
2. Select Deploy from a branch, main, /docs, Save.
3. Wait for the deployment to finish and open the URL reported by GitHub (normally https://vrstk.github.io/vrstk/).
4. Verify themes, languages, category filters, release lookup, links and mobile layout.

## Custom domain vrstk.ru
Check the existing DNS and hosting before modifying records. Set the custom domain in Pages settings only when ready to migrate. Follow GitHub's official DNS instructions: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site. Do not remove unrelated email records. Enable HTTPS after domain verification. The existing website is not automatically replaced by this repository.

## Implementation
Static HTML/CSS/JavaScript. Public GitHub API latest stable release endpoint, no tokens; rate limits and connection errors are handled. APK links are restricted to official assets of each public repository. Google Fonts serves Fira Sans and Fira Code; system fallback if unavailable. No analytics, login or backend.
