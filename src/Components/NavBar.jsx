import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Profile from "./Profile";

/*
 * GForm theme - ONE colour (indigo-600), NO gradients. Reuse on every page.
 * Primary button ........ bg-indigo-600 hover:opacity-90 text-white
 * Accent text/icons ..... text-indigo-600
 * Focus ring ............ focus:border-indigo-600 focus:ring-indigo-600/20
 * Everything else ....... white / gray (neutrals only)
 */

export default function NavBar({ preview, setPreview, showPreview = true }) {
    const [scrolled, setScrolled] = useState(false);

    // Add a stronger shadow once the page is scrolled
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);

        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // The Preview switch only makes sense on pages that can toggle it
    const canPreview = showPreview && typeof setPreview === "function";

    const modes = [
        { id: false, label: "Edit" },
        { id: true, label: "Preview" },
    ];

    return (
        <motion.nav
            initial={{ y: -64, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className={`sticky top-0 z-30 border-b bg-white/95 backdrop-blur-md transition-shadow ${
                scrolled ? "border-gray-200 shadow-md" : "border-gray-100 shadow-none"
            }`}
        >
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
                <div className="flex items-center gap-3">
                    <motion.div
                        whileHover={{ rotate: 8, scale: 1.08 }}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white shadow-sm"
                    >
                        G
                    </motion.div>

                    <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                        Form <span className="text-indigo-600">Builder</span>
                    </h1>
                </div>

                <div className="flex items-center gap-3 sm:gap-4">
                    {canPreview && (
                        <div className="relative flex rounded-xl border border-gray-200 bg-gray-50 p-1">
                            {modes.map((mode) => {
                                const active = !!preview === mode.id;

                                return (
                                    <button
                                        key={mode.label}
                                        type="button"
                                        onClick={() => setPreview(mode.id)}
                                        className={`relative z-10 rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors sm:px-5 ${
                                            active
                                                ? "text-white"
                                                : "text-gray-600 hover:text-indigo-600"
                                        }`}
                                    >
                                        {active && (
                                            <motion.span
                                                layoutId="navModePill"
                                                className="absolute inset-0 -z-10 rounded-lg bg-indigo-600"
                                                transition={{
                                                    type: "spring",
                                                    stiffness: 420,
                                                    damping: 32,
                                                }}
                                            />
                                        )}
                                        {mode.label}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    <Profile />
                </div>
            </div>
        </motion.nav>
    );
}