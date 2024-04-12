import { OpusPool } from '@chorus-one/opus-pool';
import React, { createContext, useContext, useMemo } from 'react';
import { Chain } from 'viem';
import { useAccount } from 'wagmi';
import { availableChains } from '../web3/config';

type networkContextType = {
    chain?: Chain;
    pool?: OpusPool;
};

type Props = {
    children: React.ReactNode;
};

const networkContexDefault: networkContextType = {
    chain: undefined,
    pool: undefined,
};

const NetworkContext = createContext<networkContextType>(networkContexDefault);

const useChainContext = () => {
    return useContext(NetworkContext);
};

function NetworkProvider({ children }: Props) {
    const { address: userAddress, chain: wagmiChain } = useAccount();

    const chain = useMemo(() => {
        return availableChains.find((chain) => chain.id === wagmiChain?.id);
    }, [wagmiChain]);

    const pool = useMemo(() => {
        if (!userAddress || !chain) return undefined;
        return new OpusPool({
            address: userAddress,
            network: chain.custom.opusPoolSdkName,
        });
    }, [userAddress, chain]);

    const value = {
        chain,
        pool,
    };

    return <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>;
}

export { NetworkProvider, useChainContext };
