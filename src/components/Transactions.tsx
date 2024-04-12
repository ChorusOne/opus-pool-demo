import { formatEther } from 'viem';
import { useTransactionHistory } from '../hooks/useTransactions';
import { VaultTransaction } from '@chorus-one/opus-pool';
import { useChainContext } from '../context/neworkAndVaultContext';

export const TransactionsComponent = () => {
    const { data: transactionsData, isError, isLoading } = useTransactionHistory();
    const { chain } = useChainContext();
    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'start',
                height: '700px',
                overflow: 'scroll',
            }}
        >
            <h2 style={{ marginBottom: '1rem', alignSelf: 'center' }}>Transactions</h2>
            <table>
                <thead style={{ position: 'sticky', top: 0, zIndex: 1, background: 'white' }}>
                    <tr>
                        <th>Vault address</th>
                        <th>Tx type</th>
                        <th>Tx hash</th>
                        <th>Amount</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody style={{ height: '310px', overflowY: 'scroll' }}>
                    {isLoading ? (
                        <tr>
                            <td colSpan={5}>Loading...</td>
                        </tr>
                    ) : null}
                    {transactionsData ? (
                        <Transactions
                            transactions={transactionsData.txData}
                            explorerUrl={chain?.custom?.explorerUrl as string}
                        />
                    ) : null}
                    {isError ? (
                        <tr>
                            <td colSpan={5}>Error getting transactions</td>
                        </tr>
                    ) : null}
                </tbody>
            </table>
        </div>
    );
};
const Transactions = ({
    transactions,
    explorerUrl,
}: {
    transactions: VaultTransaction[];
    explorerUrl: string | undefined;
}) => {
    return transactions.map((transaction, index) => {
        const vaultAddress = transaction.vault ? transaction.vault : null;
        const type = transaction.type ? transaction.type : 'No type';
        const date = transaction.when ? transaction.when.toDateString() : 'No date';
        const hash = transaction.hash ? transaction.hash.split('-')[0] : '-';

        return (
            <tr key={index}>
                <td
                    style={{
                        maxWidth: '150px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {vaultAddress}
                </td>
                <td>{type}</td>
                <td
                    style={{
                        maxWidth: '150px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {explorerUrl ? (
                        <a href={explorerUrl + hash} target="_blank" rel="noreferrer">
                            {hash}
                        </a>
                    ) : null}
                </td>
                <td>{formatEther(transaction.amount, 'wei')} ETH</td>
                <td>{date}</td>
            </tr>
        );
    });
};
