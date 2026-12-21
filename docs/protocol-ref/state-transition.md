```{eval-rst}
.. _protocol-ref-state-transition:
```

# State transition

## State transition overview

 State transitions are the means for submitting data that creates, updates, or deletes Dash Platform data and results in a change to a new state. Each one must contain:

- [Common fields](#common-fields) present in all state transitions
- Additional fields specific to the type of action the state transition provides (e.g., [creating an identity](../protocol-ref/identity.md#identity-create))

### Fees

State transition fees are paid via the credits established when an identity is created. Credits are created at a rate of [1000 credits/satoshi](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/balances/credits.rs#L43). Fees for actions vary based on parameters related to storage and computational effort that are defined in [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/fee/default_costs/constants.rs).

### Size

Through protocol version 15, state transitions are limited to a maximum size of [20 KiB / 20,480 bytes](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L163). **Updated in 5.2.0.** From protocol version 16, the limit is [65,535 bytes](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v6.rs#L71), except that Data Contract Create and Data Contract Update transitions may be up to [112,000 bytes](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v6.rs#L73). The first byte of the serialized transition [selects which limit applies](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-dpp/src/state_transition/mod.rs#L627-L636), so only these two transition types get the larger one.

### Common fields

The list of common fields used by multiple state transitions is defined in [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/common_fields.rs). State transitions draw from the following common fields:

| Field | Type | Size | Description |
| --- | --- | --- | --- |
| `$formatVersion` | unsigned integer | 16 bits | The state transition format version (FeatureVersion). Currently `0` for most transitions, `1` for Batch. This is not the global Platform protocol version, which is negotiated separately. |
| `type` | unsigned integer | 8 bits | State transition type discriminator (defined in [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transition_types.rs#L22)). See [State Transition Types](#state-transition-types) for the full list. |
| `userFeeIncrease` | unsigned integer | 16 bits | Extra fee to prioritize processing if the mempool is full. Typically set to zero. |
| `signature` | array of bytes | 65 or 96 bytes | Signature of state transition data. Present on identity-signed and asset-lock-signed transitions (types 0-9, 13, 18, 21, and 23-25): 65 bytes for ECDSA signatures or 96 bytes for BLS signatures. |
| `inputWitnesses` | array | Varies | Address-ownership witnesses. Present on address-authorized transitions (types 10-15); may be empty when the transition has no address inputs. |
| `spendAuthSig`<br>`bindingSignature` | array of bytes | 64 bytes each | Orchard authorization carried by shielded transitions (types 15-22 and 26-29). `spendAuthSig` appears on each action; `bindingSignature` appears at the transition level. Both also appear in the bundles of [token shielded pool transitions](token.md#token-shielded-pool-transitions) carried in a Batch (type 1). See [Shielded Transition Signing](shielded-pool.md#shielded-transition-signing). |

:::{note}
The [masternode vote](#masternode-vote) transition does not include the `userFeeIncrease` field. Neither do the shielded transitions other than [Shield](shielded-pool.md#shield) and [Shield from Identity](shielded-pool.md#shield-from-identity): types 16-20, 22, and 26-29 omit it.
:::

Additionally, the identity-signed state transitions (types 0, 1, 4-9, 21, and 23-25) include:

| Field | Type | Size | Description |
| --- | --- | --- | --- |
| `signaturePublicKeyId` | unsigned integer | 32 bits | The `id` of the [identity public key](../protocol-ref/identity.md#identity-publickeys) that signed the state transition (`=> 0`) |

## State transition types

Dash Platform Protocol defines the following [state transition types](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transition_types.rs#L22-L54). Most are documented in detail on the protocol reference page for the feature they operate on. Batch and Masternode Vote do not have a dedicated feature page; their formats are documented inline below.

| Type | Name | Documented in |
| --- | --- | --- |
| 0 | Data Contract Create | [Data Contract Create](data-contract.md#data-contract-create) |
| 1 | Batch | [Batch](#batch) (below) |
| 2 | Identity Create | [Identity Create](identity.md#identity-create) |
| 3 | Identity Top-Up | [Identity Top-Up](identity.md#identity-top-up) |
| 4 | Data Contract Update | [Data Contract Update](data-contract.md#data-contract-update) |
| 5 | Identity Update | [Identity Update](identity.md#identity-update) |
| 6 | Identity Credit Withdrawal | [Identity Credit Withdrawal](identity.md#identity-credit-withdrawal) |
| 7 | Identity Credit Transfer | [Identity Credit Transfer](identity.md#identity-credit-transfer) |
| 8 | Masternode Vote | [Masternode Vote](#masternode-vote) (below) |
| 9 | Identity Credit Transfer to Addresses | [Identity Credit Transfer to Addresses](address-system.md#identity-credit-transfer-to-addresses) |
| 10 | Identity Create from Addresses | [Identity Create from Addresses](address-system.md#identity-create-from-addresses) |
| 11 | Identity Top-Up from Addresses | [Identity Top-Up from Addresses](address-system.md#identity-top-up-from-addresses) |
| 12 | Address Funds Transfer | [Address Funds Transfer](address-system.md#address-funds-transfer) |
| 13 | Address Funding from Asset Lock | [Address Funding from Asset Lock](address-system.md#address-funding-from-asset-lock) |
| 14 | Address Credit Withdrawal | [Address Credit Withdrawal](address-system.md#address-credit-withdrawal) |
| 15 | Shield | [Shield](shielded-pool.md#shield) |
| 16 | Shielded Transfer | [Shielded Transfer](shielded-pool.md#shielded-transfer) |
| 17 | Unshield | [Unshield](shielded-pool.md#unshield) |
| 18 | Shield from Asset Lock | [Shield from Asset Lock](shielded-pool.md#shield-from-asset-lock) |
| 19 | Shielded Withdrawal | [Shielded Withdrawal](shielded-pool.md#shielded-withdrawal) |
| 20 | Identity Create from Shielded Pool | [Identity Create from Shielded Pool](shielded-pool.md#identity-create-from-shielded-pool) |
| 21 | Shield from Identity | [Shield from Identity](shielded-pool.md#shield-from-identity) **Added in 5.0.0.** |
| 22 | Identity Top-Up from Shielded Pool | [Identity Top-Up from Shielded Pool](shielded-pool.md#identity-top-up-from-shielded-pool) **Added in 5.0.0.** |
| 23 | Identity Key Limits Update | [Identity Key Limits Update](identity.md#identity-key-limits-update) **Added in 5.0.0.** |
| 24 | Contract User Moderation | [Contract User Moderation](data-contract.md#contract-user-moderation) **Added in 5.0.0.** |
| 25 | Contract Fee Claim | [Contract Fee Claim](data-contract.md#contract-fee-claim) **Added in 5.0.0.** |
| 26 | Token Shielded Transfer with Shielded Fee | [Token Shielded Transfer with Shielded Fee](shielded-pool.md#token-shielded-transfer-with-shielded-fee) **Added in 5.0.0.** |
| 27 | Token Unshield with Shielded Fee | [Token Unshield with Shielded Fee](shielded-pool.md#token-unshield-with-shielded-fee) **Added in 5.0.0.** |
| 28 | Token Purchase from Shielded Pool | [Token Purchase from Shielded Pool](shielded-pool.md#token-purchase-from-shielded-pool) **Added in 5.0.0.** |
| 29 | Private Document Create from Shielded Pool | [Private Document Create from Shielded Pool](shielded-pool.md#private-document-create-from-shielded-pool) **Added in 5.1.0.** |

### Batch

| Field | Type | Size | Description |
| --- | --- | --- | --- |
| `ownerId` | array of bytes | 32 bytes | [Identity](../protocol-ref/identity.md) submitting the document(s) or token action(s) |
| `transitions` | array of transition objects | Varies | A batch of [document](../protocol-ref/document.md#document-overview) or token actions (currently limited to [1 object per batch](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L166)) |

More detailed information about the `transitions` array can be found in the [document section](../protocol-ref/document.md). See the implementation in [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/document/batch_transition/v1/mod.rs#L30-L38).

### Masternode vote

| Field | Type | Size | Description |
| --- | --- | --- | --- |
| `proTxHash` | array of bytes | 32 bytes | An identifier based on a masternode or evonode's [provider registration transaction](inv:user:std#ref-txs-proregtx) hash |
| `voterIdentityId` | array of bytes | 32 bytes | The voter's [identity ID](../protocol-ref/identity.md#identity-id). This is a masternode identity based on the protx hash. |
| `vote` | [Vote](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/voting/votes/mod.rs#L45-L50) | Varies | Vote information |
| `nonce` | unsigned integer | 64 bits | Identity nonce for this transition to prevent replay attacks |

The `vote` is one of the following kinds:

- **Resource vote**: a vote on a [contested resource](../explanations/dpns.md#conflict-resolution). It carries the vote poll that identifies the contest and the voter's choice for it.
- **Yes/no vote** (protocol version 15+): a [vote on a yes/no poll](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/voting/votes/yes_no_vote/v0/mod.rs#L34-L39), such as the poll a decision proposal opens. It names the poll by its ID (`votePollId`) and answers `yes`, `no`, or `abstain` (`voteChoice`).

See the implementation in [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/identity/masternode_vote_transition/v0/mod.rs#L43-L53).

## State transition signing

State transitions must be cryptographically signed to prove that an authorized party submitted them. Signing methods differ in the source of the private key. The following table specifies which signing method is used by each state transition type:

| Signing Method | State Transitions |
| --- | --- |
| [Identity](#signing-with-identity) | Batch, Contract create, Contract update, Identity update, Identity credit transfer, Identity credit transfer to addresses, Identity credit withdrawal, Masternode vote, Shield from identity\*\*, Identity key limits update, Contract user moderation, Contract fee claim |
| [Asset lock](#signing-with-asset-lock) | Identity create, Identity top-up, Address funding from asset lock\*, Shield from asset lock\*\* |
| [Address witness](#signing-with-address-witness) | Identity create from addresses, Identity top-up from addresses, Address funds transfer, Address credit withdrawal, Address funding from asset lock\*, Shield\*\* |
| [Shielded (Orchard)](shielded-pool.md#shielded-transition-signing) | Shield\*\*, Shielded transfer, Unshield, Shield from asset lock\*\*, Shielded withdrawal, Identity create from shielded pool, Shield from identity\*\*, Identity top up from shielded pool, Token shielded transfer with shielded fee, Token unshield with shielded fee, Token purchase from shielded pool, Private document create from shielded pool |

\* Address funding from asset lock requires both an asset lock signature and address witnesses (`input_witnesses`).

\*\* Shielded transitions are always authorized by Orchard bundle signatures (per-action `spendAuthSig` plus the transition-level `bindingSignature`). Shield additionally carries address witnesses for its transparent address inputs; Shield from asset lock additionally carries an asset-lock ECDSA signature; Shield from identity additionally carries an identity signature (`signature` and `signaturePublicKeyId`) made with a CRITICAL transfer key.

Starting in protocol version 15, an ECDSA signature that is checked by recovering its public key must be in low-S form and carry the header of a compressed key (`31 + recovery id`). This covers signatures by an identity's `ECDSA_HASH160` key (including masternode votes), [P2PKH address witnesses](address-system.md#address-witness), and asset lock signatures. A signature with S in the upper half of the curve order, or with a header naming an uncompressed key, is rejected as invalid. Standard signers already produce the accepted form. See the [verification in rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/util/ecdsa/verify_hash_signature/v1/mod.rs#L13-L25).

:::{note}
Address-based state transitions (types 9-14) were introduced in Protocol Version 11. For detailed information on these transitions, see [Address-Based State Transitions](address-system.md).
:::

### Signing with asset lock

The identity create and top-up state transition signatures are unique in that they must be signed by the private key used in the Core chain asset lock transaction funding the identity. The signing process consists of the following steps:

1. **Create a canonical, signable state transition** encoded using [Bincode](https://github.com/bincode-org/bincode).
   - Exclude the `signature` field and any other non-signable fields indicated in the [table below](#non-signable-fields).
2. **Calculate the double SHA-256 hash** of the encoded signable state transition.
3. **Sign the computed hash** using the private key associated with the asset lock transaction.
4. **Store the signature** in the state transition's `signature` field.
5. **For *identity create* only, sign any public keys** as described in the [signing public keys](#signing-public-keys) section.
6. **Finalize the state transition** by re-encoding it with Bincode, including all previously excluded fields such as `signature`.

### Signing with identity

Most state transitions must be signed by a private key associated with the identity creating the state transition. Each transition requires a key of a minimum [security level](./identity.md#public-key-securitylevel); some accept a range of levels. Only [identity update](identity.md#identity-update) requires a MASTER key (level `0`); every other transition requires at least a CRITICAL key (level `1`).

| State transition | Accepted security level(s) |
| --- | --- |
| Identity update | MASTER (`0`) |
| Identity key limits update | MASTER or CRITICAL (`0`-`1`). A CRITICAL signing key must not carry key limits itself |
| Identity credit transfer, Identity credit transfer to addresses, Identity credit withdrawal, Data contract update, Shield from identity, Contract user moderation, Contract fee claim | CRITICAL (`1`) |
| Data contract create | CRITICAL or HIGH (`1`-`2`) |
| Batch (document/token), Masternode vote | CRITICAL, HIGH, or MEDIUM (`1`-`3`) |

A batch that contains any token transition (including the [token shielded pool transitions](token.md#token-shielded-pool-transitions)) requires a [CRITICAL (`1`) key](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/document/batch_transition/methods/v0/mod.rs#L151-L156). An identity must therefore hold a MASTER key for identity updates and, for the other transitions it signs, a key meeting that transition's minimum level.

Starting in protocol version 15, a key that carries [key limits](identity.md#public-key-limits) (a budget or an expiry) cannot sign a data contract create or data contract update. See the [validation in rs-drive-abci](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-drive-abci/src/execution/validation/state_transition/common/validate_state_transition_identity_signed/v2/mod.rs#L37-L76).

The process to sign state transitions using an identity consists of the following steps:

1. **Create a canonical, signable state transition** encoded using [Bincode](https://github.com/bincode-org/bincode).
   - Certain fields must excluded before signing. See the [non-signable fields table](#non-signable-fields) for details.
2. **Calculate the double SHA-256 hash** of the encoded signable state transition.
3. **Sign the computed hash** using the identity's relevant private key.
4. **Store the signature** in the state transition's `signature` field
5. **For *identity update* only, sign any added public keys** as described in the [signing public keys](#signing-public-keys) section.
6. **Finalize the state transition** by re-encoding it with Bincode, including all previously excluded fields such as `signature`.

### Signing with address witness

Address-based state transitions (types 10-12, 14) use address witnesses to prove ownership of Platform addresses. Unlike identity-signed transitions, these do not require an existing identity. Instead, each input address requires a corresponding witness containing cryptographic proof of address ownership.

:::{note}
Identity credit transfer to addresses (type 9) is **not** signed with address witnesses — it uses identity signing because it requires an existing identity.
:::

The process to sign state transitions using address witnesses consists of the following steps:

1. **Create a canonical, signable state transition** encoded using [Bincode](https://github.com/bincode-org/bincode).
   - Exclude the `input_witnesses` field and any other non-signable fields.
2. **Calculate the double SHA-256 hash** of the encoded signable state transition.
3. **For each input address**, create an appropriate witness:
   - **P2PKH addresses**: Create a recoverable ECDSA signature (65 bytes) using the private key that derives the address.
   - **P2SH multisig addresses**: Collect the required number of signatures and include the redeem script.
4. **Store witnesses** in the state transition's `input_witnesses` field in the same order as inputs.
5. **Finalize the state transition** by re-encoding it with Bincode, including all previously excluded fields.

For detailed information on address witnesses and Platform addresses, see [Address-Based State Transitions](address-system.md#common-components).

### Signing public keys

Public keys can be added to an identity by the identity create or identity update state transitions. Any new public keys must include a signature to prove that the associated private key is accessible. To sign new public keys:

1. **Get the double SHA-256 hash** of the encoded signable state transition from step 2 of the [signing with asset lock](#signing-with-asset-lock) or [signing with identity](#signing-with-identity) section.
2. **Sign each new public key**:
   - Use the private key that derived the public key to sign the hash.
   - Store the result in the public key's `signature` field.

### Signing shielded transitions

With one exception, shielded transitions are not signed by an identity public key or an address private key at the transition level and do not include `signature` or `signaturePublicKeyId` fields. The exception is Shield from identity, which is signed by the funding identity like an identity credit transfer; only its `signature` and `signaturePublicKeyId` are excluded from the signable bytes. Authorization is carried instead by Orchard primitives attached to each action and to the bundle as a whole. Shield additionally carries [address witnesses](#signing-with-address-witness) over its address inputs, and Shield from asset lock additionally carries an [asset-lock ECDSA signature](#signing-with-asset-lock). Both `input_witnesses` (on Shield) and `signature` (on Shield from asset lock) are omitted from the bytes that feed the Platform sighash. The token shielded pool transitions (types 26-28) carry no transparent signature at all: each is authorized only by the Orchard signatures of its two bundles.

See [Shielded Transition Signing](shielded-pool.md#shielded-transition-signing) for the full signing model.

### Non-signable fields

This table shows the fields that must be excluded when creating state transition signatures. All transitions exclude the signature field. Some transitions contain other fields that must be excluded also. Click the state transition name to see the rs-dpp implementation for additional context.

| State transition | Signature | Signature public key ID | Identity ID | Identity public key signature(s) |
| - | :-: | :-: | :-: | :-: |
| [Batch](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/document/batch_transition/v1/mod.rs#L34-L37) | Exclude | Exclude | N/A | N/A |
| [Contract create](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/contract/data_contract_create_transition/v1/mod.rs#L60-L63) | Exclude | Exclude | N/A | N/A |
| [Contract update](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/contract/data_contract_update_transition/v0/mod.rs#L51-L54) | Exclude | Exclude | N/A | N/A |
| [Identity create](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/identity/identity_create_transition/v0/mod.rs#L49-L53) | Exclude | N/A | Exclude | [Exclude](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/identity/public_key_in_creation/v0/mod.rs#L56-L57) |
| [Identity top-up](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/identity/identity_topup_transition/v0/mod.rs#L44-L45) | Exclude | N/A | N/A | N/A |
| [Identity update](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/identity/identity_update_transition/v0/mod.rs#L63-L67) | Exclude | Exclude | N/A | [Exclude for any keys being added by the state transition](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/identity/public_key_in_creation/v0/mod.rs#L56-L57) |
| [Identity credit transfer](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/identity/identity_credit_transfer_transition/v0/mod.rs#L49-L52) | Exclude | Exclude | N/A | N/A |
| [Identity credit withdrawal](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/identity/identity_credit_withdrawal_transition/v1/mod.rs#L44-L47) | Exclude | Exclude | N/A | N/A |
| [Masternode vote](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/identity/masternode_vote_transition/v0/mod.rs#L49-L52) | Exclude | Exclude | N/A | N/A |
| [Shield from identity](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/shielded/shield_from_identity_transition/v0/mod.rs#L70-L73) | Exclude | Exclude | N/A | N/A |
| [Identity key limits update](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/identity/identity_key_limits_update_transition/v0/mod.rs#L62-L66) | Exclude | Exclude | N/A | N/A |
| [Contract user moderation](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/contract/contract_user_moderation_transition/v0/mod.rs#L482-L486) | Exclude | Exclude | N/A | N/A |
| [Contract fee claim](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/contract/contract_fee_claim_transition/v0/mod.rs#L50-L54) | Exclude | Exclude | N/A | N/A |

:::{note}
The table above does not cover the shielded transitions other than Shield from identity, which do not carry transition-level `signature` or `signaturePublicKeyId` fields. See [Signing Shielded Transitions](#signing-shielded-transitions).
:::
