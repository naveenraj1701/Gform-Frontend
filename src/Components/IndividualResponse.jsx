import React, { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { FaRegCopy, FaCheck } from "react-icons/fa"

/*
 * GForm theme - ONE colour (indigo-600), NO gradients. Reuse on every page.
 * Primary button ........ bg-indigo-600 hover:opacity-90 text-white
 * Accent text/icons ..... text-indigo-600
 * Focus ring ............ focus:border-indigo-600 focus:ring-indigo-600/20
 * Everything else ....... white / gray (neutrals only)
 */

const listVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
}

const itemVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

export default function IndividualResponse({
    selectedResponse,
    questions,
    onClose
}) {
    const [copied, setCopied] = useState(false)

    // Close with the Escape key while the popup is open
    useEffect(() => {
        if (!selectedResponse) return

        const onKey = (e) => {
            if (e.key === "Escape") onClose()
        }

        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [selectedResponse, onClose])

    const copyAnswers = () => {
        const text = Object.entries(selectedResponse.answers)
            .map(([questionId, answer]) => {
                const question = questions.find((q) => q._id === questionId)

                return `${question?.name || "Question not found"}: ${
                    Array.isArray(answer) ? answer.join(", ") : answer || "No answer"
                }`
            })
            .join("\n")

        navigator.clipboard
            ?.writeText(text)
            .then(() => {
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
            })
            .catch(() => { })
    }

    return (
        <AnimatePresence>
            {selectedResponse && (
                <motion.div
                    key="individual-response"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={onClose}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                >
                    <motion.div
                        initial={{ opacity: 0, y: 30, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.97 }}
                        transition={{ type: "spring", stiffness: 300, damping: 26 }}
                        onClick={(e) => e.stopPropagation()}
                        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
                    >
                        {/* Header */}
                        <div className="flex items-start justify-between gap-4 bg-indigo-600 px-6 py-5 text-white">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-[0.25em] text-white/80">
                                    Response
                                </p>

                                <h2 className="mt-1 text-xl font-semibold">
                                    Individual Response
                                </h2>

                                <p className="mt-1 text-sm text-white/90">
                                    Submitted:{" "}
                                    {new Date(selectedResponse.submittedAt).toLocaleString()}
                                </p>
                            </div>

                            <motion.button
                                whileHover={{ rotate: 90 }}
                                type="button"
                                onClick={onClose}
                                aria-label="Close"
                                className="text-3xl leading-none hover:text-white/70"
                            >
                                ×
                            </motion.button>
                        </div>

                        {/* Answers */}
                        <motion.div
                            variants={listVariants}
                            initial="hidden"
                            animate="visible"
                            className="flex-1 space-y-4 overflow-y-auto p-6"
                        >
                            {Object.entries(selectedResponse.answers).map(
                                ([questionId, answer], index) => {
                                    const question = questions.find(
                                        (question) => question._id === questionId
                                    )

                                    return (
                                        <motion.div
                                            key={questionId}
                                            variants={itemVariants}
                                            className="rounded-xl border border-gray-200 border-l-4 border-l-indigo-600 p-4"
                                        >
                                            <p className="mb-3 flex gap-3 font-medium text-gray-800">
                                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                                                    {index + 1}
                                                </span>

                                                {question?.name || "Question not found"}
                                            </p>

                                            {Array.isArray(answer) && answer.length > 0 ? (
                                                <div className="flex flex-wrap gap-2">
                                                    {answer.map((option, i) => (
                                                        <span
                                                            key={i}
                                                            className="rounded-full border border-indigo-600 px-3 py-1 text-sm font-medium text-indigo-600"
                                                        >
                                                            {option}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="break-words rounded-lg bg-gray-50 p-3 text-gray-600">
                                                    {Array.isArray(answer)
                                                        ? "No answer"
                                                        : answer || "No answer"}
                                                </p>
                                            )}
                                        </motion.div>
                                    )
                                }
                            )}
                        </motion.div>

                        {/* Footer */}
                        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
                            <button
                                type="button"
                                onClick={copyAnswers}
                                className="flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:underline"
                            >
                                {copied ? <FaCheck /> : <FaRegCopy />}
                                {copied ? "Copied" : "Copy answers"}
                            </button>

                            <motion.button
                                whileHover={{ y: -2 }}
                                whileTap={{ scale: 0.96 }}
                                type="button"
                                onClick={onClose}
                                className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:opacity-90"
                            >
                                Close
                            </motion.button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}