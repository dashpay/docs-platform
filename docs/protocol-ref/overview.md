```{eval-rst}
.. _protocol-ref-overview:
```

# Overview

## Introduction

The Dash Platform Protocol (DPP) defines a protocol for the data objects (e.g.,  [identities](../protocol-ref/identity.md), data contracts, documents, state transitions) that can be stored on [Dash Platform](../intro/what-is-dash-platform.md), Dash's layer 2. All data stored on Dash Platform is governed by DPP to ensure data consistency and integrity is maintained.

Dash Platform data objects consist of JSON and are validated primarily through Rust-native validation logic, with supplementary JSON Schemas and meta-schemas used for data contract document definitions. The meta-schemas allow for creation of DPP-compliant schemas which define fields for third-party Dash Platform applications.

In addition to ensuring data complies with predefined JSON Schemas, DPP also defines rules for hashing and serialization of these objects.

## Reference implementation

The current reference implementation is the (Rust) [rs-dpp](https://github.com/dashpay/platform/tree/master/packages/rs-dpp) library. The reference implementation contains both [DPP schemas](https://github.com/dashpay/platform/tree/master/packages/rs-dpp/src/schema) and [document meta-schemas](https://github.com/dashpay/platform/tree/master/packages/rs-dpp/schema/meta_schemas).

## Release notes

Release notes for past versions are located on the [dashpay/platform GitHub release page](https://github.com/dashpay/platform/releases). They provide information about breaking changes, features, and fixes.
