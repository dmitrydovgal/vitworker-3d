# Vitworker 3D

Interactive draft of the Vitworker website: steel structures, welding, assembly and outsourcing.
Plain HTML, CSS and JavaScript with [Three.js](https://threejs.org/), no build step.

**Live:** https://dmitrydovgal.github.io/vitworker-3d/

## Run it

```
python -m http.server 5180
```

Then open http://localhost:5180/.

## Change it

- `index.html` is the main page. The other pages are made by `python pages.py`, so change them there, not in the HTML.
- `texts/*.md` holds the texts of the articles.
- After changing a shared script or style, raise the `?v=` number in all files and run `pages.py` again.

This is a draft: search engines are asked not to index it, and the forms do not send anything yet.
