```{eval-rst}
.. _reference-platform-proofs:
```

# Platform proofs

Platform proofs are an important part of Dash Platform's trust model. A proof is a self-contained
cryptographic object that lets anyone verify a piece of Platform state is authentic and was
agreed upon by the validator network -- without trusting whoever supplied the data.

The most common way to obtain a proof is to request one over [DAPI](../explanations/dapi.md): set
the optional `"prove": true` parameter on a [Platform gRPC
endpoint](../reference/dapi-endpoints-platform-endpoints.md) and the response carries a `Proof`
message instead of the plain result. A proof does not depend on how it was retrieved. It
can be verified independently by any party that holds it.

For the concepts behind proofs -- the two-layer GroveDB + consensus trust model, the verification
flow, what can be proven, and asset lock proofs -- see [Proofs](../explanations/proofs.md).

## Proof structure

A `Proof` is a unified [GroveDB](https://github.com/dashpay/grovedb) proof plus the consensus
signature that authenticates it. It has the following fields:

| Field | Type | Description |
| - | - | - |
| `grovedbProof` | Bytes (base64) | The GroveDB proof for the requested data. An opaque blob that a verifier decodes to recover the data and the state root hash. |
| `quorumHash` | Bytes (base64) | Hash of the validator quorum that signed the state. |
| `signature` | Bytes (base64) | BLS threshold signature over the signed block, proving the quorum agreed on this state. |
| `round` | Integer | Consensus round the block was finalized in. |
| `blockIdHash` | Bytes (base64) | Hash of the block ID the proof is anchored to. |
| `quorumType` | Integer | Type of the quorum that produced the signature. |

```json
{
  "proof": {
    "grovedbProof": "APsA/wGQtKE8gXoPHBaBJWO/39M63DsnEkx4Lah9...",
    "quorumHash": "AAAAN0ggLzkGuHl7bJM48baKuEs/b3rhSMSF5kIw14g=",
    "signature": "oc8EMH7WkoZhv06iPvP4HjTlleaRLOfDRvWg30hjXL3z83DpNigk1/8mZwC1jrEDFymkkftcoE+DcPhZu/R8wlP2yxWcWo+605lLqU/FIb29nOt0q6hUbuX+eZL39mdb",
    "round": 0,
    "blockIdHash": "Eq24v2aaWwDXN41oCmduKOYnDRsvoAJwDk8BEHZRDaU=",
    "quorumType": 6
  }
}
```

Some endpoints depart from this standard structure: compacted address balance proofs use a
version-dependent `grovedbProof` encoding, address-tree sync endpoints use different
proof-bearing response shapes, and the block endpoints return a Tenderdash block proof with no
GroveDB proof. See [Proof internals](#proof-internals), [Address tree sync
verification](#address-tree-sync-verification), and [Tenderdash block
proofs](#tenderdash-block-proofs), respectively.

## Verifying proofs

Dash Platform SDKs parse and verify standard requested proofs automatically. Verification is
performed by the `rs-drive-proof-verifier` crate, which checks the quorum's BLS threshold
signature (the Tenderdash consensus half) and decodes the unified `grovedbProof` to recover the
requested data and the state root hash. Direct clients must also handle the protocol-specific
compacted proof envelope and bare `merkProof` paths described below. Applications performing
verification directly can use `rs-drive-proof-verifier`; JavaScript and browser applications can
use the available WebAssembly bindings.

See the [Proofs](../explanations/proofs.md) explanation for the step-by-step verification flow.

## Proof internals

The `grovedbProof` value is an opaque binary blob. Its byte-level format -- the stack-based proof
operators, node types, absence proofs, the V0/V1 proof formats, and the verification algorithm --
is documented in the [GroveDB Proof System
documentation](https://dashpay.github.io/grovedb/proof-system.html). Clients that use an SDK do
not need to work at this level.

### Compacted address balance proofs

:::{versionchanged} 4.1.0
At protocol version 13 and above, the `grovedbProof` returned by
[`getRecentCompactedAddressBalanceChanges`](../reference/dapi-endpoints-platform-endpoints.md#getrecentcompactedaddressbalancechanges)
is not a single GroveDB proof. It is a [bincode envelope carrying two independent GroveDB
proofs](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-drive/src/verify/address_funds/verify_compacted_address_balance_changes/mod.rs#L22-L31):

- a **predecessor proof**, which authenticates which compacted range contains the requested start height, and
- a **forward proof**, verified against a query derived only from that authenticated result.

Both proofs must commit to the same state root hash. Binding the forward query's start key to an
independently verified predecessor result makes this trust model slightly stronger than the
single-proof case. Protocol version 12 and below use the legacy single-proof format for this
response.

A verifier written for the single-proof model will fail to decode a protocol version 13 compacted
proof, so clients implementing verification outside the provided SDKs must handle both formats and
select by protocol version.
:::

## Address tree sync verification

The two address-tree sync endpoints used for incremental address balance sync differ from the rest
of the Platform surface. Neither takes a `prove` parameter; both always return proof data.

[`getAddressesTrunkState`](../reference/dapi-endpoints-platform-endpoints.md#getaddressestrunkstate)
returns a standard `Proof` message plus response metadata. Because the proof is anchored to the
returned checkpoint height rather than the chain tip, a verifier must resolve the signing quorum
at that checkpoint height or signature verification will fail.

[`getAddressesBranchState`](../reference/dapi-endpoints-platform-endpoints.md#getaddressesbranchstate)
is the further exception: its response carries neither a `Proof` message nor a `metadata` block,
only a bare `merkProof` byte string with no signature of its own. See the endpoint references for
the checkpoint workflow and request/response details.

## Tenderdash block proofs

:::{versionadded} 5.1.0
:::

[`getBlocks`](../reference/dapi-endpoints-platform-endpoints.md#getblocks) and
[`getOwnerTransactionsInBlock`](../reference/dapi-endpoints-platform-endpoints.md#getownertransactionsinblock)
read blocks from Tenderdash rather than Platform state, so their proofs authenticate a block, not a
GroveDB state root. With `prove`, they return a [`TenderdashBlockProof`](https://github.com/dashpay/platform/blob/v5.1.1/packages/dapi-grpc/protos/platform/v0/platform.proto#L4586-L4629)
instead of a `Proof` message:

| Field | Description |
| - | - |
| `header` | The signed block header, including `data_hash` (the Merkle root of the block's transactions), `results_hash` (the Merkle root of their execution results), and `app_hash` (the Platform state after the block) |
| `block_id` | The block ID: the block `hash`, the part set fields, and the `state_id` |
| `round` | Consensus round that committed the block |
| `quorum_hash` | Hash of the validator quorum that signed the block |
| `quorum_type` | LLMQ type of that quorum |
| `signature` | The quorum's BLS threshold signature over the block |

To verify a block proof, recompute the block hash and state ID from `header`, compare them with
`block_id.hash` and `block_id.state_id`, look up the public key of the quorum that `quorum_type`
and `quorum_hash` name, and verify `signature` with it over the precommit vote for `block_id`. The header's `data_hash` and `results_hash` then vouch for the block's transactions and
their results. A transaction's leaf is the SHA-256 of its returned `state_transition` bytes, so
compute it from those bytes rather than trusting the transaction's `hash` field:

- A `getBlocks` block includes all its transactions, so the verifier recomputes both roots from
  them. Only the header is signed, so the block fields outside the proof, such as its height,
  time, and app hash, must also be compared with `proof.header`. The verifier must also check that
  the blocks run consecutively from the requested `start_height` and number no more than `count`;
  a response can hold fewer.
- Each `getOwnerTransactionsInBlock` transaction carries a [`TenderdashTransactionProof`](https://github.com/dashpay/platform/blob/v5.1.1/packages/dapi-grpc/protos/platform/v0/platform.proto#L4631-L4641):
  its position in the block and Merkle paths from the transaction to `data_hash` and from its
  execution result to `results_hash`. The verifier must also check that `proof.header` is at the
  requested height and that each returned transaction names the requested owner, not only that
  its Merkle paths lead to the header. This proves that each returned transaction is in the block,
  but not that the owner has no other transactions there. To be sure of that, verify the whole
  block with `getBlocks` and filter its transactions locally.

[`rs-drive-proof-verifier`](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-drive-proof-verifier/src/block_proof/block.rs#L74-L133)
verifies both proof kinds, including the quorum's BLS signature. DAPI does not verify the
signature: it [takes the signature from
Tenderdash](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dapi/src/services/platform_service/block_proof.rs#L164-L199)
and checks only that the header matches the block ID and that the block's transactions and
results hash to the header's roots (for `getOwnerTransactionsInBlock`, the results root only when
it returns transactions; for `getBlocks`, also that the other block fields match the header). A block proof authenticates the block only once a client has verified
the signature.

## Related topics

- [Proofs](../explanations/proofs.md) -- the conceptual trust model, verification flow, and asset lock proofs
- [Platform gRPC endpoints](../reference/dapi-endpoints-platform-endpoints.md) -- the `prove` parameter and example responses
- [GroveDB Proof System](https://dashpay.github.io/grovedb/proof-system.html) -- proof format and verification internals
