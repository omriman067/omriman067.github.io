# momirbasic

[Play Momir Basic](https://omriman067.github.io/)

Play a solo duel against the AI, or choose **Multiplayer** to invite or join a friend. The game runs in your browser. The host keeps their tab open for the match. Multiplayer uses the existing Manabrew relay. An open table has no password and another relay player can take the free seat.

## Publish with GitHub Pages

1. Upload this directory’s **contents** to the root of a new repository. Keep the folders intact. The repository should show `index.html` beside `boot.js` and `arena-sw.js`.
2. Under **Settings → Pages**, choose **Deploy from a branch**, your branch and **/(root)**. Save.
3. Open the published HTTPS address. The first visit reloads once to enable the browser features required by Forge. Use the address GitHub gives you, including the repository name if present.

No build action, database, custom headers, or private keys are needed on GitHub. The same files also work at the root of a custom domain. Use a current browser with service workers enabled. Opening index.html as a local file does not work.

## Check the deployment

- Select **Single player** and check that you get an opening hand and both players have 24 life.
- Open **Multiplayer → Invite a friend**. Copy the link to another device or browser profile. The link opens the form with the room ID filled in. Choose **Join a friend**, ready both players and start the duel.
- A reload loop is prevented. If browser isolation fails, check that the site is on HTTPS and that site data is allowed. If the engine download fails, check that all the `.bin` files are in the published site.

## How it works

`boot.js` registers a service worker scoped to this site's directory. The worker supplies the isolation headers for local pages and workers. It decompresses the large local engine and card files on demand. The original binary bytes go to the game. The worker leaves external card requests and relay connections alone. Art and multiplayer require internet access.

This is a modified Manabrew client. The Arena menu, Momir support, controls, engine changes and static deployment code are included in [source.zip](./source.zip), with the upstream revision and rebuild instructions. The in-game “Powered by Manabrew” credit downloads the same archive. See [license information](./licenses/LICENSE.md) and [third-party notices](./licenses/THIRD-PARTY-NOTICES.md). This fan project is not affiliated with Wizards of the Coast.
