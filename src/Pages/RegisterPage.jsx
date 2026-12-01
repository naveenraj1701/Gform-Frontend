import React, { useContext, useState } from "react";
import { Datacon } from "../Context/DataContext";
import { useNavigate } from "react-router-dom";
import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaLock,
    FaEye,
    FaEyeSlash,
} from "react-icons/fa";
import { MdVerified } from "react-icons/md";
import { motion, AnimatePresence } from "framer-motion";
import OtpPopup from "../Components/OtpPopup";
import { sendOtp, verifyOtp } from "../services/apicall/authApi";

/*
 * GForm theme - ONE colour (indigo-600), NO gradients. Reuse on every page.
 * Primary button ........ bg-indigo-600 hover:opacity-90 text-white
 * Accent text/icons ..... text-indigo-600
 * Focus ring ............ focus:border-indigo-600 focus:ring-indigo-600/20
 * Everything else ....... white / gray (neutrals only)
 */

const url = process.env.REACT_APP_URL;

const containerVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.97 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            duration: 0.5,
            ease: "easeOut",
            when: "beforeChildren",
            staggerChildren: 0.07,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

const errorMotion = {
    initial: { opacity: 0, height: 0 },
    animate: { opacity: 1, height: "auto" },
    exit: { opacity: 0, height: 0 },
};

const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-800 placeholder-gray-400 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-600/20";

const labelClass =
    "mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700";

function FieldError({ message }) {
    return (
        <AnimatePresence>
            {message && (
                <motion.p
                    {...errorMotion}
                    className="mt-1.5 overflow-hidden text-sm text-indigo-600"
                >
                    {message}
                </motion.p>
            )}
        </AnimatePresence>
    );
}

