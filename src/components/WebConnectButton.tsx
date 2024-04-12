import { useWeb3Modal } from '@web3modal/wagmi/react';
import { useAccount } from 'wagmi';
import { useChainContext } from '../context/neworkAndVaultContext';

export const ConnectButton = () => {
    const { open } = useWeb3Modal();
    const { address } = useAccount();
    const { chain } = useChainContext();

    return (
        <>
            <div className="button-container">
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: '1rem',
                    }}
                >
                    <button onClick={() => open()}>
                        {address ? address.slice(0, 6) + '...' + address.slice(-4) : 'Connect'}
                    </button>
                    {chain && (
                        <div
                            style={{
                                fontSize: '0.8rem',
                                color: chain ? '#168F9C' : '#fc655b',
                                maxWidth: '10rem',
                            }}
                        >
                            {chain ? `Connected to ${chain.name}` : 'Not connected'}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};
