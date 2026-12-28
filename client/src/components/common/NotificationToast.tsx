import { CheckCircle, X } from "lucide-react";
import { useEffect } from "react";

interface NotificationToastProps {
    message: string;
    onClose: () => void;
}

const NotificationToast = ({
    message,
    onClose,
}: NotificationToastProps) => {

    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 5000);

        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="fixed right-5 top-5 z-50 flex w-80 items-start gap-3 rounded-xl border border-emerald-100 bg-white p-4 shadow-lg">
            <CheckCircle className="mt-0.5 text-emerald-600" size={22} />

            <div className="flex-1">
                <h3 className="font-semibold text-slate-800">
                    Complaint Update
                </h3>

                <p className="mt-1 text-sm text-slate-600">
                    {message}
                </p>
            </div>

            <button
                onClick={onClose}
                className="text-slate-400 transition hover:text-slate-700"
                aria-label="Close notification"
            >
                <X size={18} />
            </button>
        </div>
    );
};

export default NotificationToast;