// SPDX-License-Identifier: MPL-2.0

export default async function* coverageBadge(events) {
    for await (const { type, data } of events) {
        if (type !== "test:coverage") continue

        const { totals } = data.summary
        const percentage = totals.coveredLinePercent
        const label = `${Number(percentage.toFixed(2))}%`
        yield `<svg xmlns="http://www.w3.org/2000/svg" width="136" height="20" role="img" aria-label="Line coverage ${label}">
  <rect width="136" height="20" rx="4" fill="#374151"/>
  <path fill="#087568" d="M81 0h51a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H81z"/>
  <g fill="white" text-anchor="middle" font-family="Verdana, sans-serif" font-size="11">
    <text x="40.5" y="14">line coverage</text>
    <text x="108.5" y="14">${label}</text>
  </g>
</svg>
`
    }
}
