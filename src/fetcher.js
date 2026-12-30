// SPDX-License-Identifier: MPL-2.0

const NO_CONTENT_STATUSES = new Set([204, 205])
const DEFAULT_TIMEOUT = 1_000

const withoutContentType = new Headers({ Accept: "application/json" })
const withContentType = new Headers(withoutContentType)
withContentType.set("Content-Type", "application/json")
const DEFAULT_HEADERS = {
    GET: withoutContentType,
    HEAD: withoutContentType,
    POST: withContentType,
    PUT: withContentType,
    PATCH: withContentType,
    DELETE: withContentType,
}

export default {
    head(url, options) {
        return fetchJson({ method: "HEAD", url, options })
    },

    get(url, options) {
        return fetchJson({ method: "GET", url, options })
    },

    post(url, data, options) {
        return fetchJson({ method: "POST", url, data, options })
    },

    put(url, data, options) {
        return fetchJson({ method: "PUT", url, data, options })
    },

    patch(url, data, options) {
        return fetchJson({ method: "PATCH", url, data, options })
    },

    delete(url, options) {
        return fetchJson({ method: "DELETE", url, options })
    },
}

async function fetchJson({ method, url: input, data, options = {} }) {
    const { params, cache } = options
    const result = { data: undefined, error: undefined }

    const url = new URL(input, globalThis.location)
    if (params) {
        for (const [key, value] of Object.entries(params)) {
            url.searchParams.set(key, String(value))
        }
    }

    let headers = DEFAULT_HEADERS[method]
    if (options.headers) {
        headers = new Headers(options.headers)
        for (const [name, value] of DEFAULT_HEADERS[method]) {
            if (!headers.has(name)) headers.set(name, value)
        }
        if (method === "GET" || method === "HEAD") headers.delete("Content-Type")
    }

    const request = {
        method,
        headers,
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(DEFAULT_TIMEOUT),
        cache,
    }

    let response
    try {
        response = await fetch(url, request)
        if (response.ok) {
            if (method !== "HEAD" && !NO_CONTENT_STATUSES.has(response.status)) {
                result.data = await response.json()
            }
        } else {
            const body = await response.text()
            throw new Error(`status ${response.status}, ${body}`)
        }
    } catch (error) {
        result.error = `${method} ${url} failed with ${error}`
    }

    return result
}
