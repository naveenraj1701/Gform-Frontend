import React, { useContext, useState } from "react";
import { Datacon } from "../Context/DataContext";
import { motion, AnimatePresence } from "framer-motion";

/*
 * GForm theme - ONE colour (indigo-600), NO gradients. Reuse on every page.
 * Primary button ........ bg-indigo-600 hover:opacity-90 text-white
 * Accent text/icons ..... text-indigo-600
 * Focus ring ............ focus:border-indigo-600 focus:ring-indigo-600/20
 * Everything else ....... white / gray (neutrals only)
 */

const rise = {
    hidden: { opacity: 0, y: 18 },
    visible: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.07, duration: 0.4, ease: "easeOut" },
    }),
};

function Option({ type, selected, label, onChange }) {
    const isRadio = type === "radio";

    return (
        <motion.label
            whileTap={{ scale: 0.98 }}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
                selected
                    ? "border-indigo-600 bg-gray-50"
                    : "border-gray-200 bg-white hover:border-indigo-600"
            }`}
        >
            <input
                type={type}
                checked={selected}
                onChange={onChange}
                className="sr-only"
            />

            <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center border-2 border-indigo-600 transition-colors ${
                    isRadio ? "rounded-full" : "rounded-md"
                } ${!isRadio && selected ? "bg-indigo-600" : "bg-white"}`}
            >
                <AnimatePresence>
                    {selected &&
                        (isRadio ? (
                            <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                className="h-2.5 w-2.5 rounded-full bg-indigo-600"
                            />
                        ) : (
                            <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                className="text-xs font-bold leading-none text-white"
                            >
                                ✓
                            </motion.span>
                        ))}
                </AnimatePresence>
            </span>

            <span className="break-words text-gray-700">{label}</span>
        </motion.label>
    );
}

