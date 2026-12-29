# Downtify

## Documentation

- [Downtify features](https://downtify.henriquesebastiao.com/features/) ([source](https://github.com/henriquesebastiao/downtify/tree/main/docs/features)) — one page per feature, with every setting explained
- [How Downtify works](https://downtify.henriquesebastiao.com/how-it-works/) ([source](https://github.com/henriquesebastiao/downtify/blob/main/docs/how-it-works.md)) — how a link becomes a tagged audio file
- [Troubleshooting](https://downtify.henriquesebastiao.com/troubleshooting/) ([source](https://github.com/henriquesebastiao/downtify/blob/main/docs/troubleshooting.md)) — common download problems and their fixes

## What you get on StartOS

- The Downtify web interface, where you download, organize and play music and podcasts. Phone apps and Subsonic apps connect to the same address.
- A random admin password in place of Downtify's default one.
- A choice of where music is saved: Downtify's built-in storage, or a folder on a StartOS shared volume that other services can use too.

## Getting set up

1. Run **Set Admin Password** and save the username and password it shows. **The password is shown only once.**
2. Decide where music is saved **before** you download anything, because music is not moved if you change this later:
   - To keep it in Downtify, run **Music Folder** and choose **Built-in storage**. No other service can see music kept there.
   - To let other services use your music, follow [Sharing music with other services](#sharing-music-with-other-services).
3. Start Downtify, open the **Web UI** and sign in.
4. Paste a link into the search bar, or type a song, album or artist, and choose what to download. **Queue** shows the progress.
5. To give other people their own sign-in, open **Settings → Users** in Downtify and add an account for each of them.

## Sharing music with other services

This is optional. A shared volume is storage that several StartOS services can use at once. These steps use one named `Media`.

1. In StartOS, open **System → Shared Volumes** and add a volume, or pick one you already have.
2. Give Downtify **Read/write** access to it, there or on Downtify's **Shared Volumes** tab.
3. Run **Music Folder** in Downtify. Choose **Shared volume**, pick the volume, and enter a folder such as `Music`. Downtify restarts and saves new music to `/mnt/volumes/Media/Music`.
4. Give each service that should use the music access to the same volume. **Read** is enough to play it. **Read/write** also lets the service change, move and delete it.

Some examples:

- **Jellyfin**: give it **Read** access, then add a music library that points at `/mnt/volumes/Media/Music`.
- **Navidrome**: give it **Read** access, then choose the volume and the `Music` folder in its **Select Music Sources** action.
- **Nextcloud**: give it **Read/write** access. The volume appears as a folder in Nextcloud Files, and Nextcloud's **External Storage** action sets who sees it.

Things to know:

- **Everyone shares the same files.** Any service with **Read/write** access can change or delete the music, and a song you delete in Downtify is gone for every service.
- **Downtify doesn't run without its shared volume.** If the volume is offline, or Downtify no longer has **Read/write** access to it, the **Music Folder** health check says so. Fix that, or choose another place in **Music Folder**.
- **Shared volumes are backed up separately.** A backup of Downtify leaves out music on a shared volume, so select the volume as well when you create a backup. A volume restored from a backup is a new volume: give Downtify access to it and choose it again in **Music Folder**.

### Using music you already have

- **On the same shared volume:** move it into the music folder. If it doesn't appear in Downtify's **Library**, open **Settings → Library → Fix library paths** in Downtify and select **Fix paths**.
- **In another folder of that volume:** add the folder, such as `/mnt/volumes/Media/Old Music`, under **Settings → Library → Existing music folders** and select **Sync folders**. The songs stay where they are, but Downtify can change them: it adds missing lyrics, covers and genres, and can move `.lrc` lyric files.

## Using Downtify

### Where the music comes from

**Downtify never downloads from Spotify, and needs no Spotify account.** It reads the song, album or playlist details a link points to, then finds matching audio on YouTube Music, or on YouTube when nothing there fits. Under **Settings → Audio sources** you can also turn on SoundCloud, and Soulseek through an slskd server of your own.

**Download only what you have the right to copy**, such as your own recordings, public domain music or music released under a Creative Commons license. What the law and each site's terms allow differs by country and site, and following them is up to you.

### Who Downtify contacts

Downtify connects to YouTube and the sites your links come from. For covers and lyrics it also sends the title and artist of each song you download to services such as Apple, Deezer, LRCLIB, NetEase and Kugou. You can choose the lyrics services, or turn lyrics off, under **Settings → Tags & lyrics**.

It also checks GitHub for new Downtify versions, and updates yt-dlp, the program it downloads with, by itself. You can turn off **Update yt-dlp by itself** under **Settings → Audio sources**, but YouTube downloads may then stop working until the next Downtify update.

If you publish Downtify through a tunnel to keep your home IP address private, send its outbound traffic through that tunnel too. Otherwise these sites see your home address.

### Following playlists and artists

Open **Monitor** and paste a playlist or artist link. Downtify downloads what is there now, then checks on the schedule you choose and downloads whatever is added. For an artist, that starts with their whole discography. Turn on **New releases only** to skip what is already out.

### Phone apps

There is an [Android app](https://github.com/henriquesebastiao/downtify-android) from Downtify's author and an [iPhone and iPad app](https://github.com/michaelmoskie/Downtify-IOS-Client) from a community member.

Enter the Web UI address StartOS shows, because the apps can't find Downtify by themselves. Then sign in, or open **Settings → Apps** in Downtify and select **Pair a phone**. For the `.local` address, the phone must trust your server's root certificate.

### Subsonic apps

Apps made for Subsonic servers, such as Symfonium or Feishin, can play your library too. Open **Settings → Apps → Subsonic apps** and select **Make an app password**. In the app, add a Subsonic server with the Web UI address, your Downtify username and that app password. Your normal Downtify password doesn't work there.

### Actions

- **Set Admin Password** replaces the password of the `admin` account and signs it out of every browser. Run it if you are locked out. Downtify restarts if it is running. Paired apps stay paired. If the account was renamed or deleted, it is created again.
- **Music Folder** changes where music is saved. Downtify restarts and lists only what is in the new location. **Music you already downloaded is not moved.**

## Limitations

- **Deleting a song deletes its file at once.** Downtify's music trash is not available on StartOS.
- **Single sign-on and the Deemix source are not available on StartOS.**
