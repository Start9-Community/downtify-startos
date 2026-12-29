import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.16.1:3',
  releaseNotes: {
    en_US:
      'First release in the Start9 Community Registry, with Downtify 3.16.1. If the shared volume chosen for music cannot be used, the Music Folder health check now says why. [Full Downtify release notes](https://github.com/henriquesebastiao/downtify/releases/tag/3.16.1)',
    es_ES:
      'Primera versión en el registro comunitario de Start9, con Downtify 3.16.1. Si no se puede usar el volumen compartido elegido para la música, la comprobación de estado Carpeta de música indica ahora el motivo. [Notas de la versión de Downtify](https://github.com/henriquesebastiao/downtify/releases/tag/3.16.1)',
    de_DE:
      'Erste Version in der Community-Registry von Start9, mit Downtify 3.16.1. Kann das für Musik gewählte freigegebene Volume nicht verwendet werden, nennt die Zustandsprüfung „Musikordner“ jetzt den Grund. [Versionshinweise zu Downtify](https://github.com/henriquesebastiao/downtify/releases/tag/3.16.1)',
    pl_PL:
      'Pierwsze wydanie w społecznościowym rejestrze Start9, z Downtify 3.16.1. Jeśli nie można użyć woluminu współdzielonego wybranego na muzykę, kontrola stanu Folder z muzyką podaje teraz przyczynę. [Informacje o wydaniu Downtify](https://github.com/henriquesebastiao/downtify/releases/tag/3.16.1)',
    fr_FR:
      'Première version dans le registre communautaire de Start9, avec Downtify 3.16.1. Si le volume partagé choisi pour la musique ne peut pas être utilisé, le contrôle d’état Dossier de musique indique désormais pourquoi. [Notes de version de Downtify](https://github.com/henriquesebastiao/downtify/releases/tag/3.16.1)',
  },
  migrations: {
    up: async () => {},
    down: IMPOSSIBLE,
  },
})
