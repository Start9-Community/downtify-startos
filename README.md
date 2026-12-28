<p align="center">
  <img src="icon.svg" alt="Downtify Logo" width="21%">
</p>

# Downtify on StartOS

> Everything not listed in this document should behave the same as upstream
> Downtify. If a feature, setting, or behavior is not mentioned here,
> the upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

[Downtify](https://github.com/henriquesebastiao/downtify) is a self-hosted music and podcast downloader with a built-in player. It reads what a Spotify, YouTube Music, Deezer or SoundCloud link points to, gets matching audio from YouTube Music or YouTube, and saves tagged files to a library. This package adds a generated admin password and a choice of where music is stored: on a volume of its own, or on a StartOS shared volume other services can use too.

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

The package runs the upstream multi-architecture image, pinned by digest. At each start it changes one thing in the running copy: an account Downtify creates by itself gets a random password instead of upstream's published default.

| Property      | Value                                                                                 |
| ------------- | ------------------------------------------------------------------------------------- |
| Image         | `ghcr.io/henriquesebastiao/downtify`                                                  |
| Architectures | x86_64, aarch64                                                                       |
| Command       | The image's `entrypoint.sh`, started with `umask 0000` and without the image's `tini` |

| Subcontainer         | Purpose                                                                              |
| -------------------- | ------------------------------------------------------------------------------------ |
| `downtify-sub`       | The service, and the `close-default-login` oneshot before it. The one to `attach` to |
| `set-admin-password` | Temporary, only while that action runs                                               |

**Downtify updates its own yt-dlp.** Once a day, and sooner when YouTube downloads keep failing, it can download a newer yt-dlp from PyPI into `/data/yt-dlp`, check it against PyPI's checksum, test it, and restart itself inside the container to use it. A repair can also fetch a nightly yt-dlp and a newer Deno (`/data/deno`). This is upstream's default and is switched off in Downtify, on the yt-dlp card under **Settings → Audio sources**. So the yt-dlp in use can be newer than the image's.

## Volume and Data Layout

Downtify's data and its built-in music folder are separate volumes, and the package's own state is on a third that Downtify never sees.

| Volume    | Mount point  | Contents                                                              |
| --------- | ------------ | --------------------------------------------------------------------- |
| `main`    | `/data`      | SQLite databases, settings, uploaded YouTube cookies, caches and logs |
| `music`   | `/downloads` | Built-in music folder, used until a shared volume is chosen           |
| `startos` | Not mounted  | `store.json`                                                          |

With a shared volume chosen, the whole volume is mounted read/write at `/mnt/volumes/<volume name>`, and downloads go to the chosen folder inside it. Other shared volumes granted to Downtify are not mounted. Renaming the volume in StartOS changes that path and restarts Downtify.

Files are created readable and writable by everyone (`umask 0000`), because the other services on a shared volume can run as a different user.

## File Models

The package keeps one file, `store.json` on the `startos` volume. It writes none of Downtify's own files; what it controls there it passes as environment variables on every start.

| Key                | Origin                                    | Used for                                                                                     |
| ------------------ | ----------------------------------------- | -------------------------------------------------------------------------------------------- |
| `music.volumeId`   | `null`, then the **Music Folder** action  | The id of the shared volume music is saved on; `null` is built-in storage                    |
| `music.subfolder`  | `Music`, then the **Music Folder** action | The folder on that volume                                                                    |
| `adminPasswordSet` | `false`, then **Set Admin Password**      | Whether to raise the first-run task and warn before replacing the password. Not the password |

Defaults are filled in on every init without replacing saved values. A hand edit survives, an invalid value falls back to its default, and changing a `music` key restarts Downtify.

| Variable                   | Value                       | Effect                                                                                                             |
| -------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `DOWNLOAD_DIR`             | The chosen music folder     | Where downloads are saved                                                                                          |
| `DOWNTIFY_PORT`            | The interface's port        | Locks the port field in Downtify's settings                                                                        |
| `DOWNTIFY_TRUSTED_PROXIES` | The StartOS proxy's address | Failed sign-ins are limited per client rather than for everyone at once, and session cookies are secure over HTTPS |
| `DOWNTIFY_DISCOVERY`       | `false`                     | No local-network announcement, which cannot leave the container network                                            |

## Dependencies

None. Media servers and file managers reach the music through a shared volume, which is not a dependency.

## Network Access and Interfaces

Downtify serves one interface, and makes its own outbound requests.

| Interface | Type | Port | Protocol | Purpose                                                                 |
| --------- | ---- | ---- | -------- | ----------------------------------------------------------------------- |
| `ui`      | ui   | 8000 | HTTP     | The web app, the API the phone apps use, and the Subsonic API (`/rest`) |

Everything needs a Downtify sign-in except the sign-in page and the endpoints that report health, name and version.

| Contacted                                               | When                                                                                         |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| YouTube and YouTube Music                               | Searching, streaming, downloading, checking followed playlists, and testing a new yt-dlp     |
| Spotify, Deezer, SoundCloud                             | Reading a link from that site. Deezer also for search, charts, artist pages and cover art    |
| Apple (iTunes), MusicBrainz, Cover Art Archive          | Cover art, genres, release details and artist pages                                          |
| LRCLIB, NetEase Cloud Music, Kugou                      | Lyrics, by title and artist, for each downloaded song. Asked in that order until one answers |
| GitHub                                                  | Every hour, to look for a new Downtify release                                               |
| PyPI                                                    | Every day, to look for a new yt-dlp                                                          |
| ListenBrainz, AcoustID, Discord, ntfy, slskd, Navidrome | Only when set up in Downtify's settings                                                      |

The browser also loads some cover images straight from Spotify, Google and Deezer. Downtify has no telemetry.

## Installation and First-Run Flow

Upstream's default sign-in, `admin` / `downtify`, is never usable.

1. Install raises the critical **Set Admin Password** task, and Downtify cannot start before it is done.
2. Install also raises the **Music Folder** task, which can be skipped to keep music in built-in storage.
3. On every start, before Downtify runs, the `close-default-login` oneshot replaces upstream's default password with a random one if an account still has it, such as after an update or a restore. Passwords set by users are left alone.
4. If the account database is ever lost, Downtify creates a new `admin` account with a random password nobody knows, also when Downtify restarts itself. Its sign-in page may still suggest upstream's default, which does not work. Run **Set Admin Password** to sign in.

## Actions

Both actions are user-facing and can run in any state.

- **Set Admin Password**
  - **When:** first install, and whenever the admin is locked out.
  - **Changes:** the `admin` account in Downtify's database. It becomes an admin again, or is created if it was renamed or deleted. An account it was renamed to stays as it is.
  - **Cost:** Downtify restarts if it is running, which stops downloads in progress. The admin is signed out of every browser; paired apps stay paired.
  - **Repeat:** safe; each run makes a new password.
  - **Outputs:** the username and password, shown once and not stored.
- **Music Folder**
  - **When:** before downloading anything, or to move to another place.
  - **Changes:** `music` in `store.json`. Music already downloaded is not moved.
  - **Cost:** Downtify restarts, which stops downloads in progress.
  - **Repeat:** safe.
  - **Outputs:** for a shared volume, the full path music is saved to.

## Tasks

The package raises two tasks on its own page.

| Action             | Severity  | Raised when                         | Cleared by         |
| ------------------ | --------- | ----------------------------------- | ------------------ |
| Set Admin Password | critical  | Any init before that action has run | Running the action |
| Music Folder       | important | Install                             | Running the action |

## Health Checks

- **Web Interface** (`primary`) requests `/api/health` and has a grace period of one minute. A failure after that means Downtify is not answering; the service log shows why.
- **Music Folder** (`music-folder`) appears only while a shared volume is chosen. Before Downtify starts, it creates the folder and writes a test file there. **Downtify does not run while this check fails**, so music never lands somewhere unexpected. The message names the cause: access removed, read-only access, volume not available, or a folder that cannot be written to. The first three clear as soon as the access or the volume is back; the last is retried every 30 seconds.

## Backups and Restore

All three volumes are copied. From `main`, the caches (`cover_cache`, `cover_thumbs`, `stream_cache`, `transcode_cache`, `video_preview_cache`), unfinished downloads and logs are left out; Downtify rebuilds them.

- Uploaded YouTube cookies and keys saved in Downtify's settings are in the backup.
- Music on a shared volume is not. StartOS backs shared volumes up as items of their own.
- After a restore the password, settings and music location are as they were. If Downtify had been uninstalled, or the server is a new one, it has no access to the shared volume until it is given again. A shared volume that was itself restored is a new volume: it has to be given to Downtify and chosen again in **Music Folder**.

## Limitations and Differences

1. The listening port cannot be changed in Downtify.
2. Phone apps cannot find Downtify by themselves on the local network; its address has to be entered.
3. Features upstream enables only through environment variables are not available: OpenID Connect sign-in, PostgreSQL, the outbound proxy, the music trash, turning accounts off, and the Deemix audio source, which needs a credentials file.

---

## Quick Reference for AI Consumers

```yaml
package_id: downtify
image: ghcr.io/henriquesebastiao/downtify
architectures: [x86_64, aarch64]
subcontainers: [downtify-sub, set-admin-password]
volumes:
  main: /data
  music: /downloads
  startos: not mounted
file_models:
  - store.json
startos_managed_env_vars:
  - DOWNLOAD_DIR
  - DOWNTIFY_PORT
  - DOWNTIFY_TRUSTED_PROXIES
  - DOWNTIFY_DISCOVERY
dependencies: none
interfaces:
  ui: { type: ui, port: 8000 }
actions:
  - set-admin-password
  - music-folder
tasks:
  - { action: set-admin-password, severity: critical }
  - { action: music-folder, severity: important }
health_checks:
  - primary
  - music-folder
```
