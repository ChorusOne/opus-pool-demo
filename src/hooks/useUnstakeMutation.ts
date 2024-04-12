import { useMutation } from '@tanstack/react-query';
import { Hex, PublicClient, WalletClient } from 'viem';
import { useAccount, usePublicClient, useWalletClient } from 'wagmi';
import { showSuccessToast } from '../components/SuccessToast';
import toast from 'react-hot-toast';
import { OpusPool } from '@chorus-one/opus-pool';
import { useChainContext } from '../context/neworkAndVaultContext';

export const useUnstakeMutation = () => {
    const { address: userAddress } = useAccount();
    const { pool, chain } = useChainContext();
    const { data: walletClient } = useWalletClient();
    const publicClient = usePublicClient();
    return useMutation({
        mutationKey: ['unstake'],
        mutationFn: ({ amount }: { amount: bigint }) => {
            if (!userAddress || !pool || !chain?.custom?.vaultAddress || !walletClient || !publicClient) {
                throw new Error('Missing data');
            }
            return unstake({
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
            return showSuccessToast(`${explorerUrl}${hash}`, 'Unstake');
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

const unstake = async ({
    userAddress,
    walletClient,
    publicClient,
    pool,
    vault,
    amount,
}: {
    userAddress: Hex;
    walletClient: WalletClient;
    publicClient: PublicClient;
    pool: OpusPool;
    vault: Hex;
    amount: bigint;
}): Promise<Hex> => {
    const stakeRes = await pool.buildUnstakeTransaction({
        vault,
        amount,
    });
    const { transaction, gasEstimation, maxPriorityFeePerGas, maxFeePerGas } = stakeRes;

    if (!walletClient) throw new Error('Wallet client not found');

    const hash = await walletClient.sendTransaction({
        account: userAddress,
        to: vault,
        data: transaction,
        type: 'eip1559',
        gas: gasEstimation,
        maxPriorityFeePerGas,
        maxFeePerGas,
        chain: publicClient.chain,
    });
    await pool.connector.eth
        .waitForTransactionReceipt({ hash })
        .then((receipt) => {
            if (receipt.status === 'reverted') {
                throw new Error(`Tx reverted`);
            }
        })
        .catch((error) => {
            throw new Error(error);
        });
    return hash;
};
