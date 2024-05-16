import { createWeb3Modal } from '@web3modal/wagmi/react';
import { mainnet, holesky } from 'viem/chains';
import { createConfig } from 'wagmi';
import { defineChain, http } from 'viem';
import { injected, walletConnect } from 'wagmi/connectors';
import { Networks, getDefaultVaults } from '@chorus-one/opus-pool';

const projectId = import.meta.env.VITE_WC_PROJECT_ID;
const infuraApiKey = import.meta.env.VITE_INFURA_API_KEY;

const customMainnet = defineChain({
    ...mainnet,
    rpcUrls: {
        default: {
            http: [`https://mainnet.infura.io/v3/${infuraApiKey}`],
            webSocket: [`wss://mainnet.infura.io/ws/v3/${infuraApiKey}`],
        },
        public: {
            http: [`https://mainnet.infura.io/v3/${infuraApiKey}`],
            webSocket: [`wss://mainnet.infura.io/ws/v3/${infuraApiKey}`],
        },
        infura: {
            http: ['https://mainnet.infura.io/v3'],
            webSocket: ['wss://mainnet.infura.io/ws/v3'],
        },
    },
    custom: {
        opusPoolSdkName: Networks.Ethereum,
        vaultAddress: getDefaultVaults(Networks.Ethereum)[0],
        explorerUrl: 'https://etherscan.io/tx/',
    },
    formatters: {},
    serializers: {},
});
const customHolesky = defineChain({
    ...holesky,
    custom: {
        opusPoolSdkName: Networks.Holesky,
        vaultAddress: getDefaultVaults(Networks.Holesky)[0],
        explorerUrl: 'https://holesky.etherscan.io/tx/',
    },
    formatters: {},
    serializers: {},
});

export const availableChains = [customMainnet, customHolesky] as const;

const metadata = {
    name: 'Opus Pool',
    description: 'Opus Pool - demo page',
    url: '',
    icons: [''],
};

export const config = createConfig({
    chains: availableChains,
    connectors: [walletConnect({ projectId, metadata, showQrModal: false }), injected({ shimDisconnect: true })],
    transports: {
        [mainnet.id]: http(),
        [holesky.id]: http(),
    },
});

createWeb3Modal({ wagmiConfig: config, projectId });
