import React from 'react';
import { useAccount, useBalance } from 'wagmi';
import { FormComponent } from './FormComponent';
import { useStakeMutation } from '../hooks/useStakeMutation';
import { useState } from 'react';
import { parseEther } from 'viem';
import { useChainContext } from '../context/neworkAndVaultContext';

export const StakeComponent = () => {
    const { address } = useAccount();
    const { data: balance } = useBalance({
        address,
    });
    const [amount, setAmount] = useState<bigint>(parseEther('0'));

    const { mutate: stake, isError, isPending, isSuccess } = useStakeMutation();
    const { chain } = useChainContext();

    const handleStake = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!address || !chain) return;
        stake({
            amount,
        });
        setAmount(parseEther('0'));
    };

    return (
        <>
            <FormComponent
                title="Stake"
                availableLabel="Available to stake"
                onSubmit={(e) => handleStake(e)}
                maxAmount={balance?.value}
                setAmount={setAmount}
                isError={isError}
                isLoading={isPending}
                isSuccess={isSuccess}
                btnLabel="Stake"
            />
        </>
    );
};
