# Maintaining suprlab

Work in `~/Developer/suprlab`, the public Astro site at `slowphase/suprlab`. Read README.md and the relevant page, content and workflow files before editing. Keep the README and editing instructions current with changes to content structure, dependencies or publishing.

Use the pinned pnpm lockfile and the Node and pnpm versions in the README. For site changes run `pnpm install --frozen-lockfile` and `pnpm build`, then check affected pages and links locally. For documentation alone, check the named paths, commands and staged diff.

Stage only reviewed public material. Keep unpublished variants, Ghost exports, private review files, credentials and generated output outside commits. Review author metadata and use a public-safe email address. Commit verified work with a meaningful message. Check origin and the push destination before pushing to the authorised branch. After a push compare `git rev-parse HEAD` with the first field of `git ls-remote origin "refs/heads/$(git branch --show-current)"`.

Publishing is separate. Keep the existing manual Publish suprlab workflow and run it only with explicit owner approval.
