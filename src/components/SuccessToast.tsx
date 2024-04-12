import toast, { Toast } from 'react-hot-toast';
import { TransactionType } from '../utils/types';

export const SuccessToast = ({ type, txLink, t }: { type: TransactionType; txLink: string; t: Toast }) => {
    return (
        <div className="success-toast">
            <div className="toast-content">
                <div>{type} transaction sent 🎉</div>
                <div>
                    {txLink ? (
                        <a href={txLink} target="_blank" rel="noreferrer">
                            View on Etherscan
                        </a>
                    ) : null}
                </div>
            </div>
            <button
                aria-hidden={!t.visible}
                type="button"
                onClick={() => {
                    toast.dismiss(t.id);
                }}
                title={'close'}
            >
                x
            </button>
        </div>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const showSuccessToast = (data: string, txType: TransactionType) => {
    toast.success(
        (t) => {
            return <SuccessToast txLink={data} t={t} type={txType} />;
        },
        {
            duration: 10_000,
            position: 'bottom-right',
        },
    );
};
