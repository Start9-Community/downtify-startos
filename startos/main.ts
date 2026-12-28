import { posix } from 'path'
import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  builtinMusicPath,
  closeDefaultLoginScript,
  sharedVolumePath,
  uiPort,
} from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting Downtify'))

  const music = await storeJson.read((s) => s.music).const(effects)
  const folderCheck = { display: i18n('Music Folder'), gracePeriod: 0 }

  let mounts = sdk.Mounts.of()
    .mountVolume({
      volume: sdk.volumes.main,
      subpath: null,
      mountpoint: '/data',
      readonly: false,
    })
    .mountVolume({
      volume: sdk.volumes.music,
      subpath: null,
      mountpoint: builtinMusicPath,
      readonly: false,
    })
  let sharedFolder: string | null = null

  if (music?.volumeId) {
    const volume = (await sdk.getSharedVolumes(effects).const()).find(
      (v) => v.id === music.volumeId,
    )
    const notRunning = (message: string) =>
      sdk.Daemons.of(effects).addHealthCheck('music-folder', {
        ready: {
          ...folderCheck,
          trigger: sdk.trigger.onceTrigger,
          fn: () => ({ result: 'failure', message }),
        },
        requires: [],
      })
    if (!volume) {
      return notRunning(
        i18n(
          'Downtify is not running because it no longer has access to the shared volume chosen for music. Give it Read/write access again, or run Music Folder to choose another place.',
        ),
      )
    }
    if (volume.readonly) {
      return notRunning(
        i18n(
          'Downtify is not running because it can only read the shared volume "${name}". Give it Read/write access, or run Music Folder to choose another place.',
          { name: volume.name },
        ),
      )
    }
    if (volume.availability === 'unavailable') {
      return notRunning(
        i18n(
          'Downtify is not running because the shared volume "${name}" is not available. Check that its drive or network share is connected.',
          { name: volume.name },
        ),
      )
    }
    const mountpoint = sharedVolumePath(volume.name)
    mounts = mounts.mountSharedVolume({
      id: volume.id,
      mountpoint,
      subpath: null,
      readonly: false,
    })
    sharedFolder = posix.join(mountpoint, music.subfolder)
  }

  const subcontainer = sdk.SubContainer.of(
    effects,
    { imageId: 'downtify' },
    mounts,
    'downtify-sub',
  )

  return sdk.Daemons.of(effects)
    .addHealthCheck('music-folder', () =>
      sharedFolder
        ? {
            ready: {
              ...folderCheck,
              trigger: sdk.trigger.statusTrigger(30_000, {
                starting: 0,
                success: Infinity,
              }),
              fn: async (abort) => {
                try {
                  await subcontainer.execFail(
                    [
                      'sh',
                      '-c',
                      'umask 0000 && mkdir -p "$1" && probe=$(mktemp "$1/.downtify-XXXXXX") && rm "$probe"',
                      'sh',
                      sharedFolder,
                    ],
                    { abort },
                  )
                  return {
                    result: 'success',
                    message: i18n('Music is saved to ${path}', {
                      path: sharedFolder,
                    }),
                  }
                } catch (e) {
                  abort.throwIfAborted()
                  console.error(e)
                  return {
                    result: 'failure',
                    message: i18n(
                      'Downtify cannot save music to ${path}. Check that the shared volume is connected and that the folder can be written to.',
                      { path: sharedFolder },
                    ),
                  }
                }
              },
            },
            requires: [],
          }
        : null,
    )
    .addOneshot('close-default-login', {
      subcontainer,
      exec: { command: ['python', '-c', closeDefaultLoginScript] },
      requires: sharedFolder ? ['music-folder'] : [],
    })
    .addDaemon('primary', {
      subcontainer,
      exec: {
        // The umask lets services running as another user manage the music on a shared volume.
        command: ['sh', '-c', 'umask 0000 && exec ./entrypoint.sh'],
        env: {
          DOWNLOAD_DIR: sharedFolder ?? builtinMusicPath,
          DOWNTIFY_PORT: String(uiPort),
          DOWNTIFY_TRUSTED_PROXIES: await sdk.getOsIp(effects),
          DOWNTIFY_DISCOVERY: 'false',
        },
      },
      ready: {
        display: i18n('Web Interface'),
        gracePeriod: 60_000,
        fn: (signal) =>
          sdk.healthCheck.checkWebUrl(
            effects,
            `http://localhost:${uiPort}/api/health`,
            {
              accept: (r) => r.ok,
              signal,
              successMessage: i18n('The web interface is ready'),
              errorMessage: i18n('The web interface is not ready'),
            },
          ),
      },
      requires: ['close-default-login'],
    })
})
