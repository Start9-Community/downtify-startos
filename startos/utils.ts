import { posix } from 'path'

export const uiPort = 8000
export const builtinMusicPath = '/downloads'
export const defaultSubfolder = 'Music'
export const adminUsername = 'admin'

export const sharedVolumePath = (name: string) =>
  posix.join('/mnt/volumes', name)

// Runs in the Downtify image. An empty database is never seeded with upstream's default password.
export const setPasswordScript = `
import os
from downtify.auth import users
from downtify.web.app import open_auth_store

username = os.environ['ADMIN_USERNAME']
password = os.environ['ADMIN_PASSWORD']
users.DEFAULT_PASSWORD = password
store = open_auth_store()
with store.db.transaction(lock=True):
    admin = store.users.by_username(username)
    if admin is None:
        store.users.create(username, password, 'admin')
    else:
        user_id = int(admin['id'])
        store.users.set_password(user_id, password)
        store.end_user_sessions(user_id)
        if admin['role'] != 'admin':
            store.users.update(user_id, role='admin')
    store.users.clear_notice()
`

// Runs in the Downtify image. Replaces upstream's default password wherever it is still live.
export const closeDefaultLoginScript = `
import secrets
from downtify.web.app import open_auth_store

store = open_auth_store()
# Clearing the default flag must commit with session revocation.
with store.db.transaction(lock=True):
    defaults = [user for user in store.users.list() if user['default_password']]
    for user in defaults:
        user_id = int(user['id'])
        store.users.set_password(user_id, secrets.token_urlsafe(32))
        store.end_user_sessions(user_id)
for user in defaults:
    print('Replaced the default password of', user['username'])
`

// Has upstream create its first admin with a random password instead of a published one.
// In the image's code, so it also holds when Downtify restarts itself; the start fails if the code has moved.
export const startCommand = `
umask 0000
users=downtify/auth/users.py
sed -i 's/hash_password(DEFAULT_PASSWORD)/hash_password(secrets.token_urlsafe(32))/' $users
grep -qF 'hash_password(secrets.token_urlsafe(32))' $users || { echo "Cannot disable Downtify's default password"; exit 1; }
exec ./entrypoint.sh
`
