// SPDX-License-Identifier: MPL-2.0

export async function get(url, options) {
    const response = await fetch(url, { ...options, method: "GET" })
    if (!response.ok) {
        throw new Error(`GET failed with HTTP ${response.status}`, {
            cause: response,
        })
    }
    if (response.status === 204 || response.status === 205) return undefined
    return response.json()
}
