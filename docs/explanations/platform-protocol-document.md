```{eval-rst}
.. _explanations-document:
```

# Document

## Overview

Dash Platform is based on [document-oriented database](https://en.wikipedia.org/wiki/Document-oriented_database) concepts and uses related terminology. In short, JSON documents are stored into document collections which can then be fetched back using a [query language](../reference/query-syntax.md) similar to common document-oriented databases like [MongoDB](https://www.mongodb.com/), [CouchDB](https://couchdb.apache.org/), or [Firebase](https://firebase.google.com/).

Documents are defined in an application's [Data Contract](../explanations/platform-protocol-data-contract.md) and represent the structure of application-specific data. Each document consists of one or more fields and the indices necessary to support querying.

## Details

Most document types store each document as a JSON body with the base fields described below. A data contract can instead declare a document type as index-only: its documents are never stored as a body and exist only as entries in the type's indices, with reads reconstructed from those entries. In exchange, index-only documents are immutable, cannot be transferred or traded, keep no history, and have no revision. See the [data contract explanation](../explanations/platform-protocol-data-contract.md#structure) and [`indexOnly` document types](../reference/data-contracts.md#indexonly-document-types) in the data contract reference.

### Base fields

Dash Platform Protocol (DPP) defines a set of base fields that may appear on documents. For the [reference implementation](https://github.com/dashpay/platform/tree/master/packages/rs-dpp), the base fields shown below are defined in the [document base fields](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/document/fields.rs).

| Field Name | Description |
| - | - |
| `$id` | The document ID (32 bytes) |
| `$type` | Document type defined in the referenced contract |
| `$revision` | Document revision (=>1) |
| `$dataContractId` | Data contract the document is associated with (32 bytes) |
| `$ownerId` | [Identity](../explanations/identity.md) of the user submitting the document (32 bytes) |
| `$createdAt` | Time (in milliseconds) the document was created |
| `$updatedAt` | Time (in milliseconds) the document was last updated |
| `$transferredAt` | Time (in milliseconds) the document was last transferred |
| `$createdAtBlockHeight` | Platform block height when the document was created |
| `$updatedAtBlockHeight` | Platform block height when the document was last updated |
| `$transferredAtBlockHeight` | Platform block height when the document was last transferred |
| `$createdAtCoreBlockHeight` | Core block height when the document was created |
| `$updatedAtCoreBlockHeight` | Core block height when the document was last updated |
| `$transferredAtCoreBlockHeight` | Core block height when the document was last transferred |
| `$price` | Current listing price in credits |
| `$creatorId` | [Identity](../explanations/identity.md) that originally created the document (32 bytes) |
| `$contractVersion` | Version of the data contract the document was last written under |
| `$moderatedAt` | Time (in milliseconds) a moderator last wrote the document's moderator-only fields |
| `$moderatedBy` | [Identity](../explanations/identity.md) of the moderator that last wrote the document's moderator-only fields (32 bytes) |

#### Field availability

Timestamp and block height fields are present only when included in the document type's [required properties](../reference/data-contracts.md#required-properties).

`$price` is present only while a document whose trade mode supports seller-set pricing is listed, and is cleared when the document is purchased or transferred. `$creatorId` is present on transferable or tradeable document types and is preserved when ownership changes.

`$contractVersion` records which contract version supplied the document's required properties. This allows contract updates to add required properties without invalidating older documents. Documents stored before this field existed have no value for it and are treated as predating every conditionally required property.

`$moderatedAt` and `$moderatedBy` are present only on document types that keep fields for the contract's moderators, once a moderator has written those fields. See [Contract Moderation](../explanations/platform-protocol-data-contract.md#contract-moderation).

`$type` and `$dataContractId` identify the document rather than being stored with its data. Platform supplies them when the document is fetched.

### Data contract fields

Each application defines its own fields via document definitions in its data contract. Details of the [DPNS data contract documents](https://github.com/dashpay/platform/blob/v5.1.1/packages/dpns-contract/schema/v3/dpns-contract-documents.json) are described below as an example. This contract defines the `preorder`, `domain`, and `tombstone` document types and provides the functionality described in the [Name Service explanation](../explanations/dpns.md).

| Document Type | Field Name | Data Type |
| - | - | - |
| `preorder` | `ownerNameHash` | array (32 bytes) |
| `preorder` | `nameHash` | array (32 bytes) |
| --- | --- | --- |
| `domain` | `label` | string |
| `domain` | `normalizedLabel` | string |
| `domain` | `parentDomainName` | string |
| `domain` | `normalizedParentDomainName` | string |
| `domain` | `preorderSalt` | array (32 bytes), [transient](../reference/data-contracts.md#transient-properties). No longer used; kept so that older domain documents can still be read |
| `domain` | `records` | object |
| `domain` | `records.identity` | array (32 bytes) |
| `domain` | `subdomainRules` | object |
| `domain` | `subdomainRules.allowSubdomains` | boolean |
| --- | --- | --- |
| `tombstone` | `normalizedLabel` | string |
| `tombstone` | `normalizedParentDomainName` | string |

### Example document

The following example shows the structure of a DPNS `domain` document as output from `JSON.stringify()`. Note the `$` prefix indicating the base fields.

```json
{
  "$id": "3AhZ5h63ZrFJXfE3YP3iEFVxyndYWPMxR9fSEaMo67QJ",
  "$type": "domain",
  "$dataContractId": "GWRSAVFMjXx8HpQFaNJMqBV7MBgMK4br5UESsB4S31Ec",
  "$ownerId": "6TGHW8WBcNzFrWwAueGtqtAah7w98EELFZ7xdTHegnvH",
  "$creatorId": "6TGHW8WBcNzFrWwAueGtqtAah7w98EELFZ7xdTHegnvH",
  "$revision": 1,
  "$createdAt": 1712872800000,
  "$updatedAt": 1712872800000,
  "$transferredAt": 1712872800000,
  "label": "DQ-Jasen-82083",
  "normalizedLabel": "dq-jasen-82083",
  "normalizedParentDomainName": "dash",
  "parentDomainName": "dash",
  "records": {
    "identity": "UQTRY+wqPyL27V7YjJadJdyXVBETj6CfzvqUg5aY5E4="
  },
  "subdomainRules": {
    "allowSubdomains": false
  }
}
```

## Document submission

Once a document has been created, it must be encapsulated in a Batch state transition to be sent to Platform. Batch state transitions (type `1`) bundle document and/or token transitions submitted together by the same identity. Although the format allows one or more transitions, Platform currently accepts exactly one transition per batch. For additional details, see the [State Transition](../explanations/platform-protocol-state-transition.md) explanation.

On a contract that declares [moderation](../explanations/platform-protocol-data-contract.md#contract-moderation), document transitions from a banned or suspended identity are refused, except deletions and, on document types that define a retracted form, replaces that retract a document. Actions the moderators take on documents, such as deleting or restoring them, are not batch transitions; they are submitted with the contract user moderation state transition.

| Field Name | Description |
| - | - |
| `type` | State transition type (`1` for a Batch) |
| `ownerId` | Identity submitting the batch |
| `transitions` | Document and token transitions bundled in the batch (e.g. document `create`, `replace`, `delete`, `transfer`, `purchase`, `updatePrice`, `indexOnlyDelete`, and `erase`) |
| `userFeeIncrease` | Optional amount the submitter adds to the fee to raise the priority of the batch and improve its chance of timely inclusion |
| `signaturePublicKeyId` | The `id` of the identity public key that signed the state transition |
| `signature` | Signature of state transition data |

State transitions are versioned through their serialized enum representation rather than a top-level `protocolVersion` field.

### Document transition base

Every document transition in a batch shares a common base, regardless of the action it performs. The base identifies which document the transition targets - the document ID, its type, and the data contract that defines it - and adds two further elements:

- A per-identity, per-contract nonce that orders an identity's transitions against a given contract and prevents a transition from being replayed.
- Optional token payment information, used when the contract charges one of its tokens for the action rather than charging the submitter in credits. See the [Tokens](../explanations/tokens.md#token-based-fees) explanation for how token-based document fees are configured.

The sections below describe the fields each action adds on top of this shared base.

### Document create

The document create transition is used to create a new document on Dash Platform. The document create transition extends the [transition base](#document-transition-base) to include the following additional fields:

| Field | Type | Description |
| - | - | - |
| `$entropy` | array (32 bytes) | Entropy used in creating the document ID |
| `$prefundedVotingBalance` | object | (Optional) Credits set aside to fund masternode voting when the document contests a unique index |

The transition does not carry timestamp or block height fields. Platform assigns those from the block in which the transition is processed, and they appear on the resulting document only when the data contract sets them as required for the document type.

Creating a document on a contested unique index requires setting aside a prefunded voting balance. Those credits fund the masternode vote that decides which of the competing identities receives the resource. This is the mechanism behind contested DPNS names - see the [Name Service explanation](../explanations/dpns.md) for how it applies to username registration. A contested index can instead make each document its own contender, so that one identity can enter several and masternodes vote for a document. [Multiple-choice decision proposals](../explanations/decision-proposals.md#multiple-choice-proposals) use this.

### Document replace

The document replace transition is used to update the data in an existing Dash Platform document. The document replace transition extends the [transition base](#document-transition-base) to include the following additional fields:

| Field | Type | Description |
| - | - | - |
| `$revision` | integer | Document revision (=> 1) |

If the data contract sets the updated at timestamp as required for the document type, Platform assigns the updated timestamp and block height from block info rather than accepting them from the caller.

### Document delete

The document delete transition is used to delete an existing Dash Platform document. It only requires the fields found in the [transition base](#document-transition-base).

Documents of [index-only document types](#details) have no stored body to reference by ID. They are removed with an index-only delete transition (`indexOnlyDelete`) that carries the property values identifying the index entry to remove.

The document type decides whether its owner may delete a document. A document can also leave the Platform state in other ways, and each document type declares which of them apply:

| Removed by | Controlled by |
| - | - |
| The document's owner, with a delete transition | `canBeDeleted`. `deleteConstraints` can add rules the stored document must meet before its owner may delete it, such as "only before anyone has voted on it". |
| A create that consumes it | A `refersTo` reference declaring `consume` deletes the writer's own referenced document when the referring document is created, as in a commit-and-reveal scheme. `canBeDeleted: "onlyWhenConsumed"` stops the owner from deleting such a document directly, so consuming it is the only way the owner can remove it. |
| The contract's moderators | `moderatorAbilities` on a [moderated contract](../explanations/platform-protocol-data-contract.md#contract-moderation). By default, the deletion leaves a removal record and does not refund the owner's storage. |
| Platform, on expiry | `ttl`. The document is deleted automatically once the given number of seconds has passed since its `$createdAt`. Once it has expired, it can no longer be replaced, transferred, bought, or repriced, but it can still be queried until Platform removes it. |

These choices also determine how other documents may [reference](../reference/data-contracts.md#platform-specific-property-keywords) the type. A `permanentDocument` reference requires a type whose documents can never be removed. A `moderatedDocument` reference targets a type whose documents only moderators remove, always leaving a record. A `deletableDocument` reference covers any other type and is checked again whenever the referring document is replaced.

#### Deleting and erasing history

A document type that keeps revision history can also allow deletion. Deleting such a document removes it from ordinary queries and from its type's indices, but its past revisions remain readable through the document's history.

If the document type also declares that its documents can be erased, the owner of a deleted document can purge its retained history with an erase transition (`erase`). Erasing removes the revisions in bounded chunks, newest first, so a long history takes several erase transitions. Once the owner has submitted the first chunk, any identity can submit the remaining ones. Each removed revision credits the remaining refundable part of its storage fee to the identity that paid for that storage. The final chunk removes the last revisions along with the record of the document's deletion. Events recorded separately in the [document history system contract](../protocol-ref/data-contract.md#document-history-system-contract), such as transfers, are not erased. See [Document Erase Transition](../protocol-ref/document.md#document-erase-transition) for details.

### Document transfer

The document transfer transition is used to transfer ownership of an existing document to another identity. It extends the [transition base](#document-transition-base) with the recipient identifier:

| Field | Type | Description |
| - | - | - |
| `$revision` | integer | Document revision (=> 1) |
| `recipientOwnerId` | array (32 bytes) | The identity receiving ownership of the document |

Document transfers are only allowed for document types that are marked transferable in the data contract.

### Document purchase

The document purchase transition is used to buy a document that the current owner has listed for sale. It extends the [transition base](#document-transition-base) with the agreed price:

| Field | Type | Description |
| - | - | - |
| `$revision` | integer | Document revision (=> 1) |
| `price` | integer | Price (in credits) the buyer is paying, which must match the document's current listed price |

Document purchases are only allowed for document types whose trade mode permits sale.

### Document update price

The document update price transition is used by the current owner to list a document for sale (or change its listed price). It extends the [transition base](#document-transition-base) with the new price:

| Field | Type | Description |
| - | - | - |
| `$revision` | integer | Document revision (=> 1) |
| `$price` | integer | New price (in credits) at which the document is offered for sale |

## Private documents

A data contract can declare a document type private. The documents of a private type are fixed-size encrypted entries, and Platform never reads what is inside them. The type's properties describe only the plaintext, so that clients know how to decode an entry once they decrypt it. A typical use is a message that only its recipient should be able to see, such as a [DashPay private contact request](../explanations/dashpay.md#details).

Entries are not submitted in a Batch. They are added only by a state transition that pays a fixed fee from the [shielded pool](../explanations/shielded-pool.md#private-document-create-from-shielded-pool) and carries no identity, so nothing on-chain names the sender. No one owns an entry, and entries cannot be replaced or deleted. Recipients find the entries meant for them by reading the type's entries page by page and trying to decrypt each one. Private types are read with a dedicated entries query rather than ordinary document queries, and Batch document transitions on a private type are refused.

Because Platform cannot check anything inside an entry, a private type cannot use features that depend on reading its documents. It cannot declare indices, keep history, allow transfers or trading, charge a token cost, or define rules or references, and no other document type can reference it. Whether a type is private, and the size of its entries, cannot be changed by a contract update. See [Private Document Types](../protocol-ref/data-contract-document.md#private-document-types) for details.

:::{seealso}
For more detailed information, see the [Platform Protocol Reference - Document](../protocol-ref/document.md) page.
:::
