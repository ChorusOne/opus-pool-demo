import { QueryKey, useQuery } from '@tanstack/react-query';
import { OpusPool, OsTokenPositionHealth } from '@chorus-one/opus-pool';
import { useChainContext } from '../context/neworkAndVaultContext';
import { VaultData, useVaultDetails } from './useVaultDetails';
import { Hex } from 'viem';

export type HealthData = {
    initialHealth: OsTokenPositionHealth;
    updatedHealth: OsTokenPositionHealth;
};

export const useHealthQuery = ({ amountToMint }: { amountToMint?: bigint }) => {
    const { chain, pool } = useChainContext();
    const { data: vaultData } = useVaultDetails();
    const enabled = !!chain && !!pool && !!vaultData && !!amountToMint;
    return useQuery<HealthData, unknown, HealthData, QueryKey>({
        queryKey: ['health', amountToMint?.toString()],
        queryFn: () => {
            if (!enabled) {
                throw new Error('Missing data in useHealthQuery');
            }
            return getHealth({
                amountToMint: amountToMint!,
                vaultData,
                pool,
                vaultAddress: chain?.custom?.vaultAddress as Hex,
            });
        },
        enabled,
        refetchOnWindowFocus: false,
    });
};

const getHealth = async ({
    amountToMint,
    pool,
    vaultData,
    vaultAddress,
}: {
    amountToMint: bigint;
    pool: OpusPool;
    vaultData: VaultData;
    vaultAddress: Hex;
}) => {
    const { stake } = vaultData;
    const { minted, health } = await pool.getOsTokenPositionForVault(vaultAddress);

    const newMintShares = minted.shares + amountToMint;
    const newHealth = await pool.getHealthFactorForUser(newMintShares, stake.assets);

    return {
        initialHealth: health,
        updatedHealth: newHealth,
    };
};
