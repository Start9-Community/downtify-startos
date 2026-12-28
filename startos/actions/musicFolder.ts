import { T } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { defaultSubfolder, sharedVolumePath } from '../utils'

const { InputSpec, Value, Variants } = sdk

const inputSpec = async ({ effects }: { effects: T.Effects }) => {
  const music = await storeJson.read((s) => s.music).once()
  const volumes = await sdk.getSharedVolumes(effects).once()
  const writable = volumes.filter((v) => !v.readonly)

  return InputSpec.of({
    location: Value.union({
      name: i18n('Music Location'),
      description: i18n(
        'Built-in storage belongs to Downtify, and no other service can see it. A shared volume can also be used by the other services you give access to it.',
      ),
      default: music?.volumeId ? 'shared' : 'builtin',
      variants: Variants.of({
        builtin: {
          name: i18n('Built-in storage'),
          spec: InputSpec.of({}),
        },
        shared: {
          name: i18n('Shared volume'),
          spec: InputSpec.of({
            volume: Value.dynamicSelect(async () => ({
              name: i18n('Shared Volume'),
              description: i18n(
                'Only a volume Downtify has Read/write access to can be chosen. Create volumes and give access in System > Shared Volumes.',
              ),
              default:
                writable.find((v) => v.id === music?.volumeId)?.id ?? null,
              values: Object.fromEntries(volumes.map((v) => [v.id, v.name])),
              disabled: volumes.length
                ? volumes.filter((v) => v.readonly).map((v) => v.id)
                : i18n(
                    'Downtify has no access to a shared volume yet. Give it Read/write access in System > Shared Volumes, then run this action again.',
                  ),
            })),
            subfolder: Value.text({
              name: i18n('Folder'),
              description: i18n(
                'The folder on the shared volume to save music in. It is created if needed.',
              ),
              required: true,
              default: music?.subfolder ?? defaultSubfolder,
              placeholder: defaultSubfolder,
              patterns: [
                {
                  regex: '(?!\\s*(?:/|$))(?!(?:.*/)?\\s*\\.\\.\\s*(?:/|$)).+',
                  description: i18n(
                    'Cannot start with a slash or contain a .. folder',
                  ),
                },
              ],
            }),
          }),
        },
      }),
    }),
  })
}

export const musicFolder = sdk.Action.withInput(
  // id
  'music-folder',

  // metadata
  async ({ effects }) => ({
    name: i18n('Music Folder'),
    description: i18n(
      'Choose whether music is saved in Downtify’s built-in storage or on a StartOS shared volume that other services can use too.',
    ),
    warning: i18n(
      'Music already downloaded is not moved. Downtify restarts and lists only what is in the new location.',
    ),
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  // form input specification
  inputSpec,

  // StartOS fills the form from the defaults in the input specification
  async () => null,

  // the execution function
  async ({ effects, input }) => {
    if (input.location.selection === 'builtin') {
      await storeJson.merge(effects, { music: { volumeId: null } })
      return null
    }

    const { volume: id, subfolder: folder } = input.location.value
    const subfolder = folder.trim().replace(/\/+$/, '')
    const volume = (await sdk.getSharedVolumes(effects).once()).find(
      (v) => v.id === id,
    )
    if (!volume || volume.readonly) {
      throw new Error(
        i18n(
          'Downtify needs Read/write access to that shared volume. Change its access in System > Shared Volumes, then run this action again.',
        ),
      )
    }
    await storeJson.merge(effects, { music: { volumeId: id, subfolder } })

    return {
      version: '1',
      title: i18n('Music Folder Saved'),
      message: i18n(
        'New music is saved to the folder below. To play it in another service, such as Jellyfin or Navidrome, give that service access to the same shared volume.',
      ),
      result: {
        type: 'single',
        value: `${sharedVolumePath(volume.name)}/${subfolder}`,
        masked: false,
        copyable: true,
        qr: false,
        launchable: false,
      },
    }
  },
)
