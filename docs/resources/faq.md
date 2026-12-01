```{eval-rst}
.. _resources-faq:
```

# FAQ

## General

:::{dropdown} What advantages does Dash Platform have over other projects?

Dash Platform has numerous significant advantages, including:

- Simple onboarding: No need to write Solidity or deploy custom contracts.
- Document-based schema design: Familiar JSON-based approach for [data
  contracts](../explanations/platform-protocol-data-contract.md) with built-in data validation
  instead of low-level smart contracts.
- Decentralized API: Query data directly from the network through the [Evonode-hosted
  API](../explanations/dapi.md).
- Verifiable data: Efficient [GroveDB proofs](https://www.grovedb.org/) for query responses provide
  transparent data integrity.
- Open development: Core Platform components, SDKs, and tooling are developed in public repos and
  can be inspected directly.

The current feature set already supports identities, names, structured application data, proofs,
and related developer tooling. New capabilities continue to ship in ongoing releases.

:::

:::{dropdown} When will Dash Platform be available?

It already is! Dash Platform [launched on
mainnet](https://www.dash.org/news/dash-evolution-v1-0-0-release-announcement/) in Q3 2024 and has
had multiple releases since then to add features such as [NFTs](../explanations/nft.md).

To see the current code and implementation work, check the
[Dash Platform repository](https://github.com/dashpay/platform).

:::

## DPNS names

:::{tip}
See the [Name Service (DPNS)](../explanations/dpns.md) page for additional information on the
Dash Platform Name Service (DPNS).
:::

:::{dropdown} How can I register a name?

Currently, names can be registered using the [DashPay Android wallet](https://play.google.com/store/apps/details?id=hashengineering.darkcoin.wallet).
Developers and other technical users may want to experiment with registering names using the [Dash Evo Tool](https://github.com/dashpay/dash-evo-tool) or the [JavaScript SDK](../tutorials/identities-and-names/register-a-name-for-an-identity.md).
:::

::::{dropdown} Can I register multiple names?

:::{note}
**Note**: the mobile apps do not currently support registering more than one name under the same
mnemonic.
:::

Yes, each [identity](../explanations/identity.md) can have multiple names.
::::

:::{dropdown} How can I check if a specific name is available?

You can search for the name on the [Platform Explorer](https://platform-explorer.com/). You can also
check [https://dash.vote](https://dash.vote) for the list of contested names currently being voted
on.

:::

:::{dropdown} How long does it take to register and receive a name?

Regular (non-premium) names are registered and received immediately. [Premium
names](../explanations/dpns.md#conflict-resolution) must go through a two-week voting period before
receiving the name.
:::

:::{dropdown} What characters are valid in names?

Names can contain the characters `0-9`, `-` (hyphen), `a-z`, and `A-Z`. Names cannot begin or end
with a hyphen (e.g. `-name` or `name-`).
:::

:::{dropdown} Are names case-sensitive?

Yes and no. Internally, name validation and processing are case-insensitive. For example, if you
request the name "Sam", the system will check the availability of the case-insensitive version
("sam"). Once registered, no other case variants of that name can registered (i.e., "SAM", "saM",
etc.).

However, each name also includes a label field that stores the exact case-sensitive version of the
name as you requested (e.g. "Sam").
:::

:::{dropdown} Why do names have "0" and "1" in them when viewed in some apps?

Some apps display the normalized name instead of the requested (display) name. To mitigate
[homograph attacks](https://en.wikipedia.org/wiki/IDN_homograph_attack), `o` is replaced with `0`
and `i`/`l` are replaced with `1` internally for validation. For example, "Alice" is normalized to
"a11ce".

Once any iteration of the normalized name is registered, the alternatives cannot be registered. For
example, once "Alice" is registered, none of the following will be available:

* alice
* a1ice
* a11ce
* al1ce

:::

:::{dropdown} What is a contested (premium) name?

Any name meeting the following criteria is considered premium:

* Between 3 and 19 characters long (i.e. "alice", "quantumexplorer") AND
* Contain no numbers other than 0 and/or 1, and no characters besides letters and hyphens (i.e. "bob", "carol01", "quantum-explorer")

These names require a two-week waiting period during which masternodes and evonodes vote to
determine who (if anyone) receives the name. To pay for the voting, anyone requesting the name must
pay a name request fee (see [conflict resolution](../explanations/dpns.md#conflict-resolution) for
the current amount).
:::

:::{dropdown} What happens if no one votes for a contested username request?

If no one votes, a single uncontested request receives the name. If multiple identities requested
it, the name goes to the identity that requested it first.
:::

:::{dropdown} How do I prove my identity if requesting a contested name?

Masternode and evonode owners have not settled on a specific process; however, this forum page was created to assist with establishing consensus on who should receive contested names: [Dash Forum Contested Usernames page](https://www.dash.org/forum/index.php?threads/contested-usernames-view-discuss-gain-support.55367/).

:::

:::{dropdown} What are locked names and why are they locked?

Locked names are [contested (premium) names](../explanations/dpns.md#conflict-resolution) that were
previously requested and voted on by masternodes and evonodes. The voters decided the name should
not be awarded to the person requesting it. Some examples of names that may be locked are:

* Businesses or brands (e.g., Coke, Google, IBM)
* Potentially controversial names (political, religious, etc.)
* Well-known community members or celebrities if the source of the request is unknown
:::

:::{dropdown} Can locked names be requested by someone else later?

Locked names can no longer be requested or awarded in Dash Platform. The plan is to change this
in future updates, but the exact details have not been defined.
:::

:::{dropdown} What happens if there is a tie vote?

If identities tie for the most votes, the name goes to whichever of them requested it first. If
there is a tie between votes for an identity and votes to lock the name, the identity receives the
name.
:::

:::{dropdown} Can usernames be transferred?

Yes. Since Dash Platform v4.1, a username can be transferred to another identity, or listed for sale
and purchased by another identity. After a transfer or sale, the name resolves to its new owner. The
name record itself cannot be edited. See [Name transfers and sales](../explanations/dpns.md#name-transfers-and-sales)
for details.

:::

:::{dropdown} Can I delete my username?

Yes, with one exception. The owner of a name can delete it, which makes the name available for
anyone to register again. [Contested (premium) names](../explanations/dpns.md#conflict-resolution)
cannot be deleted. Instead, the owner of any name, including a contested one, can tombstone it. A
tombstoned name is removed from its owner and cannot be registered by anyone while the tombstone
exists. See [Giving up a name](../explanations/dpns.md#giving-up-a-name) for details.

:::

:::{dropdown} How many times can a masternode change their vote for a name?

Masternodes and evonodes can vote a total of 5 times per name. At the end of the voting period, the
most recent vote is the one that is counted.
:::

:::{dropdown} Is it necessary to have a DPNS name to use Platform apps?

No, apps can interact with an identity whether or not it has a DPNS name registered. Someone may create an app that requires names, but it is not a platform requirement.
:::

:::{dropdown} What are identities and how are they related to usernames?

Identities are separate from names and work behind the scenes to provide the foundation for various
features. An identity consists primarily of one or more public keys recorded on the platform chain
that can be used to control a user’s profile and cryptographically sign their data. All interactions
with Platform, like creating and updating documents, are done using an identity.

Usernames are DNS-like labels that can be associated with identities. Each identity can have
multiple usernames.

:::

## DashPay

:::{tip}
See the [DashPay page](../explanations/dashpay.md) and the [DashPay
DIP](https://github.com/dashpay/dips/blob/master/dip-0015.md) for additional information on DashPay.
:::

:::{dropdown} Can someone tell when Dash is sent from one username to another?

No. Although contact requests are public in Dash Platform, the extended public keys are encrypted in
such a way that only the two users involved in a contact's two way relationship can decrypt those
keys. This ensures that when any two users make payments in DashPay, only they know the sender and
receiver while 3rd parties do not. This means that outside observers cannot link the identities
involved in the transaction.

See the [DashPay DIP](https://github.com/dashpay/dips/blob/master/dip-0015.md) for more details.

:::

:::{dropdown} What info is encrypted, how is it encrypted and who can decrypt it?

Your extended public (xPub) key is encrypted with an ECDH shared key when you send a contact request
to someone else. Only the sender and the recipient can derive that shared key, so no one else can
decrypt the information in the document.

See the [DashPay DIP](https://github.com/dashpay/dips/blob/master/dip-0015.md#the-contact-request)
for more details.

:::

:::{dropdown} Are contacts public? Can I look up someone's entire contact list on Platform?

Contact request documents on Dash Platform are public. Certain details, like public keys, are
encrypted to ensure payments between users cannot be linked to their username. However, it is
possible to see what contact requests someone has sent and which ones they have accepted.

The exception is a private contact request. It is stored as an encrypted entry paid for from the
[shielded pool](../explanations/shielded-pool.md). Anyone can see that an entry was added, but not
who sent it, who it is for, or what it holds. See [DashPay](../explanations/dashpay.md#details) for details.

:::
