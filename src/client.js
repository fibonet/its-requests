// SPDX-License-Identifier: MPL-2.0

const NO_CONTENT_STATUSES = new Set([204, 205]);
const DEFAULT_TIMEOUT = 1_000;

export class JsonClient {
    #apiRoot;
    #headers;

    constructor(apiRoot, { headers } = {}) {
        this.#apiRoot = apiRoot.replace(/\/\/*$/, "");
        const withContentType = new Headers(headers);
        if (!withContentType.has("accept")) {
            withContentType.set("Accept", "application/json");
        }
        if (!withContentType.has("content-type")) {
            withContentType.set("Content-Type", "application/json");
        }

        const withoutContentType = new Headers(withContentType);
        withoutContentType.delete("Content-Type");
        this.#headers = {
            GET: withoutContentType,
            HEAD: withoutContentType,
            POST: withContentType,
            PUT: withContentType,
            PATCH: withContentType,
            DELETE: withContentType,
        };
    }

    head(resource, options) {
        return this.#request({ method: "HEAD", resource, options });
    }

    get(resource, options) {
        return this.#request({ method: "GET", resource, options });
    }

    post(resource, data, options) {
        return this.#request({ method: "POST", resource, data, options });
    }

    put(resource, data, options) {
        return this.#request({ method: "PUT", resource, data, options });
    }

    patch(resource, data, options) {
        return this.#request({ method: "PATCH", resource, data, options });
    }

    delete(resource, options) {
        return this.#request({ method: "DELETE", resource, options });
    }

    async #request({ method, resource, data, options = {} }) {
        const { params, cache } = options;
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
            headers: this.#headers[method],
            body: JSON.stringify(data),
            signal: AbortSignal.timeout(DEFAULT_TIMEOUT),
            cache,
        };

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
