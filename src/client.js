// SPDX-License-Identifier: MPL-2.0

const NO_CONTENT_STATUSES = new Set([204, 205]);
const DEFAULT_TIMEOUT = 1_000;

export class JsonClient {
    #apiRoot;
    #headers;

    constructor(apiRoot, { headers } = {}) {
        this.#apiRoot = apiRoot.replace(/\/\/*$/, "");
        this.#headers = new Headers(headers);
        if (!this.#headers.has("content-type")) {
            this.#headers.set("Content-Type", "application/json");
        }
        if (!this.#headers.has("accept")) {
            this.#headers.set("Accept", "application/json");
        }
    }

    async head(resource, { params, cache } = {}) {
        return this.#request({ method: "HEAD", resource, params, cache });
    }

    async get(resource, { params, cache } = {}) {
        return this.#request({ method: "GET", resource, params, cache });
    }

    async post(resource, data, { params, cache } = {}) {
        return this.#request({ method: "POST", resource, data, params, cache });
    }

    async put(resource, data, { params, cache } = {}) {
        return this.#request({ method: "PUT", resource, data, params, cache });
    }

    async patch(resource, data, { params, cache } = {}) {
        return this.#request({ method: "PATCH", resource, data, params, cache });
    }

    async delete(resource, { params, cache } = {}) {
        return this.#request({ method: "DELETE", resource, params, cache });
    }

    async #request({ method, resource, data, params, cache }) {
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
            cache,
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
