# StreamSoccer Project Page

This directory contains the static academic project page for StreamSoccer.

## Local preview

From the repository root, run:

```powershell
python -m http.server 8000 -d project_page
```

Then open `http://localhost:8000/`.

## Release configuration

Edit `site-config.js` before release. It is the only file that should contain
the public author list, affiliations, contact address, paper/code/video URLs,
and BibTeX. Empty values are rendered as neutral placeholders or
`Coming Soon` states.

The demo supports either YouTube or Bilibili embeds. The repository intentionally
does not include the full local demo video.

Example YouTube configuration:

```js
video: {
  provider: "youtube",
  id: "VIDEO_ID",
  url: "https://www.youtube.com/watch?v=VIDEO_ID"
}
```

Example Bilibili configuration:

```js
video: {
  provider: "bilibili",
  id: "BVXXXXXXXXXX",
  url: "https://www.bilibili.com/video/BVXXXXXXXXXX"
}
```

## Deployment

All assets use relative paths, so the directory can be published at a GitHub
Pages repository subpath. Copy the directory to a Pages repository root, use it
as the Pages publishing directory, or deploy it through a `gh-pages` branch.
