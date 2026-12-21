```{eval-rst}
.. _protocol-ref-constants:
```

# Protocol constants

This page provides a comprehensive reference for all constants, limits, and default values defined in the Dash Platform Protocol implementation (rs-dpp).

## System limits

Maximum sizes and limits for various Platform components.

| Limit | Value | Description | Source |
| --- | --- | --- | --- |
| Max contract size | **Updated in 5.2.0.**<br>Through protocol version 15: 65,000 bytes<br>Protocol version 16+: 100,000 bytes | Maximum serialized data contract. Through protocol version 15 it is measured in the format state transitions carry. From protocol version 16 it applies to the serialized contract without compiled document types, including the time fields Platform writes: the format version 3 stored bytes of a contract held as typed definitions, or the format version 1 size of one still held as JSON schemas | [through v15](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_contract_versions/v6.rs#L39), [v16+](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/dpp_versions/dpp_contract_versions/v8.rs#L115) |
| Max compiled contract size | 1,048,576 bytes (1 MiB) | **Added in 5.1.0.** Maximum size of a data contract as stored compiled (protocol version 15 and later). Registration, update, and token configuration update refuse a contract that would exceed it | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v5.rs#L48) |
| Max field value size | 5,120 bytes (5 KiB)<br>Protocol version 16+, on elected-moderated document types: 64,000 bytes | Maximum single field value. **Updated in 5.2.0.** From protocol version 16, one value of a document (a string, byte array, or identifier, at any depth) may hold up to 64,000 bytes on a document type whose moderators are elected and can delete any document of that type at any time, except for the values a deletion keeps public, which stay at 5,120 bytes | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L137), [64,000 bytes](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v6.rs#L75) |
| Max document value depth | 256 nested containers | Maximum nesting depth within a document property value (protocol version 13 and later; unbounded earlier) | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L140) |
| Max state transition size | **Updated in 5.2.0.**<br>Through protocol version 15: 20,480 bytes (20 KiB)<br>Protocol version 16+: 65,535 bytes, or 112,000 bytes for a Data Contract Create or Data Contract Update | Maximum serialized state transition, checked before the transition is decoded. From protocol version 16, the first byte of the serialized transition selects the limit, and only Data Contract Create and Data Contract Update get the larger one | [through v15](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L163), [v16+](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v6.rs#L71), [v16+ contract limit](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v6.rs#L73), [limit selection](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-dpp/src/state_transition/mod.rs#L627-L636) |
| Max transitions in documents batch | 1 | Maximum transitions per batch state transition (document and token transitions counted together) | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L166) |
| Withdrawals per block | 4 | Maximum withdrawal transactions per block | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L167) |
| Retry signing expired withdrawals per block | 1 | Max expired withdrawal retries per block | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L168) |
| Max withdrawal amount | **Updated in 5.2.0.**<br>Through protocol version 15: 50,000,000,000,000 credits<br>Protocol version 16+: 400,000,000,000,000 credits | Maximum per withdrawal: 500 Dash through protocol version 15, 4000 Dash from protocol version 16. From protocol version 16 the limit applies after the Core fee, so a withdrawal of 4000 Dash plus that fee pays out exactly 4000 Dash. A withdrawal that reserves more than 1500 Dash (the floor of the Core credit pool unlock limit below) is accepted only while Platform holds at least 50,000 Dash of credits (5,000,000,000,000,000 credits) | [through v15](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L169), [v16+](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v6.rs#L81), [50,000 Dash minimum](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v6.rs#L83), [large withdrawal rule](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-dpp/src/withdrawal/large_withdrawal_requirement.rs#L33-L59) |
| Daily withdrawal limit | Protocol versions 8-13: 200,000,000,000,000 credits (2000 Dash)<br>Protocol versions 14-15: 15% of the credits Platform held one day earlier, never below the max withdrawal amount (500 Dash)<br>Protocol version 16+: 15% of the credits Platform held one day earlier, never below the most one withdrawal may reserve (4000.0128535 Dash) | The relative limit added in 5.0.0 is `max(day-old total × 15%, floor)` and has no fixed upper bound. The floor is the max withdrawal amount (500 Dash) through protocol version 15. **Updated in 5.2.0.** From protocol version 16 the floor is the most one withdrawal may reserve: the max withdrawal amount (4000 Dash) plus the Core fee of an asset unlock transaction (190 bytes) at the [highest Core fee rate](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v4.rs#L188) (6,765 duffs per byte, 0.0128535 Dash). A Platform holding less than about 26,667 Dash therefore has a daily limit at that floor. Credit inflows recorded after the day-old snapshot (asset locks and epoch Core rewards) are added in full to this daily maximum, not to the base before the 15% is taken, so the remaining limit is `max(day-old total × 15%, floor) + inflows since the snapshot − withdrawals since the snapshot` (floored at zero) and counts net outflow ([rs-drive](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-drive/src/drive/identity/withdrawals/calculate_current_withdrawal_limit/v1/mod.rs#L95-L122)). Until a full day of credit history is available after activation, the limit is the previous 2000 Dash plus the credits received since. Withdrawals must also fit the Core credit pool unlock limit below. | [v8-v13](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/withdrawal/daily_withdrawal_limit/v1/mod.rs#L6-L9), [v14-v15](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/withdrawal/daily_withdrawal_limit/v2/mod.rs#L23-L47), [v16+](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-dpp/src/withdrawal/daily_withdrawal_limit/v3/mod.rs#L20-L51) |
| Core credit pool unlock limit | 15% of Core's credit pool balance at the window start, at least 150,000,000,000,000 credits (1500 Dash) | **Added in 5.0.0.** Platform pools a withdrawal only while Core's credit pool would drop by at most this amount over the Core credit pool window, counting withdrawals already queued or broadcast but not yet completed. A stricter copy of Core v24's unlock rule (20%, 2000-Dash floor), so Platform does not pool more than Core mines | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L171-L172) |
| Core credit pool window | 576 Core blocks (100 on regtest) | **Added in 5.0.0.** Window over which the Core credit pool unlock limit is measured (Core's `CreditPoolPeriodBlocks`) | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L173-L174) |
| Max group member count | 256 | Maximum members of a change-control group defined in a data contract (renamed from `max_contract_group_size` in 5.0.0; unrelated to [contract groups](#contract-groups-and-moderation)) | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L178) |
| Max token redemption cycles | 128 | Maximum redemption cycles | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L203) |
| Max contenders per contest | 1,000 | **Added in 5.0.0.** Maximum contenders a contested document vote poll accepts | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L202) |
| Yes/no vote poll duration | Min: 604,800,000 ms (1 week)<br>Max: 2,419,200,000 ms (4 weeks) | **Added in 5.1.0.** Bounds on how long a yes/no vote poll runs, from the block that opens it to its end date | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L188-L189) |
| Min yes/no vote poll supermajority | 50% | **Added in 5.1.0.** Smallest pass threshold a yes/no vote poll may set (a simple majority) | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L190) |
| Max yes/no vote poll minimum voting power | 2,000, or 50% of the total voting power | **Added in 5.1.0.** Largest minimum voting power a yes/no vote poll may require, as a fixed amount or as a share of the total | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L186-L187) |
| Yes/no vote strength | Masternode: 1<br>Evonode: 4 | **Added in 5.1.0.** Voting power a masternode's or evonode's yes/no vote carries | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L191-L192) |
| Max shielded transition actions | 16 | Consensus cap on [actions](shielded-pool.md#actions) per shielded transition. The effective limit is 6: each action adds ~2,681 bytes to the transition (the 408-byte serialized action plus ~2,273 bytes of Halo 2 proof), so larger transitions exceed the max state transition size | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L212) |
| Max time-range overlap factor | 24 | **Added in 5.0.0.** Maximum `range / step` for a [`timeRange`](data-contract-document.md#document-indices) index, so at most 24 windows overlap at any timestamp | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L214) |
| Max time-range TTL | 604,800 seconds (1 week) | **Added in 5.0.0.** Maximum `ttl` a [`timeRange`](data-contract-document.md#document-indices) index may declare | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L215) |
| Min time-range TTL drop operations per write | 32 | **Added in 5.0.0.** Minimum expired-entry cleanup operations Drive performs on each write into a `ttl` index | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L216) |
| Max time-range phase | 31,536,000 seconds (365 days) | **Added in 5.0.0.** Maximum `phase` offset a [`timeRange`](data-contract-document.md#document-indices) index may declare | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/index/mod.rs#L107) |
| Core dust relay fee | 3,000 duffs/kB | **Added in 5.0.0.** Used to compute the Core dust threshold of a withdrawal's output script (546 duffs for P2PKH). An expired withdrawal whose whole amount is below it is marked `FAILED` instead of being re-signed | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L176) |
| Min GroveDB proof envelope version | 1 | **Added in 5.0.0.** Client-side proof verification policy, not a consensus rule: clients reject the legacy V0 proof envelope at every protocol version. Nodes have served V1 since protocol version 12 | [rs-drive](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-drive/src/verify/grovedb_proof_envelope.rs#L15) |
| Max CBOR encoded length | 16,384 bytes (16 KiB) | Maximum CBOR encoding size (defined as `MAX_ENCODED_KBYTE_LENGTH = 16` kibibytes) | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/util/cbor_serializer.rs#L8) |
| Contract deserialization limit | 15,000 | Maximum contract deserialization | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/serialized_version/mod.rs#L44) |

## Credit system

Credits are the unit of account for fees on Dash Platform. They are created from Dash locked on the Core blockchain.

| Constant | Value | Description | Source |
| --- | --- | --- | --- |
| `CREDITS_PER_DUFF` | 1,000 | Credits created per duff (satoshi) | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/balances/credits.rs#L43) |
| `MAX_CREDITS` | 9,223,372,036,854,775,807 | Maximum credit value (i64::MAX) | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/balances/credits.rs#L41) |

**Conversion**: 1 Dash = 100,000,000 duffs = 100,000,000,000 credits

## Protocol fees

### Base processing

These constants define the base costs for state transition processing.

| Constant | Value (Credits) | Description | Source |
| --- | --- | --- | --- |
| `BASE_ST_PROCESSING_FEE` | 10,000 | Base state transition processing fee | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/fee/default_costs/constants.rs#L3) |
| `DEFAULT_USER_TIP` | 0 | Default priority tip | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/fee/default_costs/constants.rs#L4) |
| `STORAGE_CREDIT_PER_BYTE` | 5,000 | Storage cost per byte | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/fee/default_costs/constants.rs#L5) |
| `PROCESSING_CREDIT_PER_BYTE` | 12 | Processing cost per byte | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/fee/default_costs/constants.rs#L6) |
| `DELETE_BASE_PROCESSING_COST` | 2,000 | Base deletion cost | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/fee/default_costs/constants.rs#L7) |
| `READ_BASE_PROCESSING_COST` | 8,400 | Base read cost | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/fee/default_costs/constants.rs#L8) |
| `WRITE_BASE_PROCESSING_COST` | 6,000 | Base write cost | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/fee/default_costs/constants.rs#L9) |

### State transition pricing

These constants define minimum values required for a state transition to be considered valid.

| State Transition | Min Fee (Credits) | Min Fee (Dash) | Source |
| --- | --- | --- | --- |
| Credit Transfer | 100,000 | 0.000001 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/state_transition_min_fees/v1.rs#L4) |
| Credit Transfer to Addresses | 500,000 | 0.000005 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/state_transition_min_fees/v1.rs#L5) |
| Credit Withdrawal | 400,000,000 | 0.004 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/state_transition_min_fees/v1.rs#L6) |
| Identity Update | 100,000 | 0.000001 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/state_transition_min_fees/v1.rs#L7) |
| Document Batch (per sub-transition) | 100,000 | 0.000001 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/state_transition_min_fees/v1.rs#L8) |
| Contract Create | 100,000 | 0.000001 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/state_transition_min_fees/v1.rs#L9) |
| Contract Update | 100,000 | 0.000001 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/state_transition_min_fees/v1.rs#L10) |
| Masternode Vote | 100,000 | 0.000001 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/state_transition_min_fees/v1.rs#L11) |
| Address Credit Withdrawal | 400,000,000 | 0.004 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/state_transition_min_fees/v1.rs#L13) |
| Address Funds Transfer (per input) | 500,000 | 0.000005 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/state_transition_min_fees/v1.rs#L14) |
| Address Funds Transfer (per output) | 6,000,000 | 0.00006 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/state_transition_min_fees/v1.rs#L15) |
| Identity Create (base) | 2,000,000 | 0.00002 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/state_transition_min_fees/v1.rs#L16) |
| Identity Key (per key at creation) | 6,500,000 | 0.000065 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/state_transition_min_fees/v1.rs#L17) |
| Identity Top-Up (base) | 500,000 | 0.000005 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/state_transition_min_fees/v1.rs#L18) |

### Execution and resource pricing

These fees meter execution and resource usage. They do not affect validity, but determine total cost.

#### Processing

Fees for specific operations during state transition processing.

| Operation | Fee (Credits) | Source |
| --- | --- | --- |
| Fetch identity balance | 10,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/processing/v1.rs#L4) |
| Fetch identity revision | 9,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/processing/v1.rs#L5) |
| Fetch identity balance and revision | 15,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/processing/v1.rs#L6) |
| Fetch identity key by ID | 9,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/processing/v1.rs#L7) |
| Fetch identity token balance | 10,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/processing/v1.rs#L8) |
| Fetch prefunded specialized balance | 10,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/processing/v1.rs#L9) |
| Fetch key with type, nonce and balance | 12,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/processing/v1.rs#L10) |
| Fetch single identity key | 10,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/processing/v1.rs#L11) |
| Network threshold signing | 100,000,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/processing/v1.rs#L12) |
| Validate key structure | 50 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/processing/v1.rs#L13) |

#### Storage

Fees related to data storage operations.

| Operation | Fee (Credits) | Source |
| --- | --- | --- |
| Storage disk usage (per byte) | 27,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/storage/v1.rs#L6) |
| Storage processing (per byte) | 400 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/storage/v1.rs#L7) |
| Storage load (per byte) | 20 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/storage/v1.rs#L8) |
| Non-storage load (per byte) | 10 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/storage/v1.rs#L9) |
| Storage seek | 2,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/storage/v1.rs#L10) |
| TTL ephemeral disk usage (per byte) | 270 | **Added in 5.0.0.** Charged as processing for bytes written under a [`timeRange` `ttl`](data-contract-document.md#document-indices) index instead of the storage rate; not refunded on removal. [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/storage/v1.rs#L23) |

#### Cryptographic operations

##### Signature verification

Fees for verifying different signature types.

| Key Type | Verification Fee (Credits) | Source |
| --- | --- | --- |
| ECDSA Secp256k1 | 15,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/signature/v1.rs#L4) |
| BLS 12-381 | 300,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/signature/v1.rs#L5) |
| ECDSA Hash160 | 15,500 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/signature/v1.rs#L6) |
| BIP13 Script Hash | 300,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/signature/v1.rs#L7) |
| EdDSA 25519 Hash160 | 3,500 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/signature/v1.rs#L8) |

##### Hashing

Fees for cryptographic hash operations.

| Operation | Fee (Credits) | Source |
| --- | --- | --- |
| Single SHA256 (base) | 100 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/hashing/v1.rs#L4) |
| Blake3 (base) | 100 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/hashing/v1.rs#L5) |
| SHA256 + RIPEMD160 (base) | 6,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/hashing/v1.rs#L6) |
| SHA256 (per block) | 5,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/hashing/v1.rs#L7) |
| Blake3 (per block) | 300 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/hashing/v1.rs#L8) |
| RIPEMD160 (per block) | 5,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/hashing/v1.rs#L9) |
| Sinsemilla (base) | 40,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/hashing/v1.rs#L10) |

#### Data contract validation

Fees for validating data contract structure during state transition processing.

| Fee Type | Amount (Credits) | Source |
| --- | --- | --- |
| Document type base fee | 500 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_validation/v1.rs#L5) |
| Schema size fee (per byte) | 10 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_validation/v1.rs#L6) |
| Per property fee | 40 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_validation/v1.rs#L7) |
| Non-unique index base fee | 50 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_validation/v1.rs#L8) |
| Non-unique index per property fee | 30 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_validation/v1.rs#L9) |
| Unique index base fee | 100 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_validation/v1.rs#L10) |
| Unique index per property fee | 60 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_validation/v1.rs#L11) |

#### Document TTL

:::{versionadded} 5.0.0
:::

Documents of a type that declares a `ttl` are stored without a storage refund. Instead of the perpetual storage rate, each byte the document writes is priced by its remaining lifetime, and the document prepays the processing cost of its eventual deletion.

| Fee | Amount (Credits) | Source |
| --- | --- | --- |
| Lifetime up to 1 hour (per byte) | 1 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/document_ttl/v1.rs#L15-L18) |
| Lifetime up to 1 day (per byte) | 4 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/document_ttl/v1.rs#L19-L22) |
| Lifetime up to 2 days (per byte) | 8 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/document_ttl/v1.rs#L23-L26) |
| Lifetime up to 4 days (per byte) | 15 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/document_ttl/v1.rs#L27-L30) |
| Lifetime up to 7 days (per byte) | 26 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/document_ttl/v1.rs#L31-L34) |
| Longer lifetimes (per byte, per 788,400-second period spanned, rounded up) | 34 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/document_ttl/v1.rs#L36-L37) |
| Deletion prepayment (base) | 1,200,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/document_ttl/v1.rs#L41) |
| Deletion prepayment (per index level) | 400,000 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/document_ttl/v1.rs#L42) |
| Deletion prepayment (per document byte) | 420 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/document_ttl/v1.rs#L47) |

#### Document references

:::{versionadded} 5.0.0
:::

| Fee | Amount (Credits) | Description | Source |
| --- | --- | --- | --- |
| `chooseFirst` candidate | 100,000 | Per-candidate unit of the `refersTo` `chooseFirst` scan budget (100,000 credits × max `chooseFirst` candidates). The scan's actual cost is charged, up to that budget; check tx requires the signer to hold the full budget beyond the estimated fee. From protocol version 15, each competitor's `validWhen` hash is also charged in full by the blocks it hashes, even past that budget, and check tx reserves that hash cost for a create that may scan competitors ([v15 notes](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/v15.rs#L1195-L1203)) | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/document_reference/v1.rs#L40) |
| `where` list element | 100 | Charged per list element a `refersTo` `where` entry reads | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/document_reference/v1.rs#L41) |
| `documentTypeRequirements` comparison | 100 | **Added in 5.1.0.** Charged per comparison in an upper bound computed from the requirements and the size of the named document type, before checking the document type a `refersTo` names through the referring document (`"$self.<property>"`) against its `documentTypeRequirements`. Billed even when the type does not meet them | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/document_reference/v1.rs#L42) |

#### Shielded fees

Fees for the zero-knowledge compute and storage of [shielded transitions](shielded-pool.md) that GroveDB metering does not price. The [minimum shielded fee](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/shielded/compute_minimum_shielded_fee/v0/mod.rs#L67-L99) for a bundle of `n` actions is `proof verification fee + n × per-action processing fee + n × storage bytes per action × (27,000 + 400)`, where 27,000 and 400 are the [storage disk usage and storage processing](#storage) rates per byte. Transitions that meter their storage instead charge only the [compute portion](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/shielded/compute_minimum_shielded_fee/v0/mod.rs#L28-L46) (proof verification plus per-action processing). A [Private Document Create from Shielded Pool](shielded-pool.md#private-document-create-from-shielded-pool) pays the minimum shielded fee plus, for each entry, the entry's bytes and the entry overhead at the storage rate and the entry processing fee.

| Fee | Amount | Source |
| --- | --- | --- |
| Proof verification (per bundle) | **Updated in 5.0.0.**<br>Through protocol version 13: 100,000,000 credits<br>Protocol version 14+: 40,000,000 credits | [through v13](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/drive_abci_versions/drive_abci_validation_versions/v9.rs#L433), [v14+](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/drive_abci_versions/drive_abci_validation_versions/v10.rs#L493) |
| Processing (per action) | 22,000,000 credits | [through v13](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/drive_abci_versions/drive_abci_validation_versions/v9.rs#L437), [v14+](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/drive_abci_versions/drive_abci_validation_versions/v10.rs#L502) |
| Storage bytes (per action) | **Updated in 5.0.0.**<br>Through protocol version 13: 344 bytes<br>Protocol version 14+: 550 bytes | [through v13](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/drive_abci_versions/drive_abci_validation_versions/v9.rs#L440), [v14+](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/drive_abci_versions/drive_abci_validation_versions/v10.rs#L511) |
| Private document entry processing (per entry) | **Added in 5.1.0.**<br>10,000,000 credits | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/private_document/v1.rs#L16) |
| Private document entry overhead (per entry) | **Added in 5.1.0.**<br>32 bytes, charged with the entry's own bytes at the storage rate | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/private_document/v1.rs#L17) |

### Voting

Fees related to contested document voting and decision proposals.

| Fee Type | Amount (Credits) | Amount (Dash) | Source |
| --- | --- | --- | --- |
| Contested document vote resolution fund | **Updated in 5.0.0.**<br>Through protocol version 13: 20,000,000,000<br>Protocol version 14+: 10,000,000,000 | 0.2<br>0.1 | [through v13](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/vote_resolution_fund_fees/v1.rs#L4), [v14+](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/vote_resolution_fund_fees/v2.rs#L6) |
| Contested document unlock fund | 400,000,000,000 | 4.0 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/vote_resolution_fund_fees/v1.rs#L5) |
| Single vote cost | **Updated in 5.0.0.**<br>Through protocol version 13: 10,000,000<br>Protocol version 14+: 2,000,000 | 0.0001<br>0.00002 | [through v13](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/vote_resolution_fund_fees/v1.rs#L6), [v14+](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/vote_resolution_fund_fees/v2.rs#L8) |
| Moderation election vote resolution fund | 50,000,000,000 | 0.5 | **Added in 5.0.0.** Paid by each application in a moderation team election. [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/vote_resolution_fund_fees/v2.rs#L10) |
| Decision proposal fund | 50,000,000,000 | 0.5 | **Added in 5.1.0.** Stated by each decision proposal create as its [`$prefundedVotingBalance`](document.md#document-create-transition). It prefunds the masternode votes on the yes/no poll the proposal opens. [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/vote_resolution_fund_fees/v3.rs#L8) |
| Multiple-choice proposal processing fee | 20,000,000,000 | 0.2 | **Added in 5.1.0.** Paid by each multiple-choice proposal create, which opens no poll and prefunds no votes. [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/vote_resolution_fund_fees/v3.rs#L11) |

**Added in 5.0.0.** Starting in protocol version 14, the first [250 contenders](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/vote_resolution_fund_fees/v2.rs#L14) of a contest pay the vote resolution fund, and the fund then doubles for every [50 additional contenders](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/vote_resolution_fund_fees/v2.rs#L15) (twice the fund for the 251st to 300th contender, up to 32,768 times the fund for the 951st to 1,000th).

## Identity model

### Identity limits

| Limit | Value | Description | Source |
| --- | --- | --- | --- |
| Max public keys per identity | 15,000 | Maximum keys an identity can have | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/identity/fields.rs#L7) |
| Max keys in creation | 6 | Keys allowed at identity creation | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_state_transition_versions/v4.rs#L23) |
| Identity nonce value filter | 0xFFFFFFFFFF | 40-bit nonce filter | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/identity/identity_nonce.rs#L15) |
| Max missing identity revisions | 24 | Maximum revision gaps | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/identity/identity_nonce.rs#L17) |

### Identity create fees

| Requirement | Value | Description | Source |
| --- | --- | --- | --- |
| Min asset lock balance | 200,000 duffs | 0.002 Dash minimum | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_state_transition_versions/v4.rs#L25) |
| Min top-up balance | 50,000 duffs | 0.0005 Dash minimum | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_state_transition_versions/v4.rs#L26) |
| Min address funding balance | 50,000 duffs | 0.0005 Dash minimum | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_state_transition_versions/v4.rs#L27) |
| Min identity funding amount | 200,000 credits | Minimum for address-based creation | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_state_transition_versions/v4.rs#L48) |
| Max asset-lock transaction inputs | 100 | Maximum Core inputs in an asset-lock transaction used to fund an identity or top-up (introduced in protocol v3 to prevent stuck funds; v1/v2 had no effective limit). From protocol version 15, the cap applies only to InstantSend asset lock proofs; a ChainLock proof may redeem an asset lock transaction with more inputs | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_state_transition_versions/v4.rs#L30) |

## Document & data contract model

### Document and index limits

| Limit | Value | Description | Source |
| --- | --- | --- | --- |
| Max indexed string length | 63 characters | Maximum indexable string | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/mod.rs#L86) |
| Max indexed byte array length | 255 bytes | Maximum indexable byte array | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/mod.rs#L87) |
| Max index property name size | 255 bytes | **Added in 5.1.0.** Maximum size of a property name used in an index, which must fit in one GroveDB key. Checked when a contract is registered or updated | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L142) |
| Max index size | 255 bytes | Maximum total index size | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/mod.rs#L58) |
| Default hash size | 32 bytes | Standard hash size | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/mod.rs#L55) |
| Default float size | 8 bytes | Standard float size | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/mod.rs#L56) |
| Empty tree storage size | 33 bytes | Storage for empty tree | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/mod.rs#L57) |
| Storage flags size | 2 bytes | Size of storage flags | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/mod.rs#L66) |
| Contract version stamp size | 5 bytes | **Added in 5.0.0.** Extra bytes document serialization format 3 adds to the estimated document size | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/mod.rs#L69) |
| Max document revisions erased per transition | 100 | **Added in 5.1.0.** Maximum retained revisions one [erase](document.md#document-erase-transition) removes; a document with more is erased over several transitions | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v5.rs#L45) |

### Document type limits

:::{versionadded} 5.0.0
:::

Limits on the document type keywords added in protocol version 14 and later, enforced when a data contract is registered or updated unless noted otherwise.

| Limit | Value | Description | Source |
| --- | --- | --- | --- |
| Max typed array items | 1,024 | Maximum `maxItems` a typed array property may declare | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L141) |
| Max indexed typed array items | 16 | Maximum `maxItems` of a typed array whose elements an index keys documents by | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L225) |
| Max windowed indexed typed array items | 4 | Maximum `maxItems` of an indexed typed array when the same index also has a `timeRange` or `integerRange` window | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L226) |
| Max index entries per document | 256 | Maximum index entries one document of a type with an indexed typed array can write across all of the type's indexes | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L227) |
| Max references per document | 256 | Maximum `refersTo` references one document of a type can carry. A typed array of references counts as its `maxItems` | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L154) |
| Max reference operands | 4 | Maximum operands in one `refersTo` `anyOf` or `allOf` list | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L155) |
| Max reference expression depth | 4 | Maximum nesting of `anyOf` / `allOf` combinators in a `refersTo` expression | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L156) |
| Max `chooseFirst` candidates | 1,000 | Maximum competing documents a create reads for a `refersTo` `chooseFirst` (enforced when the document is created) | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L228) |
| Max `chooseFirst` order properties | 10 | Maximum properties a `chooseFirst` orders commitments by (`by`) | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/property/reference_lookup.rs#L140) |
| Max property constraints | 16 | Maximum `propertyConstraints` rules per document type | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L160) |
| Max property constraint nodes | 32 | Maximum nodes (comparisons, operators, properties, and values) in one `propertyConstraints` rule | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L161) |
| Max property constraint aggregates | 4 | Maximum distinct `countOf` and `sumOf` totals the `propertyConstraints` rules of one document type read | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L162) |
| Min document TTL | 3,600 seconds (1 hour) | Minimum `ttl` a document type may declare | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L217) |
| Max document TTL | 31,536,000 seconds (365 days) | Maximum `ttl` a document type may declare | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L218) |
| Max document expirations per block | 128 | Maximum expired documents Platform deletes in one block; the rest wait for later blocks, oldest first | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L219) |
| Max document expiration weight per block | 1,024 | Maximum expiry cleanup work per block, where each deleted document weighs 1 plus the weighted index levels of its type | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L220) |
| Max contested summed value magnitude | 134,217,728 (2^27) | A summed property of a document type with a contested index must declare a `maximum` and `minimum` within ±2^27 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L221) |
| Max expiring signed summed value magnitude | 134,217,728 (2^27) | A summed property that may be negative, on a document type with a `ttl`, must declare a `maximum` and `minimum` within ±2^27 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L222) |
| Max summed value magnitude without type total | 134,217,728 (2^27) | **Added in 5.1.0.** A summed property that does not declare a `maximum` and `minimum` within ±2^27 must declare a `minimum` of at least 0, and its document type must keep the property's total (`documentsSummable` or `documentsAverageable`). Types that allow no document creation are exempt | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v5.rs#L43) |
| Max summed value magnitude in 64-bit sums | 134,217,728 (2^27) | **Added in 5.1.0.** A document type whose summed property declares a `maximum` and `minimum` within ±2^27 keeps its sums in 64 bits. Any other summed property makes the type keep its sums with 128-bit totals | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v5.rs#L44) |
| Max document type requirement slots | 4 | **Added in 5.1.0.** Maximum slots in the `documentTypeRequirements` of a `refersTo` whose target the referring document names (`"$self.<property>"`) | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L157) |
| Max document type requirement condition nodes | 16 | **Added in 5.1.0.** Maximum conditions in the `when` of one `documentTypeRequirements` slot, counting combinators, comparisons, and each listed string | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L158) |
| Max document type requirement condition text length | 256 characters | **Added in 5.1.0.** Maximum length of a string in the `when` of a `documentTypeRequirements` slot | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L159) |
| Max contract schema patterns | 32 | **Added in 5.1.0.** Maximum patterns the document schemas and `$defs` of one contract may hold, counting every `pattern` and every contested index `regexPattern`. A pattern in `$defs` counts once for each document type | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L143) |
| Max contract schema pattern bytes | 4,096 bytes (4 KiB) | **Added in 5.1.0.** Maximum combined length of one contract's patterns as written, counted as for the pattern limit | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L146) |
| Max schema pattern bytes | 256 bytes | **Added in 5.1.0.** Maximum length of one pattern as written | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L145) |
| Max schema pattern case-folded code points | 4,096 | **Added in 5.1.0.** Maximum code points one pattern is estimated to case-fold when compiled | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L147) |
| Max schema pattern compiled size | 131,072 bytes (128 KiB) | **Added in 5.1.0.** Maximum compiled size of one pattern | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L144) |
| Max expanded definitions size | 262,144 bytes (256 KiB) | **Added in 5.2.0.** Maximum size of the typed definitions of a contract's document types (protocol version 16 and later), counting each `$ref` to one of its definitions at the size that definition expands to. A definition shared through `$defs` is built into every document type that refers to it, so this bounds a contract independently of the max contract size. A contract create or update over it is refused | [rs-platform-version](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v6.rs#L74) |
| Max private document entry size | Protocol version 15: 4,096 bytes<br>Protocol version 16+: 16,384 bytes | **Added in 5.1.0.** Maximum `entrySize` a [private document type](data-contract-document.md#private-document-types) may declare. **Updated in 5.2.0.** From protocol version 16, an entry can hold a key encapsulation ciphertext and a post-quantum signature beside its payload ([v16 notes](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/v16.rs#L786-L790)) | [v15](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v5.rs#L49), [v16+](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v6.rs#L84) |
| Max private document entries per transition | 16 | **Added in 5.1.0.** Maximum entries one [Private Document Create from Shielded Pool](shielded-pool.md#private-document-create-from-shielded-pool) appends. The transition must also fit the max state transition size, so larger entries leave room for fewer of them | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v5.rs#L53) |
| Max private document buckets | 256 | **Added in 5.2.0.** Maximum buckets a private document type may hold its entries in (protocol version 16 and later). Each bucket is a store of its own, so a reader downloads only the buckets it needs. The private types of one contract may hold at most 1,024 stores together | [rs-platform-version](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v6.rs#L85), [stores per contract](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v6.rs#L86) |

### Contract groups and moderation

:::{versionadded} 5.0.0
:::

| Limit | Value | Description | Source |
| --- | --- | --- | --- |
| Max contract group memberships per contract | 16 | Maximum contract group memberships a data contract create transition may declare | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L179) |
| Max contract group admins | 16 | Maximum admins a contract group may name besides its owner | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L180) |
| Max contract group name length | 64 characters | Maximum length of a contract group name | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L181) |
| Max contract group description length | 256 characters | Maximum length of a contract group description | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L182) |
| Max contract moderators | 16 | Maximum moderator identities a moderated data contract may name (the owner counts when named) | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L183) |
| Max suspension end time | 9,007,199,254,740,991 ms (2^53 - 1) | Latest block time a contract suspension may run until | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L184) |
| Max moderation reason length | 1,024 bytes | Maximum UTF-8 length of the text of a ban, suspension, warning, or moderator document deletion reason | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L185) |
| Max warnings per identity | 16 | Maximum warnings one identity may carry on a contract at a time | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L193) |
| Max moderation reason documents | 16 | Maximum documents a moderation reason may cite | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L194) |
| Election window (join and vote) | Min: 86,400 seconds (1 day) on mainnet, none on other networks<br>Max: 2,419,200 seconds (4 weeks) | Bounds on the join window and vote window of an elected moderation team declaration | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L195-L196) |
| Default election window | 604,800 seconds (1 week) | Join window and vote window of an elected moderation team declaration that omits them | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/config/moderation/elected.rs#L32) |
| Challenge cool-down | Min: 1,209,600 seconds (2 weeks)<br>Max: 94,608,000 seconds (3 years) | Bounds on how long a seated moderation team is safe from a challenge after a seat change | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L197-L198) |
| Document restore window | 604,800,000 ms (7 days) | How long after a moderator deletes a document the contract's moderators may restore it | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L199) |
| Max added moderators | 15 | Maximum members an elected moderation declaration may let a seated team's leader add (`maxAddedModerators`) | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L200) |
| Max charter elected members | 15 | Maximum members a moderation charter elects besides its leader | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L201) |

