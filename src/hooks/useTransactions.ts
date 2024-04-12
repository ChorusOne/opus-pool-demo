import { Networks, OpusPool, VaultTransaction } from '@chorus-one/opus-pool';
import { useQuery } from '@tanstack/react-query';
import { Hex } from 'viem';
import { useChainContext } from '../context/neworkAndVaultContext';

export const useTransactionHistory = () => {
    const { chain, pool } = useChainContext();
    const vault = chain?.custom?.vaultAddress as Hex;
    const enabled = !!chain && !!pool && !!vault;
    return useQuery({
        queryKey: ['transactions', vault],
        queryFn: () => {
            if (!enabled) {
                throw new Error('Missing data in useTransactionHistory');
            }
            return getTxHistory({ pool, vault });
        },
        enabled,
    });
};

const getTxHistory = async ({
    pool,
    vault,
}: {
    pool: OpusPool;
    vault: Hex;
}): Promise<{ chain: Networks; txData: VaultTransaction[] }> => {
    const txData: VaultTransaction[] = [];
    try {
        const res: VaultTransaction[] = await pool.getTransactionsHistory([vault]);

        if (res.length > 0) {
            res.forEach((tx) => {
                txData.push(tx);
            });
        }
    } catch (error) {
        throw new Error(`Failed to get tx history: ${error}`);
    }

    return { chain: pool.connector.network, txData };
};
