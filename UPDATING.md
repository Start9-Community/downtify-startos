# Updating the upstream version

Downtify runs the published upstream image `ghcr.io/henriquesebastiao/downtify`, pinned by tag and digest.

## Determining the upstream version

The pin is `images.downtify.source.dockerTag` in `startos/manifest/index.ts`. The latest release is:

```bash
gh release view -R henriquesebastiao/downtify --json tagName -q .tagName
```

## Applying the bump

Set `dockerTag` to `ghcr.io/henriquesebastiao/downtify:<version>@sha256:<digest>`. The release tag has no
leading `v`, and the digest is the multi-arch index's:

```bash
docker buildx imagetools inspect ghcr.io/henriquesebastiao/downtify:<version> --format '{{.Manifest.Digest}}'
```

Then compare these against the previous tag, and adjust the package where they moved:

- `docs/getting-started/environment-variables.md`: the variables set in `startos/main.ts`.
- `downtify/web/app.py` (`open_auth_store`) and `downtify/auth/users.py`: used by the scripts in `startos/utils.ts`.
- The cache folders under `/data` that `startos/backups.ts` leaves out.
