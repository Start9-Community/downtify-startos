import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'downtify',
  title: 'Downtify',
  license: 'AGPL-3.0',
  packageRepo: 'https://github.com/Start9-Community/downtify-startos',
  upstreamRepo: 'https://github.com/henriquesebastiao/downtify',
  marketingUrl: 'https://downtify.henriquesebastiao.com/',
  donationUrl: 'https://github.com/sponsors/henriquesebastiao',
  description: { short, long },
  volumes: ['main', 'music', 'startos'],
  sharedVolumes: true,
  images: {
    downtify: {
      source: {
        dockerTag:
          'ghcr.io/henriquesebastiao/downtify:3.16.1@sha256:f8a066b392bae83aaca2e5e99e28657a905ce8f1f3c1706df0a30173cdb10d66',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