export default function PreviewForm({ desc }) {
    const { question } = useContext(Datacon);
    const url = process.env.REACT_APP_URL;

    // Local-only answers so the preview behaves like a real form
    const [answers, setAnswers] = useState({});
    const [errors, setErrors] = useState({});
    const [attempt, setAttempt] = useState(0);
    const [toast, setToast] = useState("");

    const showToast = (message) => {
        setToast(message);
        setTimeout(() => setToast(""), 3000);
    };

    const isAnswered = (item, index) => {
        const value = answers[index];

        if (item.type === "text") return !!(value || "").trim();
        if (item.type === "radio") return value !== undefined;
        if (item.type === "checkbox") return (value || []).length > 0;

        return true;
    };

    const answerable = question
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => item.type !== "image");

    const answeredCount = answerable.filter(({ item, index }) =>
        isAnswered(item, index)
    ).length;

    const percent = answerable.length
        ? (answeredCount / answerable.length) * 100
        : 0;

    const clearError = (index) =>
        setErrors((prev) => {
            if (!prev[index]) return prev;
            const next = { ...prev };
            delete next[index];
            return next;
        });

    const setText = (index, value) => {
        setAnswers((prev) => ({ ...prev, [index]: value }));
        clearError(index);
    };

    const setRadio = (index, answerIndex) => {
        setAnswers((prev) => ({ ...prev, [index]: answerIndex }));
        clearError(index);
    };

    const toggleCheckbox = (index, answerIndex) => {
        setAnswers((prev) => {
            const current = prev[index] || [];

            return {
                ...prev,
                [index]: current.includes(answerIndex)
                    ? current.filter((i) => i !== answerIndex)
                    : [...current, answerIndex],
            };
        });
        clearError(index);
    };

    const handleSubmit = () => {
        const missing = {};

        question.forEach((item, index) => {
            if (item.required && !isAnswered(item, index)) {
                missing[index] = true;
            }
        });

        setErrors(missing);
        setAttempt((n) => n + 1);

        const firstMissing = Object.keys(missing)[0];

        if (firstMissing !== undefined) {
            document
                .getElementById(`preview-question-${firstMissing}`)
                ?.scrollIntoView({ behavior: "smooth", block: "center" });

            showToast("Please answer the required questions");
            return;
        }

        showToast("This is a preview. Nothing was submitted.");
    };

    return (
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
            {/* Toast */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 30 }}
                        className="fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded-xl bg-gray-800 px-5 py-3 text-sm font-medium text-white shadow-xl"
                    >
                        {toast}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Heading */}
            <motion.div
                variants={rise}
                initial="hidden"
                animate="visible"
                custom={0}
                className="mb-6"
            >
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-600">
                    Preview mode
                </p>

                <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-gray-900">
                    Form preview
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Try your form the way people will see it. Nothing here is saved or sent.
                </p>
            </motion.div>

            {/* Progress */}
            {answerable.length > 0 && (
                <motion.div
                    variants={rise}
                    initial="hidden"
                    animate="visible"
                    custom={1}
                    className="sticky top-2 z-20 mb-6 rounded-2xl border border-gray-200 bg-white px-5 py-3 shadow-sm"
                >
                    <div className="mb-2 flex justify-between text-sm">
                        <span className="font-medium text-gray-700">Progress</span>
                        <span className="text-gray-500">
                            {answeredCount} of {answerable.length} answered
                        </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                        <motion.div
                            animate={{ width: `${percent}%` }}
                            transition={{ type: "spring", stiffness: 120, damping: 20 }}
                            className="h-2 rounded-full bg-indigo-600"
                        />
                    </div>
                </motion.div>
            )}

            {/* Form */}
            <motion.div
                variants={rise}
                initial="hidden"
                animate="visible"
                custom={2}
                className="space-y-5"
            >
                {/* Title card */}
                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="h-2 bg-indigo-600" />

                    <div className="p-6 sm:p-8">
                        <h2 className="break-words text-3xl font-bold text-gray-900 sm:text-4xl">
                            {desc.name}
                        </h2>

                        {desc.nameDesc && (
                            <p className="mt-3 break-words text-gray-500">
                                {desc.nameDesc}
                            </p>
                        )}

                        <p className="mt-4 text-xs text-gray-400">
                            <span className="text-indigo-600">*</span> Indicates a required question
                        </p>
                    </div>
                </div>

                {/* Questions */}
                {question.map((item, index) => {
                    const hasError = !!errors[index];

                    return (
                        <motion.div
                            key={item._id || index}
                            id={`preview-question-${index}`}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: Math.min(index, 8) * 0.05 }}
                        >
                            <motion.div
                                key={hasError ? `error-${attempt}` : "ok"}
                                initial={{ x: 0 }}
                                animate={hasError ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
                                transition={{ duration: 0.4 }}
                                className={`rounded-2xl border border-l-4 bg-white p-5 shadow-sm transition-colors focus-within:border-l-indigo-600 sm:p-7 ${
                                    hasError
                                        ? "border-gray-800 border-l-gray-800"
                                        : "border-gray-200 border-l-gray-200"
                                }`}
                            >
                                <div className="mb-5 flex gap-1">
                                    <p className="break-words text-lg font-semibold text-gray-800">
                                        {item.name}
                                    </p>

                                    {item.required && (
                                        <span className="font-bold text-indigo-600">*</span>
                                    )}
                                </div>

                                {item.type === "text" && (
                                    <input
                                        type="text"
                                        value={answers[index] || ""}
                                        onChange={(e) => setText(index, e.target.value)}
                                        placeholder="Short answer text"
                                        className="w-full border-b border-gray-300 bg-transparent py-3 text-gray-700 outline-none transition focus:border-indigo-600"
                                    />
                                )}

                                {item.type === "radio" && (
                                    <div className="flex flex-col gap-3">
                                        {(item.answers || []).map((answer, answerIndex) => (
                                            <Option
                                                key={answerIndex}
                                                type="radio"
                                                label={answer}
                                                selected={answers[index] === answerIndex}
                                                onChange={() => setRadio(index, answerIndex)}
                                            />
                                        ))}
                                    </div>
                                )}

                                {item.type === "checkbox" && (
                                    <div className="flex flex-col gap-3">
                                        {(item.answers || []).map((answer, answerIndex) => (
                                            <Option
                                                key={answerIndex}
                                                type="checkbox"
                                                label={answer}
                                                selected={(answers[index] || []).includes(answerIndex)}
                                                onChange={() => toggleCheckbox(index, answerIndex)}
                                            />
                                        ))}
                                    </div>
                                )}

                                {item.type === "image" && item.image?.filepath && (
                                    <img
                                        src={`${url}/${item.image.filepath}`}
                                        alt="Uploaded"
                                        className="max-h-72 w-auto rounded-xl border border-gray-200 object-contain"
                                    />
                                )}

                                <AnimatePresence>
                                    {hasError && (
                                        <motion.p
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="mt-4 overflow-hidden text-sm font-medium text-gray-800"
                                        >
                                            This question is required
                                        </motion.p>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        </motion.div>
                    );
                })}

                {question.length === 0 && (
                    <div className="rounded-2xl border-2 border-dashed border-indigo-600 bg-white px-4 py-12 text-center">
                        <p className="font-semibold text-gray-800">
                            Your form has no questions yet
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            Switch back to the builder and add some questions.
                        </p>
                    </div>
                )}

                <div className="flex items-center justify-between pt-2">
                    <button
                        type="button"
                        onClick={() => {
                            setAnswers({});
                            setErrors({});
                        }}
                        className="text-sm font-medium text-indigo-600 transition hover:underline"
                    >
                        Clear form
                    </button>

                    <motion.button
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={handleSubmit}
                        className="rounded-xl bg-indigo-600 px-8 py-3 font-semibold text-white shadow-md transition hover:opacity-90"
                    >
                        Submit Form
                    </motion.button>
                </div>
            </motion.div>

            <p className="mt-8 text-center text-sm text-gray-500">
                Designed to make form creation simple and beautiful.
            </p>
        </div>
    );
}