### Data contract constants

| Constant | Value | Description | Source |
| --- | --- | --- | --- |
| Initial contract version | 1 | Starting version number | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/mod.rs#L90) |

### Data contract registration fees

One-time fees for registering data contracts and their components.

| Component | Fee (Credits) | Fee (Dash) | Source |
| --- | --- | --- | --- |
| Base contract registration | 10,000,000,000 | 0.1 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_registration/v2.rs#L6) |
| Document type registration | 2,000,000,000 | 0.02 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_registration/v2.rs#L7) |
| Non-unique index registration | 1,000,000,000 | 0.01 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_registration/v2.rs#L8) |
| Unique index registration | 1,000,000,000 | 0.01 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_registration/v2.rs#L9) |
| Contested index registration | 100,000,000,000 | 1.0 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_registration/v2.rs#L10) |
| Token registration | 10,000,000,000 | 0.1 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_registration/v2.rs#L11) |
| Token perpetual distribution | 10,000,000,000 | 0.1 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_registration/v2.rs#L12) |
| Token pre-programmed distribution | 10,000,000,000 | 0.1 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_registration/v2.rs#L13) |
| Token once-per-identity distribution | **Updated in 5.0.0.**<br>Through protocol version 13: 0<br>Protocol version 14+: 10,000,000,000 | 0<br>0.1 | [through v13](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_registration/v2.rs#L14), [v14+](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_registration/v3.rs#L8) |
| Search keyword (per keyword) | 10,000,000,000 | 0.1 | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/data_contract_registration/v2.rs#L15) |

### Tokens

Tokens are defined within data contracts and share the same lifecycle, versioning, and validation model as documents.

#### Token limits

| Limit | Value | Description | Source |
| --- | --- | --- | --- |
| Max token note length | 2,048 bytes | Maximum note/memo length | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/tokens/mod.rs#L19) |
| Max token pool notes for outgoing | 250 | **Added in 5.0.0.** Highest `minimumPoolNotesForOutgoing` a token configuration may set for its [shielded pool](shielded-pool.md) | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L213) |
| Max evonode reward claim epochs | 100 | **Added in 5.0.0.** Maximum finalized epochs one `EvonodesByParticipation` perpetual distribution claim reads, unless a single distribution cycle spans more. An evonode further behind is paid over several claims | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L204) |

