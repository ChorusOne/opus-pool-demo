// import { useAccount } from 'wagmi';
import { useState } from 'react';
import { FormComponent } from './FormComponent';
import { parseEther } from 'viem/utils';
import { useAccount } from 'wagmi';
import { useVaultDetails } from '../hooks/useVaultDetails';
import { useUnstakeMutation } from '../hooks/useUnstakeMutation';
import { useChainContext } from '../context/neworkAndVaultContext';

export const UnstakeComponent = () => {
    const [amount, setAmount] = useState<bigint>(parseEther('0'));
    const { address } = useAccount();
    const { data: vaultData } = useVaultDetails();

    const { mutate: unstake, isError, isPending, isSuccess } = useUnstakeMutation();
    const { chain } = useChainContext();

    const handleUnstake = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!address || !chain) return;
        unstake({
            amount,
        });
        setAmount(parseEther('0'));
    };

    return (
        <FormComponent
            title="Unstake"
            availableLabel="Available to unstake"
            onSubmit={handleUnstake}
            maxAmount={vaultData?.maxWithdraw}
            setAmount={setAmount}
            isError={isError}
            isLoading={isPending}
            isSuccess={isSuccess}
            btnLabel="Unstake"
        />
    );
};
