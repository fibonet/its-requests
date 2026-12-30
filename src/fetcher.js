// SPDX-License-Identifier: MPL-2.0

const DEFAULT_TIMEOUT = 1_000

export function head(url, options) {
    return request("HEAD", url, undefined, options)
}

export function get(url, options) {
    return request("GET", url, undefined, options)
}

export function post(url, data, options) {
    return request("POST", url, data, options)
}

export function put(url, data, options) {
    return request("PUT", url, data, options)
}

export function patch(url, data, options) {
    return request("PATCH", url, data, options)
}

export function del(url, options) {
    return request("DELETE", url, undefined, options)
}

/** Query parameters go in options.params and timeout is in milliseconds. */
export async function request(method, url, data, options = {}, defaults = {}) {
    try {
        const { params, ...settings } = mergeOptions(defaults, options)
        const target = requestUrl(url, params)
        const init = requestOptions(method, data, settings)
        const response = await fetch(target, init)
        return await readResponse(method, response)
    } catch (error) {
        const message = error?.message || String(error) || "Request failed"
        return { data: undefined, error: message }
    }
}

function mergeOptions(defaults, options) {
    const headers = new Headers(defaults.headers)
    for (const [name, value] of new Headers(options.headers)) {
        headers.set(name, value)
    }
    const params = { ...defaults.params, ...options.params }
    return { ...defaults, ...options, headers, params }
}

function requestUrl(url, params) {
    const target = new URL(url, globalThis.location)
    const query = target.searchParams
    for (const [key, value] of Object.entries(params)) {
        query.set(key, value)
    }
    return target
}

function requestOptions(method, data, settings) {
    const { headers, timeout = DEFAULT_TIMEOUT, signal, ...init } = settings
    const body = JSON.stringify(data)
    if (!headers.has("Accept")) headers.set("Accept", "application/json")
    if (body !== undefined && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json")
    }
    const timer = AbortSignal.timeout(timeout)
    const requestSignal = signal ? AbortSignal.any([signal, timer]) : timer
    return { ...init, method, headers, body, signal: requestSignal }
}

async function readResponse(method, response) {
    const { status } = response
    if (!response.ok) {
        const body = await response.text()
        const message = body || response.statusText
        const error = `${method} failed with HTTP ${status} ${message}`.trim()
        return { data: undefined, error }
    }
    if (method === "HEAD" || status === 204 || status === 205) {
        return { data: undefined, error: undefined }
    }
    const data = await response.json()
    return { data, error: undefined }
}
