```{eval-rst}
.. _explanations-fees:
```

# Fees

## Overview

Since Dash Platform is a decentralized system with inherent costs to its functionality, an adequate fee system is necessary in order to incentive the hosts (masternodes) to maintain it.

Fees on Dash Platform are divided into the following main categories:

* Storage fees
* Processing fees

Storage fees cover the costs to store the various types of data throughout the network, while processing fees cover the computational costs incurred by the masternodes to process state transitions. For everyday use, processing fees are minuscule compared to storage fees. However, they are important in the prevention of attacks on the network, in which case they become prohibitively expensive.

:::{seealso}
For the implementation-level constants and limits currently used by Platform, see the [protocol constants reference](../protocol-ref/protocol-constants.md).
:::

## Costs

The current cost schedule is outlined in the table below:

| Operation | Cost (credits) |
| - | - |
| Permanent storage | 27000 / byte |
| Base processing fee | 10000 |
| Write to storage | 400 / byte |
| Load from storage | 20 / byte |
| Seek storage | 2000 |
| Load from memory | 10 / byte |
| Blake3 hash function | 100 base + 300 / 64-byte block |

Processing fees vary by operation. The value shown is a representative base cost; the total processing fee for a state transition is the sum of the individual per-operation costs incurred while validating and applying it. See the [protocol constants reference](../protocol-ref/protocol-constants.md) for the full cost schedule.

:::{seealso}
Refer to the [identity explanation](../explanations/identity.md) section for information regarding how credits are created.
:::

## Fee multiplier

The *Fee Multiplier* provides a mechanism to balance the cost of fees against network hosting requirements as the Dash price fluctuates. It is recorded per epoch and reported alongside epoch accounting information. At the active fee version it is a reserved parameter: it is not applied when distributing collected fees from the credit pools.

The multiplier does not scale the fee a user is charged. The active fee version fixes it at 1.0x, and the final fee charged for a state transition is calculated using the complete formula below, including any user fee increase and storage refund.

Fee parameters, including the multiplier, are fixed by the active fee version. They change only when the network activates a new protocol version, which happens once enough evonodes signal the newer version and the threshold is met at an epoch change.

<!-- Uncomment once link available
An in-depth look at the Fee Multiplier can be found at **link**
-->

## Storage refund

In an attempt to minimize Dash Platform's storage requirements, users are incentivized to remove data that they no longer want to be stored in the Dash Platform state for a refund. Data storage fees are distributed to masternodes over the data's lifetime which is 50 years for permanent storage. Therefore, at any time before the data's fees are entirely distributed, there will be fees remaining which can be refunded to the user if they decide to delete the data. The refund prices the removed bytes at the storage rate that applied in the epoch that stored them, not the current rate.

Distribution is front-loaded rather than spread evenly across those 50 years, so the refundable remainder falls fastest in the early years. Removals below a small minimum byte threshold are not refunded at all. See the [protocol constants reference](../protocol-ref/protocol-constants.md) for the storage era counts and the refund threshold.

Documents of a type that declares a [time to live](./platform-protocol-document.md#document-delete) (`ttl`) are the exception. They do not pay the permanent storage rate. Instead, each byte is priced by how long the document lives, and the document also prepays the cost of its automatic deletion. Because nothing is stored permanently, deleting such a document refunds nothing. See [Document TTL](../protocol-ref/protocol-constants.md#document-ttl) for the rates.

## Minimum and fixed fees

In addition to the usage-based costs above, most identity- and address-funded transitions require a protocol-defined minimum balance before processing. This is a balance floor rather than a flat charge; the fee actually deducted is still the storage and processing total.

[Shielded pool](../explanations/shielded-pool.md) transitions that pay from the pool (shielded transfers, unshields, and shielded withdrawals) are the exception. Their costs cannot be charged to an address balance, so they pay a fixed schedule from the pool: a proof verification fee, a per-action fee, and a per-action storage allowance. Transitions that shield funds are charged for storage normally and add only the proof verification and per-action components. Transitions that add [private document](../explanations/platform-protocol-document.md#private-documents) entries pay the same schedule from the pool, plus storage for each entry's bytes and a flat per-entry fee. These constants are versioned protocol parameters. See the [protocol constants reference](../protocol-ref/protocol-constants.md) for the current values.

[Token shielded pools](../explanations/shielded-pool.md#token-shielded-pools) cannot pay fees in tokens. Token pool actions submitted in a batch are paid in credits by the identity that signs the batch, which is also charged the proof verification fee. The token pool transitions that involve no identity instead pay the same kind of fixed schedule from the credit shielded pool. That fee covers both the token bundle and the credit bundle that pays it.

Some document actions carry a fixed charge on top of their storage and processing fees. Creating a document on a contested index, or creating a [decision proposal](../explanations/decision-proposals.md), sets aside a prefunded balance that pays for the masternode vote; whatever the votes do not use is released as processing fees when the vote ends. Creating a multiple-choice decision proposal pays a flat processing fee instead, since it opens no vote of its own.

## User fee increase

Platform supports a user fee increase that can be used to incentivize inclusion of a state transition in the next block, especially during periods of high traffic. This is expressed as an integer percentage increase applied to the processing fee.

## Gas paid by the contract owner

A document action paid for with a [token](../explanations/tokens.md#token-based-fees) can have its storage and processing fees paid by the data contract owner instead of the identity submitting it. The document type's token cost declares whether the contract owner pays, and the submitter can decline or request this sponsorship within what the document type offers. If the contract owner's balance cannot cover the fees, the transition either falls back to the submitter's balance or is rejected without a charge, depending on what the submitter requested. Requesting sponsorship from a document type that does not offer it is rejected, and the submitter pays for the rejection. A transition that fails validation is never sponsored.

The contract owner never pays a [user fee increase](#user-fee-increase). The submitter chose it, so the submitter pays the extra processing fee it adds, and a transition whose submitter cannot cover that amount is rejected. Storage the contract owner sponsors is recorded under the contract owner, so its refunds go to the contract owner rather than to the document's owner.

## Formula

The high level formula for a state transition's fee is:

```text
    fee = storageFee + processingFee + (processingFee * userFeeIncrease / 100) - storageRefund
```

The storage refund is netted against the total rather than clamped at zero. A state transition that frees more storage than it consumes produces a net credit to the identity instead of a charge.

<!-- Uncomment once DIP available
See *DIPXX: Dash Platform Fee System* for a detailed breakdown of each component.
-->
