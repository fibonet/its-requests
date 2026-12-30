// SPDX-License-Identifier: MPL-2.0

const DEFAULT_TIMEOUT = 1_000

/**
 * Request setup errors reject the promise. Fetch and response failures return
 * { data, error }. Query parameters go in options.params and timeout is in ms.
 */
async function request(method, url, data, options = {}, defaults = {}) {
    const { params, ...settings } = mergeOptions(defaults, options)
    const target = requestUrl(url, params)
    const init = requestOptions(method, data, settings)
    const input = new Request(target, init)

    try {
        const response = await fetch(input)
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

class Requests {
    #request

    constructor(send) {
        this.#request = send
    }

    head(path, options) {
        return this.#request("HEAD", path, undefined, options)
    }

    get(path, options) {
        return this.#request("GET", path, undefined, options)
    }

    post(path, data, options) {
        return this.#request("POST", path, data, options)
    }

    put(path, data, options) {
        return this.#request("PUT", path, data, options)
    }

    patch(path, data, options) {
        return this.#request("PATCH", path, data, options)
    }

    delete(path, options) {
        return this.#request("DELETE", path, undefined, options)
    }
}

export default new Requests(request)
