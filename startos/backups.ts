import { sdk } from './sdk'

export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.ofVolumes('music', 'startos').addVolume('main', {
    backupOptions: {
      delete: true,
      exclude: [
        '/cover_cache/',
        '/cover_thumbs/',
        '/logs/',
        '/stream_cache/',
        '/transcode_cache/',
        '/video_preview_cache/',
        '/ytdlp/in-progress/',
      ],
    },
  }),
)