#### Token distribution function limits

These limits apply to token perpetual distribution function parameters.

| Parameter | Min | Max | Source |
| --- | --- | --- | --- |
| `MAX_DISTRIBUTION_PARAM` | 1 | 281,474,976,710,655 (2^48 - 1) | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/associated_token/token_perpetual_distribution/distribution_function/mod.rs#L18) |
| `MAX_DISTRIBUTION_CYCLES_PARAM` | 1 | 32,767 (2^(63-48) - 1) | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/associated_token/token_perpetual_distribution/distribution_function/mod.rs#L24) |
| Linear slope A | -255 | 256 | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/associated_token/token_perpetual_distribution/distribution_function/mod.rs) |
| Polynomial M | -8 | 8 | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/associated_token/token_perpetual_distribution/distribution_function/mod.rs) |
| Polynomial N | 0 | 32 | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/associated_token/token_perpetual_distribution/distribution_function/mod.rs) |
| Polynomial A | -255 | 256 | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/associated_token/token_perpetual_distribution/distribution_function/mod.rs) |
| Log A | -32,766 | 32,767 | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/associated_token/token_perpetual_distribution/distribution_function/mod.rs) |
| Exponential A | 1 | 256 | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/associated_token/token_perpetual_distribution/distribution_function/mod.rs) |
| Exponential M | -8 | 8 | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/associated_token/token_perpetual_distribution/distribution_function/mod.rs) |
| Exponential N | 0 | 32 | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/associated_token/token_perpetual_distribution/distribution_function/mod.rs) |
| Default step decreasing max cycles | 128 | 128 | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/associated_token/token_perpetual_distribution/distribution_function/mod.rs#L26) |

