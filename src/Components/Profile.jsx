import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaUser, FaEnvelope, FaPhone, FaCamera } from "react-icons/fa";

/*
 * GForm theme - ONE colour (indigo-600), NO gradients. Reuse on every page.
 * Primary button ........ bg-indigo-600 hover:opacity-90 text-white
 * Accent text/icons ..... text-indigo-600
 * Focus ring ............ focus:border-indigo-600 focus:ring-indigo-600/20
 * Everything else ....... white / gray (neutrals only)
 */

const listVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } },
};

const itemVariants = {
    hidden: { opacity: 0, x: 24 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
};

const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm text-gray-800 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-600/20";

export default function Profile() {
    const url = process.env.REACT_APP_URL;
    const imageInputRef = useRef(null);

    const [open, setOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState({ show: false, type: "", message: "" });

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        image: ""
    });

    const showToast = (type, message) => {
        setToast({ show: true, type, message });

        setTimeout(() => {
            setToast({ show: false, type: "", message: "" });
        }, 3000);
    };

    useEffect(() => {
        const getProfile = async () => {
            try {
                console.log("Profile is Called")
                const response = await fetch(`${url}/fetch-profile`, {
                    credentials: "include"
                });

                const data = await response.json();
                console.log(data);

                if (data.success) {
                    setProfile({
                        name: data.user.name || "",
                        email: data.user.email || "",
                        phone: data.user.phone || "",
                        image: data.user.imageUrl || ""
                    });
                }
            } catch (err) {
                console.log("Error fetching profile", err);
            }
        };

        getProfile();
    }, [url]);

    useEffect(() => {
        return () => {
            if (selectedImage && profile.image.startsWith("blob:")) {
                URL.revokeObjectURL(profile.image);
            }
        };
    }, [selectedImage, profile.image]);

    // Close the drawer with the Escape key
    useEffect(() => {
        if (!open) return;

        const onKey = (e) => {
            if (e.key === "Escape") setOpen(false);
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showToast("failed", "Please select a valid image");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showToast("failed", "Image size must be less than 5 MB");
            e.target.value = "";
            return;
        }

        if (profile.image.startsWith("blob:")) {
            URL.revokeObjectURL(profile.image);
        }

        setSelectedImage(file);

        setProfile((prev) => ({
            ...prev,
            image: URL.createObjectURL(file)
        }));

        e.target.value = "";
    };

    const updateProfile = async () => {
        if (!profile.name.trim() || !profile.email.trim() || !profile.phone.trim()) {
            showToast("failed", "Please fill in all profile fields");
            return;
        }

        const formData = new FormData();

        formData.append("name", profile.name);
        formData.append("email", profile.email);
        formData.append("phone", profile.phone);

        if (selectedImage) {
            formData.append("image", selectedImage);
        }

        try {
            setSaving(true);

            const response = await fetch(`${url}/upload-profile-image`, {
                method: "PUT",
                credentials: "include",
                body: formData
            });

            const data = await response.json();

            console.log("Update response:", data);

            if (data.success) {
                setProfile({
                    name: data.user.name || "",
                    email: data.user.email || "",
                    phone: data.user.phone || "",
                    image: data.user.imageUrl || ""
                });

                setSelectedImage(null);
                showToast("success", "Profile updated successfully");
            } else {
                showToast("failed", data.message || "Unable to update profile");
            }
        } catch (err) {
            console.log("Error updating profile:", err);
            showToast("failed", "Unable to connect to server");
        } finally {
            setSaving(false);
        }
    };

    const initial = profile.name ? profile.name.charAt(0).toUpperCase() : "P";

    const fields = [
        { key: "name", label: "Name", type: "text", icon: <FaUser /> },
        { key: "email", label: "Email", type: "email", icon: <FaEnvelope /> },
        { key: "phone", label: "Phone", type: "tel", icon: <FaPhone /> },
    ];

    return (
        <>
            {/* Avatar button */}
            <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open profile"
                className="relative z-50 h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-indigo-600 bg-indigo-600 shadow-sm"
            >
                {profile.image ? (
                    <img
                        src={profile.image}
                        alt="Profile"
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <span className="flex h-full w-full items-center justify-center font-bold text-white">
                        {initial}
                    </span>
                )}
            </motion.button>

            <AnimatePresence>
                {open && (
                    <>
                        {/* Overlay */}
                        <motion.div
                            key="overlay"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setOpen(false)}
                            className="fixed inset-0 z-40 bg-black/40"
                        />

                        {/* Drawer */}
                        <motion.aside
                            key="drawer"
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ type: "spring", stiffness: 320, damping: 34 }}
                            className="fixed right-0 top-0 z-50 flex h-screen w-[320px] max-w-[90vw] flex-col overflow-y-auto bg-white shadow-2xl"
                        >
                            <div className="flex items-center justify-between bg-indigo-600 p-4 text-white">
                                <h2 className="text-lg font-semibold">Profile</h2>

                                <motion.button
                                    whileHover={{ rotate: 90 }}
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    aria-label="Close profile"
                                    className="text-2xl leading-none hover:text-white/70"
                                >
                                    ×
                                </motion.button>
                            </div>

                            {/* Avatar */}
                            <div className="flex flex-col items-center gap-2 border-b border-gray-100 bg-gray-50 p-6">
                                <input
                                    ref={imageInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleImageChange}
                                />

                                <motion.button
                                    initial={{ scale: 0.6, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    type="button"
                                    onClick={() => imageInputRef.current?.click()}
                                    aria-label="Upload profile image"
                                    className="group relative h-28 w-28 overflow-hidden rounded-full border-4 border-indigo-600 bg-indigo-600"
                                >
                                    {profile.image ? (
                                        <img
                                            src={profile.image}
                                            alt="Profile"
                                            className="h-full w-full rounded-full bg-white object-cover"
                                        />
                                    ) : (
                                        <span className="flex h-full w-full items-center justify-center text-4xl font-bold text-white">
                                            {initial}
                                        </span>
                                    )}

                                    <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-full bg-black/50 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100">
                                        <FaCamera />
                                        Change
                                    </span>
                                </motion.button>

                                <p className="break-words text-center text-base font-semibold text-gray-800">
                                    {profile.name || "Your Profile"}
                                </p>

                                <AnimatePresence mode="wait">
                                    <motion.p
                                        key={selectedImage ? "new" : "hint"}
                                        initial={{ opacity: 0, y: -4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 4 }}
                                        className={`text-xs ${
                                            selectedImage
                                                ? "font-medium text-indigo-600"
                                                : "text-gray-500"
                                        }`}
                                    >
                                        {selectedImage
                                            ? "New photo selected. Press Update to save."
                                            : "Click the image to upload a new one"}
                                    </motion.p>
                                </AnimatePresence>
                            </div>

                            {/* Fields */}
                            <motion.div
                                variants={listVariants}
                                initial="hidden"
                                animate="visible"
                                className="flex-1 space-y-4 p-5"
                            >
                                {fields.map((f) => (
                                    <motion.div key={f.key} variants={itemVariants}>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-600">
                                            {f.label}
                                        </label>

                                        <div className="relative">
                                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-indigo-600">
                                                {f.icon}
                                            </span>

                                            <input
                                                type={f.type}
                                                value={profile[f.key]}
                                                onChange={(e) =>
                                                    setProfile((prev) => ({
                                                        ...prev,
                                                        [f.key]: e.target.value
                                                    }))
                                                }
                                                className={inputClass}
                                            />
                                        </div>
                                    </motion.div>
                                ))}

                                <motion.button
                                    variants={itemVariants}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.97 }}
                                    type="button"
                                    onClick={updateProfile}
                                    disabled={saving}
                                    className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving ? "Updating..." : "Update Profile"}
                                </motion.button>
                            </motion.div>

                            {/* Toast inside the drawer */}
                            <AnimatePresence>
                                {toast.show && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 20 }}
                                        className={`sticky bottom-4 mx-4 mb-4 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${
                                            toast.type === "success"
                                                ? "bg-indigo-600"
                                                : "bg-gray-800"
                                        }`}
                                    >
                                        <span className="text-lg">
                                            {toast.type === "success" ? "✓" : "✕"}
                                        </span>
                                        {toast.message}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}