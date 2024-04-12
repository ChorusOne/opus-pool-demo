import { LineChart, Line, XAxis, YAxis } from 'recharts';
import { useRewards } from '../hooks/useRewards';

export type ChartDataPoint = {
    amount: number;
    date: string;
};

export const RewardsComponent = () => {
    const { data: chartData, isError, isLoading } = useRewards();

    return (
        <div
            style={{
                border: '1px solid #168F9C',
            }}
        >
            <h2>Rewards</h2>
            {isLoading ? <div>Loading...</div> : null}
            {chartData ? <RewardsChart data={chartData} /> : null}
            {isError ? <div>Error getting rewards</div> : null}
        </div>
    );
};

const RewardsChart = ({ data }: { data: ChartDataPoint[] }) => {
    return (
        <LineChart
            width={900}
            height={300}
            data={data}
            margin={{
                top: 5,
                bottom: 5,
                left: 25,
            }}
        >
            <XAxis dataKey="date" />
            <YAxis />
            <Line type="monotone" dataKey="amount" stroke="#8884d8" />
        </LineChart>
    );
};
