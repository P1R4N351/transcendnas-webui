<!--
AI-NOTICE:Schema-Version=0.1
AI-NOTICE:License=GPL-3.0-only
AI-NOTICE:Project=truenas-webui
AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
-->

# Golden Gate WebUI fork

Golden Gate is an independent public fork of the TrueNAS WebUI source. It is
not affiliated with, endorsed by, or supported by iXsystems or the official
TrueNAS project. Upstream names identify source provenance. Any inherited
TrueNAS or iXsystems branding in the source or interface is temporary and
pending removal; it does not indicate an association with either organization.

This default branch retains the historical 24.10.2.4 base. The active
Golden Gate candidate is on
[release/golden-gate-25.04.2.6-1](https://github.com/pi0n00r/truenas-webui/tree/release/golden-gate-25.04.2.6-1).
Its source locks and build instructions are in the
[Golden Gate build repository](https://github.com/pi0n00r/truenas-scale-build/tree/release/golden-gate-25.04.2.6-1).
The candidate installer has not yet passed isolated boot qualification.

## Historical upstream development notes

### Development requirements

  - yarn >= 1.22
  - Node.js >= 16
  - Running TrueNAS CORE or TrueNAS SCALE Nightly Machine (VM is fine)


# Getting started

Have a system with yarn.

Checkout TrueNAS git repository:

```sh
$ git clone https://github.com/pi0n00r/truenas-webui.git
$ cd webui
```

Install yarn packages:

```sh
$ yarn install
```

Generate an environment file

```sh
$ yarn check-env
```

Configure the remote TrueNAS system you'd like to connect to.
(if your ip address changes later you may repeat this step)

```sh
$ yarn ui remote -i <ip address or FQDN of the server where TrueNAS is running>
```
NOTE: It is highly recommended to create an alias in your shell of choice to 'ui' to minimize typing
If this script gives a typescript error in the console, please see the section above on generating an environment file

zsh example: `alias ui='yarn run --silent ui`

## Starting the Application

To start run

```sh
yarn start
```

This runs a local webserver with the new WebUI, by default at http://localhost:4200.
If this webserver is kept running, changes to the project will be rebuilt incrementally.

To run the production build, run

```sh
yarn run build:prod:aot
```

Getting errors about missing packages?

```sh
yarn install
```

Getting permission errors or Failed messages when trying to run `yarn start`?

From the webui repo

```sh
rm -rf node_modules (may need root)
rm yarn.lock
yarn cache clean --force
yarn install
```

This should bring the yarn environment back to a usable state.

# Translating UI

See the [TRANSLATING.md](https://github.com/truenas/webui/blob/master/TRANSLATING.md) for more information on how to translate the UI.

# Contributing

The inherited [upstream contribution guide](https://github.com/truenas/webui/blob/master/CONTRIBUTING.md)
describes the original project's process, not a Golden Gate review or release process.

# Stock Images

Stock images used on the dashboard UI are courtesy of Pixabay.com and are subject to the Simplified Pixabay License.
Full license details can be found at https://pixabay.com/service/license/.
