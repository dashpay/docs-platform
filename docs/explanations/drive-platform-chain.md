```{eval-rst}
.. _explanations-platform-chain:
```

# Platform chain

## Overview

The Platform chain is the [Drive](../explanations/drive.md) component responsible for replicating the Platform state across all evonodes participating in the network. Evonodes (the high-performance masternode tier) operate this chain to provide layer 2 consensus and support Dash Platform-specific requirements without impacting layer 1 functionality. Although the Platform chain can read from the Dash layer 1 Core blockchain, the Core blockchain is not dependent on it or aware of it.

## Details

### Evolution of design

Early designs of Drive were based on using on the layer 1 Core blockchain and [IPFS](https://docs.ipfs.io/introduction/overview/) to replicate layer 2 data. As the design matured, a number of challenges led to a re-evaluation of how to efficiently secure, propagate, and finalize this data. Ultimately, meeting the requirements for a trustless, decentralized system led to choosing a blockchain-based solution over some seemingly obvious choices that work fine in a centralized setting.

### Characteristics

In order to support Dash Platform's performance requirements, the Platform chain has the following design characteristics:

- Secured by evonode quorums anchored to the Core chain rather than by mining (Proof of Work)
- Hosted exclusively on evonodes (the high-performance masternode tier)
- Uses a [practical Byzantine Fault Tolerance (pBFT)](../reference/glossary.md#practical-byzantine-fault-tolerance-pbft) consensus algorithm
- Has a deterministic fee structure
- Provides fast (~5 second target block spacing) and absolute block finality (no reorgs)

### Blocks and transitions

Similar to transactions on the Dash Core chain, state transitions are aggregated and put into blocks periodically on the Platform chain. Each block has a header that points back to the previous block, thus forming a chain of blocks that is shared among evonodes. Platform's pBFT consensus algorithm is responsible for ordering the state transitions into a block and then committing the block. As soon as a block is accepted by more than two-thirds of validators, it becomes final and cannot be changed. Thus, the Platform chain is not susceptible to blockchain reorganizations.
