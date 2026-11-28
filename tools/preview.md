# Review the VoxelBox site locally

Open this folder or extract the `voxelbox-pr-preview` artifact from the PR’s **PR preview** check. From the extracted folder, run the preview on Python 3.9 or later.

```sh
python tools/preview.py
```

Open [the local preview](http://127.0.0.1:4173/). The server listens on loopback, resolves clean paths, and keeps the known redirects. Missing files show the site's recovery page with HTTP 404.

Read-only portfolio, game, and service feeds can load from the public endpoints. Test contact, signup, and application submissions are confined to the local preview, and preview mode disables live push subscriptions.
