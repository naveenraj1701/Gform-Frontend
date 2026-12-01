import React, { useContext, useState } from "react";
import { Datacon } from "../Context/DataContext";
import { useNavigate } from "react-router-dom";
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

/*
 * GForm theme - ONE colour (indigo-600), NO gradients. Reuse on every page.
 * Primary button ........ bg-indigo-600 hover:opacity-90 text-white
 * Accent text/icons ..... text-indigo-600
 * Focus ring ............ focus:border-indigo-600 focus:ring-indigo-600/20
 * Everything else ....... white / gray (neutrals only)
 */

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
            staggerChildren: 0.08,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export default function LoginPage() {
    const url = process.env.REACT_APP_URL;
    const { login, setLogin } = useContext(Datacon);
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const [error, setError] = useState({
        email: "",
        password: "",
    });

    const [alert, setAlert] = useState({
        show: false,
        type: "",
        message: "",
    });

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

        setLogin({
            ...login,
            [name]: value,
        });

        let message = "";

        if (name === "email") {
            if (!value) {
                message = "Email is required";
            } else if (!emailRegex.test(value)) {
                message = "Please enter a valid email address";
            }
        }

        if (name === "password" && !value) {
            message = "Password is required";
        }

        setError((prev) => ({
            ...prev,
            [name]: message,
        }));
    };

    const loginFetch = async () => {
        const newError = {};

        if (!login.email) {
            newError.email = "Email is required";
        } else if (!emailRegex.test(login.email)) {
            newError.email = "Please enter a valid email address";
        }

        if (!login.password) {
            newError.password = "Password is required";
        }

        setError({
            email: newError.email || "",
            password: newError.password || "",
        });

        if (Object.keys(newError).length > 0) {
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(`${url}/login`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    email: login.email,
                    pwd: login.password,
                }),
            });

            const data = await response.json();

            if (data.success) {
                showAlert("success", data.message);

                localStorage.setItem("role", data.user.role);

                setTimeout(() => {
                    if (data.user.role === "admin") {
                        navigate("/admin");
                    } else if (data.user.role === "user") {
                        navigate("/blank");
                    }
                }, 1500);
            } else {
                showAlert("failed", data.message || "Login failed");
            }
        } catch (err) {
            console.log("Error in fetching the login user", err);
            showAlert("failed", "Unable to connect to server");
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none transition text-gray-800 placeholder-gray-400 focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20";

    return (
        <div className="relative min-h-screen bg-gray-50 flex items-center justify-center px-4 py-8 overflow-hidden">

            {/* Toast alert */}
            <AnimatePresence>
                {alert.show && (
                    <motion.div
                        key="alert"
                        initial={{ opacity: 0, x: 80 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 80 }}
                        transition={{ type: "spring", stiffness: 260, damping: 22 }}
                        className={`fixed top-5 right-5 z-[100] w-[350px] max-w-[calc(100%-2rem)] px-5 py-4 rounded-xl shadow-lg flex items-center justify-between text-white ${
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
                            className="text-white text-xl ml-3"
                        >
                            ×
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Card */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="relative w-full max-w-md bg-white rounded-3xl shadow-lg border border-gray-200 p-6 sm:p-8"
            >
                <motion.div variants={itemVariants} className="text-center mb-8">
                    <motion.div
                        whileHover={{ rotate: 6, scale: 1.05 }}
                        className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-md"
                    >
                        <span className="text-white text-3xl font-bold">G</span>
                    </motion.div>

                    <h1 className="text-3xl font-bold text-gray-800">
                        Welcome Back
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Login to your <span className="text-indigo-600 font-medium">GForm</span> account
                    </p>
                </motion.div>

                <div className="space-y-5">
                    <motion.div variants={itemVariants}>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Email Address
                        </label>

                        <div className="relative">
                            <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600" />

                            <input
                                type="email"
                                name="email"
                                value={login.email || ""}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                className={inputClass}
                            />
                        </div>

                        <AnimatePresence>
                            {error.email && (
                                <motion.p
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="text-indigo-600 text-sm mt-1"
                                >
                                    {error.email}
                                </motion.p>
                            )}
                        </AnimatePresence>
                    </motion.div>

                    <motion.div variants={itemVariants}>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Password
                        </label>

                        <div className="relative">
                            <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600" />

                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={login.password || ""}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                className={`${inputClass} pr-12`}
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword((s) => !s)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-600 transition"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>

                        <AnimatePresence>
                            {error.password && (
                                <motion.p
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="text-indigo-600 text-sm mt-1"
                                >
                                    {error.password}
                                </motion.p>
                            )}
                        </AnimatePresence>
                    </motion.div>

                    <motion.div variants={itemVariants} className="flex justify-end">
                        <button
                            type="button"
                            onClick={() => navigate("/forgot-password")}
                            className="text-sm font-medium text-indigo-600 hover:underline transition"
                        >
                            Forgot Password?
                        </button>
                    </motion.div>

                    <motion.button
                        variants={itemVariants}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        type="button"
                        onClick={loginFetch}
                        disabled={loading}
                        className="w-full bg-indigo-600 hover:opacity-90 disabled:opacity-70 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl shadow-md transition duration-200"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </motion.button>

                    <motion.p
                        variants={itemVariants}
                        className="text-center text-sm text-gray-500 pt-2"
                    >
                        Don't have an account?
                        <span
                            onClick={() => navigate("/")}
                            className="text-indigo-600 font-semibold ml-1 cursor-pointer hover:underline transition"
                        >
                            Register
                        </span>
                    </motion.p>
                </div>
            </motion.div>
        </div>
    );
}