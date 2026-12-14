# Website release synchronization

The public site is built from `docs/`. The release metadata is refreshed during deployment, not in the visitor's browser.

## One-time setup

1. Merge this change into `main`.
2. In repository Settings → Pages → Build and deployment → Source, select **GitHub Actions** (not Deploy from a branch).
3. Open Actions → Balmy website — release sync → Run workflow, choose main, and run it.
4. Check the build and deploy jobs, then open the live Russian and English download pages.

GitHub Pages does not rebuild branch-published sites from commits made using GITHUB_TOKEN. This workflow instead uploads the complete static build and deploys directly. It does not modify release binaries, tags, or the private application repository.

## Automatic operation

- Release publishing, editing or deletion requests a build from main.
- Main-branch changes and the six-hour schedule also build the latest stable release.
- The script requires the four expected uploaded assets and their SHA-256 digests, updates both languages, the download dialog, the links, and SoftwareApplication structured data.
- Invalid or incomplete metadata fails the build before deployment. The last deployed website stays available.
- No PAT, separate server, paid hosting, or browser request to the GitHub API is necessary. A public release has to be marked latest and contain the four agreed filenames.
- Pull requests run validations but cannot deploy. A failed release-triggered dispatch can be retried manually from main; the schedule is a fallback.
- The deployment artifact contains only the generated website, never application source.
- The static `docs/` files remain the fallback/template; current release metadata is in the deployed artifact.

## Rollback

Switch Settings → Pages back to Deploy from a branch, main, /docs to restore the branch-published template, or revert this change and rerun deployment of the desired revision. Do not delete the live site.

## Release security and technical SEO checks

The release-integrity workflow downloads all four published assets, checks byte count and SHA-256 against GitHub release metadata, validates ZIP paths and CRC, and checks the PE machine field of the portable Balmy.exe. Installer stub architecture is informational only; it does not prove the payload architecture. The audit never executes a binary and is not a malware scan or publisher signature verification. CI downloads can increase the GitHub asset download counters.

The Pages build validates all 12 canonical URLs, reciprocal language links, sitemap entries, unique titles/descriptions and application metadata. Language URLs remain stable rather than automatically redirecting on browser language. These checks do not prove search indexing or ranking.

The audited v1.0.0 SHA-256 values are pinned in release-policy.json because that release predates immutability. Future versions must have GitHub's immutable flag before the website is updated. Publish future releases from drafts with all four files attached. The malware-scan workflow updates ClamAV definitions and scans the public packages without running executables; failures or scanner limits are not treated as clean results. A clean static scan is not a guarantee of safety or a substitute for Authenticode.

## Daily project monitoring

The project monitor runs daily, records public release download counters by version/package, stars, forks and watchers, checks all 12 live pages, the domain root robots.txt, sitemap and live release metadata, and lists the latest completed main-branch security/deployment workflows. JSON snapshots are retained as Actions artifacts for 90 days; the job summary is human-readable. It does not download the packages, add tracking scripts, collect personal information, or measure unique visitors or installs. Other CI checks may increase the raw download counters. A failing monitor signals a problem; it does not change the live site or release.
