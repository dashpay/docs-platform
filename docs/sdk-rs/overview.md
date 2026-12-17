# Overview

Dash Platform is a Layer 2 cryptocurrency technology that builds upon the Dash layer 1 network. The
Rust SDK provides an abstraction layer to simplify usage of the Dash Platform along with data models
based on the Dash Platform Protocol (DPP).

See the [Quick start page](quick-start.md) for example setup and use of the SDK.

:::{seealso}
For the current monorepo layout and lower-level implementation details, see the
[Dash Platform repository](https://github.com/dashpay/platform) and the
[Dash Platform Book](https://dashpay.github.io/platform/).
:::

## Usage

### `Cargo.toml`

To use this crate, define it as a dependency in your `Cargo.toml`. The SDK requires Rust 1.98 or
newer.

```toml
[dependencies]

dash-sdk = { git="https://github.com/dashpay/platform", tag="v5.1.1" }
```

### Examples

You can inspect tests in the
[`tests/`](https://github.com/dashpay/platform/tree/master/packages/rs-sdk/tests/) folder for
detailed examples or see a simple example in the
[`examples/`](https://github.com/dashpay/platform/tree/master/packages/rs-sdk/examples) folder.
See the [Platform Terminal User Interface (TUI)](https://github.com/dashpay/platform-tui/) for an
application that uses the SDK to execute various state transitions.

:::{seealso}
If you need the latest usage details, examples, or implementation references, prefer the
[Dash Platform monorepo](https://github.com/dashpay/platform) and the
[Dash Platform Book](https://dashpay.github.io/platform/) over older hosted snapshots.
:::

### Mocking

The Dash Platform SDK supports mocking through the `mocks` feature which provides a convenient way
to define mock expectations and use the SDK without a connection to Platform.

You can see examples of mocking in
[`mock_fetch.rs`](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-sdk/tests/fetch/mock_fetch.rs)
and
[`mock_fetch_many.rs`](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-sdk/tests/fetch/mock_fetch_many.rs).
