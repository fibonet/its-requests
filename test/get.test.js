// SPDX-License-Identifier: MPL-2.0

import assert from "node:assert/strict"
import test from "node:test"
import { get } from "its-requests"

test("GET sends the supplied headers and returns parsed JSON", async t => {
    const url = "https://example.test/items"
    const headers = { Accept: "application/json" }
    t.mock.method(globalThis, "fetch", async (input, options) => {
        assert.equal(input, url)
        assert.deepEqual(options, { method: "GET", headers })
        return Response.json([{ id: 1 }])
    })
    assert.deepEqual(await get(url, { headers }), [{ id: 1 }])
})

for (const status of [204, 205]) {
    test(`GET returns undefined for HTTP ${status}`, async t => {
        t.mock.method(globalThis, "fetch", async () => new Response(null, { status }))
        assert.equal(await get("https://example.test/items"), undefined)
    })
}

test("GET rejects an HTTP error and preserves the response", async t => {
    const response = new Response(null, { status: 404 })
    t.mock.method(globalThis, "fetch", async () => response)
    await assert.rejects(get("https://example.test/items"), {
        message: "GET failed with HTTP 404",
        cause: response,
    })
})