## Address system

:::{versionadded} 3.0.0
:::

### Address constants

| Constant | Value | Description | Source |
| --- | --- | --- | --- |
| Address hash size | 20 bytes | Size of address hash | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/address_funds/platform_address.rs#L27) |
| Platform HRP (mainnet) | "dash" | Human-readable prefix | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/address_funds/platform_address.rs#L261) |
| Platform HRP (non-mainnet) | "tdash" | Human-readable prefix used for testnet, devnet, and regtest | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/address_funds/platform_address.rs#L263) |
| P2PKH address type (bech32m) | 0xb0 (176) | Pay-to-public-key-hash bech32m encoding type byte | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/address_funds/platform_address.rs#L309) |
| P2SH address type (bech32m) | 0x80 (128) | Pay-to-script-hash bech32m encoding type byte | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/address_funds/platform_address.rs#L311) |

### Transaction limits

| Limit | Value | Description | Source |
| --- | --- | --- | --- |
| Min output amount | 500,000 credits | Minimum output per address | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_state_transition_versions/v4.rs#L46) |
| Min input amount | 100,000 credits | Minimum input per address | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_state_transition_versions/v4.rs#L47) |
| Max fee strategies | 4 | Maximum fee strategy steps | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_state_transition_versions/v4.rs#L55) |
| Max address inputs | 16 | Maximum input addresses per address-based transition | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_state_transition_versions/v4.rs#L53) |
| Max address outputs | 128 | Maximum output addresses per address-based transition | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_state_transition_versions/v4.rs#L54) |
| Max asset lock transaction inputs | 100 | Maximum L1 transaction inputs in an asset lock proof (from protocol version 15, InstantSend asset lock proofs only) | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_state_transition_versions/v4.rs#L30) |

