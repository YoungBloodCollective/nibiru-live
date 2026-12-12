const Q = new URLSearchParams(location.search)

export const IS_ADMIN = Q.has('admin') || location.hostname.startsWith('nibiru-admin.')

const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\]|\d+\.\d+\.\d+\.\d+|.*\.local)$/.test(location.hostname)

export const RELAY_URL = `ws://${Q.get('releu') || (LOCAL ? location.hostname : 'localhost')}:7790`
