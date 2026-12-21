```{eval-rst}
.. _reference-dapi-endpoints:
```

# DAPI endpoints

## Overview

[DAPI](../explanations/dapi.md) provides [JSON-RPC](https://www.jsonrpc.org/) and [gRPC](https://grpc.io/docs/guides/) endpoints. The JSON-RPC endpoints expose some layer 1 information while the gRPC endpoints support layer 2 as well as streaming of events related to blocks and transactions/transitions.

## Platform endpoints

In addition to providing the requested data, the following endpoints can also provide proofs that the data returned is valid and complete. The endpoints are versioned so updates can be made to them without introducing issues for endpoint consumers.

### Contested resources

| Endpoint | Description |
| --- | --- |
| [`getContestedResources`](../reference/dapi-endpoints-platform-endpoints.md#getcontestedresources) | *Added in Dash Platform v1.0.0*<br>Retrieves the contested resources for a specific contract, document type, and index. |
| [`getContestedResourceIdentityVotes`](../reference/dapi-endpoints-platform-endpoints.md#getcontestedresourceidentityvotes) | **Updated in Dash Platform v5.0.0**<br>Retrieves the voting record of a specific identity. Rejects a non-zero `offset` on proved requests. |
| [`getContestedResourceVotersForIdentity`](../reference/dapi-endpoints-platform-endpoints.md#getcontestedresourcevotersforidentity) | *Added in Dash Platform v1.0.0*<br>Retrieves the voters for a specific contender associated with a contested resource. |
| [`getContestedResourceVoteState`](../reference/dapi-endpoints-platform-endpoints.md#getcontestedresourcevotestate) | *Added in Dash Platform v1.0.0*<br>Retrieves the state of a vote for a specific contested resource. |
| [`getVotePollsByEndDate`](../reference/dapi-endpoints-platform-endpoints.md#getvotepollsbyenddate) | **Updated in Dash Platform v5.1.0**<br>Retrieves vote polls that will end within a specified date range. From protocol version 15, results can include yes/no vote polls as well as contested resource vote polls. |

### Yes/no vote polls

:::{versionadded} 5.1.0
:::

Yes/no vote polls, introduced in protocol version 15, put a question to the masternodes, which answer yes, no, or abstain. A poll passes when its yes voting power is more than a set fraction of the yes plus no voting power and enough voting power took part. Polls are opened by [decision proposals](../explanations/decision-proposals.md). The endpoints in this section read a poll's state and a masternode's vote on it.

| Endpoint | Description |
| --- | --- |
| [`getYesNoVotePollState`](../reference/dapi-endpoints-platform-endpoints.md#getyesnovotepollstate) | Returns the state of a yes/no vote poll: whether it is open or finished, its result and tallies, and the rule that decides it. |
| [`getMasternodeYesNoVote`](../reference/dapi-endpoints-platform-endpoints.md#getmasternodeyesnovote) | Returns how a masternode voted on a yes/no vote poll and how many times it has voted on it. |

### Emergency switches

:::{versionadded} 5.2.0
:::

Emergency switches, introduced in protocol version 16, let the evonodes pause or turn off a single Platform feature, such as transfers of credits to Dash Core, spends from Platform addresses, or the use of a key type. As the share of evonodes that have flipped a switch rises, the feature it gates is paused for longer periods, and at the highest share it is turned off until a later protocol version turns it back on. The endpoints in this section read where each switch stands and how each evonode voted on it.

| Endpoint | Description |
| --- | --- |
| [`getEmergencySwitches`](../reference/dapi-endpoints-platform-endpoints.md#getemergencyswitches) | Returns where each emergency switch stands: how many evonodes have it flipped, until when the feature it gates is paused, and whether the feature is off. |
| [`getEmergencySwitchFlips`](../reference/dapi-endpoints-platform-endpoints.md#getemergencyswitchflips) | Returns how the evonodes voted on one emergency switch: whether each evonode has the switch flipped, and how many times it has changed its flip. |

### Data contracts and documents

| Endpoint | Description |
| --- | --- |
| [`getDataContract`](../reference/dapi-endpoints-platform-endpoints.md#getdatacontract) | Returns the requested data contract |
| [`getDataContracts`](../reference/dapi-endpoints-platform-endpoints.md#getdatacontracts) | **Updated in Dash Platform v5.0.0**<br>Returns the requested data contracts. Rejects an empty ID list when a proof is requested. |
| [`getDataContractHistory`](../reference/dapi-endpoints-platform-endpoints.md#getdatacontracthistory) | **Updated in Dash Platform v5.0.0**<br>Returns the requested data contract history. Returns `INVALID_ARGUMENT` for a `limit` outside 1 to 10, and rejects an `offset` on proved requests. |
| [`getDataContractsByRange`](../reference/dapi-endpoints-platform-endpoints.md#getdatacontractsbyrange) | **Added in Dash Platform v5.0.0**<br>Enumerates every data contract on Platform, one page at a time, in ascending contract ID order. |
| [`getDataContractsLatestVersions`](../reference/dapi-endpoints-platform-endpoints.md#getdatacontractslatestversions) | **Added in Dash Platform v5.0.0**<br>Returns the current version number of each requested data contract. Clients can use this to check whether contracts they already hold are still current without downloading the contracts again. |
| [`getContractFeePots`](../reference/dapi-endpoints-platform-endpoints.md#getcontractfeepots) | **Added in Dash Platform v5.0.0**<br>Returns the two fee pots of a data contract. |
| [`getDocuments`](../reference/dapi-endpoints-platform-endpoints.md#getdocuments) | **Updated in Dash Platform v5.1.0**<br>Returns the requested document(s), or an aggregate count/sum/average over the matched document set. Includes ranked, having-range, chained, and composite query modes, the `IN_TIME_RANGE` and `IN_INTEGER_RANGE` window operators, and the `CONTAINS` / `CONTAINS_ANY` typed-array operators. Rejects queries on private document types, and unproved `SUM` and `AVG` requests whose sum is outside the signed 64-bit range. |
| [`getDocumentHistory`](../reference/dapi-endpoints-platform-endpoints.md#getdocumenthistory) | **Updated in Dash Platform v5.1.0**<br>Returns the revision history for a single document on a contract that keeps document history. From protocol version 15, only the `v1` request is served: it pages by time, revision, or cursor and reports the document's lifecycle state. |
| [`getPrivateDocumentEntries`](../reference/dapi-endpoints-platform-endpoints.md#getprivatedocumententries) | **Added in Dash Platform v5.1.0**<br>Returns a page of the encrypted entries of a private document type, in the order they were appended. |

### Contract moderation

:::{versionadded} 5.0.0
:::

Contract moderation, introduced in protocol version 14, lets a data contract keep a banlist, a suspension list, and a warning list of identities, and lets its moderators delete documents. A contract's moderators are its owner, identities it appoints, or a team elected by masternodes. A banned or suspended identity cannot submit document transitions for the contract. The endpoints in this section read an identity's moderation status, the lists themselves, the records of removed documents, and the actions and action counts of an elected contract's seated moderation team.

| Endpoint | Description |
| --- | --- |
| [`getContractModerationStatus`](../reference/dapi-endpoints-platform-endpoints.md#getcontractmoderationstatus) | Returns an identity's status on one or more moderation lists of a moderated data contract: whether it is banned, until when it is suspended, and which warnings it carries. |
| [`getContractModerationEntries`](../reference/dapi-endpoints-platform-endpoints.md#getcontractmoderationentries) | Returns one page of a moderated contract's banlist, suspension list, or warning list, in identity ID order. |
| [`getContractDocumentRemovals`](../reference/dapi-endpoints-platform-endpoints.md#getcontractdocumentremovals) | Returns the removal records of documents that a contract's moderators deleted from one document type, either for specific document IDs or as a page in document ID order. A record shows who removed the document, when, and why, and whether it has since been restored. |
| [`getContractTeamActions`](../reference/dapi-endpoints-platform-endpoints.md#getcontractteamactions) | Returns one page of the actions that an elected contract's seated moderation team is voting on (active) or has carried out (closed), in action ID order. |
| [`getContractTeamActionSigners`](../reference/dapi-endpoints-platform-endpoints.md#getcontractteamactionsigners) | Returns the team members that approved one of the actions an elected contract's seated moderation team votes on. |
| [`getContractModerationActionCounts`](../reference/dapi-endpoints-platform-endpoints.md#getcontractmoderationactioncounts) | Returns how many counted moderation actions (bans, suspensions, warnings, and document deletions) each member of an elected contract's seated moderation team has signed since the moderators fee pot was last paid out. |

### Identities

| Endpoint | Description |
| --- | --- |
| [`getIdentity`](../reference/dapi-endpoints-platform-endpoints.md#getidentity) | **Updated in Dash Platform v5.2.0**<br>Returns the requested identity. A `v1` request selects which of the identity's keys to return, and the response holds the identity's ID, balance, and revision with only those keys. |
| [`getIdentityBalance`](../reference/dapi-endpoints-platform-endpoints.md#getidentitybalance) | Returns the requested identity's balance |
| [`getIdentityBalanceAndRevision`](../reference/dapi-endpoints-platform-endpoints.md#getidentitybalanceandrevision) | Returns the requested identity's balance and revision |
| [`getIdentityByNonUniquePublicKeyHash`](../reference/dapi-endpoints-platform-endpoints.md#getidentitybynonuniquepublickeyhash) | **Updated in Dash Platform v5.2.0**<br>Returns one or more identities associated with a public key hash, including for non-unique masternode keys. A `v1` request returns one proof covering the index selection and the identity. A `v2` request takes the `v1` parameters and a `keys` field that selects which of the identity's keys to return, and the response holds the identity's ID, balance, and revision with only those keys. |
| [`getIdentityByPublicKeyHash`](../reference/dapi-endpoints-platform-endpoints.md#getidentitybypublickeyhash) | **Updated in Dash Platform v5.2.0**<br>Returns the identity associated with the provided public key hash. A `v1` request selects which of the identity's keys to return, and the response holds the identity's ID, balance, and revision with only those keys. |
| [`getIdentityContractNonce`](../reference/dapi-endpoints-platform-endpoints.md#getidentitycontractnonce) | Returns the identity contract nonce |
| [`getIdentityKeys`](../reference/dapi-endpoints-platform-endpoints.md#getidentitykeys) | **Updated in Dash Platform v5.2.0**<br>Returns the requested identity keys. A `v1` request and response page through all of an identity's keys with a cursor, with or without a proof. |
| [`getIdentityKeysRemainingBudgets`](../reference/dapi-endpoints-platform-endpoints.md#getidentitykeysremainingbudgets) | **Added in Dash Platform v5.0.0**<br>Returns what is left of the credit budgets of an identity's keys. |
| [`getIdentityNonce`](../reference/dapi-endpoints-platform-endpoints.md#getidentitynonce) | Returns the current identity nonce |
| [`getIdentitiesBalances`](../reference/dapi-endpoints-platform-endpoints.md#getidentitiesbalances) | **Updated in Dash Platform v5.0.0**<br>Retrieves the balances for a list of identities. Rejects an empty ID list when a proof is requested. |
| [`getIdentitiesContractKeys`](../reference/dapi-endpoints-platform-endpoints.md#getidentitiescontractkeys) | **Updated in Dash Platform v5.0.0**<br>Returns keys associated to a specific contract for multiple identities. Rejects an empty ID list when a proof is requested. |

### Security groups

:::{versionadded} 2.0.0
:::

Security groups provide a way to distribute token configuration and update authorization across multiple identities. Each group defines a set of member identities, the voting power of each member, and the required power threshold to authorize an action. The endpoints in this section are used to retrieve information about groups and the actions they are performing.

| Endpoint | Description |
| --- | --- |
| [`getGroupInfo`](../reference/dapi-endpoints-platform-endpoints.md#getgroupinfo) | Retrieves information about a specific group within a contract, including its members and required power. |
| [`getGroupInfos`](../reference/dapi-endpoints-platform-endpoints.md#getgroupinfos) | Retrieves information about multiple groups within a contract, including their members and required power. |
| [`getGroupActions`](../reference/dapi-endpoints-platform-endpoints.md#getgroupactions) | **Updated in Dash Platform v5.0.0**<br>Retrieves a list of actions performed by a specific group within a contract. Adds the `mint_to_pool` and `burn_from_pool` token events. |
| [`getGroupActionSigners`](../reference/dapi-endpoints-platform-endpoints.md#getgroupactionsigners) | Retrieves the signers for a specified group action within a contract, along with their assigned power. |

### Contract groups

:::{versionadded} 5.0.0
:::

From protocol version 14, contract groups organize data contracts, document types, and tokens into an identity-owned collection, which authentication keys can be scoped to. Each group has an owner, optional admins, and an optional name and description. Contract groups are not the same as security groups: security groups are defined inside a data contract and their member identities jointly authorize token actions, while the members of a contract group are contracts, document types, and tokens.

| Endpoint | Description |
| --- | --- |
| [`getContractGroupInfo`](../reference/dapi-endpoints-platform-endpoints.md#getcontractgroupinfo) | Retrieves the stored information of a contract group: its owner, admins, name, and description. |
| [`getContractGroupMembers`](../reference/dapi-endpoints-platform-endpoints.md#getcontractgroupmembers) | Retrieves one page of a contract group's members of a single kind: member contracts, member document types, or member tokens. |
| [`getContractGroupsForContract`](../reference/dapi-endpoints-platform-endpoints.md#getcontractgroupsforcontract) | Retrieves the contract groups a data contract belongs to, whether as a whole contract, through its document types, or through its tokens. |

### State transitions

| Endpoint | Description |
| --- | --- |
| [`broadcastStateTransition`](../reference/dapi-endpoints-platform-endpoints.md#broadcaststatetransition) | **Updated in Dash Platform v5.0.0**<br>Broadcasts the provided State Transition. Shielded broadcasts from an address that keeps submitting invalid proofs are rate limited. |
| [`waitForStateTransitionResult`](../reference/dapi-endpoints-platform-endpoints.md#waitforstatetransitionresult) | **Updated in Dash Platform v5.0.0**<br>Responds with the state transition hash and either a proof that the state transition was confirmed in a block, the owner's credit balance (if requested without a proof), or an error |
| [`getRecentStateTransitionStatus`](../reference/dapi-endpoints-platform-endpoints.md#getrecentstatetransitionstatus) | **Added in Dash Platform v5.1.0**<br>Reports what the answering node knows of a state transition, without waiting: committed in a block, pending in its mempool, or unknown to it. The answer is unproved and can differ between nodes. |

### Platform blocks

:::{versionadded} 5.1.0
:::

These endpoints read Platform chain blocks from the node's Tenderdash rather than from Platform state. With `prove`, they return a Tenderdash block proof instead of the standard GroveDB proof. See [Platform proofs](../reference/platform-proofs.md#tenderdash-block-proofs).

| Endpoint | Description |
| --- | --- |
| [`getBlocks`](../reference/dapi-endpoints-platform-endpoints.md#getblocks) | Returns up to 10 consecutive Platform chain blocks with their state transitions and execution results. Intended for looking blocks up, not for syncing the chain. |
| [`getOwnerTransactionsInBlock`](../reference/dapi-endpoints-platform-endpoints.md#getownertransactionsinblock) | Returns the state transitions of one owner identity in the block at a given height, with their execution results. A proof shows that each returned transition is in the block, but not that the list is complete. |

### System info

| Endpoint | Description |
| --- | --- |
| [`getCurrentQuorumsInfo`](../reference/dapi-endpoints-platform-endpoints.md#getcurrentquorumsinfo) | *Added in Dash Platform v1.4.0*<br>Retrieves current quorum details, including validator sets and metadata for each quorum. |
| [`getEvonodesProposedEpochBlocksByIds`](../reference/dapi-endpoints-platform-endpoints.md#getevonodesproposedepochblocksbyids) | *Added in Dash Platform v1.3.0*<br>Retrieves the number of blocks proposed by the specified evonodes in a certain epoch, based on their IDs |
| [`getEvonodesProposedEpochBlocksByRange`](../reference/dapi-endpoints-platform-endpoints.md#getevonodesproposedepochblocksbyrange) | *Added in Dash Platform v1.3.0*<br>Retrieves the number of blocks proposed by evonodes for a specified epoch |
| [`getEpochsInfo`](../reference/dapi-endpoints-platform-endpoints.md#getepochsinfo) | **Updated in Dash Platform v5.0.0**<br>Returns information about the requested epoch(s). `count` must be at least 1 when a proof is requested. |
| [`getFinalizedEpochInfos`](../reference/dapi-endpoints-platform-endpoints.md#getfinalizedepochinfos) | **Updated in Dash Platform v5.2.0**<br>Retrieves finalized epoch information within a specified index range. Each finalized epoch entry can include two archive fee totals, which are set for epochs paid out under protocol version 16 or later. |
| [`getPathElements`](../reference/dapi-endpoints-platform-endpoints.md#getpathelements) | *Added in Dash Platform v1.0.0*<br>Returns elements for a specified path in Platform |
| [`getPrefundedSpecializedBalance`](../reference/dapi-endpoints-platform-endpoints.md#getprefundedspecializedbalance) | *Added in Dash Platform v1.0.0*<br>Returns the pre-funded specialized balance for a specific identity |
| [`getProtocolVersionUpgradeState`](../reference/dapi-endpoints-platform-endpoints.md#getprotocolversionupgradestate) | Returns the number of votes cast for each protocol version |
| [`getProtocolVersionUpgradeVoteStatus`](../reference/dapi-endpoints-platform-endpoints.md#getprotocolversionupgradevotestatus) | **Updated in Dash Platform v5.0.0**<br>Returns protocol version upgrade status. `count` must be at least 1. |
| [`getStatus`](../reference/dapi-endpoints-platform-endpoints.md#getstatus) | **Updated in Dash Platform v5.0.0**<br>Retrieves status information related to Dash Platform. `stateSync` is omitted when no snapshot restore is reported. |
| [`getTotalCreditsInPlatform`](../reference/dapi-endpoints-platform-endpoints.md#gettotalcreditsinplatform) | *Added in Dash Platform v1.1.0*<br>Retrieves the total credits in Platform |

### Tokens

:::{versionadded} 2.0.0
:::

| Endpoint | Description |
| --- | --- |
| [`getIdentityTokenBalances`](../reference/dapi-endpoints-platform-endpoints.md#getidentitytokenbalances) | Retrieves the token balances of a specified identity. |
| [`getIdentitiesTokenBalances`](../reference/dapi-endpoints-platform-endpoints.md#getidentitiestokenbalances) | Retrieves the token balances for a list of specified identities. |
| [`getIdentityTokenInfos`](../reference/dapi-endpoints-platform-endpoints.md#getidentitytokeninfos) | Retrieves information about specified tokens for a given identity. |
| [`getIdentitiesTokenInfos`](../reference/dapi-endpoints-platform-endpoints.md#getidentitiestokeninfos) | Retrieves token information for a list of specified identities. |
| [`getTokenContractInfo`](../reference/dapi-endpoints-platform-endpoints.md#gettokencontractinfo) | Retrieves contract information associated with a specific token ID. |
| [`getTokenDirectPurchasePrices`](../reference/dapi-endpoints-platform-endpoints.md#gettokendirectpurchaseprices) | Retrieves direct purchase prices defined for the specified token IDs. |
| [`getTokenPerpetualDistributionLastClaim`](../reference/dapi-endpoints-platform-endpoints.md#gettokenperpetualdistributionlastclaim) | Retrieves the last-claim timestamp for a token's perpetual distribution for a specific identity. |
| [`getTokenPreProgrammedDistributions`](../reference/dapi-endpoints-platform-endpoints.md#gettokenpreprogrammeddistributions) | Retrieves pre-programmed distributions of a specified token. |
| [`getTokenStatuses`](../reference/dapi-endpoints-platform-endpoints.md#gettokenstatuses) | Retrieves the statuses of specified tokens. |
| [`getTokenTotalSupply`](../reference/dapi-endpoints-platform-endpoints.md#gettokentotalsupply) | Retrieves the total supply of a specified token, including aggregated user accounts and system-held amounts. |

### Address system

:::{versionadded} 3.0.0
:::

| Endpoint | Description |
| --- | --- |
| [`getAddressInfo`](../reference/dapi-endpoints-platform-endpoints.md#getaddressinfo) | Returns balance and nonce information for a specified address. |
| [`getAddressesInfos`](../reference/dapi-endpoints-platform-endpoints.md#getaddressesinfos) | Returns balance and nonce information for multiple addresses. |
| [`getAddressesPublicKeys`](../reference/dapi-endpoints-platform-endpoints.md#getaddressespublickeys) | **Added in Dash Platform v5.2.0**<br>Returns the public key that each of the specified Platform addresses has stored, so that a spend from the address can carry a short witness. Only a P2PQKH address stores a public key. An address of another type, or a P2PQKH address that has not stored its key, is returned without a key. |
| [`getAddressesTrunkState`](../reference/dapi-endpoints-platform-endpoints.md#getaddressestrunkstate) | Returns a proof of the trunk state of the address tree. |
| [`getAddressesBranchState`](../reference/dapi-endpoints-platform-endpoints.md#getaddressesbranchstate) | Returns a Merkle proof for a branch of the address tree. |
| [`getRecentAddressBalanceChanges`](../reference/dapi-endpoints-platform-endpoints.md#getrecentaddressbalancechanges) | Returns recent address balance changes starting from a specified block height. |
| [`getRecentCompactedAddressBalanceChanges`](../reference/dapi-endpoints-platform-endpoints.md#getrecentcompactedaddressbalancechanges) | Returns compacted address balance changes from a specified block height. |

### Shielded transactions

:::{attention}
Shielded Transaction endpoints are defined in the protocol but are not yet available on public nodes.
:::

:::{versionadded} 4.0.0
:::

| Endpoint | Description |
| --- | --- |
| [`getShieldedEncryptedNotes`](../reference/dapi-endpoints-platform-endpoints.md#getshieldedencryptednotes) | **Updated in Dash Platform v5.0.0**<br>Returns encrypted notes from the shielded pool for a specified range. Accepts an optional `token_id` to query a token's shielded pool. |
| [`getShieldedAnchors`](../reference/dapi-endpoints-platform-endpoints.md#getshieldedanchors) | **Updated in Dash Platform v5.0.0**<br>Returns all commitment tree anchors for the shielded pool. Accepts an optional `token_id` to query a token's shielded pool. |
| [`getMostRecentShieldedAnchor`](../reference/dapi-endpoints-platform-endpoints.md#getmostrecentshieldedanchor) | **Updated in Dash Platform v5.0.0**<br>Returns the most recent commitment tree anchor. Accepts an optional `token_id` to query a token's shielded pool. |
| [`getShieldedPoolState`](../reference/dapi-endpoints-platform-endpoints.md#getshieldedpoolstate) | **Updated in Dash Platform v5.0.0**<br>Returns the total balance held in the shielded pool. Accepts an optional `token_id` to query a token's shielded pool. |
| [`getShieldedNotesCount`](../reference/dapi-endpoints-platform-endpoints.md#getshieldednotescount) | **Updated in Dash Platform v5.0.0**<br>Returns the count of leaves in the shielded notes commitment tree, used to seed shielded sync progress. Accepts an optional `token_id` to query a token's shielded pool. |
| [`getShieldedNullifiers`](../reference/dapi-endpoints-platform-endpoints.md#getshieldednullifiers) | **Updated in Dash Platform v5.0.0**<br>Returns the spent status of specified nullifiers. Accepts an optional `token_id` to query a token's shielded pool. |

```{eval-rst}
..
  Commented out info
  [block:html]
  {
    "html": "<div></div>\n<!--\nPrimarily for debugging, don't document - getConsensusParams\n-->\n<style></style>"
  }
  [/block]
```

## Core endpoints

The following endpoints provide information about the Core chain.

### JSON-RPC endpoints

These endpoints historically expose Core information; `getStatus` is the exception and returns Platform status.

| Endpoint | Description |
| --- | --- |
| [`getBestBlockHash`](../reference/dapi-endpoints-json-rpc-endpoints.md#getbestblockhash) | Returns block hash of the chaintip |
| [`getBlockHash`](../reference/dapi-endpoints-json-rpc-endpoints.md#getblockhash) | Returns block hash of the requested block |
| [`getStatus`](../reference/dapi-endpoints-json-rpc-endpoints.md#getstatus) | Returns Platform status information |
| [`sendRawTransaction`](../reference/dapi-endpoints-json-rpc-endpoints.md#sendrawtransaction) | **Updated in Dash Platform v5.0.0**<br>Submits a raw transaction to the network. Supports Dash Core v24 transactions. |

### gRPC endpoints

| Endpoint | Description |
| --- | --- |
| [`broadcastTransaction`](../reference/dapi-endpoints-core-grpc-endpoints.md#broadcasttransaction) | **Updated in Dash Platform v5.0.0**<br>Broadcasts the provided transaction. Supports Dash Core v24 transactions. |
| [`getBestBlockHeight`](../reference/dapi-endpoints-core-grpc-endpoints.md#getbestblockheight) | *Added in Dash Platform v1.0.0*<br>Return the best block height |
| [`getBlock`](../reference/dapi-endpoints-core-grpc-endpoints.md#getblock) | Returns information for the requested block |
| [`getBlockchainStatus`](../reference/dapi-endpoints-core-grpc-endpoints.md#getblockchainstatus) | *Added in Dash Platform v1.0.0*<br>Returns blockchain status information |
| [`getMasternodeStatus`](../reference/dapi-endpoints-core-grpc-endpoints.md#getmasternodestatus) | Returns masternode status information |
| [`getTransaction`](../reference/dapi-endpoints-core-grpc-endpoints.md#gettransaction) | Returns details for the requested transaction |
| [`subscribeTo` `BlockHeadersWithChainLocks`](../reference/dapi-endpoints-core-grpc-endpoints.md#subscribetoblockheaderswithchainlocks) | **Updated in Dash Platform v5.0.0**<br>Returns the requested block headers along with the associated ChainLocks. Supports Dash Core v24 blocks and transactions. |
| [`subscribeToMasternodeList`](../reference/dapi-endpoints-core-grpc-endpoints.md#subscribetomasternodelist) | *Added in Dash Platform v1.0.0*<br>Returns the full masternode list from the genesis block to the chain tip as the first message and provides update messages with every new block |
| [`subscribeTo` `TransactionsWithProofs`](../reference/dapi-endpoints-core-grpc-endpoints.md#subscribetotransactionswithproofs) | **Updated in Dash Platform v5.1.0**<br>Returns transactions matching the provided bloom filter along with the associated [`islock` message](https://docs.dash.org/en/stable/docs/core/reference/p2p-network-instantsend-messages.html#islock) and [merkle block](https://docs.dash.org/en/stable/docs/core/reference/p2p-network-data-messages.html#merkleblock). Supports Dash Core v24 blocks and transactions. Can deliver more than one transaction with the same txid when Platform re-signs an asset unlock. |

:::{seealso}
See the [previous version of this documentation](https://docs.dash.org/projects/platform/en/5.0.0/docs/reference/dapi-endpoints.html) for older endpoints.
:::

```{toctree}
:maxdepth: 2
:titlesonly:
:hidden:

dapi-endpoints-json-rpc-endpoints
dapi-endpoints-grpc-overview
dapi-endpoints-core-grpc-endpoints
dapi-endpoints-platform-endpoints
```
