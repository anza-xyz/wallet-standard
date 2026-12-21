import assert from 'node:assert/strict';
import test from 'node:test';
import { Connection, PublicKey, SystemProgram, Transaction } from '@solana/web3.js';
import bs58 from 'bs58';
import { SolanaWalletAdapterWallet } from '../lib/esm/wallet.js';

const signature = new Uint8Array(64).fill(1);
const blockhash = new PublicKey(new Uint8Array(32).fill(2)).toBase58();

function setup(t, err) {
    const payer = new PublicKey(new Uint8Array(32).fill(3));
    const transaction = new Transaction({ feePayer: payer, recentBlockhash: blockhash })
        .add(SystemProgram.transfer({ fromPubkey: payer, toPubkey: PublicKey.default, lamports: 1 }))
        .serialize({ requireAllSignatures: false });
    const adapter = {
        publicKey: payer,
        on() {},
        off() {},
        async sendTransaction() {
            return bs58.encode(signature);
        },
    };
    const chain = 'solana:devnet';
    const wallet = new SolanaWalletAdapterWallet(adapter, chain);
    const { signAndSendTransaction } = wallet.features['solana:signAndSendTransaction'];
    const send = (options) => signAndSendTransaction({ account: wallet.accounts[0], chain, transaction, options });

    t.mock.method(Connection.prototype, 'getLatestBlockhash', async () => ({ blockhash, lastValidBlockHeight: 200 }));
    const confirm = t.mock.method(Connection.prototype, 'confirmTransaction', async () => ({
        context: { slot: 1 },
        value: { err },
    }));
    return { send, confirm };
}

test('signAndSendTransaction rejects when confirmation resolves with an execution error', async (t) => {
    const { send } = setup(t, { InstructionError: [0, 'InvalidArgument'] });
    await assert.rejects(send({ commitment: 'confirmed' }), (error) => {
        assert.ok(error.message.includes(bs58.encode(signature)));
        assert.match(error.message, /InvalidArgument/);
        return true;
    });
});

test('signAndSendTransaction returns the signature after successful confirmation', async (t) => {
    const { send, confirm } = setup(t, null);
    assert.deepEqual(await send({ commitment: 'confirmed' }), [{ signature }]);
    assert.equal(confirm.mock.callCount(), 1);
});

test('signAndSendTransaction skips confirmation without a commitment', async (t) => {
    const { send, confirm } = setup(t, null);
    assert.deepEqual(await send(), [{ signature }]);
    assert.equal(confirm.mock.callCount(), 0);
});
