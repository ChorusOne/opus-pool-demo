import { useQuery } from '@tanstack/react-query';
import { Hex, formatGwei } from 'viem';
import { ChartDataPoint } from '../components/Rewards';
import { OpusPool, RewardsDataPoint } from '@chorus-one/opus-pool';
import { useChainContext } from '../context/neworkAndVaultContext';

export const useRewards = () => {
    const { pool, chain } = useChainContext();

    const from = new Date();
    from.setMonth(from.getMonth() - 1);
    const to = new Date();

    const enabled = !!chain && !!pool && !!chain?.custom?.vaultAddress;
    return useQuery({
        queryKey: ['rewards'],
        queryFn: () => {
            if (!enabled) {
                throw new Error('Missing data');
            }
            return getRewards({ pool, vault: chain?.custom?.vaultAddress as Hex, from, to });
        },
        enabled,
    });
};

const getRewards = async ({
    pool,
    vault,
    from,
    to,
}: {
    pool: OpusPool;
    vault: Hex;
    from: Date;
    to: Date;
}): Promise<ChartDataPoint[]> => {
    const rewardsRequest = {
        from,
        to,
        vault,
    };

    let chartData: ChartDataPoint[] = [];
    try {
        const res: RewardsDataPoint[] = await pool.getRewardsHistory(rewardsRequest);
        if (!res || res.length === 0) throw new Error('There are no rewards for this vault');
        chartData = res.map((point) => {
            return {
                date: point.when.toDateString(),
                amount: Number(formatGwei(point.amount)),
            };
        });
    } catch (error) {
        throw new Error(`Failed to get rewards: ${error}`);
    }

    return chartData;
};
