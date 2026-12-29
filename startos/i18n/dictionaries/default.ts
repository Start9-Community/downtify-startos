export const DEFAULT_LANG = 'en_US'

const dict = {
  'Starting Downtify': 0,
  'Music Folder': 1,
  'Downtify is not running because it no longer has access to the shared volume chosen for music. Give it Read/write access again, or run Music Folder to choose another place.': 2,
  'Downtify is not running because it can only read the shared volume "${name}". Give it Read/write access, or run Music Folder to choose another place.': 3,
  'Downtify is not running because the shared volume "${name}" is not available. Check that its drive or network share is connected.': 4,
  'Music is saved to ${path}': 5,
  'Downtify cannot save music to ${path}. Check that the shared volume is connected and that the folder can be written to.': 6,
  'Web Interface': 7,
  'The web interface is ready': 8,
  'The web interface is not ready': 9,
  'Web UI': 10,
  'The Downtify web interface: download, organize and play music and podcasts. Phone and Subsonic apps connect here too.': 11,
  'Set a password for the Downtify admin account': 12,
  'Choose where Downtify saves music: its built-in storage, or a shared volume that other services can use too': 13,
  'Music Location': 14,
  'Built-in storage belongs to Downtify, and no other service can see it. A shared volume can also be used by the other services you give access to it.': 15,
  'Built-in storage': 16,
  'Shared volume': 17,
  'Shared Volume': 18,
  'Only a volume Downtify has Read/write access to can be chosen. Create volumes and give access in System > Shared Volumes.': 19,
  'Downtify has no access to a shared volume yet. Give it Read/write access in System > Shared Volumes, then run this action again.': 20,
  Folder: 21,
  'The folder on the shared volume to save music in. It is created if needed.': 22,
  'Cannot start with a slash or contain a .. folder': 23,
  'Choose whether music is saved in Downtify’s built-in storage or on a StartOS shared volume that other services can use too.': 24,
  'Music already downloaded is not moved. Downtify restarts and lists only what is in the new location.': 25,
  'Downtify needs Read/write access to that shared volume. Change its access in System > Shared Volumes, then run this action again.': 26,
  'Music Folder Saved': 27,
  'New music is saved to the folder below. To play it in another service, such as Jellyfin or Navidrome, give that service access to the same shared volume.': 28,
  'Set Admin Password': 29,
  'Create a new random password for the Downtify account named admin and show it once. If that account was renamed or deleted, it is created again.': 30,
  'This replaces the admin password and signs the admin out of every browser. Downtify restarts if it is running. Paired apps stay paired.': 31,
  'Admin Password Set': 32,
  'Sign in to Downtify with these. Save the password now: it is not shown again. To change it later, open Settings > General in Downtify.': 33,
  Username: 34,
  Password: 35,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
