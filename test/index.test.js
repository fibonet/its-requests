// SPDX-License-Identifier: MPL-2.0

import assert from "node:assert/strict"
import test from "node:test"
import requests, { JsonClient } from "../src/index.js"

test("index exports one-off requests and JsonClient", () => {
    assert.equal(typeof requests.get, "function")
    assert.equal(typeof requests.delete, "function")
    assert.equal(typeof JsonClient, "function")
    assert.equal(new JsonClient("https://example.test").constructor, JsonClient)
})
