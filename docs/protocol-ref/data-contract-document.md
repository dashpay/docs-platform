# Contract documents

## Contract document overview

The `documents` object defines each type of document in the data contract. At a minimum, a document must consist of 1 or more properties. The `additionalProperties` properties keyword must be included as described in the [constraints](./data-contract.md#additional-properties) section and each property must be [assigned a position](#assigning-position).

:::{note}
The `$schema` property is required for each document type but is automatically injected by Dash Platform during [contract enrichment](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/schema/enrich_with_base_schema/v1/mod.rs). Providing it in a user-submitted document type definition results in a validation error.
:::

The following example shows a minimal `documents` object defining a single document (`note`) with one property (`message`).

```json
{
  "note": {
    "type": "object",
    "properties": {
      "message": {
        "type": "string",
        "position": 0
      }
    },
    "additionalProperties": false
  }
}
```

Documents may also define [indices](#document-indices), a list of [required](#required-properties) or [transient](#transient-properties) properties, and a custom [configuration](#document-configuration). Refer to this table for a brief description of the major document sections:

| Feature | Description |
| --- | --- |
| [Configuration](#document-configuration) | Document-level settings affecting behavior such as mutability, deletion, and transferability |
| [Properties](#document-properties) | Definitions and constraints for each field within a document |
| [Indices](#document-indices) | Definitions for indexing document fields to support efficient querying |

## Document properties

The `properties` object defines each field that a document uses. Each field consists of an object that, at a minimum, must define its data `type` (`string`, `number`, `integer`, `boolean`, `array`, `object`). From protocol version 16, an integer field names its stored type, such as `u32`, instead of `integer` (see [Integer types](#integer-types)).

Fields may also apply a variety of optional JSON Schema constraints related to the format, range, length, etc. of the data. A full explanation of JSON Schema capabilities is beyond the scope of this document. For supported data types and constraints, see the [JSON Schema reference](https://json-schema.org/understanding-json-schema/reference/index.html) documentation.

### Integer types

:::{versionchanged} 5.2.0
:::

Through protocol version 15, an integer property declares `"type": "integer"`, and its stored type is read from its bounds. In a contract whose config enables `sizedIntegerTypes`, it is the narrowest type that holds the property's `minimum` and `maximum`, or, when it declares neither, the integers of its `enum`. In any other contract, it is a signed 64-bit integer. These protocol versions reject a schema that names an integer type ([rs-dpp](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-dpp/src/data_contract/document_type/property/mod.rs#L5013-L5030), [rs-dpp](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/native_schema/properties.rs#L296-L307)).

From protocol version 16, a property that holds a whole number names the type it is stored as ([rs-dpp](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-dpp/src/data_contract/document_type/definition/v0/property.rs#L136-L171)):

| Type | Range |
| --- | --- |
| `u8` | 0 to 255 |
| `u16` | 0 to 65,535 |
| `u32` | 0 to 4,294,967,295 |
| `u64` | 0 to 18,446,744,073,709,551,615 |
| `i8` | -128 to 127 |
| `i16` | -32,768 to 32,767 |
| `i32` | -2,147,483,648 to 2,147,483,647 |
| `i64` | -9,223,372,036,854,775,808 to 9,223,372,036,854,775,807 |

The following rules apply from protocol version 16:

- `"type": "integer"` is rejected for any value the document type stores: a property, a member of an object, or an element of a typed array. Inside a `contains`, which stores nothing, `integer` still means any whole number ([rs-dpp](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-dpp/src/data_contract/document_type/definition/mod.rs#L587-L592)).
- The type is the one named. Nothing is read from the bounds, and the contract's `sizedIntegerTypes` setting is not read for a contract held as typed definitions.
- `minimum`, `maximum`, `enum`, and `const` must be whole numbers within the named type ([rs-dpp](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/typed_schema_check/properties.rs#L249-L285)).
- A key ID property (`refersTo` with `identityProperty`) must name `u32` and declare `minimum` 0 and `maximum` 4294967295 explicitly ([rs-dpp](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/typed_schema_check/properties.rs#L367-L384)).
- A document value must be an integer within the range of the named type. A value outside the range, or a number written as a float, such as `5.0`, fails the property's `type` check. Under earlier protocol versions, such a value passed the document's schema check and was rejected when the document was encoded for storage ([rs-dpp](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-dpp/src/data_contract/document_type/schema/validation_schema/mod.rs#L27-L37)).

The first block of protocol version 16 rewrites the contracts already registered so that each integer property names the type it is stored as, and its values keep that type. The system contracts are loaded with their types named the same way. A contract that the rewrite leaves as stored still says `"type": "integer"` and is read as before, and an update of it must name the type each integer property is stored as. To convert a contract written for earlier protocol versions, rs-dpp provides `DataContract::naming_integer_types` ([v16 notes](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/v16.rs#L596-L607), [rs-dpp](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-dpp/src/data_contract/methods/naming_integer_types/mod.rs#L1-L11)).

### Assigning position

Each top-level property of a document type must be assigned a unique `position` value, with ordering starting at zero and incrementing with each property ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/common/mod.rs#L1015-L1029)). This structure supports backward compatibility in data contracts by [ensuring consistent ordering](https://github.com/dashpay/platform/pull/1594) for serialization and deserialization processes.

A document type's own properties are stored in `position` order. The members of a nested object are stored in the order the object's `properties` lists them (the order of the entries in the submitted schema), at every protocol version. From protocol version 15, every object a contract gains, at registration or in an update that adds it (including objects in `$defs`), must list its members at consecutive integer positions in that order, so the two orders agree. A nested object may start at any position; the DPNS `records` object, for example, starts at 1. An object a contract already has keeps its members' order and positions, and a contract update may only add members after them, at the next free positions, starting one above the highest stored position ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/schema/member_position_order.rs#L1-L14)).

### Object properties

The `object` type cannot be an empty object but must have one or more defined properties. For example, the `body` property shown below is an object containing a single string property (`objectProperty`):

```javascript
const contractDocuments = {
  message: {
    type: "object",
    properties: {
      body: {
        type: "object",
        position: 0,
        properties: {
          objectProperty: {
            type: "string",
            "position": 0
          },
        },
        additionalProperties: false,
      },
      header: {
        type: "string",
        "position": 1
      }
    },
    additionalProperties: false
  }
};
```

### Required properties

Each document may have some fields that are required for the document to be valid and other fields that are optional. Required fields are defined via the `required` array, which consists of a list of the field names from the document that must be present. Exclude the `required` object for documents without required properties.

```json
"required": [
  "<field name a>",
  "<field name b>"
]
```

**Example**  
The following example (excerpt from the [DPNS contract's `domain` document](https://github.com/dashpay/platform/blob/v5.1.1/packages/dpns-contract/schema/v3/dpns-contract-documents.json#L164-L173)) demonstrates a document with required fields:

```json
"required": [
  "$createdAt",
  "$updatedAt",
  "$transferredAt",
  "label",
  "normalizedLabel",
  "normalizedParentDomainName",
  "records",
  "subdomainRules"
]
```

#### Adding required properties in a contract update

:::{versionadded} 5.0.0
:::

A contract update may add a property to `required` only if the property also sets `requiredSince` to the contract version from which it is required. The value is an integer from 1 to 4294967295 and may not exceed the version of the contract that carries it. Under protocol version 14, `requiredSince` is allowed only on top-level properties that are listed in `required`.

From protocol version 15, the members of nested objects follow the same rules as the document type's own properties. `requiredSince` is also allowed on a member that its object's `required` list names, and a member added to an object the document type already has must be optional or set `requiredSince` to the version the update creates. In some cases, such as a member added under an `immutable` property or through a `$ref`, or on a type whose moderators can change fields, the added member must be optional ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/methods/validate_update/v2/nested_members.rs#L375-L405)). A contract update cannot remove a name from an object's `required` list or add a dotted name (such as `records.identity`) to any `required` list, and every `required` list a contract gains must name only members a document can hold ([v15 notes](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/v15.rs#L1106-L1193)).

```json
"properties": {
  "avatarUrl": {
    "type": "string",
    "maxLength": 2048,
    "position": 3,
    "requiredSince": 2
  }
}
```

### Transient properties

Each document may have transient fields that require validation but do not need to be stored by the system once validated. Transient fields are defined in the `transient` array. Only include the `transient` object for documents with at least one transient property.

From protocol version 14, a replace also drops transient properties, and each entry must name a top-level property. No index, `findBy`, `where` (on its referenced side), `encryptedFor`, or `generatedFrom` may read a transient property ([meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L2764-L2770)). From protocol version 15, a transient property also cannot be the property a document type [sums](#aggregate-query-flags), and a create on a type registered earlier that sums one is rejected ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/methods/validate_no_transient_summed_property/mod.rs)).

**Example**  

The following example (from the [DPNS contract's `domain` document](https://github.com/dashpay/platform/blob/v5.1.1/packages/dpns-contract/schema/v3/dpns-contract-documents.json#L174-L176)) demonstrates a document that has 1 transient field:

```json
    "transient": [
      "preorderSalt"
    ]
```

### Property references

:::{versionadded} 5.0.0
:::

An identifier property (`type: array`, `byteArray: true`, `contentMediaType: application/x.dash.dpp.identifier`, `minItems` and `maxItems` of 32) may declare a `refersTo` object. Platform then checks, when a document is created or replaced, that the referenced entity exists and meets the declaration. A missing target, or a missing or disabled identity key, rejects the write. `refersTo` may also be declared on the identifier elements of a typed array, on an integer key ID property (`identityPublicKey` with `identityProperty`), and on a string or byte array property whose value a `findBy` reads. At the document type level, `ownerRefersTo` and `creatorRefersTo` apply a declaration to the document's `$ownerId` or `$creatorId`. A type may declare at most one of them: `ownerRefersTo` only on a type whose documents can be neither transferred nor traded, and `creatorRefersTo` only on one whose documents can. Both accept only targets an identity can be: `identity`, a document found by `findBy` (`creatorRefersTo` further limits `deletableDocument` targets), a `permanentDocument` with `inList`, or an expression of these. `contract`, `token`, `identityPublicKey`, and a document by ID are rejected ([meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L2806-L2867)). The full grammar is defined in the [v3 meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L770-L1203).

The `type` field selects the target:

| `type` | Target |
| --- | --- |
| `identity` | An existing identity |
| `contract` | An existing data contract |
| `token` | An existing token |
| `identityPublicKey` | An existing, enabled key of an identity |
| `permanentDocument` | A document of a type whose documents can never be removed |
| `moderatedDocument` | A document of a type whose documents only moderators remove, always leaving a removal record. The reference resolves to the document or to its record. |
| `deletableDocument` | A document of any other type. The reference is checked again on every replace. |

See [Document Removal](#document-removal) for which document types each document reference type accepts. The other fields of a declaration are:

| Field | Applies to | Description |
| --- | --- | --- |
| `contractId` | Document references | Contract holding the referenced document type, as a base58 string or 32-byte array. Defaults to the declaring contract. |
| `documentType` | Document references (required) | Name of the referenced document type (1-64 characters) |
| `findBy` | `permanentDocument`, `deletableDocument` | Finds the referenced document through a unique index when the property's value is not its `$id`. Maps every property of one unique index of the referenced type to its source: `"."` (the value carrying the reference), `"$ownerId"`, a property path of the referring document, or a function (`sys.hash.sha256d`) for commit-and-reveal schemes. |
| `where` | Document references | Values the referenced document must hold. Maps a property of the referenced type (or its `$ownerId`, `$creatorId`, or `$id`) to a property of the referring document or `"$ownerId"`, which it must equal, or to a condition object (`const`, `notEqual`, `in`, `greaterThan`, `greaterThanOrEqual`, `lessThan`, `lessThanOrEqual`, `contains`, or `containsAll`). A mismatch rejects the write. |
| `inList` | `permanentDocument` | Path of a typed array of identifiers on the referenced document, found by `findBy: {"$id": "<property>"}`. The value must be an element of that list. |
| `consume` | `deletableDocument` with `findBy` | `true` makes the create delete the document `findBy` finds, which must be the writer's own (`where` compares `"$ownerId"` with `"$ownerId"`). The reference must be judged only on create (a `findBy` function, or a type whose documents are never replaced), and the consumed type must belong to the declaring contract, allow deletion (`canBeDeleted` `true` or `"onlyWhenConsumed"`), declare no `deleteConstraints`, charge no delete token cost or delete action fee, and require no stricter `signatureSecurityLevelRequirement` than the declaring type. |
| `constraints` | References with `findBy` judged only on create | `minimumAgeBlocks`: how many blocks before the create the referenced document must have been created. The referenced type must list `$createdAtBlockHeight` in `required`, and a younger document rejects the create. `chooseFirst` (`deletableDocument` with a `findBy` function only): requires the referenced commitment to be the first valid one among competing commitments. |
| `contractRequirements` | `contract` | What the referenced contract must declare: `moderation` (`elected` or `electionOpen`), `minimumAgeSeconds`, `minimumSecondsSinceUpdate`, `owner` (`self` or `other`), `readonly: true`, `keepsHistory: true`, or `ownerProtected`. An unmet requirement rejects the write. |
| `keyIdProperty` | `identityPublicKey` | Property of the same document that holds the referenced key ID. The `refersTo` property holds the identity ID. |
| `identityProperty` | `identityPublicKey` | Declared on the key ID property instead: names the identity as `$ownerId`, `$creatorId`, or an identifier property path. Takes the place of `keyIdProperty`. |
| `keyRequirements` | `identityPublicKey` | What the referenced key must be: `purpose` and/or `boundTo` (a document type of the declaring contract the key must be bound to). An unmet requirement rejects the write. |
| `anyOf`, `allOf` | Reference expressions | Instead of `type`, an object holding only `anyOf` (at least one operand holds) or only `allOf` (every operand holds), with 2 or more operands that are `identity`, `permanentDocument`, or `deletableDocument` (with `findBy`) declarations or nested expressions. At most [4](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L155) operands per list and [4](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L156) levels of nesting. |

From protocol version 15, a create that opens or joins a contest is not held to the order of a `chooseFirst` that the contest decides. This applies when the declaring type's [contest](#contested-indices) is decided by its index values, `validWhen` reads exactly the properties of the contested index, `by` is `$createdAtBlockHeight` (ascending) alone, and the reference declares `minimumAgeBlocks`. Such a create reads no competing commitments, but its own commitment must still be found and valid, and the masternode vote decides between the contenders. The DPNS contract's `domain` type meets these conditions, so a contested name is open to every identity holding its own valid preorder ([v15 notes](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/v15.rs#L1071-L1105)).

A document may carry at most [256](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L154) references, a typed array of references counting its `maxItems`. A changed reference declaration is an incompatible change on contract update.

The `lookup` and `propertyAgreement` keywords and the `listElement` reference type are [rejected](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/mod.rs#L1174-L1204); use `findBy`, `where`, and `permanentDocument` with `inList`.

#### Targets named by the document

:::{versionadded} 5.1.0
:::

From protocol version 15, a `permanentDocument` or `moderatedDocument` reference on an identifier property may read its target from the document being written. Its `contractId` and `documentType` are written as `"$self.<property>"`, naming a top-level identifier property and a top-level string property of the same document. The document type must declare both properties; they cannot be transient, and must be required when the reference property is. The declaration may also carry `documentTypeRequirements`. Its `type` may also list both kinds, `["permanentDocument", "moderatedDocument"]`, in which case the reference is checked as whichever kind the named document type is. Such a declaration cannot use `findBy`, `where`, `inList`, `consume`, or `constraints`, cannot be an operand of `anyOf` or `allOf`, and cannot be declared on the elements of a typed array or in `ownerRefersTo` or `creatorRefersTo` ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/property/dynamic_document_reference.rs#L1-L37)).

Since the target is not known at registration, Platform checks it when a document is written: on create, and on a replace that changes the value or a property the target is read from. The named contract and document type must exist, the type must be of the declared kind, must not be [private](#private-document-types) or `indexOnly`, and must meet any requirements, and the referenced document must exist. A replace that keeps the value of a moderated reference may instead resolve it to the moderators' removal record of that document ([rs-drive-abci](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-drive-abci/src/execution/validation/state_transition/state_transitions/batch/action_validation/document/document_reference_validation/v1/mod.rs#L1471-L1505)).

`documentTypeRequirements` (optional) describes what the named document type must declare ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/dynamic_reference.rs#L257-L300)):

| Field | Description |
| --- | --- |
| `properties` | (Required) Named slots, from 1 to [4](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L157), each a top-level property the named type must have. A slot holds `name` (`"$any"`, a property name, or `"$self.<string property>"` to use the name the document holds), `type` (`string`, `identifier`, `integer`, `boolean`, or `array`, which requires `byteArray: true`), and optionally `maxBytes`, `distinctFrom` (other slots that a different property must fill), and `when`. |
| `require` | (Optional) The slots that must be filled: a slot name, or `anyOf` or `allOf` over slot names. Default: every slot. |
| `when` | (Optional) A condition judged once for the named type as a whole |

A `when` uses the grammar of a [`propertyConstraints`](#document-configuration) condition over what the named type declares. Its operands are `$kind` (the type's reference kind), `$property` (the property a slot tries; not allowed in the type-level `when`), the lists `$moderatorAbilities.deleteKeepsFields`, `$moderatorAbilities.changeFields`, and `$electedAbilities` (the abilities the contract gives its elected moderators on the type), and the settings `$moderatorAbilities.deleteWithin`, `$moderatorAbilities.deleteSettled`, and `$moderatorAbilities.deleteSettled.approversPredateDocument`, tested with `present` or `absent`. Apart from `$property`, slot and type-level conditions use the same operands ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/dynamic_reference.rs#L683-L798)). A `when` holds at most [16](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L158) conditions, each string an `in` or `notIn` lists counting as one, with strings of at most [256](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L159) characters. Judging the named type is billed [100 credits](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/document_reference/v1.rs#L42) per comparison: each property a slot tries counts one, plus one more for each condition of the slot's `when`, and the type-level `when` adds one for each of its conditions ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/property/dynamic_document_reference.rs#L441-L472)).

The following example, simplified from the decision proposals contract's [`multipleChoiceProposal` document](https://github.com/dashpay/platform/blob/v5.1.1/packages/decision-proposals-contract/schema/v1/decision-proposals-contract-documents.json#L225-L349) by leaving out its `when` conditions, its other properties, and the `refersTo` on `descriptionContractId`, accepts a moderated document of any type that has a string or byte array property. The two properties the reference reads its target from are declared beside it:

```json
"properties": {
  "descriptionId": {
    "type": "array",
    "byteArray": true,
    "minItems": 32,
    "maxItems": 32,
    "contentMediaType": "application/x.dash.dpp.identifier",
    "refersTo": {
      "type": "moderatedDocument",
      "contractId": "$self.descriptionContractId",
      "documentType": "$self.descriptionDocumentType",
      "documentTypeRequirements": {
        "properties": {
          "body": { "name": "$any", "type": "string" },
          "bodyBytes": { "name": "$any", "type": "array", "byteArray": true }
        },
        "require": { "anyOf": ["body", "bodyBytes"] }
      }
    },
    "position": 0
  },
  "descriptionContractId": {
    "type": "array",
    "byteArray": true,
    "minItems": 32,
    "maxItems": 32,
    "contentMediaType": "application/x.dash.dpp.identifier",
    "position": 1
  },
  "descriptionDocumentType": {
    "type": "string",
    "minLength": 1,
    "maxLength": 64,
    "position": 2
  }
}
```

### Additional property keywords

:::{versionadded} 5.0.0
:::

The v3 meta-schema adds the following property keywords:

| Keyword | Applies to | Description |
| --- | --- | --- |
| `distinctFrom` | Identifier properties, or the items of a typed array of identifiers | Another identifier property of the same document (a dotted path for a nested one), or `"$ownerId"`, whose value this one must differ from. Checked on create and replace; an equal pair is rejected. The rule passes when the named property is absent. With `"$ownerId"`, a transfer to or purchase by the identity the property names is rejected too. |
| `maxBytes` | String properties, or the items of a typed array of strings | Maximum UTF-8 size of the value in bytes, from 1 to 65535 and no lower than `minLength`. `maxLength` counts characters, which can take up to four bytes each. A longer value is rejected. |
| `encryptedFor` | Byte array properties that are not identifiers | How the ciphertext was produced, so clients can read the recipe from the contract: `recipient` (an identifier property holding the recipient identity, or `"$ownerId"`), `recipientKey` and `senderKey` (integer properties holding the identity key IDs), and `scheme` (`ecdh-secp256k1-aes256-cbc`). All four are required, and the named properties must exist with those types and not be transient. Consensus checks this shape and, from protocol version 14, that a document's value is at least 32 bytes and a multiple of 16 bytes (an IV followed by whole AES blocks), not whether the value decrypts. |
| `generatedFrom` | String properties, or integer properties from protocol version 15 | `{"function": "<function>", "params": ["<property>"]}`. Platform generates the value from another property of the document. A document may omit the property to have it generated; a supplied value must equal the generated one. Not allowed on the items of a typed array or beside `$ref`.<br>`sys.stringTransformations.<name>` generates a string property by applying `lowercase`, `uppercase`, `capitalize`, `camelCase`, `snakeCase`, or `homographSafeASCII` to another string property.<br>`sys.tokens.decimals` (from protocol version 15) generates an integer property holding the decimals of the token whose ID an identifier property holds. The property's bounds must admit 0 to 255, and it cannot declare `enum`, `const`, `exclusiveMinimum`, `exclusiveMaximum`, or `multipleOf`. The value is generated when the document is created and kept unless a replace names another token. Not allowed on `indexOnly` types or in a contested index ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/property/generated_from/system_function/tokens.rs#L1-L18)). |

See the [meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L1255-L1298) for the full rules of `distinctFrom`, `maxBytes`, and `generatedFrom`, and its [`encryptedFor` definition](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L737-L769).

### Property constraints

There are a variety of constraints currently defined for performance and security reasons.

| Description | Value |
| --- | --- |
| Minimum number of properties | [1](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L662) |
| Maximum number of properties | [100](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L663) |
| Minimum property name length | [1](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L660) |
| Maximum property name length | [64](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L660) |
| Property name characters | Alphanumeric (`A-Z`, `a-z`, `0-9`)<br>Underscore (`_`)<br>Hyphen (`-`) is refused from protocol version 14 (5.0.0) |

## Document indices

Document indices may be defined if indexing on document fields is required. The `indices` array should only be included for documents with at least one index.

### Required index fields

Each object in the `indices` array requires the following fields:

| Field | Description |
| --- | --- |
| `name` | A unique name for the index. |
| `properties` | An ordered array containing one `<field name: sort order>` object for each indexed document field. Only `asc` is currently supported. |

:::{admonition} Compound indices
:class: attention
When defining an index with multiple properties, the ordering of properties is important. Refer to the [mongoDB documentation](https://docs.mongodb.com/manual/core/index-compound/#prefixes) for details. Dash uses [GroveDB](https://github.com/dashpay/grovedb), which works similarly but requires listing all the index's fields in query order by statements.
:::

### Optional index fields

In addition to `name` and `properties`, an index may contain the following optional fields:

| Option | Purpose | Details |
| --- | --- | --- |
| `unique` | Determines whether duplicate values are allowed. | Defaults to `false`. |
| `nullSearchable` | Determines whether the index includes entries whose properties are all null. | Defaults to `true`. When `false`, no reference is added if all indexed properties are null. |
| `contested` | Makes matching values on a unique index subject to a masternode vote instead of first-come ownership. | See [Contested Indices](#contested-indices). |
| Aggregate flags | Enable count, sum, and average fast paths. | `countable`, `rangeCountable`, `summable`, `rangeSummable`, `averageable`, and `rangeAverageable`. See [Aggregate Query Flags](#aggregate-query-flags). |
| Ranked aggregate flags | Enable top or bottom K queries. **Added in 5.0.0.** | `rankedCountable`, `rankedSummable`, and `rankedAverageable`. See [Index-level Flags](#index-level-flags). |
| `timeRange` | Buckets the first index property into fixed-length time windows. **Added in 5.0.0.** | See [Time-Range Indices](#time-range-indices). |
| `integerRange` | Buckets the first index property's integer value into fixed-length windows. **Added in 5.0.0.** | Cannot be combined with `timeRange` or used on `indexOnly` document types. See the [meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L2278-L2306). |
| `skipIfAbsent` | Omits a document's entry when it lacks a property of the index's skip set. **Added in 5.0.0.** | `true` (every optional property of the index) or an array of index properties, each not in `required` (on a stored type, the array may also name a derived `<reference property>.<field>` property that can be absent). On a stored type, a skip index cannot be `contested` or set `nullSearchable: false`. See [Index-Only Options](#index-only-options) for `indexOnly` rules. |
| `terminal` | Selects the value that keys each index entry. **Added in 5.0.0.** | Available only on `indexOnly` document types. See [Index-Only Options](#index-only-options). |
| `preallocated` | Creates index trees before referenced documents produce entries. **Added in 5.0.0.** | Available only on `indexOnly` document types. See [Index-Only Options](#index-only-options). |
| `outlivesDelete` | Keeps a deleted document's entries until their time window expires. **Added in 5.0.0.** | Available only on an `indexOnly` document type, on a `timeRange` index whose `timeRange` declares a `ttl`, without a sum, on a type without `entryPayload`. |
| `summableOffCountIndex` | Makes the index count the entries of another index. **Added in 5.0.0.** | Available only on `indexOnly` document types. Names the source index and requires `rangeSummable: true`. See the [meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json) for the full rules. |

From protocol version 14, an index property may also be a derived property, `<reference property>.<field>`, read from the document a top-level identifier property refers to. The reference must be a same-contract `permanentDocument` or `moderatedDocument` reference that cannot change once written (the type sets `documentsMutable: false` or lists the property in `immutable` without a condition, and moderators do not write it). Derived properties cannot be used on `indexOnly` types, in `unique` or `contested` indices, or as the property a `timeRange` or `integerRange` buckets ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/v3/mod.rs#L849-L875)). An index may also name `$moderatedAt` or `$moderatedBy`, but only on a type with [`moderatorAbilities.changeFields`](#moderator-abilities) and not in a unique index.

Index objects do not accept any properties beyond those listed above. Starting with Dash Platform 5.0.0 (protocol version 14), index objects also accept the ranked aggregate keywords, `timeRange`, `integerRange`, `skipIfAbsent`, and the `indexOnly`-specific keywords `terminal`, `preallocated`, `outlivesDelete`, and `summableOffCountIndex`. Under earlier protocol versions those keywords are rejected.

:::{versionchanged} 5.0.0
Index keys on unsigned integer properties, including derived index properties of an unsigned type, sort in numeric order ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/property/mod.rs#L3813-L3831)). Earlier protocol versions flipped the top bit of these keys as for a signed value, so values in the upper half of the type's range (128 and above for a `u8`) sorted below smaller ones, affecting range queries, ordering, and range counts and sums. Existing keys are rewritten when protocol version 14 activates ([rs-drive](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-drive/src/drive/contract/migration/rekey_unsigned_integer_index_values.rs#L21-L59)). The `$` system fields, the vote poll paths of contested indices, and an unsigned property that ends a `rangeSummable` index keep the earlier keys. That last property keeps them in every index of its document type, not only in the `rangeSummable` index ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/property/mod.rs#L3558-L3566)). An `integerRange` cannot bucket a property that keeps the earlier keys ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/v3/mod.rs#L1469-L1510)).
:::

The following template shows the required shape and commonly used optional fields:

:::{code-block} json
:force:

"indices": [
  {
    "name": "<index name a>",
    "properties": [
      { "<field name a>": "asc" },
      { "<field name b>": "asc" }
    ],
    "unique": true|false,
    "nullSearchable": true|false,
    "contested": {
      "fieldMatches": [
        {
          "field": "<field name a>",
          "regexPattern": "<regex>"
        }
      ],
      "resolution": 0
    }
  },
  {
    "name": "<index name b>",
    "properties": [
      { "<field name c>": "asc" },
    ],
    "countable": "countable"|"countableAllowingOffset"|"notCountable",
    "rangeCountable": true|false,
    "summable": "<integer field name>",
    "rangeSummable": true|false,
    "averageable": "<integer field name>",
    "rangeAverageable": true|false
  }
]
:::

**Example**

The following example (excerpt from the [DPNS contract's `preorder` document](https://github.com/dashpay/platform/blob/v5.1.1/packages/dpns-contract/schema/v3/dpns-contract-documents.json#L217-L228)) creates an index named `ownerAndNameHash` on the `$ownerId` and `nameHash` properties and enforces uniqueness of each combination across all documents of that type:

```json
"indices": [
  {
    "name": "ownerAndNameHash",
    "properties": [
      {
        "$ownerId": "asc"
      },
      {
        "nameHash": "asc"
      }
    ],
    "unique": true
  }
]
```

#### Time-range indices

:::{versionadded} 5.0.0
Protocol version 14 added time-range indices.
:::

The optional `timeRange` object buckets an index's first property into fixed-length time windows. It contains the following fields:

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `on` | string | Yes | The first index property. It must be `$createdAt`, `$updatedAt`, or `$transferredAt` and must be listed in the document type's `required` array. |
| `range` | integer | Yes | Window length in seconds. It must be a multiple of `step`. |
| `step` | integer | Yes | Number of seconds between window starts. |
| `phase` | integer | No | Grid offset in seconds. It must be less than `step` and less than 31,536,000. Defaults to `0`. |
| `ttl` | integer | No | Entry lifetime in seconds, measured from the start of its window. It must be at least `range` and, under protocol version 14, at most 604,800 (one week). Omit it for entries that live forever. |

When `ttl` is set, an entry lives at most `ttl` seconds past the start of its window, plus a bounded cleanup lag. Expired windows cannot be queried. Indexes that bucket the same field on the same grid must all declare the same `ttl`, or all omit it.

Bytes written under a `ttl` index are charged as processing at the [TTL ephemeral rate](protocol-constants.md#storage) instead of storage and are not refunded on removal.

A time-range index may be `unique` only when `range` equals `step` and `on` is `$createdAt`. It cannot be `contested`, set `nullSearchable` to `false`, or be combined with `preallocated`. A single-property time-range index cannot be ranked.

#### Index-only options

The following options apply to document types with [`indexOnly: true`](#document-configuration). `terminal` and `preallocated` are available only on those types, while `skipIfAbsent` has additional rules on them:

| Option | Behavior and constraints |
| --- | --- |
| `skipIfAbsent` | On an `indexOnly` type, the skip set must hold every optional property of the index, every optional property needs a skip index whose skip set is that property alone and that has no `timeRange`, and at least one index without `$createdAt` must not use `skipIfAbsent`. |
| `terminal` | The property, or ordered list of up to 10 properties, whose values key each index entry. Each component is `$ownerId` (the default) or a schema property an index could hold (no arrays or objects); every component but the last must be fixed width, and the whole key is at most 255 bytes. It must not repeat an index property. An index with no properties is keyed by its terminal alone. |
| `preallocated` | Creates the index trees for entries referencing a document when that document is created, paid by that document's creator. Every index property must be either the referring property of a same-contract `permanentDocument` or `moderatedDocument` reference or a referring value of that reference's `where`. It cannot be combined with `timeRange`. |

#### Contested indices

Contested unique indices provide a way for multiple identities to compete for ownership when a new document field matches a predefined pattern. This system enables fair distribution of valuable documents, such as [premium DPNS names](../explanations/dpns.md#conflict-resolution), through community-driven decision-making.

A two week contest begins when a match occurs. For the first week, additional contenders can join by paying the [contested document vote resolution fund](protocol-constants.md#voting) fee (0.1 Dash from protocol version 14; 0.2 Dash in earlier versions). Starting in protocol version 14, the fee [doubles](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/fee/vote_resolution_fund_fees/v2.rs#L14-L15) for every 50 contenders beyond the first 250, and a contest accepts at most [1,000](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L202) contenders. During this period, masternodes and evonodes vote on the outcome. The contest can result in the awarding of the document to the winner, a locked vote where no document is awarded, or potentially a restart of the contest if specific conditions are met. From protocol version 15, a contest whose winner cannot be awarded its document, for example because another document now holds one of its unique index values, is left open: nothing is awarded, recorded, or cleaned up, and votes on it are rejected ([v15 notes](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/v15.rs#L1003-L1031)).

From protocol version 15, the index values of a contested create are written in one form for each property type, the form a query of the contest returns, so equivalent values sent in different forms (for example, one integer in two integer widths) name a single vote poll. A contest opened under an earlier protocol version keeps the poll naming of that version until it ends. A masternode vote names its poll by the values exactly as sent, so voters should send the values as the contest query returns them. For a contest opened under an earlier protocol version, the vote must use the form in which the poll was opened, which can differ from the form the query returns ([v15 notes](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/v15.rs#L892-L916)).

The table below describes the properties used to configure a contested index:

| Property Name | Type | Description |
| --- | --- | --- |
| `fieldMatches` | array | (Optional) Array containing conditions to check. Without it, every document entered for the index values contends |
| `fieldMatches.field` | string | Name of the field to check for matches (1-256 characters) |
| `fieldMatches.regexPattern` | string | Regex used to check for matches (1-256 characters) |
| `resolution` | integer | Method to resolve the contest:<br>`0` - masternode voting<br>`1` - Masternode voting without a Lock choice. The contest ends with a winner unless it is left open (see above), a tie goes to the earliest contender, and a contest that still has a single contender when the join window ends is awarded without a vote. **Added in 5.0.0.**<br>`2` - Masternode voting among documents. Each document entered for the index values is a contender of its own, so an identity may enter several. Votes name a document ID, and the result names the winning document. **Added in 5.1.0.** |
| `description` | string | Optional free-text note (1-256 characters) |

From protocol version 15, registration also rejects a contested index that its index values cannot decide or key:

- Every `fieldMatches` field must be a property of the index, and a match on a string that may be empty must not tell `""` from `"\0"`, which share an index key.
- Every index property must be a top-level property of the document, not a property path or a system property such as `$ownerId`.
- The document type must not keep history (`documentsKeepHistory: true`).

A contract registered earlier with a contested index that breaks one of the first two rules keeps it, but its updates are rejected like a registration ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/index/contest_decided_by_values.rs#L12-L24), [rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/index/contest_keyed_by_top_level_properties.rs)). If such a contest is not decided by its index values (the first rule), a create outside the contest is rejected while a contest is under way whose unique index entry the create would share, since the contest awards that entry when it ends. This applies only when the create holds a value for every index property, so it could address the contest's vote poll ([rs-drive-abci](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-drive-abci/src/execution/validation/state_transition/state_transitions/batch/action_validation/document/document_create_transition_action/state_v3/mod.rs#L91-L183)).

**Example**

This example (from the [DPNS contract's `domain` document](https://github.com/dashpay/platform/blob/v5.1.1/packages/dpns-contract/schema/v3/dpns-contract-documents.json#L23-L32)) demonstrates the use of a contested index:

```json
"contested": {
  "fieldMatches": [
    {
      "field": "normalizedLabel",
      "regexPattern": "^[a-zA-Z01-]{3,19}$"
    }
  ],
  "resolution": 0,
  "description": "Normalized labels of 3 to 19 a-z, 0, 1 or - characters go to a masternode vote"
}
```

### Index constraints

For performance and security reasons, indices have the following constraints. These constraints are subject to change over time.

| Description | Value |
| --- | --- |
| Minimum/maximum length of index `name` | [1](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L2067) / [32](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L2068) |
| Maximum number of indices | [10](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L2456) |
| Maximum number of unique indices | [10](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_validation_versions/v3.rs#L29) |
| Maximum number of contested indices | [1](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/dpp_versions/dpp_validation_versions/v3.rs#L28) |
| Maximum number of properties in a single index | [10](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L2087) |
| Maximum `timeRange` overlap factor (`range / step`) **Added in 5.0.0.** | [24](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L214) |
| Maximum `timeRange` `ttl` **Added in 5.0.0.** | [604,800](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L215) seconds (1 week) |
| Maximum length of indexed string property | [63](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/mod.rs#L86) |
| Usage of `$id` in an index [disallowed](https://github.com/dashpay/platform/pull/178) | N/A |
| Typed arrays per index **Added in 5.0.0.** | 1. The typed array must be a top-level property with no ranked level above it in the index. An index naming a typed array cannot be `unique` or `contested`, or set `nullSearchable: false`. |
| Maximum length of indexed byte array property | [255](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/mod.rs#L87) |
| Maximum number of elements in an indexed [typed array](#keyword-constraints) **Added in 5.0.0.** | [16](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L225), or [4](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L226) when the index also has a `timeRange` or `integerRange` |
| Maximum index entries one document writes, on a type with an indexed typed array **Added in 5.0.0.** | [256](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L227) |

:::{seealso}
For all protocol constants, see [Protocol Constants](protocol-constants.md).
:::

## Document configuration

Documents support the following configuration options to provide flexibility in contract design. Only include configuration options in a data contract when using non-default values.

| Document option | Type | Description |
| --- | --- | --- |
| `documentsKeepHistory` | boolean | If true, documents keep a history of all changes. Default: false. |
| `documentsMutable` | boolean | If true, documents are mutable. Default: true. |
| [`canBeDeleted`](#document-removal) | boolean or string | Whether a document's owner can delete it:<br>`true` - The owner can delete it<br>`false` - The owner cannot delete it<br>`"onlyWhenConsumed"` - **Added in 5.0.0.** The owner cannot delete it directly, but a create that [consumes](#property-references) it deletes it<br>Default: the contract config's `documentsCanBeDeletedContractDefault` (true unless set). |
| [`canBeErased`](#document-removal) | boolean | **Added in 5.1.0.** If true, the retained revisions of a deleted document can be purged with [erase transitions](./document.md#document-erase-transition). Requires `documentsKeepHistory: true` and `canBeDeleted: true`. Default: false. |
| `transferable` | integer | Transferable without a marketplace sell:<br>`0` - Never<br>`1` - Always<br>See the [NFT page](../explanations/nft.md#transfer-and-trade) for more details |
| `tradeMode` | integer | Built-in marketplace system:<br>`0` - None<br>`1` - Direct purchase (the purchaser can buy the item without requiring approval)<br>See the [NFT page](../explanations/nft.md#transfer-and-trade) for more details |
| `creationRestrictionMode` | integer | Restriction of document creation:<br>`0` - No restrictions<br>`1` - Contract owner only<br>`2` - No Creation Allowed<br>See the [NFT page](../explanations/nft.md#creation-restrictions) for more details |
| `keepsTransferHistory` | boolean | If true, transfers of these documents are recorded in the [document history contract](#document-history-flags). Default: false. |
| `keepsPurchaseHistory` | boolean | If true, purchases of these documents are recorded in the [document history contract](#document-history-flags). Default: false. |
| `keepsPricingHistory` | boolean | If true, price updates on these documents are recorded in the [document history contract](#document-history-flags). Default: false. |
| `indexOnly` | boolean | **Added in 5.0.0.** If true, documents of this type are stored only as index entries; there is no primary document row. Requires `documentsMutable: false`, `transferable: 0`, `tradeMode: 0`, no history flags, no `transient` properties, no document-type aggregate flags, and at least one index. Every property must be required, except a [`skipIfAbsent`](#index-only-options) skip property, and every property other than a skip property or an `entryPayload` property must be held by an index that sets neither `skipIfAbsent` nor `outlivesDelete`. Indices on such a type cannot be `unique`, `contested`, or set `nullSearchable: false`, may index no system properties other than `$ownerId` and `$createdAt`, and, except a `summableOffCountIndex` index, must include `$ownerId` as a property or as its terminal. Default: false. |
| `entryPayload` | array of strings | **Added in 5.0.0.** Only on `indexOnly` types. 1-16 unique top-level property names whose values are stored in the value of every index entry instead of in a key. Listed properties must be required, bounded (`maxItems` on byte arrays, `maxLength` on strings), scalar, and not used by any index as a property or terminal component. Fixed when the document type is created. |
| [`ttl`](#document-removal) | integer | **Added in 5.0.0.** Time to live in seconds. Platform deletes each document once its `$createdAt` plus `ttl` has passed. |
| [`deleteConstraints`](#document-removal) | object | **Added in 5.0.0.** Named rules the stored document must meet before its owner may delete it. |
| [`moderatorAbilities`](#moderator-abilities) | object | **Added in 5.0.0.** What the moderators of a [moderated contract](./data-contract.md#contract-moderation) may do with documents of this type. |
| [`actionFees`](#action-fees) | object | **Added in 5.0.0.** Credit fees charged, on top of processing fees, for actions on documents of this type. |
| `immutable` | array | **Added in 5.0.0.** Top-level properties of a mutable document type that a replace cannot change, add, or remove. An entry is a property name, which freezes the property when the document is created, or `{"property": "<name>", "when": <condition>}`, which freezes it for any replace where the condition holds. A replace that changes a frozen property is rejected. Only allowed when `documentsMutable` is true. |
| `propertyConstraints` | object | **Added in 5.0.0.** Named rules (1-64 letters, digits, or underscores per name) that every created or replaced document must meet, such as comparisons between properties or `present`/`absent` checks. A document breaking a rule is rejected. At most [16 rules](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L160) of [32 nodes](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L161) each, reading at most [4](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L162) distinct `countOf` or `sumOf` totals. See the [meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L2868-L2878) for the rule grammar. From protocol version 15, a `countOf` or `sumOf` filter may also bind a key to a byte array property of the document, or match a key by any element of a typed array of integers, strings, or identifiers of the document (`{"tag": {"in": "tags"}}`), each distinct element counting once. An element match counts as the array's `maxItems` toward the limit on totals and is not allowed in a total of the rule's own type ([v15 notes](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/v15.rs#L137-L153)). |
| `retractedWhen` | object | **Added in 5.0.0.** A condition, in the grammar of an `immutable` entry's `when`, that lets a banned or suspended owner on a [moderated contract](./data-contract.md#contract-moderation) still replace a document when the document it writes meets the condition. Only allowed when `documentsMutable` is true and the contract keeps a banlist or a suspension list. Fixed when the document type is created. |
| [`private`](#private-document-types) | object | **Added in 5.1.0.** `{"entrySize": <bytes>}` makes the type hold fixed-size encrypted entries instead of documents. See [Private Document Types](#private-document-types). |

| Security option | Type | Description |
| --- | --- | --- |
| [`requiresIdentity`<br>`EncryptionBoundedKey`](./data-contract.md#key-management) | integer | Key requirements for identity encryption:<br>`0` - Unique non-replaceable<br>`1` - Multiple<br>`2` - Multiple with reference to latest key |
| [`requiresIdentity`<br>`DecryptionBoundedKey`](./data-contract.md#key-management) | integer | Key requirements for identity decryption:<br>`0` - Unique non-replaceable<br>`1` - Multiple<br>`2` - Multiple with reference to latest key |
| `signatureSecurity`<br>`LevelRequirement` | integer | Public key security level:<br>`1` - Critical<br>`2` - High<br>`3` - Medium. Default is High if none specified. |

:::{versionchanged} 5.1.0
From protocol version 15, a document type with `documentsKeepHistory: true` may allow deletion (`canBeDeleted: true`, which is also the default unless the contract config changes it) and may set [`canBeErased`](#document-removal). Deleting such a document keeps its retained revisions. Under protocol version 14, a keep-history type could not allow deletion, so it had to set `canBeDeleted: false` unless the contract's `documentsCanBeDeletedContractDefault` was already `false` ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/v3/mod.rs#L777-L794)).
:::

### Token costs

The `tokenCost` option allows document types to require token payment for operations. When configured, users must pay a specified amount of tokens to perform each operation type. Each operation cost is defined as a [`documentActionTokenCost`](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L1980-L2027) object with the following properties:

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `contractId` | array (32 bytes) | No | Identifier of the contract containing the payment token. Omit it for a token in the current contract; setting it to the contract's own ID is rejected. |
| `tokenPosition` | integer (0–65535) | Yes | Position of the token within the contract |
| `amount` | integer (1–281474976710655) | Yes | Number of tokens required for the operation |
| `effect` | integer | No | Token disposition after payment:<br>`0` - Transfer to contract owner (default)<br>`1` - Burn (tokens destroyed). Burning is allowed only for a token in the current contract, so `1` is rejected when `contractId` is set. |
| `gasFeesPaidBy` | integer | No | Who the contract owner offers to have pay the gas fees for the operation:<br>`0` - Document owner (default; the contract owner never pays)<br>`1` - Contract owner (pays, and accepts every request)<br>`2` - Prefer contract owner (pays when its balance covers the fee, but rejects a transition that requires the contract owner to pay)<br>Acted on from protocol version 14. See [Token Payment Info](./document.md#token-payment-info). |
| `optional` | boolean | No | **Added in 5.0.0.** If true, a transition may omit `$tokenPaymentInfo` for this operation and pay no tokens; its signer then pays the gas in credits. With `$tokenPaymentInfo` present, the token cost is charged as if it were required. Default: false, meaning the token payment is required. |

The following operation types can each have an independent cost configuration:

| Operation | Description |
| --- | --- |
| `create` | Creating a new document |
| `replace` | Replacing an existing document |
| `delete` | Deleting a document |
| `transfer` | Transferring document ownership |
| `update_price` | Updating a document's purchase price |
| `purchase` | Purchasing a document |

### Document removal

:::{versionadded} 5.0.0
:::

A document type declares every way its documents can leave Platform state. These choices are fixed when the document type is created and cannot be changed by a contract update, except that a type that keeps history and has `canBeDeleted: true` may change it to `false`. From protocol version 15, it can do so only if it does not set `canBeErased: true`, and a contract update cannot change whether a type's documents can be erased (leaving `canBeErased` out is the same as setting it to `false`) ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/methods/validate_update/v2/mod.rs#L1-L14)).

| Removed by | Controlled by |
| --- | --- |
| The document's owner, with a [delete transition](./document.md#document-delete-transition) | `canBeDeleted: true`. `deleteConstraints` can add rules the stored document must meet first. |
| A create that consumes it | A [`refersTo`](#property-references) declaration with `consume` in the same contract, on a type with `canBeDeleted` `true` or `"onlyWhenConsumed"`, no `deleteConstraints`, and no delete token cost or delete action fee |
| The contract's moderators | [`moderatorAbilities`](#moderator-abilities) on a [moderated contract](./data-contract.md#contract-moderation) |
| Platform, on expiry | `ttl` |
| The document's owner, then anyone continuing the erasure, with [erase transitions](./document.md#document-erase-transition) that purge a deleted document's retained revisions | `canBeErased: true` **Added in 5.1.0.** |

**`canBeDeleted: "onlyWhenConsumed"`**: The owner cannot delete a document directly, but a create of the same contract whose `refersTo` declares `consume` deletes it. It is rejected on a type that keeps history or is `indexOnly`. See the [meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L2487-L2490).

**`deleteConstraints`**: An object of named rules (1-64 letters, digits, or underscores per name), in the grammar of a `propertyConstraints` rule, that the stored document must meet for its owner to delete it. The owner's delete is rejected at the first rule it breaks, in name order. A `countOf` or `sumOf` total is read as if the document were already gone, so a rule such as `{"noVotes": {"equal": [{"countOf": ["vote", {"pollId": "$id"}]}, 0]}}` allows a poll to be deleted only while no vote refers to it. Deletions by moderators and by `ttl` expiry are not checked. Allowed only when `canBeDeleted` is `true` and the type is not `indexOnly`. See the [meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L2879-L2889).

**`ttl`**: Time to live in seconds, from [3,600](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L217) (one hour) to [31,536,000](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L218) (one year). Platform deletes each document once block time reaches its `$createdAt` plus `ttl`, whoever owns it and whatever `canBeDeleted` says, deleting at most [128](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L219) documents (and at most [1,024](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L220) documents plus their index levels) per block. From its expiry, a document can no longer be replaced, transferred, bought, repriced, or restored or field-changed by a moderator. Its documents are stored without storage flags and refund nothing when deleted; instead of the perpetual storage price, they pay for the time they will live. Requires `$createdAt` in `required`, and is rejected together with `documentsKeepHistory`, `indexOnly`, or a contested index. See the [meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L2632-L2637).

**`canBeErased`**: From protocol version 15, deleting a document of a type that keeps history removes the document and its index entries but keeps its retained revisions. With `canBeErased: true`, those revisions can then be purged with [erase transitions](./document.md#document-erase-transition). The document's current owner starts the erasure, and any identity may submit the transitions that continue it. Requires `documentsKeepHistory: true` and `canBeDeleted: true` ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/common/mod.rs#L5817-L5866)).

How a type's documents can be removed also determines how other documents may [reference](#property-references) it:

| Reference type | Target document type |
| --- | --- |
| `permanentDocument` | Documents can never be removed: `canBeDeleted: false` (not `"onlyWhenConsumed"`), no `moderatorAbilities.delete`, and no `ttl` |
| `moderatedDocument` | Documents are removed only by a moderator, always leaving a removal record: `canBeDeleted: false`, no `ttl`, and `moderatorAbilities.delete` with `deleteKeepsRecord` not `false`. The reference resolves to the document or to its removal record. |
| `deletableDocument` | Any other type. The reference is checked again on every replace of the referring document, so one whose target was deleted must be repointed or cleared. |

### Moderator abilities

:::{versionadded} 5.0.0
:::

On a contract that declares [moderation](./data-contract.md#contract-moderation), the `moderatorAbilities` object sets what the contract's moderators may do with documents of the type using the [contract user moderation](./data-contract.md#contract-user-moderation) transition. Granting any ability requires the contract to declare moderation. The object must not be empty and is fixed when the document type is created. See the [meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L2564-L2631).

| Option | Type | Description |
| --- | --- | --- |
| `delete` | boolean | If true, moderators may delete documents of this type and restore them. Independent of `canBeDeleted`. Rejected on a type that keeps history, is `indexOnly`, restricts document creation, or has a contested index. Default: false. |
| `deleteWithin` | integer (1-4294967295) | Seconds after a document's last modification (`$updatedAt`, or `$createdAt` on a type without `$updatedAt`) during which moderators may delete it. After that the document is settled and no moderator can delete it alone. A replace or a price update opens the window again. Requires `delete: true` and `$updatedAt` in `required` (`$createdAt` is allowed instead only on a `documentsMutable: false` type). Default: no limit. |
| `deleteKeepsRecord` | boolean | Whether a moderator's deletion leaves a [removal record](./data-contract.md#document-removal-records). Without a record, a deletion cannot be undone. Requires `delete: true`. Default: true. |
| `deleteRefundsOwner` | boolean | Whether the owner of a deleted document is refunded its storage as if the owner had deleted it. Requires `delete: true`. Default: false. |
| `deleteKeepsFields` | array of strings | Property paths whose values the removal record keeps, such as the hashtag of a removed post. Not `$id`, `$ownerId`, or a transient property. Requires `delete: true` and a kept record. |
| `deleteSettled` | object | On an [elected](./data-contract.md#elected-moderation) contract, who must approve a seated team's deletion of a settled document: `leader` (boolean, default false), `approvals` (1-31, default 1, the leader counted), and `approversPredateDocument`. Requires `deleteWithin`. |
| `changeFields` | array of strings | Top-level properties that only moderators write. A moderator sets or removes them with `changeDocumentFields`, which updates the document's `$moderatedAt` and `$moderatedBy`. The owner cannot set them unless the owner moderates the contract. Each must be optional, stored, not `immutable`, and not used by a reference, a generated property, or a contested index. |

On a contract that declares moderation, a document type may also declare [`retractedWhen`](#document-configuration) to let barred owners retract their documents.

### Action fees

:::{versionadded} 5.0.0
:::

The `actionFees` option charges a fee in credits, on top of the processing fees, for actions on documents of the type. Each fee is split between the contract's owner pot and its moderators pot, which are paid out with the [contract fee claim](./data-contract.md#contract-fee-claim) transition. Whoever pays the gas of the action pays its fee, and the contract owner never pays into its own owner pot. See the [meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L2654-L2686).

| Property | Type | Description |
| --- | --- | --- |
| `pricing` | string | `feeMultiplier` (default): the declared amounts are scaled by the fee multiplier of the epoch in which the action executes.<br>`fixed`: the declared amounts are charged as written. |
| `create`, `replace`, `delete`, `transfer`, `update_price`, `purchase` | object | (Optional) The fee for that action: `owner` and/or `moderators`, each an amount of credits from 0 to 9223372036854775807. An index-only delete pays the `delete` fee. |

At least one action must be priced, and a priced action must charge something. A non-zero `moderators` part requires the contract to declare [moderation](./data-contract.md#contract-moderation). The fees of an existing document type cannot be added, changed, or removed by a contract update.

A transition for a priced action must state the declared fee in its [`$actionFeeAgreement`](./document.md#action-fee-agreement). A moderator's deletion or restore pays no action fee.

```json
"actionFees": {
  "pricing": "fixed",
  "create": { "owner": 1000000, "moderators": 500000 }
}
```

:::{dropdown} List of all usable document properties

  This list of properties is defined in the [Rust DPP implementation](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/mod.rs#L71) and the [document meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json).

  | Property Name | Type | Description |
  | --- | --- | --- |
  | `type` | string | Specifies the type of the document, constrained to "object". |
  | `$schema` | string | Platform-injected during enrichment; not accepted in user submissions. |
  | `$defs` | object | References the `documentProperties` definition. |
  | [`indices`](#document-indices) | array | Defines indices for the document with properties like `name`, `unique`, `nullSearchable`, and `contested`. |
  | `signatureSecurity`<br>`LevelRequirement` | integer | Public key security level:<br>`1` - Critical<br>`2` - High<br>`3` - Medium. Default is High if none specified. |
  | `documentsKeepHistory` | boolean | If true, documents keep a history of all changes. Default: false. |
  | `documentsMutable` | boolean | If true, documents are mutable. Default: true. |
  | [`canBeDeleted`](#document-removal) | boolean or string | Whether the owner can delete documents: `true`, `false`, or `"onlyWhenConsumed"`. Default: the contract's `documentsCanBeDeletedContractDefault`. |
  | [`canBeErased`](#document-removal) | boolean | Whether a deleted document's retained revisions can be erased |
  | `transferable` | integer | Transferable without a marketplace sell:<br>`0` - Never<br>`1` - Always |
  | `tradeMode` | integer | Built-in marketplace system:<br>`0` - None<br>`1` - Direct purchase (the purchaser can buy the item without requiring approval) |
  | `creationRestrictionMode` | integer | Restriction of document creation:<br>`0` - No restrictions<br>`1` - Contract owner only<br>`2` - No Creation Allowed. |
  | [`requiresIdentity`<br>`EncryptionBoundedKey`](./data-contract.md#key-management) | integer | Key requirements for identity encryption:<br>`0` - Unique non-replaceable<br>`1` - Multiple<br>`2` - Multiple with reference to latest key |
  | [`requiresIdentity`<br>`DecryptionBoundedKey`](./data-contract.md#key-management) | integer | Key requirements for identity decryption:<br>`0` - Unique non-replaceable<br>`1` - Multiple<br>`2` - Multiple with reference to latest key |
  | [`properties`](#document-properties) | object | Defines the properties of the document. |
  | [`transient`](#transient-properties) | array | An array of strings specifying transient properties that are validated by Platform but not stored. |
  | [`tokenCost`](#token-costs) | object | Defines token costs for document operations (create, replace, update_price, delete, transfer, purchase) |
  | [`actionFees`](#action-fees) | object | Credit fees for document operations, paid into the contract's fee pots |
  | [`moderatorAbilities`](#moderator-abilities) | object | What the contract's moderators may do with documents of this type |
  | [`ttl`](#document-removal) | integer | Seconds after `$createdAt` at which Platform deletes each document |
  | [`deleteConstraints`](#document-removal) | object | Rules the stored document must meet for its owner to delete it |
  | [`immutable`](#document-configuration) | array | Properties a replace cannot change, unconditionally or under a condition |
  | [`propertyConstraints`](#document-configuration) | object | Rules every created or replaced document must meet |
  | [`retractedWhen`](#document-configuration) | object | Condition under which a barred owner may still replace a document |
  | [`ownerRefersTo`](#property-references) | object | A `refersTo` declaration applied to the document's `$ownerId` |
  | [`creatorRefersTo`](#property-references) | object | A `refersTo` declaration applied to the document's `$creatorId` |
  | [`entryPayload`](#document-configuration) | array | Properties an `indexOnly` type stores in its index entry values |
  | [`private`](#private-document-types) | object | Makes the type hold fixed-size encrypted entries. See [Private Document Types](#private-document-types). |
  | [`documentsCountable`](#aggregate-query-flags) | boolean | Doctype-wide count support. See [Aggregate Query Flags](#aggregate-query-flags). |
  | [`rangeCountable`](#aggregate-query-flags) | boolean | Per-index range counts. See [Aggregate Query Flags](#aggregate-query-flags). |
  | [`documentsSummable`](#aggregate-query-flags) | string | Doctype-wide sums of the named integer property. See [Aggregate Query Flags](#aggregate-query-flags). |
  | [`rangeSummable`](#aggregate-query-flags) | boolean | Per-index range sums. See [Aggregate Query Flags](#aggregate-query-flags). |
  | [`documentsAverageable`](#aggregate-query-flags) | string | Doctype-wide averages of the named integer property. See [Aggregate Query Flags](#aggregate-query-flags). |
  | [`rangeAverageable`](#aggregate-query-flags) | boolean | Per-index range averages. See [Aggregate Query Flags](#aggregate-query-flags). |
  | [`keepsTransferHistory`](#document-history-flags) | boolean | Records transfers in the document history contract. See [Document History Flags](#document-history-flags). |
  | [`keepsPurchaseHistory`](#document-history-flags) | boolean | Records purchases in the document history contract. See [Document History Flags](#document-history-flags). |
  | [`keepsPricingHistory`](#document-history-flags) | boolean | Records price updates in the document history contract. See [Document History Flags](#document-history-flags). |
  | `indexOnly` | boolean | If true, index entries are the only storage for this document type. See [Document Configuration](#document-configuration). |
  | `required` | array | Standard JSON Schema keyword listing required property names. |
  | `description` | string | Standard JSON Schema keyword describing the document type. |
  | `$comment` | string | Standard JSON Schema keyword for a schema comment. |
  | `minProperties` | integer | Standard JSON Schema keyword bounding the minimum number of properties. |
  | `maxProperties` | integer | Standard JSON Schema keyword bounding the maximum number of properties. |
  | `dependentRequired` | object | Standard JSON Schema keyword declaring conditionally required properties. |
  | [`additionalProperties`](./data-contract.md#additional-properties) | boolean | Specifies whether additional properties are allowed. Must be set to false, meaning no additional properties are allowed beyond those defined. |

:::

**Example**

The following example (from the [DPNS contract's `domain` document](https://github.com/dashpay/platform/blob/v5.1.1/packages/dpns-contract/schema/v3/dpns-contract-documents.json#L2-L9)) demonstrates the use of several configuration options:

```json
{
  "domain": {
    "documentsMutable": false,
    "canBeDeleted": true,
    "transferable": 1,
    "tradeMode": 1,
    "keepsTransferHistory": true,
    "keepsPurchaseHistory": true,
    "keepsPricingHistory": true,
    "..."
  }
}
```

## Aggregate query flags

:::{versionadded} 4.0.0
:::

Document types can opt into aggregate query support (count / sum / average) through flags at the document-type root and on individual [index objects](#document-indices). These flags control the underlying storage layout — once set on a published contract they cannot be changed by a contract update.

### Document-type flags

Document-type flags configure aggregates on the primary-key tree and are set at the document-type root alongside options such as `documentsKeepHistory`.

| Flag | Type | Purpose |
| - | - | - |
| `documentsCountable` | Boolean | Enables total document counts on the primary-key tree. |
| `rangeCountable` | Boolean | Enables range counts on the primary-key tree and implies `documentsCountable`. |
| `documentsSummable` | String | Enables total sums of the named integer property. |
| `rangeSummable` | Boolean | Enables range sums on the primary-key tree. Requires `documentsSummable`. |
| `documentsAverageable` | String | Syntactic sugar for `documentsCountable: true` plus `documentsSummable: "<property>"`. |
| `rangeAverageable` | Boolean | Syntactic sugar for root-level `rangeCountable: true` plus `rangeSummable: true`. Requires `documentsAverageable`. |

### Index-level flags

Index-level flags configure aggregates along a specific index path. Set them on the index object alongside `name`, `properties`, `unique`, and `contested`, not on an individual `{ "field": "asc" }` property entry.

| Flag | Type | Purpose |
| - | - | - |
| `countable` | Boolean or string | Enables count fast paths for the index. String values are `notCountable`, `countable`, and `countableAllowingOffset`; the last uses a provable count tree that also supports future range and offset queries. |
| `rangeCountable` | Boolean | Enables range counts over the indexed property. Requires `countable` to be enabled on the same index. |
| `summable` | String | Enables sums of the named integer document property through the index. |
| `rangeSummable` | Boolean | Enables range sums over the indexed property. Requires `summable` on the same index. |
| `averageable` | String | Syntactic sugar for index-level `countable: "countable"` plus `summable: "<property>"`. |
| `rangeAverageable` | Boolean | Syntactic sugar for index-level `rangeCountable: true` plus `rangeSummable: true`. Requires `averageable` on the same index. |
| `rankedCountable` | Boolean or object | **Added in 5.0.0.** Ranks groups by document count for top or bottom K queries. `true` ranks the last index property. The object form `{"at": "<property>"}` or `{"at": ["<property>", ...]}` (1-10 unique names, each an index property) places a count ranking at the named level(s); a non-terminal level ranks its values by whole-subtree count. Requires `rangeCountable: true`. A non-terminal `at` cannot be combined with `rankedSummable` or `rankedAverageable`, and no other index of the type may share that level. |
| `rankedSummable` | Boolean | **Added in 5.0.0.** Ranks groups by the sum of the `summable` property. Requires `rangeSummable: true`. |
| `rankedAverageable` | Boolean | **Added in 5.0.0.** Ranks groups by the average of the `averageable` property. Requires `rangeAverageable: true`. Does not imply `rankedCountable` or `rankedSummable`. |

Properties named by `documentsSummable`, `documentsAverageable`, `summable`, or `averageable` must exist on the document type, be listed in `required`, and have an integer type.

From protocol version 15, a summed property whose `minimum` and `maximum` do not both lie within ±2^27 must declare a `minimum` of at least 0, and the document type must declare `documentsSummable` or `documentsAverageable` on it. Types that allow no document creation (`creationRestrictionMode: 2`) are exempt ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/v3/mod.rs#L1697-L1776)). Platform reads that total before a create, or a replace that raises the property, and rejects a write that would take it past the largest signed 64-bit value divided by the number of summed index entries one document adds ([rs-drive-abci](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-drive-abci/src/execution/validation/state_transition/state_transitions/batch/action_validation/document/document_type_sum_validation/mod.rs#L114-L164)). A type whose summed property is not declared within ±2^27 keeps its sums in sum trees with 128-bit totals, so its [SUM and AVG queries](../reference/query-syntax.md#aggregate-queries) can return sums past the 64-bit range ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/v3/mod.rs#L1833-L1874)). The wider totals do not raise the limit on writes, so only a type exempt from it, whose documents Platform itself writes, reaches such sums. That width is fixed when the type is registered, so a contract update cannot change the property's bounds in a way that changes it. A transient property cannot be summed.

The averageable flags desugar to the underlying count + sum flags during contract parsing — same on-disk layout — so authors who think in terms of averages get a single flag and downstream code paths (insert, query, estimation) stay unchanged. If both `documentsAverageable` and `documentsSummable` are set, they must name the same property.

These flags were introduced in the v1 document meta-schema and carry forward unchanged into v2 and v3. They are rejected when applied to pre-v12 contracts. The current v3 meta-schema, including these flags and the ranked keywords, is defined [in rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json).

See the [`getDocuments` reference](../reference/dapi-endpoints-platform-endpoints.md#getdocuments) for the request/response shapes that consume these flags.

## Document history flags

:::{versionadded} 4.1.0
:::

Document types can opt into recording ownership and pricing events in the [document history system contract](./data-contract.md#document-history-system-contract) by setting flags at the document-type level. Each flag is a boolean defaulting to false, set at the document type root alongside other doctype options like `documentsKeepHistory`. These are distinct from the token-level [token history properties](./data-contract-token.md#history-properties), which share the `keepsTransferHistory` name but default to true and record into token history.

| Flag | Type | Purpose |
| - | - | - |
| `keepsTransferHistory` | Boolean | Records each transfer of these documents. |
| `keepsPurchaseHistory` | Boolean | Records each purchase of these documents. |
| `keepsPricingHistory` | Boolean | Records each price update on these documents. |

Like the [aggregate query flags](#aggregate-query-flags), these cannot be changed by a contract update once set on a published contract.

The flags are read only when the contract validates against the v2 or later document meta-schema (protocol version 13 or later). Under earlier meta-schema versions they are treated as false. The current v3 meta-schema is defined [in rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json).

## Private document types

:::{versionadded} 5.1.0
:::

:::{versionchanged} 5.2.0
From protocol version 16, entries may take up to 16384 bytes, and a type may spread its entries over [buckets](#private-document-buckets).
:::

A document type that declares `private` holds fixed-size encrypted entries instead of documents. Entries are appended only by the private document create from shielded pool state transition (type `29`, see [Private Document Create from Shielded Pool](./shielded-pool.md#private-document-create-from-shielded-pool)), which is paid from the shielded pool and names no identity. Nobody owns, replaces, or deletes an entry, and Platform never reads inside one: recipients find their entries by trying to decrypt each one. The type's `properties` describe the plaintext so clients can decode it, and are checked at registration like any schema but never against an entry ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/private_document.rs#L1-L9)).

**Example**

The following example (from the [DashPay contract's `privateContactRequest` document](https://github.com/dashpay/platform/blob/v5.1.1/packages/dashpay-contract/schema/v3/dashpay.schema.json#L315-L364), with descriptions removed) defines a private document type:

```json
"privateContactRequest": {
  "type": "object",
  "private": { "entrySize": 589 },
  "documentsMutable": false,
  "canBeDeleted": false,
  "properties": {
    "accountReference": { "type": "integer", "minimum": 0, "maximum": 4294967295, "position": 0 },
    "extendedPublicKey": { "type": "array", "byteArray": true, "minItems": 69, "maxItems": 69, "position": 1 },
    "accountLabel": { "type": "string", "maxBytes": 63, "position": 2 },
    "autoAcceptProof": { "type": "array", "byteArray": true, "minItems": 38, "maxItems": 102, "position": 3 },
    "shieldedAddress": { "type": "array", "byteArray": true, "minItems": 43, "maxItems": 43, "position": 4 }
  },
  "required": ["accountReference", "extendedPublicKey"],
  "additionalProperties": false
}
```

`private` is an object holding `entrySize`, the number of bytes every entry of the type takes, from 1 to [4096](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v5.rs#L49) under protocol version 15 or [16384](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v6.rs#L84) from protocol version 16. From protocol version 16, it may also hold [`buckets`](#private-document-buckets). A private type may declare only `type`, `properties`, `required`, `additionalProperties`, `description`, `$comment`, `minProperties`, `maxProperties`, `dependentRequired`, `private`, `requiresIdentityEncryptionBoundedKey`, `requiresIdentityDecryptionBoundedKey`, and `documentsMutable`, `canBeDeleted`, and `documentsKeepHistory` set to `false` ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/private_document.rs#L86-L111)). Its documents must be immutable, not deletable, and keep no history, whether the type says so or the contract's defaults do. It cannot name a system field (such as `$ownerId` or `$createdAt`), declare `refersTo`, `distinctFrom`, `generatedFrom`, `encryptedFor`, or `requiredSince` on any property, or be moderated by the contract's elected moderators ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/common/mod.rs#L3755-L3886)).

Other rules apply to private types:

- No reference may name a private type, whether from the same contract or another.
- Document queries and document history queries on a private type are rejected. Entries are read, with proofs, through the [`getPrivateDocumentEntries`](../reference/dapi-endpoints-platform-endpoints.md#getprivatedocumententries) endpoint.
- A batch transition that holds any document transition on a private type is rejected.
- A contract update cannot add, remove, or change a type's `private` declaration. It may add properties only after the existing ones.

`entrySize` cannot change after registration, so size it to hold the largest payload the type's properties allow, in the standard private document envelope that adds [299 bytes](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/private_document.rs#L113-L127) to the payload. Consensus does not check this, but the Rust SDK refuses to register a private type whose `entrySize` is too small ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/private_document.rs#L178-L198)).

### Private document buckets

:::{versionadded} 5.2.0
:::

From protocol version 16, a private document type may spread its entries over several buckets by declaring `buckets` in its `private` object: `"private": { "entrySize": <bytes>, "buckets": <count> }`. Each bucket is a separate store, numbered from 0, so a reader downloads only the buckets it needs. Which bucket an entry belongs to is a client convention, since Platform never reads an entry. A type that omits `buckets` has one bucket, bucket 0 ([rs-dpp](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-dpp/src/data_contract/document_type/private_document.rs#L62-L69)).

`buckets` must be from 1 to [256](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v6.rs#L85), and the private document types of one contract may hold at most [1024](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/system_limits/v6.rs#L86) buckets together, counting a type without `buckets` as one ([rs-dpp](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-dpp/src/data_contract/document_type/private_document.rs#L143-L172)). Protocol version 15 rejects a `private` object that holds `buckets` ([v16 notes](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/v16.rs#L851-L854)). Like `entrySize`, `buckets` cannot change after registration.

Version `1` of the [Private Document Create from Shielded Pool](./shielded-pool.md#private-document-create-from-shielded-pool) state transition names the bucket its entries go to, and version `0` appends to bucket 0. The [`getPrivateDocumentEntries`](../reference/dapi-endpoints-platform-endpoints.md#getprivatedocumententries) request version `1` names the bucket to read, and request version `0` reads bucket 0 ([v16 notes](https://github.com/dashpay/platform/blob/09348d325e09711cda8f5e14bcaa07afe07df0f4/packages/rs-platform-version/src/version/v16.rs#L846-L883)).

## Keyword constraints

There are a variety of keyword constraints currently defined for performance and security reasons. The following constraints apply to document definitions. Unless otherwise noted, these constraints are defined in Platform's JSON Schema rules (e.g., [rs-dpp document meta schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json)).

| Keyword | Constraint |
| --- | --- |
| `default` | Restricted - cannot be used (defined in DPP logic) |
| `propertyNames` | Restricted - cannot be used (defined in DPP logic) |
| `pattern: <something>` | `maxLength` must be defined (maximum: 50000) |
| `format: <something>` | `maxLength` must be defined (maximum: 50000) |
| `$ref: <something>` | Internal references only - the value must begin with `#` (e.g. `#/$defs/myType`). External and remote references, and reference cycles, are rejected |
| `if`, `then`, `else`, `allOf`, `anyOf`, `oneOf`, `not` | Disabled for data contracts |
| `dependencies` | Not supported. Use `dependentRequired` instead |
| `dependentSchemas` | Not supported. Schema-based dependencies are not available in document schemas; use `dependentRequired` for property-presence dependencies |
| `type: array` | Must be a byte array (`byteArray: true`) or, from protocol version 14 (5.0.0), a typed array whose `items` is an element schema of one scalar type: integer, number, string, boolean, or byte array (including identifiers). Objects and arrays of arrays are not allowed as elements. A typed array must define `maxItems`, at most [1024](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L141), and `minItems` and `maxItems` count elements. From protocol version 15, a byte array element pinned to zero bytes (`minItems: 0, maxItems: 0`) is rejected ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/v4/mod.rs#L86-L115)). See the [`documentArrayItem` definition](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json#L1637) |
| `additionalItems` | Not supported. `prefixItems` is not available in document schemas, and `items` is limited to the typed array element schema described above |
| `patternProperties` | Restricted - cannot be used for data contracts |
| `pattern` | Patterns are compiled with the Rust [`regex`](https://docs.rs/regex/latest/regex/) crate, whose semantics match [RE2](https://github.com/google/re2/wiki/Syntax) (no backtracking, lookaround, or backreferences). From protocol version 15, a contract holds at most [32](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L143) patterns, counting each contested index `regexPattern` and counting a pattern in `$defs` once for each document type. Together they take at most [4 KiB](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L146), each takes at most [256](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L145) bytes, a case-insensitive pattern's character classes may fold at most [4096](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L147) code points, and each must compile within [128 KiB](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-platform-version/src/version/system_limits/v4.rs#L144). Contracts breaking a bound, or holding a pattern that uses unsupported constructs, are rejected |

## Example syntax

This example syntax shows the structure of a documents object that defines two documents, an index, and a required field.

:::{code-block} json
:force:

{
  "<document name a>": {
    "type": "object",
    "properties": {
      "<field name b>": {
        "type": "<field data type>",
        "position": "<number>"
      },
      "<field name c>": {
        "type": "<field data type>",
        "position": "<number>"
      },
    },
    "indices": [
      {
        "name": "<index name>",
        "properties": [
          {
            "<field name c>": "asc"
          }
        ],
        "unique": true|false
      },
    ],
    "required": [
      "<field name c>"
    ],
    "additionalProperties": false
  },
  "<document name x>": {
    "type": "object",
    "properties": {
      "<property name y>": {
        "type": "<property data type>",
        "position": "<number>"
      },
      "<property name z>": {
        "type": "<property data type>",
        "position": "<number>"
      },
    },
    "additionalProperties": false
  },
}
:::

## Document schema

See full document schema details in the rs-dpp document meta schema. Protocol version 13 (Dash Platform 4.1) validates against the [v2 meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v2/document-meta.json). Protocol version 14 (Dash Platform 5.0.0) validates against the [v3 meta-schema](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/schema/meta_schemas/document/v3/document-meta.json). See the [document type meta-schema](./data-contract.md#document-type-meta-schema) section for the keywords it adds.

From protocol version 15 (Dash Platform 5.1.0), Platform checks document type schemas, and documents against them, with native rules that repeat the v3 meta-schema's, instead of validating them as JSON Schema ([rs-dpp](https://github.com/dashpay/platform/blob/v5.1.1/packages/rs-dpp/src/data_contract/document_type/class_methods/try_from_schema/native_schema/mod.rs#L1-L31)). The native check also admits the keywords protocol version 15 adds, which the v3 JSON meta-schema rejects, and applies these additional rules:

- A document type schema or the contract's `$defs` cannot name the same key twice in any object. A contract stored earlier with such a schema cannot be updated.
- Arrays count toward the maximum schema depth, as objects do, so a deeply nested `const` or `enum` value can exceed it. A `$ref` is resolved as an [RFC 6901](https://www.rfc-editor.org/rfc/rfc6901) JSON pointer.
- An index property name takes at most 255 bytes.
- Every `pattern` must compile, including one reached only through a `$ref`, and patterns are [bounded](#keyword-constraints). A `format: regex` value in a document is checked only for valid regular-expression syntax.
- In a list whose items must be unique, `0.0` and `-0.0` are the same value.
- A document whose byte array or identifier is written as a list holding a value that is not a byte is rejected.
- A document type the native rules cannot represent is rejected.
