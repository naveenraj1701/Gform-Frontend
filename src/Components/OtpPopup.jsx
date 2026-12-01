import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

/*
 * GForm theme - ONE colour (indigo-600), NO gradients. Reuse on every page.
 * Primary button ........ bg-indigo-600 hover:opacity-90 text-white
 * Accent text/icons ..... text-indigo-600
 * Focus ring ............ focus:border-indigo-600 focus:ring-indigo-600/20
 * Everything else ....... white / gray (neutrals only)
 */

const RESEND_SECONDS = 30;

const OtpPopup = ({ onClose, onVerify, onResend }) => {
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [loading, setLoading] = useState(false);
    const [seconds, setSeconds] = useState(RESEND_SECONDS);
    const inputs = useRef([]);

    const complete = otp.every((digit) => digit !== "");

    // Focus the first box when the popup opens
    useEffect(() => {
        inputs.current[0]?.focus();
    }, []);

    // Resend countdown
    useEffect(() => {
        if (seconds <= 0) return;

        const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
        return () => clearTimeout(timer);
    }, [seconds]);

    // Close with the Escape key
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") onClose?.();
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    const handleChange = (value, index) => {
        if (!/^\d?$/.test(value)) return;

        const updatedOtp = [...otp];
        updatedOtp[index] = value;
        setOtp(updatedOtp);

        if (value && index < 5) {
            inputs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();

        const pasted = e.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, 6);

        const updatedOtp = [...otp];

        pasted.split("").forEach((digit, index) => {
            updatedOtp[index] = digit;
        });

        setOtp(updatedOtp);
        inputs.current[Math.min(pasted.length, 5)]?.focus();
    };

    const handleVerify = async (e) => {
        e.preventDefault();

        if (otp.some((digit) => digit === "")) return;

        setLoading(true);

        try {
            await onVerify(otp.join(""));
        } finally {
            setLoading(false);
        }
    };

    const handleResend = () => {
        if (seconds > 0) return;

        onResend?.();
        setOtp(["", "", "", "", "", ""]);
        setSeconds(RESEND_SECONDS);
        inputs.current[0]?.focus();
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 backdrop-blur-sm"
        >
            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className="relative w-full max-w-md rounded-2xl border border-gray-200 bg-white p-7 shadow-2xl sm:p-9"
            >
                <motion.button
                    whileHover={{ rotate: 90 }}
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute right-5 top-5 text-2xl leading-none text-gray-400 transition hover:text-indigo-600"
                >
                    ×
                </motion.button>

                <motion.div
                    initial={{ scale: 0.5, rotate: -12, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
                    className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        className="h-8 w-8"
                    >
                        <rect x="3" y="5" width="18" height="14" rx="3" />
                        <path d="m3 7 9 6 9-6" />
                    </svg>
                </motion.div>

                <h2 className="text-center text-2xl font-bold text-gray-900">
                    Verify your email
                </h2>

                <p className="mt-3 text-center text-sm leading-6 text-gray-500">
                    We've sent a 6-digit verification code to your email address.
                    Enter the code below to continue.
                </p>

                <form onSubmit={handleVerify} className="mt-8">
                    <div className="flex justify-center gap-2 sm:gap-3">
                        {otp.map((digit, index) => (
                            <motion.input
                                key={index}
                                ref={(el) => (inputs.current[index] = el)}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    scale: digit ? 1.06 : 1
                                }}
                                transition={{
                                    opacity: { delay: 0.15 + index * 0.05 },
                                    y: { delay: 0.15 + index * 0.05 },
                                    scale: { type: "spring", stiffness: 500, damping: 20 }
                                }}
                                type="text"
                                inputMode="numeric"
                                autoComplete={index === 0 ? "one-time-code" : "off"}
                                maxLength={1}
                                value={digit}
                                onChange={(e) =>
                                    handleChange(e.target.value, index)
                                }
                                onKeyDown={(e) => handleKeyDown(e, index)}
                                onPaste={handlePaste}
                                aria-label={`OTP digit ${index + 1}`}
                                className={`h-12 w-10 rounded-lg border bg-gray-50 text-center text-lg font-semibold text-gray-900 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-600/20 sm:h-14 sm:w-12 ${
                                    digit ? "border-indigo-600" : "border-gray-200"
                                }`}
                            />
                        ))}
                    </div>

                    <motion.button
                        whileHover={complete && !loading ? { scale: 1.02 } : {}}
                        whileTap={complete && !loading ? { scale: 0.97 } : {}}
                        type="submit"
                        disabled={loading || !complete}
                        className="mt-7 w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white shadow-md transition duration-200 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Verifying..." : "Verify OTP"}
                    </motion.button>
                </form>

                <div className="mt-5 text-center text-sm text-gray-500">
                    Didn't receive the code?{" "}
                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={seconds > 0}
                        className="font-semibold text-indigo-600 transition hover:underline disabled:cursor-not-allowed disabled:text-gray-400 disabled:no-underline"
                    >
                        {seconds > 0 ? `Resend in ${seconds}s` : "Resend OTP"}
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default OtpPopup;