import React, { useEffect, useMemo, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { getFormResponses } from "../services/submitResponse"
import IndividualResponse from "../Components/IndividualResponse"
import { motion, AnimatePresence } from "framer-motion"
import {
    FaArrowLeft,
    FaSearch,
    FaChevronDown,
    FaFileDownload,
    FaRegClipboard,
} from "react-icons/fa"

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
}

const formatAnswer = (answer) =>
    Array.isArray(answer) ? answer.join(", ") : answer || "No answer"

export default function FormResponsePage() {
    const { formId } = useParams()
    const navigate = useNavigate()

    const [responses, setResponses] = useState([])
    const [loading, setLoading] = useState(true)
    const [questions, setQuestions] = useState([])
    const [selectedResponse, setSelectedResponse] = useState(null)

    const [tab, setTab] = useState("summary")
    const [query, setQuery] = useState("")
    const [sort, setSort] = useState("newest")
    const [openIds, setOpenIds] = useState({})

    useEffect(() => {
        const fetchResponses = async () => {
            try {
                const result = await getFormResponses(formId)

                if (result.success) {
                    setResponses(result.responses)
                    setQuestions(result.questions)
                }
            } catch (err) {
                console.log("Error fetching responses:", err)
            } finally {
                setLoading(false)
            }
        }

        fetchResponses()
    }, [formId])

    //choice Analytics//

    const choiceAnalytics = questions
        .filter((question) => question.type === "radio" || question.type === "checkbox")
        .map((question) => {
            const counts = {}

            question.answers.forEach((option) => {
                counts[option] = 0
            })

            responses.forEach((response) => {
                const answer = response.answers[question._id]

                const selectedOptions = Array.isArray(answer)
                    ? answer
                    : answer
                        ? [answer]
                        : []

                selectedOptions.forEach((option) => {
                    if (counts[option] !== undefined) {
                        counts[option]++
                    }
                })
            })

            return {
                questionName: question.name,
                type: question.type,
                options: Object.entries(counts).map(([option, count]) => ({
                    option,
                    count
                }))
            }
        })

    // Responses list: keep original numbering, then search + sort
    const visibleResponses = useMemo(() => {
        const q = query.trim().toLowerCase()

        const numbered = responses.map((item, i) => ({ ...item, number: i + 1 }))

        const filtered = numbered.filter((item) => {
            if (!q) return true

            if (`response ${item.number}`.includes(q)) return true

            return Object.values(item.answers || {}).some((answer) =>
                formatAnswer(answer).toLowerCase().includes(q)
            )
        })

        return filtered.sort((a, b) => {
            const diff = new Date(b.submittedAt) - new Date(a.submittedAt)
            return sort === "newest" ? diff : -diff
        })
    }, [responses, query, sort])

    const latest = useMemo(() => {
        if (!responses.length) return "-"

        const newest = Math.max(
            ...responses.map((r) => new Date(r.submittedAt).getTime() || 0)
        )

        return newest ? new Date(newest).toLocaleDateString() : "-"
    }, [responses])

    const toggleOpen = (id) =>
        setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }))

    const exportCsv = () => {
        const escape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`

        const header = [
            "Response",
            "Submitted at",
            ...questions.map((q) => q.name),
        ]

        const rows = responses.map((item, i) => [
            i + 1,
            new Date(item.submittedAt).toLocaleString(),
            ...questions.map((q) => {
                const answer = item.answers?.[q._id]
                return Array.isArray(answer) ? answer.join("; ") : answer ?? ""
            }),
        ])

        const csv = [header, ...rows]
            .map((row) => row.map(escape).join(","))
            .join("\n")

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
        const link = document.createElement("a")
        link.href = URL.createObjectURL(blob)
        link.download = `form-responses-${formId}.csv`
        link.click()
        URL.revokeObjectURL(link.href)
    }

    const stats = [
        { label: "Total responses", value: responses.length },
        { label: "Questions", value: questions.length },
        { label: "Latest response", value: latest },
    ]

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">

            <div className="mx-auto max-w-4xl">

                {/* Header */}
                <motion.div
                    variants={rise}
                    initial="hidden"
                    animate="visible"
                    custom={0}
                >
                    <button
                        type="button"
                        onClick={() => navigate(`/form/${formId}`)}
                        className="mb-4 flex items-center gap-2 text-sm font-medium text-indigo-600 transition hover:underline"
                    >
                        <FaArrowLeft size={12} />
                        Back to form
                    </button>

                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-600">
                                Insights
                            </p>

                            <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-gray-900">
                                Form responses
                            </h1>

                            <p className="mt-2 text-gray-500">
                                View all submitted responses for your form.
                            </p>
                        </div>

                        <motion.button
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.96 }}
                            type="button"
                            onClick={exportCsv}
                            disabled={!responses.length}
                            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-medium text-white shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <FaFileDownload size={14} />
                            Export CSV
                        </motion.button>
                    </div>
                </motion.div>

                {/* Stats */}
                <motion.div
                    variants={rise}
                    initial="hidden"
                    animate="visible"
                    custom={1}
                    className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3"
                >
                    {stats.map((s) => (
                        <motion.div
                            key={s.label}
                            whileHover={{ y: -3 }}
                            className="rounded-2xl border border-gray-200 bg-white p-5"
                        >
                            <p className="text-sm text-gray-500">{s.label}</p>
                            <p className="mt-1 text-3xl font-bold text-indigo-600">
                                {s.value}
                            </p>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Tabs */}
                <motion.div
                    variants={rise}
                    initial="hidden"
                    animate="visible"
                    custom={2}
                    className="mt-8 inline-flex rounded-xl border border-gray-200 bg-white p-1"
                >
                    {[
                        { id: "summary", label: "Summary" },
                        { id: "responses", label: `Responses (${responses.length})` },
                    ].map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setTab(t.id)}
                            className={`relative z-10 rounded-lg px-5 py-2 text-sm font-semibold transition-colors ${
                                tab === t.id ? "text-white" : "text-gray-600 hover:text-indigo-600"
                            }`}
                        >
                            {tab === t.id && (
                                <motion.span
                                    layoutId="tabPill"
                                    className="absolute inset-0 -z-10 rounded-lg bg-indigo-600"
                                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                                />
                            )}
                            {t.label}
                        </button>
                    ))}
                </motion.div>

                <div className="mt-6">
                    {loading ? (
                        <div className="flex items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white p-10 text-gray-500">
                            <motion.span
                                animate={{ rotate: 360 }}
                                transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
                                className="inline-block h-5 w-5 rounded-full border-2 border-gray-200 border-t-indigo-600"
                            />
                            Loading responses...
                        </div>
                    ) : responses.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="rounded-3xl border-2 border-dashed border-indigo-600 bg-white p-12 text-center"
                        >
                            <motion.div
                                animate={{ y: [0, -8, 0] }}
                                transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
                                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-2xl text-white"
                            >
                                <FaRegClipboard />
                            </motion.div>

                            <h2 className="mt-5 text-xl font-semibold text-gray-800">
                                No responses yet
                            </h2>

                            <p className="mt-2 text-gray-500">
                                Responses will appear here when someone submits your form.
                            </p>
                        </motion.div>
                    ) : (
                        <AnimatePresence mode="wait">
                            {tab === "summary" ? (
                                <motion.div
                                    key="summary"
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -12 }}
                                    transition={{ duration: 0.2 }}
                                    className="space-y-5"
                                >
                                    {choiceAnalytics.length === 0 && (
                                        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-gray-500">
                                            No multiple choice or checkbox questions to summarise.
                                        </div>
                                    )}

                                    {choiceAnalytics.map((question, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.06 }}
                                            className="rounded-2xl border border-gray-200 bg-white p-6"
                                        >
                                            <h2 className="text-lg font-semibold text-gray-800">
                                                {question.questionName}
                                            </h2>

                                            <p className="mb-5 mt-1 text-sm text-gray-500">
                                                {question.type === "radio" ? "Multiple choice" : "Checkboxes"}
                                            </p>

                                            <div className="space-y-4">
                                                {question.options.map((option, optionIndex) => {
                                                    const percent = responses.length
                                                        ? (option.count / responses.length) * 100
                                                        : 0

                                                    return (
                                                        <div key={optionIndex}>
                                                            <div className="mb-2 flex justify-between gap-3">
                                                                <span className="text-gray-700">
                                                                    {option.option}
                                                                </span>
                                                                <span className="shrink-0 font-medium text-gray-600">
                                                                    {option.count}
                                                                    <span className="ml-2 text-sm text-indigo-600">
                                                                        {Math.round(percent)}%
                                                                    </span>
                                                                </span>
                                                            </div>

                                                            <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100">
                                                                <motion.div
                                                                    initial={{ width: 0 }}
                                                                    animate={{ width: `${percent}%` }}
                                                                    transition={{
                                                                        duration: 0.8,
                                                                        delay: 0.15 + optionIndex * 0.08,
                                                                        ease: "easeOut"
                                                                    }}
                                                                    className="h-3 rounded-full bg-indigo-600"
                                                                />
                                                            </div>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="responses"
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -12 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    {/* Toolbar */}
                                    <div className="mb-5 flex flex-wrap gap-3">
                                        <div className="relative min-w-[220px] flex-1">
                                            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-600" />

                                            <input
                                                value={query}
                                                onChange={(e) => setQuery(e.target.value)}
                                                placeholder="Search answers"
                                                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-10 text-gray-800 placeholder-gray-400 outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                                            />

                                            {query && (
                                                <button
                                                    type="button"
                                                    onClick={() => setQuery("")}
                                                    aria-label="Clear search"
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xl text-gray-400 hover:text-indigo-600"
                                                >
                                                    ×
                                                </button>
                                            )}
                                        </div>

                                        <select
                                            value={sort}
                                            onChange={(e) => setSort(e.target.value)}
                                            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                                        >
                                            <option value="newest">Newest first</option>
                                            <option value="oldest">Oldest first</option>
                                        </select>
                                    </div>

                                    {visibleResponses.length === 0 ? (
                                        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
                                            <p className="font-semibold text-gray-700">
                                                No responses match "{query}"
                                            </p>

                                            <button
                                                type="button"
                                                onClick={() => setQuery("")}
                                                className="mt-3 text-sm font-semibold text-indigo-600 hover:underline"
                                            >
                                                Clear search
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <AnimatePresence mode="popLayout">
                                                {visibleResponses.map((item, index) => {
                                                    const isOpen = !!openIds[item._id]
                                                    const entries = Object.entries(item.answers || {})
                                                    const firstAnswer = entries.length
                                                        ? formatAnswer(entries[0][1])
                                                        : "No answers"

                                                    return (
                                                        <motion.div
                                                            layout
                                                            key={item._id}
                                                            initial={{ opacity: 0, y: 20 }}
                                                            animate={{
                                                                opacity: 1,
                                                                y: 0,
                                                                transition: { delay: Math.min(index, 8) * 0.04 }
                                                            }}
                                                            exit={{ opacity: 0, scale: 0.95 }}
                                                            className="overflow-hidden rounded-2xl border border-gray-200 bg-white transition-colors hover:border-indigo-600"
                                                        >
                                                            <div
                                                                role="button"
                                                                tabIndex={0}
                                                                onClick={() => toggleOpen(item._id)}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === "Enter" || e.key === " ") {
                                                                        e.preventDefault()
                                                                        toggleOpen(item._id)
                                                                    }
                                                                }}
                                                                className="flex cursor-pointer items-center gap-4 px-5 py-4 outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/40"
                                                            >
                                                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                                                                    {item.number}
                                                                </span>

                                                                <div className="min-w-0 flex-1">
                                                                    <h2 className="font-semibold text-gray-800">
                                                                        Response {item.number}
                                                                    </h2>

                                                                    <p className="truncate text-sm text-gray-500">
                                                                        {isOpen
                                                                            ? new Date(item.submittedAt).toLocaleString()
                                                                            : firstAnswer}
                                                                    </p>
                                                                </div>

                                                                <span className="hidden text-sm text-gray-500 sm:block">
                                                                    {new Date(item.submittedAt).toLocaleDateString()}
                                                                </span>

                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation()
                                                                        setSelectedResponse(item)
                                                                    }}
                                                                    className="rounded-lg border border-indigo-600 px-3 py-1.5 text-sm font-medium text-indigo-600 transition hover:bg-gray-50"
                                                                >
                                                                    View
                                                                </button>

                                                                <motion.span
                                                                    animate={{ rotate: isOpen ? 180 : 0 }}
                                                                    className="text-gray-400"
                                                                >
                                                                    <FaChevronDown />
                                                                </motion.span>
                                                            </div>

                                                            <AnimatePresence initial={false}>
                                                                {isOpen && (
                                                                    <motion.div
                                                                        initial={{ height: 0, opacity: 0 }}
                                                                        animate={{ height: "auto", opacity: 1 }}
                                                                        exit={{ height: 0, opacity: 0 }}
                                                                        transition={{ duration: 0.25 }}
                                                                        className="overflow-hidden"
                                                                    >
                                                                        <div className="space-y-5 border-t border-gray-100 p-6">
                                                                            {entries.map(([questionId, answer]) => {
                                                                                const question = questions.find(
                                                                                    (question) => question._id === questionId
                                                                                )

                                                                                return (
                                                                                    <div
                                                                                        key={questionId}
                                                                                        className="border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                                                                                    >
                                                                                        <p className="mb-2 font-medium text-gray-800">
                                                                                            {question?.name || "Question not found"}
                                                                                        </p>

                                                                                        <div className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3">
                                                                                            <p className="break-words text-gray-600">
                                                                                                {formatAnswer(answer)}
                                                                                            </p>
                                                                                        </div>
                                                                                    </div>
                                                                                )
                                                                            })}
                                                                        </div>
                                                                    </motion.div>
                                                                )}
                                                            </AnimatePresence>
                                                        </motion.div>
                                                    )
                                                })}
                                            </AnimatePresence>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    )}
                </div>

            </div>
            <IndividualResponse
                selectedResponse={selectedResponse}
                questions={questions}
                onClose={() => setSelectedResponse(null)}
            />
        </div>
    )
}