import React from 'react';
import { useAccount } from 'wagmi';
import { useState } from 'react';
import { parseEther } from 'viem';

import { useVaultDetails } from '../hooks/useVaultDetails';
import { useHealthQuery } from '../hooks/useHealthQuery';
import { MintForm } from './MintForm';
import { useMintMutation } from '../hooks/useMintMutation';
import { useChainContext } from '../context/neworkAndVaultContext';

export const MintComponent = () => {
    const { address } = useAccount();
    const { chain } = useChainContext();
    const [amount, setAmount] = useState<bigint>(parseEther('0'));

    const { data: vaultDetails } = useVaultDetails();
    const { mutate: mint, isError, isPending, isSuccess } = useMintMutation();

    const { data: healthForVault } = useHealthQuery({
        amountToMint: amount,
    });

    const handleMint = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!address || !chain?.custom?.vaultAddress) return;
        mint({
            amount,
        });
        setAmount(parseEther('0'));
    };

    return (
        <>
            <MintForm
                onSubmit={(e) => handleMint(e)}
                maxAmount={vaultDetails?.maxMint}
                setAmount={setAmount}
                isError={isError}
                isLoading={isPending}
                isSuccess={isSuccess}
                healthForVault={healthForVault}
            />
        </>
    );
};
