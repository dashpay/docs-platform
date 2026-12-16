# Release Checklist

Per-release tasks for the docs. For editing conventions, see [CLAUDE.md](CLAUDE.md).

## Branching and pull requests

- Work for an upcoming Platform release happens on branches off `develop`, and pull requests target `develop`.
- Fixes to the docs for the current release go on branches off that release's branch (for example, `5.1.0`), and pull requests target it. The release branch is later merged back into `develop`.
- The release branch, named for the docs version (for example, `5.1.0`), is split off `develop` only when the docs are ready to go live. Don't create it while the release updates are still in progress.

## DAPI endpoint review

1. Diff the platform proto between the previous release tag and the current release branch — that's the source of truth for what changed. Proto source: `https://github.com/dashpay/platform/tree/<branch>/packages/dapi-grpc/protos`.
2. For each affected endpoint, update both the detail page (`docs/reference/dapi-endpoints-*.md`) and the matching row on the overview page (`docs/reference/dapi-endpoints.md`), with the bold version annotation on the overview row.
3. Bold and italic annotations follow the major release. On a new major release, demote the previous major release's bold annotations on the overview page to italics. On a minor release, leave the current major release's bold annotations as they are and add the new ones in bold.
4. Re-run example requests against testnet and refresh response examples if necessary. Testnet state may have been wiped, so even unchanged endpoints may have stale data.
5. Keep a `## Deprecated endpoints` section (just before `## Code reference`) on each endpoint detail page. List endpoints deprecated or removed in this release, each with an `attention` admonition naming the release and any replacement. Drop endpoints carried over from earlier releases; the previous-version docs still cover them. When nothing was deprecated, use: "There are no recently deprecated endpoints. For older endpoints, see the [previous version of this documentation](<previous-version link>)." Use descriptive link text, not "here".

## Update "Previous version" links

Several pages (including the DAPI endpoints pages) link to the previous version of the docs. These links are not updated automatically. Search the site for "previous version" and update each link to point to the immediately preceding docs version, whether that was a major or a minor release (for example, the 5.1.0 docs link to 5.0.0).
