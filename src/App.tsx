import './App.css';
import { config } from './web3/config';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NetworkProvider } from './context/neworkAndVaultContext';
import { Header } from './components/Header';
import { Tabs } from './components/Tabs';
import { Toaster } from 'react-hot-toast';
import { VaultDetailsComponent } from './components/Vault';
import { WagmiProvider } from 'wagmi';

function App() {
    const queryClient = new QueryClient();
    return (
        <>
            <WagmiProvider config={config}>
                <QueryClientProvider client={queryClient}>
                    <NetworkProvider>
                        <Header />
                        <div className="layout">
                            <VaultDetailsComponent />
                            <Tabs />
                        </div>
                        <Toaster />
                    </NetworkProvider>
                </QueryClientProvider>
            </WagmiProvider>
        </>
    );
}

export default App;
