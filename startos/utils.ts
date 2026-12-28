import { posix } from 'path'

export const uiPort = 8000
export const builtinMusicPath = '/downloads'
export const defaultSubfolder = 'Music'
export const adminUsername = 'admin'

export const sharedVolumePath = (name: string) =>
  posix.join('/mnt/volumes', name)

// Runs in the Downtify image. Upstream's own auth-reset would leave the default password live for a moment.
export const setPasswordScript = `
import os
from downtify.web.app import open_auth_store

username = os.environ['ADMIN_USERNAME']
password = os.environ['ADMIN_PASSWORD']
store = open_auth_store()
admin = store.users.by_username(username) or store.users.create(username, password, 'admin')
store.users.update(int(admin['id']), role='admin')
store.users.set_password(int(admin['id']), password)
store.end_user_sessions(int(admin['id']))
`

// Runs in the Downtify image. Replaces upstream's default password wherever it is still live.
export const closeDefaultLoginScript = `
import secrets
from downtify.web.app import open_auth_store

store = open_auth_store()
for user in store.users.list():
    if user['default_password']:
        store.users.set_password(int(user['id']), secrets.token_urlsafe(32))
        store.end_user_sessions(int(user['id']))
        print('Replaced the default password of', user['username'])
`
