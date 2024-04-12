import { useMutation } from '@tanstack/react-query';
import { useAccount, usePublicClient, useWalletClient } from 'wagmi';
import toast from 'react-hot-toast';
import { Hex, PublicClient, WalletClient } from 'viem';
import { showSuccessToast } from '../components/SuccessToast';
import { OpusPool } from '@chorus-one/opus-pool';
import { useChainContext } from '../context/neworkAndVaultContext';

export const useMintMutation = () => {
    const { address: userAddress } = useAccount();
    const { pool, chain } = useChainContext();
    const { data: walletClient } = useWalletClient();
    const publicClient = usePublicClient();
    return useMutation({
        mutationKey: ['mint'],
        mutationFn: ({ amount }: { amount: bigint }) => {
            if (!userAddress || !pool || !chain?.custom?.vaultAddress || !walletClient || !publicClient) {
                throw new Error('Missing data');
            }
            return mint({
                userAddress,
                pool,
                vault: chain.custom.vaultAddress as Hex,
                amount,
                walletClient,
                publicClient,
            });
        },
        onSuccess: (data) => {
            const hash = data as Hex;
            const explorerUrl = chain?.custom?.explorerUrl;
            return showSuccessToast(`${explorerUrl}${hash}`, 'Mint');
        },
        onError: (error: unknown) => {
            let errorMessage: string;
            if (error instanceof Error) {
                errorMessage = error.message;
            } else {
                errorMessage = 'Something went wrong';
            }
            toast.error(errorMessage, {
                duration: 5000,
                position: 'bottom-right',
            });
        },
    });
};
const mint = async ({
    userAddress,
    walletClient,
    pool,
    vault,
    amount,
    publicClient,
}: {
    userAddress: Hex;
    walletClient: WalletClient;
    pool: OpusPool;
    vault: Hex;
    amount: bigint;
    publicClient: PublicClient;
}): Promise<Hex> => {
    const mintTx = await pool.buildMintTransaction({
        shares: amount,
        vault,
        referrer: vault,
    });
    const hash = await walletClient.sendTransaction({
        account: userAddress,
        to: vault,
        data: mintTx.transaction,
        type: 'eip1559',
        gas: mintTx.gasEstimation,
        maxPriorityFeePerGas: mintTx.maxPriorityFeePerGas,
        maxFeePerGas: mintTx.maxFeePerGas,
        chain: publicClient.chain,
    });

    if (!hash) {
        throw new Error('Something went wrong with the tx');
    }
    const receipt = await pool.connector.eth.waitForTransactionReceipt({ hash });
    if (receipt.status === 'reverted') {
        throw new Error('The transaction got reverted');
    }
    return hash;
};
