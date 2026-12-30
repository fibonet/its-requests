// SPDX-License-Identifier: MPL-2.0

import assert from "node:assert/strict"
import test from "node:test"
import requests from "../src/fetcher.js"

test("fetcher sends a one-off request with the supplied URL", async t => {
    t.mock.method(globalThis, "fetch", async (input, options) => {
        assert.equal(input.href, "https://example.test/users?page=2")
        assert.equal(options.method, "GET")
        assert.equal(options.headers.get("accept"), "application/json")
        return Response.json([{ id: 1 }])
    })

    assert.deepEqual(
        await requests.get("https://example.test/users", {
            params: { page: 2 },
        }),
        {
            data: [{ id: 1 }],
            error: undefined,
        }
    )
})
