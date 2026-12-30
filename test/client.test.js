// SPDX-License-Identifier: MPL-2.0

import assert from "node:assert/strict"
import test from "node:test"
import { JsonClient } from "../src/client.js"

test("JsonClient sends a request to its API root with query parameters", async t => {
    const api = new JsonClient("https://example.test/api", {
        headers: { Authorization: "Bearer test" },
    })

    t.mock.method(globalThis, "fetch", async (input, options) => {
        assert.equal(input.href, "https://example.test/api/users?page=2")
        assert.equal(options.method, "GET")
        assert.equal(options.headers.get("authorization"), "Bearer test")
        assert.equal(options.headers.has("content-type"), false)
        return Response.json([{ id: 1 }])
    })

    const result = await api.get("users", { params: { page: 2 } })

    assert.deepEqual(result, {
        data: [{ id: 1 }],
        error: undefined,
    })
})
