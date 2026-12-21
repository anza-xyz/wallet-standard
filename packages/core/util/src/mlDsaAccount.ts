import { address, getProgramDerivedAddress, type Address } from '@solana/addresses';
import { copyBytes } from './util.js';

// SIMD-0759 assigns scheme 0x01 specifically to the ML-DSA-44 parameter set.
const ML_DSA = { schemeId: 0x01, publicKeyLength: 1312 } as const;

/**
 * Derive a new wallet account's canonical address from its ML-DSA-44 public key
 * under the proposed {@link https://github.com/solana-foundation/solana-improvement-documents/blob/main/proposals/0759-typed-transaction-signers.md | SIMD-0759}.
 *
 * Use `address` and the full `publicKey` for the WalletAccount. Keep `schemeId` and
 * `bump` for signing. This does not verify signatures or check existing accounts,
 * which may have a different valid bump.
 */
export async function deriveMlDsa44Account(publicKey: Uint8Array): Promise<{
    readonly address: Address;
    readonly publicKey: Uint8Array;
    readonly schemeId: typeof ML_DSA.schemeId;
    readonly bump: number;
}> {
    const key = copyBytes(publicKey);
    if (!key || key.length !== ML_DSA.publicKeyLength) {
        throw new TypeError(`Expected a ${ML_DSA.publicKeyLength}-byte ML-DSA-44 public key`);
    }

    const keyHash = new Uint8Array(await crypto.subtle.digest('SHA-256', key));
    const [accountAddress, bump] = await getProgramDerivedAddress({
        programAddress: address('11111111111111111111111111111111'),
        seeds: ['typed-signer', new Uint8Array([ML_DSA.schemeId]), keyHash],
    });
    return { address: accountAddress, publicKey: key, schemeId: ML_DSA.schemeId, bump };
}
