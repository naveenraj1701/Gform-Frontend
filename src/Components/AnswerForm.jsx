import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { getSharingForm } from "../services/apicall/sharingFormApi"
import { submitFormResponse } from "../services/submitResponse"

/*
 * GForm theme - ONE colour (indigo-600), NO gradients. Reuse on every page.
 * Primary button ........ bg-indigo-600 hover:opacity-90 text-white
 * Accent text/icons ..... text-indigo-600
 * Focus ring ............ focus:border-indigo-600 focus:ring-indigo-600/20
 * Everything else ....... white / gray (neutrals only)
 */

const url = process.env.REACT_APP_URL

const rise = {
    hidden: { opacity: 0, y: 18 },
    visible: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.07, duration: 0.4, ease: "easeOut" },
    }),
}

function Option({ type, selected, label, onChange }) {
    const isRadio = type === "radio"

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
    )
}

function AnswerForm() {
    const { formId } = useParams()

    const [form, setForm] = useState(null)
    const [questions, setQuestion] = useState([])
    const [loading, setLoading] = useState(true)
    const [answers, setAnswers] = useState({})

    const [errors, setErrors] = useState({})
    const [attempt, setAttempt] = useState(0)
    const [submitting, setSubmitting] = useState(false)
    const [submitted, setSubmitted] = useState(false)
    const [toast, setToast] = useState("")

    const showToast = (message) => {
        setToast(message)
        setTimeout(() => setToast(""), 3000)
    }

    useEffect(() => {


        const fetchForm = async () => {
            try {
                const result = await getSharingForm(formId)

                if (result.success) {
                    setForm(result.form)
                    setQuestion(result.questions.questions)
                }
            } catch (err) {
                console.log("Error:", err)
            } finally {
                setLoading(false)
            }
        }

        fetchForm()

    }, [formId])

    const isAnswered = (item) => {
        const value = answers[item._id]

        if (item.type === "text") return !!(value || "").trim()
        if (item.type === "radio") return !!value
        if (item.type === "checkbox") return (value || []).length > 0

        return true
    }

    const answerable = questions.filter((item) => item.type !== "image")
    const answeredCount = answerable.filter(isAnswered).length
    const percent = answerable.length
        ? (answeredCount / answerable.length) * 100
        : 0

    const clearError = (id) =>
        setErrors((prev) => {
            if (!prev[id]) return prev
            const next = { ...prev }
            delete next[id]
            return next
        })

    const handleSubmitFormResponse = async () => {
        const missing = {}

        questions.forEach((item) => {
            if (item.required && !isAnswered(item)) {
                missing[item._id] = true
            }
        })

        setErrors(missing)
        setAttempt((n) => n + 1)

        const firstMissing = Object.keys(missing)[0]

        if (firstMissing) {
            document
                .getElementById(`answer-${firstMissing}`)
                ?.scrollIntoView({ behavior: "smooth", block: "center" })

            showToast("Please answer the required questions")
            return
        }

        try {
            setSubmitting(true)

            const result = await submitFormResponse(formId, answers)

            if (result.success) {
                setSubmitted(true)
                window.scrollTo({ top: 0, behavior: "smooth" })
            }
            else {
                showToast(result.message || "Unable to submit the form")
            }
        } catch (err) {
            console.log("Error submitting response:", err)
            showToast("Unable to submit the form")
        } finally {
            setSubmitting(false)
        }
    }

    const resetForm = () => {
        setAnswers({})
        setErrors({})
        setSubmitted(false)
    }

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-10">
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

            {loading ? (
                <div className="flex items-center justify-center gap-3 py-20 text-gray-500">
                    <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
                        className="inline-block h-5 w-5 rounded-full border-2 border-gray-200 border-t-indigo-600"
                    />
                    Loading form...
                </div>
            ) : !form ? (
                <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mx-auto mt-16 max-w-md rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm"
                >
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-bold text-white">
                        ?
                    </div>

                    <h1 className="mt-5 text-xl font-semibold text-gray-800">
                        Form not found
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        This form may have been deleted, or the link is incorrect.
                    </p>
                </motion.div>
            ) : submitted ? (
                <motion.div
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 240, damping: 22 }}
                    className="mx-auto mt-10 max-w-md overflow-hidden rounded-2xl border border-gray-200 bg-white text-center shadow-sm"
                >
                    <div className="h-2 bg-indigo-600" />

                    <div className="p-10">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.15 }}
                            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-indigo-600"
                        >
                            <svg viewBox="0 0 24 24" fill="none" className="h-10 w-10">
                                <motion.path
                                    d="M5 12.5l4.5 4.5L19 7.5"
                                    stroke="white"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 0.5, delay: 0.4 }}
                                />
                            </svg>
                        </motion.div>

                        <h1 className="mt-6 text-2xl font-bold text-gray-900">
                            Response submitted
                        </h1>

                        <p className="mt-2 text-gray-500">
                            Thanks for filling out {form.title}.
                        </p>

                        <button
                            type="button"
                            onClick={resetForm}
                            className="mt-6 text-sm font-semibold text-indigo-600 transition hover:underline"
                        >
                            Submit another response
                        </button>
                    </div>
                </motion.div>
            ) : (
                <div className="mx-auto max-w-2xl space-y-5">
                    {/* Progress */}
                    {answerable.length > 0 && (
                        <motion.div
                            variants={rise}
                            initial="hidden"
                            animate="visible"
                            custom={0}
                            className="sticky top-2 z-20 rounded-2xl border border-gray-200 bg-white px-5 py-3 shadow-sm"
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

                    {/* Title card */}
                    <motion.div
                        variants={rise}
                        initial="hidden"
                        animate="visible"
                        custom={1}
                        className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                    >
                        <div className="h-2 bg-indigo-600" />

                        <div className="p-6 sm:p-8">
                            <h1 className="break-words text-3xl font-bold text-gray-900">
                                {form.title}
                            </h1>

                            {form.description && (
                                <p className="mt-3 break-words text-gray-500">
                                    {form.description}
                                </p>
                            )}

                            <p className="mt-4 text-xs text-gray-400">
                                <span className="text-indigo-600">*</span> Indicates a required question
                            </p>
                        </div>
                    </motion.div>

                    {/* Questions */}
                    {questions.map((item, index) => {
                        const hasError = !!errors[item._id]

                        return (
                            <motion.div
                                key={item._id}
                                id={`answer-${item._id}`}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.15 + Math.min(index, 8) * 0.05 }}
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
                                    <h2 className="text-lg font-semibold text-gray-800">
                                        {item.name}
                                        {item.required && (
                                            <span className="ml-1 font-bold text-indigo-600">*</span>
                                        )}
                                    </h2>

                                    {item.type === "text" && (
                                        <input
                                            type="text"
                                            placeholder="Your answer"
                                            value={answers[item._id] || ""}
                                            onChange={(e) => {
                                                setAnswers({
                                                    ...answers,
                                                    [item._id]: e.target.value
                                                })
                                                clearError(item._id)
                                            }}
                                            className="mt-4 w-full border-b border-gray-300 bg-transparent py-3 text-gray-700 outline-none transition focus:border-indigo-600"
                                        />
                                    )}

                                    {item.type === "radio" && (
                                        <div className="mt-4 flex flex-col gap-3">
                                            {item.answers.map((option, optionIndex) => (
                                                <Option
                                                    key={optionIndex}
                                                    type="radio"
                                                    label={option}
                                                    selected={answers[item._id] === option}
                                                    onChange={() => {
                                                        setAnswers({
                                                            ...answers,
                                                            [item._id]: option
                                                        })
                                                        clearError(item._id)
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    )}

                                    {item.type === "checkbox" && (
                                        <div className="mt-4 flex flex-col gap-3">
                                            {item.answers.map((option, optionIndex) => {
                                                const currentAnswers = answers[item._id] || []

                                                return (
                                                    <Option
                                                        key={optionIndex}
                                                        type="checkbox"
                                                        label={option}
                                                        selected={currentAnswers.includes(option)}
                                                        onChange={() => {
                                                            const updatedAnswers = currentAnswers.includes(option)
                                                                ? currentAnswers.filter((answer) => answer !== option)
                                                                : [...currentAnswers, option]

                                                            setAnswers({
                                                                ...answers,
                                                                [item._id]: updatedAnswers
                                                            })
                                                            clearError(item._id)
                                                        }}
                                                    />
                                                )
                                            })}
                                        </div>
                                    )}

                                    {item.type === "image" && item.image?.filepath && (
                                        <img
                                            src={`${url}/${item.image.filepath}`}
                                            alt="Question"
                                            className="mt-4 max-h-72 w-auto rounded-xl border border-gray-200 object-contain"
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
                        )
                    })}

                    <div className="flex items-center justify-between pt-2">
                        <button
                            type="button"
                            onClick={() => {
                                setAnswers({})
                                setErrors({})
                            }}
                            className="text-sm font-medium text-indigo-600 transition hover:underline"
                        >
                            Clear form
                        </button>

                        <motion.button
                            whileHover={submitting ? {} : { y: -2 }}
                            whileTap={submitting ? {} : { scale: 0.96 }}
                            type="button"
                            onClick={handleSubmitFormResponse}
                            disabled={submitting}
                            className="rounded-xl bg-indigo-600 px-8 py-3 font-semibold text-white shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? "Submitting..." : "Submit"}
                        </motion.button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AnswerForm