import type { IdentifierString, WalletAccount } from '@wallet-standard/base';
import type { SolanaSignatureSchemeId } from './signMessage.js';
import type { SolanaSignTransactionOptions, SolanaTransactionVersion } from './signTransaction.js';

/** Name of the feature. */
export const SolanaSignTypedTransaction = 'solana:signTypedTransaction';

/** Feature for signing SIMD-0759 typed transactions (TxV2, Ed25519 and ML-DSA-44). */
export type SolanaSignTypedTransactionFeature = {
    /** Name of the feature. */
    readonly [SolanaSignTypedTransaction]: {
        /** Version of the feature API. */
        readonly version: SolanaSignTypedTransactionVersion;

        /** Supported transaction versions, including TxV2 (2). */
        readonly supportedTransactionVersions: readonly SolanaTransactionVersion[];

        /** Supported SIMD-0759 signature scheme discriminants (0x00 = Ed25519, 0x01 = ML-DSA-44). */
        readonly supportedSignatureSchemes: readonly SolanaSignatureSchemeId[];

        /**
         * Sign typed transactions using the account's secret key.
         *
         * @param inputs Inputs for signing typed transactions.
         *
         * @return Outputs of signing typed transactions.
         */
        readonly signTypedTransaction: SolanaSignTypedTransactionMethod;
    };
};

/** Version of the feature. */
export type SolanaSignTypedTransactionVersion = '1.0.0';

/** Method for signing typed transactions. */
export type SolanaSignTypedTransactionMethod = (
    ...inputs: readonly SolanaSignTypedTransactionInput[]
) => Promise<readonly SolanaSignTypedTransactionOutput[]>;

/** Input for signing a typed transaction. */
export interface SolanaSignTypedTransactionInput {
    /** Account to use. */
    readonly account: WalletAccount;

    /** Serialized TxV2 transaction wire bytes. */
    readonly transaction: Uint8Array;

    /** Chain to use. */
    readonly chain?: IdentifierString;

    /** Optional transaction options. */
    readonly options?: SolanaSignTransactionOptions;
}

/** Output of signing a typed transaction. */
export interface SolanaSignTypedTransactionOutput {
    /** Signed, serialized TxV2 transaction wire bytes. */
    readonly signedTransaction: Uint8Array;

    /** SIMD-0759 signature scheme discriminant used to sign. */
    readonly schemeId: SolanaSignatureSchemeId;
}
