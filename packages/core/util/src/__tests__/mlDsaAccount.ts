import { deriveMlDsa44Account } from '../mlDsaAccount.js';

describe('deriveMlDsa44Account()', () => {
    // Expected address and bump computed independently with web3.js PublicKey.findProgramAddressSync.
    const publicKey = Uint8Array.from({ length: 1312 }, (_, index) => index & 0xff);

    it('derives the canonical typed-signer account fields', async () => {
        const account = await deriveMlDsa44Account(publicKey);

        expect(account).toEqual({
            address: 'G78e5mFTLbMrH38X2Q1UgdpWi1GUwCi5mBWEZhq17E7j',
            bump: 254,
            publicKey,
            schemeId: 0x01,
        });
    });

    it('returns a snapshot of the public key', async () => {
        const input = publicKey.slice();
        const pending = deriveMlDsa44Account(input);
        input[0] = 255;
        const account = await pending;

        expect(account.publicKey).toEqual(publicKey);
    });

    it.each([0, 32, 1311, 1313, 2420])('rejects a public key with length %i', async (length) => {
        await expect(deriveMlDsa44Account(new Uint8Array(length))).rejects.toThrow('1312');
    });
});
