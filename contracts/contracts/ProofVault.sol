// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title ProofVault - immutable proofs of document existence and ownership
contract ProofVault {
    struct Document { address owner; uint64 timestamp; }
    mapping(bytes32 => Document) private documents;

    event DocumentRegistered(bytes32 indexed hash, address indexed owner, uint256 timestamp);

    error DocumentAlreadyRegistered();
    error DocumentNotFound();
    error InvalidHash();

    function registerDocument(bytes32 hash) external {
        if (hash == bytes32(0)) revert InvalidHash();
        if (documents[hash].owner != address(0)) revert DocumentAlreadyRegistered();
        documents[hash] = Document(msg.sender, uint64(block.timestamp));
        emit DocumentRegistered(hash, msg.sender, block.timestamp);
    }

    function verifyDocument(bytes32 hash) external view returns (bool) { return documents[hash].owner != address(0); }
    function ownerOfDocument(bytes32 hash) external view returns (address) {
        address owner = documents[hash].owner; if (owner == address(0)) revert DocumentNotFound(); return owner;
    }
    function timestampOfDocument(bytes32 hash) external view returns (uint256) {
        uint64 timestamp = documents[hash].timestamp; if (timestamp == 0) revert DocumentNotFound(); return timestamp;
    }
}
