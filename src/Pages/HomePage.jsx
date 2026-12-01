import React, { useContext, useEffect, useState, useRef } from "react";
import { Datacon } from "../Context/DataContext";
import { MdDelete, MdContentCopy } from "react-icons/md";
import { RxCross1 } from "react-icons/rx";
import NavBar from "../Components/NavBar";
import PreviewForm from "../Components/PreviewForm";
import Profile from "../Components/Profile";
import { useNavigate, useParams } from "react-router-dom";
import {
    FaDownload,
    FaFilePdf,
    FaShareAlt,
    FaPlus,
    FaChevronUp,
    FaChevronDown,
    FaListUl,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

/*
 * GForm theme - ONE colour (indigo-600), NO gradients. Reuse on every page.
 * Primary button ........ bg-indigo-600 hover:opacity-90 text-white
 * Secondary button ...... bg-white border border-indigo-600 text-indigo-600
 * Accent text/icons ..... text-indigo-600
 * Focus ring ............ focus:border-indigo-600 focus:ring-indigo-600/20
 * Everything else ....... white / gray (neutrals only)
 */

const url = process.env.REACT_APP_URL;

const DEFAULT_OPTIONS = ["checkbox", "radio", "text", "image"];

const rise = {
    hidden: { opacity: 0, y: 18 },
    visible: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.07, duration: 0.4, ease: "easeOut" },
    }),
};

const primaryBtn =
    "flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-medium text-white shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";

const outlineBtn =
    "flex items-center gap-2 rounded-xl border border-indigo-600 bg-white px-5 py-3 font-medium text-indigo-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50";

const iconBtn =
    "rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-30";

