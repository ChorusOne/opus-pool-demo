import { OpusPool } from '@chorus-one/opus-pool';
import { useQuery } from '@tanstack/react-query';
import { Hex, formatEther } from 'viem';
import { useChainContext } from '../context/neworkAndVaultContext';

export interface VaultData {
    stake: {
        assets: bigint;
        shares: bigint;
    };
    minted: bigint;
    maxMint: bigint;
    maxWithdraw: bigint;
    apr: number;
    tvl: string;
    address: Hex;
    name: string;
    description: string;
}

export const useVaultDetails = () => {
    const { chain, pool } = useChainContext();
    const vault = chain?.custom?.vaultAddress as Hex;
    const enabled = !!chain && !!pool && !!vault;
    return useQuery({
        queryKey: ['vaultDetails', vault],
        queryFn: () => {
            if (!enabled) {
                throw new Error('Missing data in useVaultDetails');
            }
            return getVaultDetails({ pool, vault });
        },
        enabled,
    });
};

const getVaultDetails = async ({ pool, vault }: { pool: OpusPool; vault: Hex }): Promise<VaultData> => {
    const [{ minted }, maxMint, maxWithdraw, stake, [vaultDetails]] = await Promise.all([
        pool.getOsTokenPositionForVault(vault),
        pool.getMaxMintForVault(vault),
        pool.getMaxUnstakeForUserForVault(vault),
        pool.getStakeBalanceForUser(vault),
        pool.getVaultDetails([vault]),
    ]);

    const result: VaultData = {
        stake,
        minted: minted.shares - minted.fee,
        maxMint,
        maxWithdraw,
        apr: Number(vaultDetails.apy),
        tvl: formatEther(vaultDetails.tvl),
        address: vault,
        name: vaultDetails.name,
        description: vaultDetails.description,
    };

    return result;
};
