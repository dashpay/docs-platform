```{eval-rst}
.. _explanations-proofs:
```

# Proofs

## Overview

Proofs are a fundamental security feature of Dash Platform that enable trustless verification of data. When retrieving information from the network, clients can request cryptographic proofs that allow them to verify the data's authenticity without trusting the individual node that provided it.

This is particularly important in a decentralized system where any single node could potentially return incorrect or malicious data. With proofs, clients can mathematically verify that:

- The data exists (or doesn't exist) in the Platform state.
- The state was agreed upon by the network's validator quorum.
- No tampering occurred between the node and the client.

Proofs enable light clients and mobile applications to interact securely with Dash Platform without running a full node or blindly trusting remote servers.

## How proofs work

Dash Platform uses a two-layer proof architecture that combines Merkle proofs from the storage layer with consensus signatures from the validator network.

### GroveDB Merkle proofs

The first layer of verification uses [GroveDB](https://github.com/dashpay/grovedb), Dash Platform's authenticated data structure. GroveDB organizes all Platform data in a tree structure where each piece of data contributes to a cryptographic hash that rolls up to a single root hash.

When a client requests data with a proof, GroveDB returns:

- The requested data (or proof of its absence)
- A Merkle path showing how the data connects to the root hash

This allows clients to independently calculate what the root hash should be and verify it matches. Any modification to the data would produce a different root hash, making tampering detectable.

### Tenderdash consensus signatures

The second layer connects the GroveDB root hash to the network's consensus. Dash Platform uses [Tenderdash](../explanations/platform-consensus.md), a Byzantine fault-tolerant consensus protocol, where validator quorums sign each block.

The proof includes:

- A BLS threshold signature from the validator quorum
- The quorum hash identifying which validators signed
- Block metadata (height, round, timestamp)

Clients verify that the root hash from the GroveDB proof matches what the quorum signed. Since producing a valid BLS threshold signature requires participation from more than two-thirds of the quorum members, this proves the network agreed on this exact state.

:::{note}
BLS threshold signatures are particularly efficient because regardless of how many validators participated, the final signature is always the same compact size. This keeps proofs small even as the validator set scales.
:::

### Verification flow

The complete verification process follows these steps:

1. Client sends a request to [DAPI](../explanations/dapi.md) with `prove: true`.
2. DAPI retrieves the data and generates a proof from [Drive](../explanations/drive.md).
3. Client receives the proof envelope (GroveDB proof plus consensus signature and block metadata) in place of the plain data.
4. Client verifies the GroveDB proof, extracting both the requested data and the root hash.
5. Client verifies the BLS signature against the root hash using the quorum's public key.
6. Client checks freshness on two independent axes: the signed response timestamp against its own local clock, and the block height the response is anchored to, rejecting responses whose height has fallen too far behind the most recent one seen and responses that omit this information entirely. The timestamp check matters because the height high-water mark is itself derived from responses, so height alone cannot detect a server replaying an old but internally consistent signed response.
7. If these verifications pass, the data is cryptographically confirmed.

## What can be proven

Dash Platform supports proofs for all core data types:

:::{rubric} Identities
:::

- Identity existence and full details
- Identity balance and revision
- Public keys associated with an identity
- Remaining credit budget of identity keys that carry one
- Identity nonces (for replay protection)

:::{rubric} Data contracts
:::

- Contract existence and contents
- Contract history (for contracts that track changes)
- Contract version on its own, without the contract contents, so a client can check whether a cached contract is current

:::{rubric} Documents
:::

- Document existence within a contract
- Document queries with multiple results
- Proof of document absence (data doesn't exist)
- Document history (for document types that retain history), including whether the document has been deleted or is being erased
- Aggregate values over a document set (count, sum, average) — see [Aggregate Proofs](#aggregate-proofs) below
- Ranked and value-filtered aggregate results (the top groups by an aggregate, or the groups whose aggregate falls within a range)
- Composed results of dependent queries answered together — see [Composed Proofs](#composed-proofs) below
- Pages of a [private document type's](../explanations/platform-protocol-document.md#private-documents) encrypted entries

:::{rubric} Tokens
:::

- Token balances for identities
- Token total supply
- Token status and configuration

:::{rubric} Groups
:::

- Group state and member powers
- Group action status and the votes recorded against it

:::{rubric} Contract groups
:::

- Contract group owner, admins, name, and description
- The contracts, document types, and tokens in a contract group, and the contract groups a contract belongs to

:::{rubric} Contract moderation
:::

- An identity's status on a [moderated contract's](../explanations/platform-protocol-data-contract.md#contract-moderation) banlist, suspension list, and warning list, and pages of those lists
- Removal records of documents deleted by moderators, or the absence of a record
- The actions an elected moderation team has proposed or carried out, who approved them, and the moderation action counts of its members
- A contract's owner and moderators fee pots

:::{rubric} Address system
:::

- [Platform address](../protocol-ref/address-system.md) balances
- Address system state

:::{rubric} Shielded transactions
:::

- [Shielded pool](../explanations/shielded-pool.md) state, including anchors and nullifiers

:::{rubric} Blocks
:::

- Blocks and the state transitions they hold, with their execution results, proven by the signed block header and the validator quorum's signature rather than a GroveDB proof — see [Tenderdash block proofs](../reference/platform-proofs.md#tenderdash-block-proofs)

:::{rubric} System state
:::

- Current epoch information
- Protocol version and upgrade status
- Contested resource voting state
- [Decision proposal](../explanations/decision-proposals.md) yes/no voting state and a masternode's vote on it

## Aggregate proofs

Beyond proving the existence and contents of individual documents, Dash Platform can produce verifiable answers to aggregate queries — questions about a *set* of documents, answered with one or more aggregate values instead of a list. This avoids streaming and verifying every matching document just to learn how many there are or what they sum to.

These aggregate primitives are supported:

- **Count**: number of documents matching the query
- **Sum**: sum of an integer field across matching documents
- **Average**: average of an integer field across matching documents

Some aggregate queries can return either one total or grouped totals, depending on the query shape. Grouped results can also be [ranked](../reference/query-syntax.md#ranked-aggregate-queries) (returning only the top or bottom groups by their aggregate) or [filtered by value](../reference/query-syntax.md#having-range-queries) (returning only the groups whose aggregate falls within a range), and each of these results is provable in the same way.

Aggregate queries use the same two-layer verification as any other proof (GroveDB Merkle proof plus Tenderdash consensus signature), so the result carries the same trust model as other proven Platform responses.

For the exact request and response shapes, see the [DAPI Platform endpoints reference](../reference/dapi-endpoints-platform-endpoints.md).

## Composed proofs

Multiple related reads can be answered with a single merged proof. A [chained query](../reference/query-syntax.md#chained-queries) uses the results of one query to select documents returned by another, while a [composite query](../reference/query-syntax.md#composite-queries) returns a page together with related documents, counts, or independent sibling results.

All result sets are proven against the same quorum-signed state root. For dependent reads, the client reconstructs the derived query from the proven source results and verifies that the complete response matches the requested composition. This enables applications to verify multi-step reads in one round trip instead of requesting and joining separately proven results.

## Requesting and verifying proofs

### DAPI integration

The Decentralized API (DAPI) provides the interface for requesting proofs. When making queries, clients can set the `prove` parameter to receive a cryptographic proof in place of the unverified data; the data itself is recovered from the proof during verification.

Without proofs, clients must trust that the DAPI node is returning accurate data. With proofs enabled, clients can verify responses independently, treating DAPI nodes as untrusted data carriers rather than trusted authorities.

:::{note}
The Dash Platform SDKs handle proof verification automatically when proofs are requested. Developers using the SDK don't need to implement verification logic manually.
:::

### What verification confirms

When a proof verifies successfully, the client has cryptographic assurance that:

1. **Data integrity**: The data matches exactly what is stored in Platform state.
2. **Consensus agreement**: A valid validator quorum signed this state at a specific block height.
3. **Temporal accuracy**: The proof is tied to a specific block height and timestamp.
4. **Completeness**: For queries, all matching results are included (nothing omitted).

Proof verification also detects proof-of-absence, confirming when requested data genuinely doesn't exist rather than being withheld by a malicious node.

## Asset lock proofs

Asset lock proofs are a special category used when bringing Dash onto Platform. They prove that Dash has been locked on the Core blockchain (layer 1) to establish credits on Dash Platform (layer 2). The credits can fund an [identity](../explanations/identity.md), a [Platform address](../protocol-ref/address-system.md), or the [shielded pool](../explanations/shielded-pool.md).

### Instant asset lock proof

Uses Dash's InstantSend feature to prove funds are locked immediately:

- Contains the InstantSend lock proving transaction finality
- Includes the asset lock special transaction
- Enables immediate identity creation without waiting for block confirmations

This is the preferred method as it allows near-instant identity creation.

### Chain asset lock proof

Uses ChainLocks to prove funds are locked at a specific Core blockchain height:

- References the asset lock transaction by its outpoint
- Specifies the Core chain height where the transaction was chain-locked
- Provides finality guarantee through Dash's ChainLock mechanism

This method is used when InstantSend confirmation is not available.

:::{attention}
Asset lock proofs are verified by the network during identity creation and top-up, Platform address funding, and shielding directly from an asset lock. The locked funds cannot be spent on the Core chain once used to create Platform credits.
:::

## Related topics

- [Platform Consensus](../explanations/platform-consensus.md) - How Tenderdash and validator quorums work
- [Identity](../explanations/identity.md) - Identity creation using asset lock proofs
- [DAPI](../explanations/dapi.md) - The API layer for requesting proofs
- [Drive](../explanations/drive.md) - The storage layer that generates proofs
