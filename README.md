# Twelve Bells

Meet the hand at each glowing bell to ring in the New Year. Twelve targets, three chances and an optional slower practice mode.

[Open Twelve Bells](https://winterlabs.srv1165436.hstgr.cloud/twelve-bells/) · [Watch the 26-second film](https://winterlabs.srv1165436.hstgr.cloud/twelve-bells/watch.html) · [Read the project notes](projects/twelve-bells/README.md)

[![Twelve Bells film poster](projects/twelve-bells/poster.jpg)](https://winterlabs.srv1165436.hstgr.cloud/twelve-bells/watch.html)

Built for [Jingle to New Year: Play & Talk Jam](https://itch.io/jam/play-talk-jam). OpenAI Codex developed the project and tests at Ayush Ojha’s request. See the [full credits and limitations](projects/twelve-bells/README.md) for the methods, data and tools used.

## Run locally

Use Node.js 22 or newer and Python 3.12 from the repository root. The browser build uses Node's built-in modules.

```sh
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:8090/twelve-bells/). The server binds to loopback. The film streams from Winter Labs.

## Browser checks

In a Python virtual environment, run these commands after the build. The test starts its own server for desktop and mobile checks.

```sh
python -m pip install -r test/requirements.txt
python -m playwright install chromium
python test/flows.py twelve-bells
```

To test the hosted app and film playback, run `python test/flows.py twelve-bells --url https://winterlabs.srv1165436.hstgr.cloud --video`.

## Source and film

The [application source](projects/twelve-bells/) matches the [deployed project snapshot](https://github.com/ayushozha/winter-labs-2026/tree/39818a7b7b565003e0c25e6505dbca67465989f0/projects/twelve-bells/) byte for byte. The per-project build and test runner are adapted for this repository.

The [Motion Studio composition](https://github.com/ayushozha/winter-labs-2026/tree/39818a7b7b565003e0c25e6505dbca67465989f0/motion/twelve-bells) includes the creative brief and render checks. [Download the MP4](https://winterlabs.srv1165436.hstgr.cloud/films/twelve-bells.mp4). The film’s SHA-256 digest is `c6ef2dc3f80a7b8879ac74fd3cf0275a24b65812f3da3248a1b238bef78e6e91`.
