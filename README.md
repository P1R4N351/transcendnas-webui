<!-- AI-NOTICE:Schema-Version=0.1
AI-NOTICE:Project=genasis
AI-NOTICE:Modification=Fork documentation; upstream notices retained
-->

# TranscendNAS WebUI

The Angular interface for TranscendNAS. See the [project README](https://github.com/P1R4N351/TranscendNAS#readme) for downloads and product documentation, and the [issue tracker](https://github.com/P1R4N351/TranscendNAS/issues) to report a problem.

## Development

Use Node.js satisfying `package.json` and Yarn 1.22 or later. Use a disposable TranscendNAS instance for development.

```sh
git clone https://github.com/P1R4N351/transcendnas-webui.git
cd transcendnas-webui
yarn install --frozen-lockfile
yarn check-env
yarn ui remote -i <server-address>
yarn start
```

The development server listens on port 4200. The appliance build recipe selects the source revision and toolchain used for releases.

To compile the production interface:

```sh
yarn run build:prod:aot
```

Preserve `yarn.lock` when resolving dependency problems. Use the selected build recipe for a complete appliance image.

## Translations and contributions

Translation guidance is in [docs/contributing_translations.md](docs/contributing_translations.md). Submit changes to this fork and describe the affected behavior and validation.

## Attribution

This interface is the [geNASis WebUI](https://github.com/pi0n00r/truenas-webui) with TranscendRAID pages added; geNASis derives from the upstream TrueNAS WebUI. TranscendNAS is not affiliated with, endorsed by, or supported by iXsystems, the TrueNAS project, or geNASis. Original copyright and licence notices remain applicable to their respective work.

Stock images retained from upstream are courtesy of Pixabay.com and subject to the [Pixabay licence](https://pixabay.com/service/license/).
