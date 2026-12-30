# its-requests

[![Branch coverage](https://raw.githubusercontent.com/fibonet/its-requests/badges/coverage.svg)](https://github.com/fibonet/its-requests/actions/workflows/publish.yml?query=branch%3Amain)

HTTP requests for humans.

A simple JavaScript client for REST APIs and JSON, inspired by
Python’s Requests library.

Because fetching JSON shouldn't require a spiritual journey.

## Usage

Make a one-off request with a full URL.

```js
import requests from "its-requests"

const { data, error } = await requests.get("https://api.example.com/users", {
    params: { page: 2 },
})

if (error) console.error(error)
else console.log(data)
```

Reuse a base URL and headers with `JsonClient`.

```js
import { JsonClient } from "its-requests"

const api = new JsonClient("https://api.example.com", {
    headers: { Authorization: "Bearer token" },
})

const { data, error } = await api.post("users", { name: "Ada" })
```

Requests resolve to `{ data, error }`. On success, `error` is undefined. On an HTTP or network failure, `data` is undefined and `error` is a message. Programming errors such as invalid URLs or unserializable data reject the promise.

## License

[Mozilla Public License 2.0](LICENSE)