export default function RegisterPage() {
    const { register, setRegister } = useContext(Datacon);
    const navigate = useNavigate();

    const [error, setError] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        cpassword: "",
    });

    const [alert, setAlert] = useState({
        show: false,
        type: "",
        message: "",
    });

    const [showOtp, setShowOtp] = useState(false);
    const [loading, setLoading] = useState(false);
    const [registering, setRegistering] = useState(false);
    const [emailVerified, setEmailVerified] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showCPassword, setShowCPassword] = useState(false);

    const showAlert = (type, message) => {
        setAlert({
            show: true,
            type,
            message,
        });

        setTimeout(() => {
            setAlert({
                show: false,
                type: "",
                message: "",
            });
        }, 3000);
    };

    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

    const handleChange = (e) => {
        const { name, value } = e.target;

        const updated = {
            ...register,
            [name]: value,
        };

        setRegister(updated);

        let message = "";

        if (name === "name") {
            if (!value.trim()) {
                message = "Name is required";
            } else if (value.trim().length < 3) {
                message = "Name must be at least 3 characters";
            }

            setError((prev) => ({
                ...prev,
                name: message,
            }));
        }

        if (name === "email") {
            setEmailVerified(false);

            if (!value) {
                message = "Email is required";
            } else if (!emailRegex.test(value)) {
                message = "Please enter a valid email address";
            }

            setError((prev) => ({
                ...prev,
                email: message,
            }));
        }

        if (name === "phone") {
            if (!value) {
                message = "Phone number is required";
            } else if (!/^[6-9]\d{9}$/.test(value)) {
                message = "Please enter a valid 10-digit phone number";
            }

            setError((prev) => ({
                ...prev,
                phone: message,
            }));
        }

        if (name === "password") {
            if (!value) {
                message = "Password is required";
            } else if (value.length < 6) {
                message = "Password must be at least 6 characters";
            }

            let cmessage = "";

            if (updated.cpassword) {
                if (value !== updated.cpassword) {
                    cmessage = "Password and confirm password do not match";
                }
            }

            setError((prev) => ({
                ...prev,
                password: message,
                cpassword: updated.cpassword ? cmessage : prev.cpassword,
            }));
        }

        if (name === "cpassword") {
            if (!value) {
                message = "Confirm password is required";
            } else if (value !== updated.password) {
                message = "Password and confirm password do not match";
            }

            setError((prev) => ({
                ...prev,
                cpassword: message,
            }));
        }
    };

    const registerFetch = async () => {
        const newError = {};

        if (!emailVerified) {
            showAlert("failed", "Please verify your email before registering");
            return;
        }

        if (!register.name || !register.name.trim()) {
            newError.name = "Name is required";
        } else if (register.name.trim().length < 3) {
            newError.name = "Name must be at least 3 characters";
        }

        if (!register.email) {
            newError.email = "Email is required";
        } else if (!emailRegex.test(register.email)) {
            newError.email = "Please enter a valid email address";
        }

        if (!register.phone) {
            newError.phone = "Phone number is required";
        } else if (!/^[6-9]\d{9}$/.test(register.phone)) {
            newError.phone = "Please enter a valid 10-digit phone number";
        }

        if (!register.password) {
            newError.password = "Password is required";
        } else if (register.password.length < 6) {
            newError.password = "Password must be at least 6 characters";
        }

        if (!register.cpassword) {
            newError.cpassword = "Confirm password is required";
        } else if (register.password !== register.cpassword) {
            newError.cpassword = "Password and confirm password do not match";
        }

        setError(newError);

        if (Object.keys(newError).length > 0) {
            return;
        }

        try {
            setRegistering(true);

            const response = await fetch(`${url}/create-register`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    name: register.name,
                    email: register.email,
                    phone: register.phone,
                    pwd: register.password,
                    cpwd: register.cpassword,
                }),
            });

            const data = await response.json();

            if (data.success) {
                showAlert("success", data.message);

                setTimeout(() => {
                    navigate("/login");
                }, 1500);
            } else {
                showAlert("failed", data.message || "Registration failed");
            }
        } catch (err) {
            console.log("Error in register user", err);
            showAlert("failed", "Unable to connect to server");
        } finally {
            setRegistering(false);
        }
    };

    const handleSendOtp = async () => {
        try {
            if (!register.name || !register.email) {
                showAlert("failed", "Please enter your name and email");
                return;
            }

            if (!emailRegex.test(register.email)) {
                showAlert("failed", "Please enter a valid email address");
                return;
            }

            setLoading(true);

            const result = await sendOtp({
                name: register.name,
                email: register.email,
            });

            if (result.success) {
                setShowOtp(true);
                showAlert("success", result.message);
            } else {
                showAlert("failed", result.message);
            }
        } catch (err) {
            console.log("Error in sending OTP", err);
            showAlert("failed", "Unable to send OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (otp) => {
        try {
            const result = await verifyOtp({
                email: register.email,
                otp: otp,
            });

            if (result.success) {
                showAlert("success", result.message);
                setShowOtp(false);
                setEmailVerified(true);
            } else {
                showAlert("failed", result.message);
            }
        } catch (err) {
            console.log("Error in verifying OTP", err);
            showAlert("failed", "OTP verification failed");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:py-12">
            {/* Toast alert */}
            <AnimatePresence>
                {alert.show && (
                    <motion.div
                        key="alert"
                        initial={{ opacity: 0, x: 80 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 80 }}
                        transition={{ type: "spring", stiffness: 260, damping: 22 }}
                        className={`fixed right-4 top-5 z-[100] flex w-[calc(100%-2rem)] max-w-sm items-center justify-between gap-3 rounded-xl px-5 py-4 text-white shadow-xl sm:right-5 ${
                            alert.type === "success"
                                ? "bg-indigo-600"
                                : "bg-gray-800"
                        }`}
                    >
                        <div className="flex items-center gap-3">
                            <span className="text-xl">
                                {alert.type === "success" ? "✓" : "✕"}
                            </span>

                            <p className="font-medium">{alert.message}</p>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setAlert({
                                    show: false,
                                    type: "",
                                    message: "",
                                })
                            }
                            className="text-xl text-white"
                        >
                            ×
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="mx-auto max-w-xl"
            >
                {/* Brand header */}
                <motion.div variants={itemVariants} className="mb-8 text-center">
                    <motion.div
                        whileHover={{ rotate: 6, scale: 1.05 }}
                        className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-bold text-white shadow-md"
                    >
                        G
                    </motion.div>

                    <h1 className="text-3xl font-bold text-gray-800 sm:text-4xl">
                        Form Builder
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Create beautiful forms with ease
                    </p>
                </motion.div>

                {/* Card */}
                <motion.div
                    variants={itemVariants}
                    className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-lg"
                >
                    <div className="bg-indigo-600 px-6 py-7 text-white sm:px-8">
                        <p className="mb-2 text-xs font-medium uppercase tracking-[0.25em] text-white/80">
                            Get started
                        </p>

                        <h2 className="text-3xl font-bold">Create Account</h2>

                        <p className="mt-2 text-sm text-white/90">
                            Join GForm and start creating your forms.
                        </p>
                    </div>

                    <div className="space-y-5 p-5 sm:p-8">
                        {/* Name */}
                        <motion.div variants={itemVariants}>
                            <label className={labelClass}>
                                <FaUser className="text-indigo-600" />
                                Full Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={register.name || ""}
                                onChange={handleChange}
                                placeholder="Enter your name"
                                className={inputClass}
                            />

                            <FieldError message={error.name} />
                        </motion.div>

                        {/* Email + OTP */}
                        <motion.div variants={itemVariants}>
                            <label className={labelClass}>
                                <FaEnvelope className="text-indigo-600" />
                                Email Address
                            </label>

                            <div className="flex flex-col gap-2 sm:flex-row">
                                <input
                                    type="email"
                                    name="email"
                                    value={register.email || ""}
                                    onChange={handleChange}
                                    placeholder="Enter your email"
                                    className={`${inputClass} min-w-0 flex-1`}
                                />

                                <motion.button
                                    whileHover={
                                        loading || emailVerified ? {} : { scale: 1.03 }
                                    }
                                    whileTap={
                                        loading || emailVerified ? {} : { scale: 0.96 }
                                    }
                                    type="button"
                                    onClick={handleSendOtp}
                                    disabled={loading || emailVerified}
                                    className={`flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-sm font-semibold shadow-sm transition disabled:cursor-not-allowed ${
                                        emailVerified
                                            ? "border border-indigo-600 bg-white text-indigo-600"
                                            : "bg-indigo-600 text-white hover:opacity-90 disabled:opacity-70"
                                    }`}
                                >
                                    {emailVerified ? (
                                        <>
                                            <MdVerified className="text-lg" />
                                            Verified
                                        </>
                                    ) : loading ? (
                                        "Sending..."
                                    ) : (
                                        "Send OTP"
                                    )}
                                </motion.button>
                            </div>

                            <FieldError message={error.email} />

                            <AnimatePresence>
                                {emailVerified && (
                                    <motion.p
                                        {...errorMotion}
                                        className="mt-1.5 overflow-hidden text-sm font-medium text-indigo-600"
                                    >
                                        Email address verified successfully.
                                    </motion.p>
                                )}
                            </AnimatePresence>
                        </motion.div>

                        {/* Phone */}
                        <motion.div variants={itemVariants}>
                            <label className={labelClass}>
                                <FaPhone className="text-indigo-600" />
                                Phone Number
                            </label>

                            <input
                                type="tel"
                                name="phone"
                                value={register.phone || ""}
                                onChange={handleChange}
                                placeholder="Enter your 10-digit phone number"
                                className={inputClass}
                            />

                            <FieldError message={error.phone} />
                        </motion.div>

                        {/* Password */}
                        <motion.div variants={itemVariants}>
                            <label className={labelClass}>
                                <FaLock className="text-indigo-600" />
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={register.password || ""}
                                    onChange={handleChange}
                                    placeholder="Create a password"
                                    className={`${inputClass} pr-12`}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword((s) => !s)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-indigo-600"
                                    aria-label={
                                        showPassword ? "Hide password" : "Show password"
                                    }
                                >
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>
                            </div>

                            <FieldError message={error.password} />

                            <p className="mt-1.5 text-xs text-gray-400">
                                Use at least 6 characters.
                            </p>
                        </motion.div>

                        {/* Confirm password */}
                        <motion.div variants={itemVariants}>
                            <label className={labelClass}>
                                <FaLock className="text-indigo-600" />
                                Confirm Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showCPassword ? "text" : "password"}
                                    name="cpassword"
                                    value={register.cpassword || ""}
                                    onChange={handleChange}
                                    placeholder="Enter your password again"
                                    className={`${inputClass} pr-12`}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowCPassword((s) => !s)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-indigo-600"
                                    aria-label={
                                        showCPassword ? "Hide password" : "Show password"
                                    }
                                >
                                    {showCPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>
                            </div>

                            <FieldError message={error.cpassword} />
                        </motion.div>

                        {/* Submit */}
                        <motion.button
                            variants={itemVariants}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            type="button"
                            onClick={registerFetch}
                            disabled={registering}
                            className="w-full rounded-xl bg-indigo-600 py-3.5 font-semibold text-white shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            {registering ? "Creating account..." : "Create Account"}
                        </motion.button>

                        <motion.div
                            variants={itemVariants}
                            className="flex items-center gap-3"
                        >
                            <div className="h-px flex-1 bg-gray-200" />
                            <span className="text-xs text-gray-400">
                                ALREADY REGISTERED?
                            </span>
                            <div className="h-px flex-1 bg-gray-200" />
                        </motion.div>

                        <motion.p
                            variants={itemVariants}
                            className="text-center text-sm text-gray-500"
                        >
                            Already have an account?
                            <button
                                type="button"
                                onClick={() => navigate("/login")}
                                className="ml-1 font-semibold text-indigo-600 transition hover:underline"
                            >
                                Login
                            </button>
                        </motion.p>
                    </div>
                </motion.div>

                <motion.p
                    variants={itemVariants}
                    className="mt-5 text-center text-xs text-gray-500"
                >
                    Create, manage, and customize your forms with GForm.
                </motion.p>
            </motion.div>

            {/* OTP popup */}
            {showOtp && (
                <OtpPopup
                    onClose={() => setShowOtp(false)}
                    onVerify={handleVerifyOtp}
                    onResend={handleSendOtp}
                />
            )}
        </div>
    );
}