## Epoch and time constants

| Constant | Value | Description | Source |
| --- | --- | --- | --- |
| Genesis epoch index | 0 | First epoch number | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/fee/epoch/mod.rs#L45) |
| Perpetual storage eras | 50 | Number of storage eras (~50 years) | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/fee/epoch/mod.rs#L49) |
| Default epochs per era | 40 | Epochs in each era (~1 year) | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/fee/epoch/mod.rs#L51) |
| Epoch key offset | 256 | Offset for epoch keys | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/block/epoch/mod.rs#L10) |
| Max epoch | 65,279 | Maximum epoch number (u16::MAX - 256) | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/block/epoch/mod.rs#L13) |

## Refund constants

| Constant | Value | Description | Source |
| --- | --- | --- | --- |
| Min refund limit | 32 bytes | Minimum bytes for refund | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/fee/fee_result/refunds.rs#L21) |

## Withdrawal constants

| Constant | Value | Description | Source |
| --- | --- | --- | --- |
| Min withdrawal amount | 1,000,000 credits | 1,000 duffs minimum per withdrawal (protocol version 12 and later; raised from 190,000 credits in earlier versions). Starting in protocol version 14, the Core transaction fee is deducted from the withdrawn amount, so a withdrawal must be at least this minimum plus the Core fee (190-byte asset unlock transaction × `coreFeePerByte` × 1,000 credits) | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L175) |
| Min core fee per byte | 1 | Must be Fibonacci number | [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/state_transition/state_transitions/identity/identity_credit_withdrawal_transition/mod.rs#L39) |
| Max core fee per byte | 6,765 | **Added in 5.0.0.** Highest `coreFeePerByte` a withdrawal may set (protocol version 14 and later; uncapped earlier) | [rs-platform-version](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L177) |
