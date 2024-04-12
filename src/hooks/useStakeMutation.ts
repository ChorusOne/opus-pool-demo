import { useMutation } from '@tanstack/react-query';
import { useAccount, usePublicClient, useWalletClient } from 'wagmi';
import toast from 'react-hot-toast';
import { Hex, PublicClient, WalletClient } from 'viem';
import { OpusPool } from '@chorus-one/opus-pool';
import { useChainContext } from '../context/neworkAndVaultContext';
import { showSuccessToast } from '../components/SuccessToast';

export const useStakeMutation = () => {
    const { address: userAddress } = useAccount();
    const { pool, chain } = useChainContext();
    const { data: walletClient } = useWalletClient();
    const publicClient = usePublicClient();
    return useMutation({
        mutationKey: ['stake'],
        mutationFn: ({ amount }: { amount: bigint }) => {
            if (!userAddress || !pool || !chain?.custom?.vaultAddress || !walletClient || !publicClient) {
                throw new Error('Missing data in useStakeMutation');
            }
            return stake({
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
            return showSuccessToast(`${explorerUrl}${hash}`, 'Stake');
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

const stake = async ({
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
    const stakingReq = {
        vault,
        amount,
    };
    const stakeRes = await pool.buildStakeTransaction(stakingReq);
    const { transaction, gasEstimation, maxPriorityFeePerGas, maxFeePerGas } = stakeRes;

    if (!walletClient) throw new Error('Wallet client not found');

    const hash = await walletClient.sendTransaction({
        account: userAddress,
        to: vault,
        data: transaction,
        value: amount,
        type: 'eip1559',
        gas: gasEstimation,
        maxPriorityFeePerGas,
        maxFeePerGas,
        chain: publicClient.chain,
    });
    const receipt = await pool.connector.eth.waitForTransactionReceipt({ hash });
    if (receipt.status === 'reverted') {
        throw new Error('Transaction reverted');
    }
    return hash;
};
