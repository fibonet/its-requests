// SPDX-License-Identifier: MPL-2.0

export default async function* coverageBadge(events) {
    for await (const { type, data } of events) {
        if (type !== "test:coverage") continue

        const { totals } = data.summary
        const percentage = totals.coveredBranchPercent
        const label = `${Number(percentage.toFixed(2))}%`
        yield `<svg xmlns="http://www.w3.org/2000/svg" width="154" height="20" role="img" aria-label="Branch coverage ${label}">
  <rect width="154" height="20" rx="4" fill="#374151"/>
  <path fill="#087568" d="M99 0h51a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H99z"/>
  <g fill="white" text-anchor="middle" font-family="Verdana, sans-serif" font-size="11">
    <text x="49.5" y="14">branch coverage</text>
    <text x="126.5" y="14">${label}</text>
  </g>
</svg>
`
    }
}
