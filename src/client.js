// SPDX-License-Identifier: MPL-2.0

import { request } from "./fetcher.js"

/** Use full URLs or supply a base URL and request defaults. */
export class JsonClient {
    #apiRoot
    #defaults

    constructor(apiRoot, options = {}) {
        this.#apiRoot = apiRoot?.replace(/\/+$/, "")
        this.#defaults = {
            ...options,
            headers: new Headers(options.headers),
            params: { ...options.params },
        }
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

    async #request(method, path, data, options) {
        const url =
            this.#apiRoot === undefined
                ? path
                : `${this.#apiRoot}/${path.replace(/^\/+/, "")}`
        return request(method, url, data, options, this.#defaults)
    }
}
