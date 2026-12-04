# Review the VoxelBox site locally

Open this folder or extract the `voxelbox-pr-preview` artifact from the PR’s **PR preview** check. From the extracted folder, run the preview on Python 3.9 or later.

```sh
python tools/preview.py
```

Open [the local preview](http://127.0.0.1:4173/). The server listens on loopback, resolves clean paths, and keeps the known redirects. Missing files show the site's recovery page with HTTP 404.

Read-only portfolio, game, and service feeds can load from the public endpoints. Test contact, signup, and application submissions are confined to the local preview, and preview mode disables live push subscriptions.

## Check structured enquiries

Run this browser check from a source checkout that includes both the Timing
repair and the structured intake fields. To review the drafts together, use a
disposable clone and apply [PR #10](https://github.com/voxel-box/voxelbox.github.io/pull/10)
on the tested [PR #8 release revision](https://github.com/voxel-box/voxelbox.github.io/pull/8):

```sh
git fetch origin
git switch --detach 2b04eff8b3586279766698e768cbaea780907a97
git cherry-pick --no-commit d73f53a5a3a3a2e194dc7bef9108f7cabe437c93..origin/codex/contact-intake-classification
```

Start the loopback preview from that checkout:

```sh
python tools/preview.py --exercise-forms
```

In another terminal in the same checkout, use Playwright CLI with Chrome
installed:

```sh
npx --yes --package @playwright/cli@0.1.25 playwright-cli -s=structured-intake open about:blank --browser=chrome
npx --yes --package @playwright/cli@0.1.25 playwright-cli -s=structured-intake run-code --filename tools/check-structured-intake.js
npx --yes --package @playwright/cli@0.1.25 playwright-cli -s=structured-intake close
```

Add `--mobile` to the `open` command to repeat the same cases with touch
emulation. The check exercises Business Launch with **As soon as practical**,
the direct automation link with selected fields, and an automation enquiry
with blank optional fields. It also checks that a multibyte brief at the
receiver's 10,000-byte limit still sends in one request with its original
message. A separate emoji fixture checks the 4,000 Unicode code point limit
including the selected options. The form retains an overlong draft, then sends
the full message after it is shortened to the limit. The check blocks requests
outside loopback and intercepts each lead POST inside the browser using a
fixture address under `example.invalid`.
