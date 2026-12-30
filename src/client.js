// SPDX-License-Identifier: MPL-2.0

const NO_CONTENT_STATUSES = new Set([204, 205]);
const DEFAULT_TIMEOUT = 1_000;

/** Send JSON requests relative to a required API root. */
export class JsonClient {
    #apiRoot;
    #headers;

    constructor(apiRoot, { headers } = {}) {
        if (!apiRoot) throw new TypeError("JsonClient requires an API root");
        this.#apiRoot = apiRoot.replace(/\/\/*$/, "");
        this.#headers = new Headers(headers);
        if (!this.#headers.has("content-type")) {
            this.#headers.set("Content-Type", "application/json");
        }
        if (!this.#headers.has("accept")) {
            this.#headers.set("Accept", "application/json");
        }
    }

    async head(resource, { params, ...options } = {}) {
        return this.#request("HEAD", resource, undefined, params, options);
    }

    async get(resource, { params, ...options } = {}) {
        return this.#request("GET", resource, undefined, params, options);
    }

    async post(resource, data, { params, ...options } = {}) {
        return this.#request("POST", resource, data, params, options);
    }

    async put(resource, data, { params, ...options } = {}) {
        return this.#request("PUT", resource, data, params, options);
    }

    async patch(resource, data, { params, ...options } = {}) {
        return this.#request("PATCH", resource, data, params, options);
    }

    async delete(resource, { params, ...options } = {}) {
        return this.#request("DELETE", resource, undefined, params, options);
    }

    async #request(method, resource, data, params = {}, options = {}) {
        const result = { data: undefined, error: undefined };

        // INFO: build up the request fields
        const url = new URL(this.#apiRoot + "/" + resource.replace(/^\/\/*/, ""));
        if (params) {
            for (const [key, value] of Object.entries(params)) {
                url.searchParams.set(key, String(value));
            }
        }
        const request = {
            method,
            headers: this.#headers,
            signal: AbortSignal.timeout(DEFAULT_TIMEOUT),
            cache: options.cache,
        };

        if (data !== undefined) request.body = JSON.stringify(data);

        let response;
        try {
            response = await fetch(url, request);
            if (response.ok) {
                if (method !== "HEAD" && !NO_CONTENT_STATUSES.has(response.status)) {
                    result.data = await response.json();
                }
            } else {
                const body = await response.text();
                throw new Error(`status ${response.status}, ${body}`);
            }
        } catch (error) {
            console.log(error);
            result.error = `${method} ${url} failed with ${error}`;
        }

        return result;
    }
}
