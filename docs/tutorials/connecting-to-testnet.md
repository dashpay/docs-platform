```{eval-rst}
.. _tutorials-connect-to-network:
```

# Connect to a network

The purpose of this tutorial is to walk through the steps necessary to access the network.

## Overview

Dash Platform services are provided via a combination of HTTP and gRPC connections to DAPI. The easiest approach is to use the [Evo SDK for JavaScript](https://www.npmjs.com/package/@dashevo/evo-sdk), which handles connection management automatically.

## Prerequisites

- An installation of [Node.js v22 or higher](https://nodejs.org/en/download/)

## Connect via Evo SDK

### 1. Install the Evo SDK

The Evo SDK package is available from npmjs.com and can be installed by running `npm install @dashevo/evo-sdk` from the command line:

```shell
npm install @dashevo/evo-sdk
```

:::{tip}
Want to try the SDK before installing anything? The [Evo SDK Playground](https://evo-sdk.dash.org/playground) runs queries adapted from these tutorials directly in your browser.
:::

### 2. Connect to Dash Platform

Create a file named `connect.mjs` with the following contents. Then run it by typing `node connect.mjs` from the command line:

```{code-block} javascript
:caption: connect.mjs

import { EvoSDK } from '@dashevo/evo-sdk';

try {
  const sdk = EvoSDK.testnetTrusted();
  await sdk.connect();
  const status = await sdk.system.status();
  console.log('Connected. System status:\n', status.toJSON());
} catch (e) {
  console.error('Failed to fetch system status:', e.message);
}
```

```{raw} html
<div class="interactive-tutorial interactive-tutorial--integrated" data-operation="network-status" data-network="testnet" data-renderer="status">
  <div class="interactive-tutorial__toolbar">
    <strong>Run this example on testnet</strong>
    <span class="interactive-tutorial__connection" data-role="connection"></span>
  </div>
  <div class="interactive-tutorial__actions">
    <button class="interactive-tutorial__button" data-role="run" type="button">Connect</button>
    <button class="interactive-tutorial__button interactive-tutorial__button--text" data-role="reset" type="button">Reset</button>
  </div>
  <details class="interactive-tutorial__source">
    <summary>View browser code</summary>
    <pre><code data-role="source"></code></pre>
  </details>
  <div class="interactive-tutorial__result" data-role="result" aria-live="polite">
    <div class="interactive-tutorial__empty">Connect to inspect the current system status.</div>
  </div>
</div>
```

:::{note}
`EvoSDK.testnetTrusted()` gets the quorum public keys it uses to verify proofs from the network's quorum service. To prove those keys instead of trusting the service, use `EvoSDK.testnetVerified()`, which checks them with Dash Core quorum proofs starting from a checkpoint built into the SDK. See [Verified quorum keys](https://github.com/dashpay/platform/blob/v5.1.1/packages/js-evo-sdk/README.md#verified-quorum-keys) in the SDK README for details.
:::

Once this returns successfully, you're ready to begin developing! See the [Quickstart](../tutorials/introduction.md#quickstart) for recommended next steps. For details on SDK methods, please refer to the [SDK documentation](https://evo-sdk.dash.org/docs.html).

## Connect to a local devnet

The SDK supports connecting to a local development network managed by [dashmate](https://github.com/dashpay/platform/tree/master/packages/dashmate). The `local` factory methods expect a dashmate-managed environment with a quorum sidecar running at `127.0.0.1:22444`.

```{code-block} javascript
:caption: localConnect.mjs

import { EvoSDK } from '@dashevo/evo-sdk';

try {
  const sdk = EvoSDK.localTrusted();
  await sdk.connect();
  const status = await sdk.system.status();
  console.log('Connected. System status:\n', status.toJSON());
} catch (e) {
  console.error('Failed to fetch system status:', e.message);
}
```

:::{note}
To connect to a remote devnet, use `EvoSDK.devnetTrusted('<devnet name>')`, which fetches the devnet's quorum information for proof verification, or `EvoSDK.devnet('<devnet name>', { addresses: [...] })` without proof verification. To target specific DAPI nodes on any network, use `EvoSDK.withAddresses(['https://<ip>:<port>'], '<network>')`.
:::

## Connect directly to DAPI (optional)

:::{attention}
Normally, the Evo SDK or another library should be used to interact with DAPI. Connecting directly may be helpful for debugging in some cases, but generally is not required.
:::

The example below demonstrates retrieving the hash of the block at height 100 directly from a DAPI node via command line and several languages:

::::{tab-set}
:::{tab-item} Curl

```shell
curl --request POST \
  --url https://seed-1.testnet.networks.dash.org:1443/ \
  --header 'content-type: application/json' \
  --data '{"method":"getBlockHash","id":1,"jsonrpc":"2.0","params":{"height": 100 }}'
```

:::

:::{tab-item} Python

```python
import requests

url = "https://seed-1.testnet.networks.dash.org:1443/"

payload = "{\"method\":\"getBlockHash\",\"id\":1,\"jsonrpc\":\"2.0\",\"params\":{\"height\":100}}"
headers = {'content-type': 'application/json'}

response = requests.request("POST", url, data=payload, headers=headers)

print(response.text)
```

:::

:::{tab-item} Ruby

```ruby
require 'uri'
require 'net/http'

url = URI("https://seed-1.testnet.networks.dash.org:1443/")

http = Net::HTTP.new(url.host, url.port)

request = Net::HTTP::Post.new(url)
request["content-type"] = 'application/json'
request.body = "{\"method\":\"getBlockHash\",\"id\":1,\"jsonrpc\":\"2.0\",\"params\":{\"height\":100}}"

response = http.request(request)
puts response.read_body
```

:::
::::
