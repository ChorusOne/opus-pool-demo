import React from 'react';
import { useAccount } from 'wagmi';
import { useState } from 'react';
import { parseEther } from 'viem';
import { useVaultDetails } from '../hooks/useVaultDetails';
import { BurnForm } from './BurnForm';
import { useBurnMutation } from '../hooks/useBurnMutation';
import { useChainContext } from '../context/neworkAndVaultContext';

export const BurnComponent = () => {
    const { address } = useAccount();
    const [amount, setAmount] = useState<bigint>(parseEther('0'));
    const { chain } = useChainContext();

    const { data: vaultDetails } = useVaultDetails();
    const { mutate: burn, isError, isPending, isSuccess } = useBurnMutation();

    const handleBurn = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!address || !chain?.custom?.vaultAddress) return;
        burn({
            amount,
        });
        setAmount(parseEther('0'));
    };

    return (
        <>
            <BurnForm
                onSubmit={(e) => handleBurn(e)}
                maxAmount={vaultDetails?.minted}
                setAmount={setAmount}
                isError={isError}
                isLoading={isPending}
                isSuccess={isSuccess}
            />
        </>
    );
};
