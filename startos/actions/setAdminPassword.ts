import { utils } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { adminUsername, setPasswordScript } from '../utils'

export const setAdminPassword = sdk.Action.withoutInput(
  // id
  'set-admin-password',

  // metadata
  async ({ effects }) => ({
    name: i18n('Set Admin Password'),
    description: i18n(
      'Create a new random password for the Downtify account named admin and show it once. If that account was renamed or deleted, it is created again.',
    ),
    warning: (await storeJson.read((s) => s.adminPasswordSet).const(effects))
      ? i18n(
          'This replaces the admin password and signs the admin out of every browser. Downtify restarts if it is running. Paired apps stay paired.',
        )
      : null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  // the execution function
  async ({ effects }) => {
    const password = utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 22 })

    await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'downtify' },
      sdk.Mounts.of().mountVolume({
        volume: sdk.volumes.main,
        subpath: null,
        mountpoint: '/data',
        readonly: false,
      }),
      'set-admin-password',
      (sub) =>
        sub.execFail(['python', '-c', setPasswordScript], {
          env: { ADMIN_USERNAME: adminUsername, ADMIN_PASSWORD: password },
        }),
    )

    await storeJson.merge(effects, { adminPasswordSet: true })
    // A running Downtify keeps honoring signed-in sessions from memory.
    if ((await sdk.getStatus(effects).once())?.started) {
      await sdk.restart(effects)
    }

    return {
      version: '1',
      title: i18n('Admin Password Set'),
      message: i18n(
        'Sign in to Downtify with these. Save the password now: it is not shown again. To change it later, open Settings > General in Downtify.',
      ),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Username'),
            description: null,
            value: adminUsername,
            masked: false,
            copyable: true,
            qr: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Password'),
            description: null,
            value: password,
            masked: true,
            copyable: true,
            qr: false,
            launchable: false,
          },
        ],
      },
    }
  },
)
