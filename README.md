# Corridor Priority Board

A static workshop app for GitHub Pages. No installation, build step, backend, or external dependencies.

## Preview and publish

1. Extract the ZIP and open `index.html` in a browser to preview the sample board.
2. Edit `projects.js` to replace the sample data before sharing it with participants.
3. Upload the extracted files (not the ZIP) to the root of your GitHub repository. `index.html`, `projects.js`, `board.js`, and `styles.css` must be at the same level.
4. In the repository, go to **Settings > Pages > Build and deployment**. Select **Deploy from a branch**, choose `main` (or your publishing branch) and `/ (root)`, then save. Use the site link shown in Pages after deployment.
5. Open the published site and try moving Project 04 from Long term to Mid term. Its feasibility study stays in Short term, and its environmental review and preliminary design move to Short term. Return it to the pool and both activities disappear.

GitHub Pages publishing guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

Do not put confidential project data in a public repository or on a public Pages site. The app can also run locally from the extracted files or on an approved internal static host.

## Run the exercise

- Use the **Project pool** to select candidates. Drag cards to a timeframe on desktop, or use **Move to** with a keyboard, mouse, or touchscreen. Move a project back to the pool to remove it.
- The default is three implementation slots per timeframe. Development activities are read-only and do not consume slots.
- Each browser has its own selections. There is no shared board, voting tally, or server-side collection. For a workshop, use one board per breakout group and have each group download its CSV.
- The example starts with six selected projects. Click **Clear selections** to start a blank exercise, or set `initial: {}` before publishing.
- The app saves selections in browser storage when available. Local-file behavior varies by browser; use CSV to retain a copy. The CSV separates implementation and development rows by record type and links them by project ID.

## Customize `projects.js`

- `title`: Workshop heading.
- `horizons`: Change the display labels, year ranges, and slot limits. Keep the IDs `short`, `mid`, and `long` in chronological order.
- `projects`: Give each project a unique string `id`, a `name`, and any supporting phases. Keep IDs simple, such as `04` or `INT-04`.
- `initial`: Map project IDs to their initial buckets. Leave out projects that should start in the pool.
- `storageVersion`: Change this value when you want browsers to start a new workshop rather than restore earlier selections.
- `note`: Replace the sample disclaimer with the workshop's planning assumptions.

### Set phase timing

`before` is a nonnegative integer counting **buckets**, not years. A phase with `before: 2` appears in Short term for a Long-term project. If an offset would put a phase before Short term, the board shows it in Short term. Several phases can therefore appear in the same bucket; the board does not imply they start at the same time or that the project is ready for construction.

For tighter control, use `allowed` to restrict the implementation buckets a project can enter, and `plans` to override the default phases for a particular bucket. Use `start` to specify a fixed activity start bucket. Only specify a start at or before the relevant implementation bucket.

```js
{
  id: 'INT-04',
  name: 'New interchange',
  allowed: ['mid', 'long'],
  phases: [
    { name: 'Feasibility study', before: 2 },
    { name: 'Environmental review and preliminary design', before: 1 }
  ],
  plans: {
    mid: [
      { name: 'Feasibility study', start: 'short' },
      { name: 'Environmental review and preliminary design', start: 'mid' }
    ]
  }
}
```

This is a workshop sequencing aid. Review the phase rules with the project team before publishing. Bucket assignments do not represent approved schedules, funding, or feasibility determinations.