export default function HomePage() {

    const navigate = useNavigate()
    const pdfInputRef = useRef(null);
    const skipFirstSave = useRef(true);
    const { question, setQuestion } = useContext(Datacon);

    const [preview, setPreview] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const { formId } = useParams();
    const [isFormLoaded, setIsFormLoaded] = useState(false);
    const [pdfLoading, setPdfLoading] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

    // idle | pending | saving | saved | error
    const [saveStatus, setSaveStatus] = useState("idle");

    const [toast, setToast] = useState({ show: false, type: "", message: "" });

    const showToast = (type, message) => {
        setToast({ show: true, type, message });

        setTimeout(() => {
            setToast({ show: false, type: "", message: "" });
        }, 3000);
    };

    const [desc, setDesc] = useState({
        name: "Untitled Form",
        nameDesc: ""
    });

    useEffect(() => {
        if (!formId) return;

        const fetchForm = async () => {
            setIsFormLoaded(false);

            try {
                const response = await fetch(`${url}/get-forms/${formId}`, {
                    credentials: "include"
                });

                const data = await response.json();

                if (data.success) {
                    setDesc({
                        name: data.form.title || "Untitled Form",
                        nameDesc: data.form.description || ""
                    });

                    setQuestion(data.questions?.questions || []);
                    setIsFormLoaded(true);
                } else {
                    console.log(data.message);
                }
            } catch (err) {
                console.log("Error fetching form:", err);
            }
        };

        fetchForm();
    }, [formId, setQuestion]);

    useEffect(() => {
        if (!formId || !isFormLoaded) return;

        if (skipFirstSave.current) {
            skipFirstSave.current = false;
        } else {
            setSaveStatus("pending");
        }

        const timer = setTimeout(async () => {
            try {
                setSaveStatus("saving");

                const formResponse = await fetch(`${url}/updates-form/${formId}`, {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        'Accept': "application/json"
                    },
                    body: JSON.stringify({
                        title: desc.name,
                        description: desc.nameDesc
                    })
                });

                const formData = await formResponse.json();

                if (formData.success) {
                    const questionsResponse = await fetch(`${url}/create-questions`, {
                        method: "POST",
                        credentials: "include",
                        headers: {
                            "Content-Type": "application/json",
                            Accept: "application/json"
                        },
                        body: JSON.stringify({
                            TestId: formId,
                            typeOfQuestions: "mixed",
                            questions: question
                        })
                    });

                    const questionsData = await questionsResponse.json();

                    if (questionsData.success) {
                        console.log("Form autosaved");
                        setSaveStatus("saved");
                    } else {
                        setSaveStatus("error");
                    }
                } else {
                    setSaveStatus("error");
                }
            } catch (err) {
                console.log("UPDATE ERROR:", err);
                setSaveStatus("error");
            }
        }, 5000);

        return () => clearTimeout(timer);
    }, [question, desc, formId, isFormLoaded]);

    const updateQuestion = (index, key, value) => {
        setQuestion(
            question.map((q, i) =>
                i === index ? { ...q, [key]: value } : q
            )
        );
    };

    const updateAnswer = (questionIndex, answerIndex, value) => {
        setQuestion(
            question.map((q, i) =>
                i === questionIndex
                    ? {
                        ...q,
                        answers: q.answers.map((answer, j) =>
                            j === answerIndex ? value : answer
                        )
                    }
                    : q
            )
        );
    };

    const addAnswer = (questionIndex) => {
        setQuestion(
            question.map((q, i) =>
                i === questionIndex
                    ? {
                        ...q,
                        answers: [
                            ...q.answers,
                            `Option ${q.answers.length + 1}`
                        ]
                    }
                    : q
            )
        );
    };

    const deleteAnswer = (questionIndex, answerIndex) => {
        setQuestion(
            question.map((q, i) =>
                i === questionIndex
                    ? {
                        ...q,
                        answers: q.answers.filter(
                            (_, j) => j !== answerIndex
                        )
                    }
                    : q
            )
        );
    };

    const addQuestion = () => {
        setQuestion([
            ...question,
            {
                name: "Add a Question",
                type: "checkbox",
                options: ["checkbox", "radio", "text", "image"],
                answers: ["Option 1"],
                image: null,
                required: false
            }
        ]);
        setActiveIndex(question.length);
    };

    const moveQuestion = (index, direction) => {
        const target = index + direction;

        if (target < 0 || target >= question.length) return;

        const next = [...question];
        [next[index], next[target]] = [next[target], next[index]];
        setQuestion(next);
    };

    const toggleRequired = (index) => {
        setQuestion(
            question.map((q, i) =>
                i === index
                    ? { ...q, required: !q.required }
                    : q
            )
        );
    };

    const createFormFetch = async () => {
        try {
            console.log("Submit Form clicked");
            console.log("Form ID:", formId);

            if (!formId) {
                showToast("failed", "Form ID is missing. Please create a form first.");
                return;
            }

            const formResponse = await fetch(`${url}/update-form/${formId}`, {
                method: "PUT",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    title: desc.name,
                    description: desc.nameDesc
                })
            });

            const formData = await formResponse.json();
            console.log("Update form response:", formData);

            if (!formData.success) {
                showToast("failed", formData.message);
                return;
            }

            const questionsResponse = await fetch(`${url}/create-questions`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    TestId: formId,
                    typeOfQuestions: "mixed",
                    questions: question
                })
            });

            const questionsData = await questionsResponse.json();
            console.log("Save questions response:", questionsData);

            if (questionsData.success) {
                setSaveStatus("saved");
                showToast("success", "Form saved successfully");
            } else {
                showToast("failed", questionsData.message);
            }
        } catch (err) {
            console.log("Error saving form:", err);
            showToast("failed", "Unable to save form");
        }
    };

    const deleteQuestionFetch = async (questionId, index) => {
        if (!formId || !questionId) {
            setQuestion(question.filter((_, i) => i !== index));
            return;
        }

        try {
            const response = await fetch(
                `${url}/delete-question/${formId}/${questionId}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

            const data = await response.text();
            console.log(data);

            setQuestion(question.filter((_, i) => i !== index));
        } catch (err) {
            console.log("Error deleting question", err);
        }
    };

    const copyQuestionFetch = async (questionId) => {
        if (!formId || !questionId) {
            showToast("failed", "Submit the form before copying saved questions.");
            return;
        }

        try {
            const response = await fetch(
                `${url}/copy-question/${formId}/${questionId}`,
                {
                    method: "POST",
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (data.success) {
                setQuestion(data.questions);
            } else {
                showToast("failed", data.message);
            }
        } catch (err) {
            console.log("Error in copying the question", err);
        }
    };

    const imageFetch = async (selectedFile, index) => {
        if (!selectedFile) {
            showToast("failed", "Please select an image");
            return;
        }

        if (!desc.name.trim() || !desc.nameDesc.trim()) {
            showToast("failed", "Please enter the form title and description");
            return;
        }

        const formData = new FormData();
        formData.append("title", desc.name);
        formData.append("description", desc.nameDesc);
        formData.append("image", selectedFile);

        try {
            const response = await fetch(`${url}/upload-images`, {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                setQuestion(
                    question.map((q, i) =>
                        i === index
                            ? { ...q, image: data.image }
                            : q
                    )
                );
            } else {
                showToast("failed", data.message);
            }
        } catch (err) {
            console.log("Error in uploading the image", err);
        }
    };

    const extractPdf = async (selectedFile) => {
        if (!selectedFile) return;

        try {
            setPdfLoading(true);

            const formData = new FormData();
            formData.append("document", selectedFile);

            const response = await fetch(`${url}/generate-form`, {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                setDesc({
                    name: data.data.title,
                    nameDesc: data.data.description
                });

                const questions = data.data.questions.map((item) => ({
                    ...item,
                    options: ["checkbox", "radio", "text", "image"],
                    answers: item.answers || [],
                    required: item.required || false
                }));

                setQuestion(questions);
            } else {
                showToast("failed", data.message);
            }
        } catch (err) {
            console.log("Error extracting PDF", err);
        } finally {
            setPdfLoading(false);
        }
    };

    //Share button handle//

    const handleShare = () => {
        const shareUrl = `${window.location.origin}/answer/${formId}`

        window.open(shareUrl, "_blank")
    }

    const requiredCount = question.filter((q) => q.required).length;

    const statusText = {
        pending: "Unsaved changes",
        saving: "Saving...",
        saved: "All changes saved",
        error: "Autosave failed",
    }[saveStatus];

    return (
        <div className="min-h-screen bg-gray-50">
            <NavBar
                preview={preview}
                setPreview={setPreview}
                showProfile={showProfile}
                setShowProfile={setShowProfile}
            />

            {/* Toast */}
            <AnimatePresence>
                {toast.show && (
                    <motion.div
                        initial={{ opacity: 0, x: 80 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 80 }}
                        transition={{ type: "spring", stiffness: 260, damping: 22 }}
                        className={`fixed right-4 top-5 z-[100] flex w-[calc(100%-2rem)] max-w-sm items-center gap-3 rounded-xl px-5 py-4 text-white shadow-xl sm:right-5 ${
                            toast.type === "success" ? "bg-indigo-600" : "bg-gray-800"
                        }`}
                    >
                        <span className="text-xl">
                            {toast.type === "success" ? "✓" : "✕"}
                        </span>
                        <p className="font-medium">{toast.message}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {showProfile ? (
                <Profile />
            ) : preview ? (
                <div className="min-h-screen px-4 py-8">
                    <PreviewForm desc={desc} />
                </div>
            ) : (
                <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
                    {/* Header */}
                    <motion.div
                        variants={rise}
                        initial="hidden"
                        animate="visible"
                        custom={0}
                        className="mb-6"
                    >
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-600">
                            Form builder
                        </p>

                        <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
                            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">
                                Create your form
                            </h1>

                            <AnimatePresence mode="wait">
                                {statusText && (
                                    <motion.span
                                        key={saveStatus}
                                        initial={{ opacity: 0, y: -6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 6 }}
                                        className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-1.5 text-sm text-gray-600"
                                    >
                                        <span
                                            className={`h-2 w-2 rounded-full ${
                                                saveStatus === "saved"
                                                    ? "bg-indigo-600"
                                                    : saveStatus === "error"
                                                        ? "bg-gray-800"
                                                        : "animate-pulse bg-gray-400"
                                            }`}
                                        />
                                        {statusText}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>

                    {/* Actions */}
                    <motion.div
                        variants={rise}
                        initial="hidden"
                        animate="visible"
                        custom={1}
                        className="mb-8 flex flex-wrap gap-3"
                    >
                        <motion.button
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.96 }}
                            type="button"
                            onClick={handleShare}
                            disabled={!formId}
                            className={primaryBtn}
                        >
                            <FaShareAlt size={15} />
                            Share
                        </motion.button>

                        <motion.button
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.96 }}
                            type="button"
                            onClick={() => navigate(`/form-responses/${formId}`)}
                            className={outlineBtn}
                        >
                            <FaListUl size={15} />
                            Responses
                        </motion.button>

                        <motion.button
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.96 }}
                            type="button"
                            onClick={() => pdfInputRef.current?.click()}
                            disabled={pdfLoading}
                            className={outlineBtn}
                        >
                            <FaFilePdf size={15} />
                            {pdfLoading ? "Reading PDF..." : "Upload PDF"}
                        </motion.button>

                        <motion.button
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.96 }}
                            type="button"
                            disabled={!formId}
                            onClick={() => {
                                if (formId) {
                                    window.open(`${url}/download-form/${formId}`, "_blank")
                                }
                            }}
                            className={outlineBtn}
                        >
                            <FaDownload size={15} />
                            Download Form
                        </motion.button>
                    </motion.div>

                    <input
                        ref={pdfInputRef}
                        type="file"
                        accept=".pdf,application/pdf"
                        className="hidden"
                        onChange={(e) => {
                            const selectedFile = e.target.files?.[0];

                            if (selectedFile) {
                                extractPdf(selectedFile);
                            }

                            e.target.value = "";
                        }}
                    />

                    {/* Title card */}
                    <motion.div
                        variants={rise}
                        initial="hidden"
                        animate="visible"
                        custom={2}
                        className="mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                    >
                        <div className="h-2 bg-indigo-600" />

                        <div className="p-5 sm:p-7">
                            <input
                                type="text"
                                className="w-full border-b-2 border-transparent bg-transparent py-3 text-2xl font-bold text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-indigo-600 sm:text-3xl"
                                value={desc.name}
                                onChange={(e) =>
                                    setDesc({
                                        ...desc,
                                        name: e.target.value
                                    })
                                }
                                placeholder="Untitled Form"
                            />

                            <input
                                type="text"
                                className="mt-3 w-full border-b border-gray-200 bg-transparent py-3 text-gray-600 outline-none transition placeholder:text-gray-400 focus:border-indigo-600"
                                value={desc.nameDesc}
                                onChange={(e) =>
                                    setDesc({
                                        ...desc,
                                        nameDesc: e.target.value
                                    })
                                }
                                placeholder="Add a description for your form"
                            />

                            <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium">
                                <span className="rounded-full border border-indigo-600 px-3 py-1 text-indigo-600">
                                    {question.length} {question.length === 1 ? "question" : "questions"}
                                </span>
                                <span className="rounded-full border border-gray-200 px-3 py-1 text-gray-500">
                                    {requiredCount} required
                                </span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Questions */}
                    <div className="flex flex-col">
                        <AnimatePresence mode="popLayout">
                            {question.map((item, index) => (
                                <motion.div
                                    layout
                                    key={item._id || index}
                                    id={`question-row-${index}`}
                                    initial={{ opacity: 0, y: 24, scale: 0.98 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
                                    transition={{ duration: 0.3 }}
                                    onFocusCapture={() => setActiveIndex(index)}
                                    className="flex gap-3 pb-5 sm:gap-4"
                                >
                                    {/* Pipeline rail: badge + connector to the next question */}
                                    <div className="flex w-9 shrink-0 flex-col items-center">
                                        <motion.button
                                            type="button"
                                            whileHover={{ scale: 1.12 }}
                                            whileTap={{ scale: 0.92 }}
                                            animate={{ scale: activeIndex === index ? 1.1 : 1 }}
                                            onClick={() => {
                                                setActiveIndex(index);
                                                document
                                                    .getElementById(`question-row-${index}`)
                                                    ?.scrollIntoView({
                                                        behavior: "smooth",
                                                        block: "center"
                                                    });
                                            }}
                                            title={`Go to question ${index + 1}`}
                                            className={`z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-indigo-600 text-sm font-bold transition-colors ${
                                                activeIndex === index || index < activeIndex
                                                    ? "bg-indigo-600 text-white"
                                                    : "bg-white text-indigo-600"
                                            }`}
                                        >
                                            {index + 1}
                                        </motion.button>

                                        {index < question.length - 1 && (
                                            <div className="relative my-1 min-h-[1rem] w-0.5 flex-1 rounded-full bg-gray-200">
                                                <motion.div
                                                    initial={false}
                                                    animate={{
                                                        height: index < activeIndex ? "100%" : "0%"
                                                    }}
                                                    transition={{ duration: 0.45, ease: "easeInOut" }}
                                                    className="absolute left-0 top-0 w-full rounded-full bg-indigo-600"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div className="min-w-0 flex-1 rounded-2xl border border-gray-200 border-l-4 border-l-gray-200 bg-white p-4 shadow-sm transition-colors focus-within:border-l-indigo-600 focus-within:shadow-md sm:p-6">
                                    <div className="mb-5">
                                        <input
                                            type="text"
                                            className="w-full border-b border-gray-200 py-3 text-lg font-semibold text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-indigo-600"
                                            value={item.name}
                                            onChange={(e) =>
                                                updateQuestion(
                                                    index,
                                                    "name",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Add a question"
                                        />
                                    </div>

                                    {(item.type === "checkbox" ||
                                        item.type === "radio") && (
                                            <div className="mb-5 flex flex-col gap-3">
                                                {(item.answers || []).map(
                                                    (answer, answerIndex) => (
                                                        <motion.div
                                                            key={answerIndex}
                                                            initial={{ opacity: 0, x: -12 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            className="flex items-center gap-3"
                                                        >
                                                            <input
                                                                type={item.type}
                                                                name={`question-${index}`}
                                                                disabled
                                                                className="accent-indigo-600"
                                                            />

                                                            <input
                                                                type="text"
                                                                value={answer}
                                                                className="min-w-0 flex-1 border-b border-gray-200 py-2 outline-none transition focus:border-indigo-600"
                                                                onChange={(e) =>
                                                                    updateAnswer(
                                                                        index,
                                                                        answerIndex,
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder={`Option ${answerIndex + 1}`}
                                                            />

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    deleteAnswer(
                                                                        index,
                                                                        answerIndex
                                                                    )
                                                                }
                                                                className={iconBtn}
                                                                aria-label="Delete option"
                                                            >
                                                                <RxCross1 />
                                                            </button>
                                                        </motion.div>
                                                    )
                                                )}

                                                <motion.button
                                                    whileTap={{ scale: 0.95 }}
                                                    type="button"
                                                    className="flex w-fit items-center gap-2 rounded-lg border border-dashed border-indigo-600 px-4 py-2 text-sm font-medium text-indigo-600 transition hover:bg-gray-50"
                                                    onClick={() =>
                                                        addAnswer(index)
                                                    }
                                                >
                                                    <FaPlus size={11} />
                                                    Add option
                                                </motion.button>
                                            </div>
                                        )}

                                    {item.type === "text" && (
                                        <input
                                            type="text"
                                            disabled
                                            placeholder="Short answer text"
                                            className="mb-5 w-full border-b border-dashed border-gray-300 bg-transparent py-3 text-gray-400 outline-none"
                                        />
                                    )}

                                    {item.type === "image" && (
                                        <div className="mb-5">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="block w-full text-sm text-gray-600 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:font-medium file:text-white hover:file:opacity-90"
                                                onChange={(e) => {
                                                    const selectedFile =
                                                        e.target.files?.[0];

                                                    if (selectedFile) {
                                                        imageFetch(
                                                            selectedFile,
                                                            index
                                                        );
                                                    }

                                                    e.target.value = "";
                                                }}
                                            />

                                            {item.image?.filepath && (
                                                <img
                                                    src={`${url}/${item.image.filepath}`}
                                                    alt="Uploaded"
                                                    className="mt-4 max-h-72 w-auto rounded-xl border border-gray-200 object-contain"
                                                />
                                            )}
                                        </div>
                                    )}

                                    {/* Question footer */}
                                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-4">
                                        {/* Type chips with sliding pill */}
                                        <div className="flex flex-wrap gap-1 rounded-xl border border-gray-200 bg-gray-50 p-1">
                                            {(item.options || DEFAULT_OPTIONS).map((option) => (
                                                <button
                                                    key={option}
                                                    type="button"
                                                    onClick={() =>
                                                        updateQuestion(index, "type", option)
                                                    }
                                                    className={`relative z-10 rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition-colors ${
                                                        item.type === option
                                                            ? "text-white"
                                                            : "text-gray-600 hover:text-indigo-600"
                                                    }`}
                                                >
                                                    {item.type === option && (
                                                        <motion.span
                                                            layoutId={`typePill-${item._id || index}`}
                                                            className="absolute inset-0 -z-10 rounded-lg bg-indigo-600"
                                                            transition={{
                                                                type: "spring",
                                                                stiffness: 420,
                                                                damping: 32
                                                            }}
                                                        />
                                                    )}
                                                    {option}
                                                </button>
                                            ))}
                                        </div>

                                        <div className="flex items-center gap-1 sm:gap-2">
                                            {/* Required switch */}
                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={!!item.required}
                                                onClick={() => toggleRequired(index)}
                                                title={item.required ? "Required" : "Optional"}
                                                className="mr-2 flex items-center gap-2 text-sm text-gray-600"
                                            >
                                                Required
                                                <span
                                                    className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                                                        item.required
                                                            ? "justify-end bg-indigo-600"
                                                            : "justify-start bg-gray-300"
                                                    }`}
                                                >
                                                    <motion.span
                                                        layout
                                                        transition={{
                                                            type: "spring",
                                                            stiffness: 500,
                                                            damping: 30
                                                        }}
                                                        className="h-5 w-5 rounded-full bg-white shadow"
                                                    />
                                                </span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => moveQuestion(index, -1)}
                                                disabled={index === 0}
                                                title="Move up"
                                                aria-label="Move question up"
                                                className={iconBtn}
                                            >
                                                <FaChevronUp />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => moveQuestion(index, 1)}
                                                disabled={index === question.length - 1}
                                                title="Move down"
                                                aria-label="Move question down"
                                                className={iconBtn}
                                            >
                                                <FaChevronDown />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    copyQuestionFetch(
                                                        item._id
                                                    )
                                                }
                                                title="Copy question"
                                                className={iconBtn}
                                            >
                                                <MdContentCopy className="text-xl" />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    deleteQuestionFetch(
                                                        item._id,
                                                        index
                                                    )
                                                }
                                                title="Delete question"
                                                className={iconBtn}
                                            >
                                                <MdDelete className="text-xl" />
                                            </button>
                                        </div>
                                    </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {question.length === 0 && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.97 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="rounded-2xl border-2 border-dashed border-indigo-600 bg-white px-4 py-12 text-center"
                            >
                                <p className="text-lg font-semibold text-gray-800">
                                    No questions yet
                                </p>
                                <p className="mt-1 text-sm text-gray-500">
                                    Add your first question or upload a PDF to generate them.
                                </p>
                            </motion.div>
                        )}
                    </div>

                    {/* Bottom actions */}
                    <div className="mt-8 flex flex-wrap justify-center gap-4">
                        <motion.button
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.96 }}
                            type="button"
                            className={outlineBtn}
                            onClick={addQuestion}
                        >
                            <FaPlus size={13} />
                            Add Question
                        </motion.button>

                        <motion.button
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.96 }}
                            type="button"
                            className={`${primaryBtn} px-8`}
                            onClick={createFormFetch}
                        >
                            Submit Form
                        </motion.button>
                    </div>

                    <p className="mt-8 text-center text-sm text-gray-500">
                        Changes are saved automatically a few seconds after you stop typing.
                    </p>
                </div>
            )}
        </div>
    );
}