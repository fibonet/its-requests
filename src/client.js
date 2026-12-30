// SPDX-License-Identifier: MPL-2.0

import { request } from "./fetcher.js"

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

/** Reuse an API root and request defaults across calls. */
export class JsonClient extends Requests {
    constructor(apiRoot, options = {}) {
        if (!apiRoot) throw new TypeError("JsonClient requires an API root")

        const root = apiRoot.replace(/\/+$/, "")
        const defaults = {
            ...options,
            headers: new Headers(options.headers),
            params: { ...options.params },
        }

        super(async (method, path, data, overrides) => {
            const resource = path.replace(/^\/+/, "")
            return request(method, `${root}/${resource}`, data, overrides, defaults)
        })
    }
}
