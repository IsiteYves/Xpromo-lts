"use client"

import { useEffect, useRef, useState } from "react"
import { X } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Loader2 } from "lucide-react"
import { uploadCompetitorQuote } from "@/lib/project-utils"

type ChallengeQuoteEventDetail = {
    file: File | null
    name: string | null
    origin: "sticky" | "sidebar"
}

export function ChallengeQuoteSticky() {
    const [isVisible, setIsVisible] = useState(false)
    const [isDismissed, setIsDismissed] = useState(false)
    const [isDragActive, setIsDragActive] = useState(false)
    const [uploadedFileName, setUploadedFileName] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement | null>(null)

    const [isCardOpen, setIsCardOpen] = useState(false)
    const [currentStep, setCurrentStep] = useState(1)
    const [uploadedFile, setUploadedFile] = useState<File | null>(null)
    const [uploadedFileUrl, setUploadedFileUrl] = useState<string | null>(null)
    const [contactFormData, setContactFormData] = useState({
        name: "",
        company: "",
        phone: "",
        email: "",
    })
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [formError, setFormError] = useState<string | null>(null)
    const [formSuccess, setFormSuccess] = useState(false)

    const emitChallengeQuoteEvent = (file: File | null) => {
        window.dispatchEvent(
            new CustomEvent<ChallengeQuoteEventDetail>("challenge-quote:file-selected", {
                detail: {
                    file,
                    name: file ? file.name : null,
                    origin: "sticky",
                },
            }),
        )
    }

    const openQuoteSidebar = () => {
        window.dispatchEvent(new Event("challenge-quote:open"))
    }

    useEffect(() => {
        if (isDismissed) return
        const handleScroll = () => {
            if (window.scrollY >= 450) {
                setIsVisible(true)
            } else {
                setIsVisible(false)
            }
        }
        handleScroll()
        window.addEventListener("scroll", handleScroll)
        return () => window.removeEventListener("scroll", handleScroll)
    }, [isDismissed])

    useEffect(() => {
        if (isDismissed) {
            setIsVisible(false)
        }
    }, [isDismissed])

    useEffect(() => {
        const handleFileSelected = (event: Event) => {
            const detail = (event as CustomEvent<ChallengeQuoteEventDetail>).detail
            if (!detail || detail.origin === "sticky") {
                return
            }
            if (detail.file) {
                setUploadedFileName(detail.name || detail.file.name)
            } else {
                setUploadedFileName(null)
            }
            setIsDragActive(false)
        }
        window.addEventListener("challenge-quote:file-selected", handleFileSelected as EventListener)
        return () => window.removeEventListener("challenge-quote:file-selected", handleFileSelected as EventListener)
    }, [])

    if (!isVisible || isDismissed) {
        return null
    }

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault()
        setIsDragActive(false)
        const file = event.dataTransfer.files?.[0]
        if (file) {
            setUploadedFileName(file.name)
            setUploadedFile(file)
            emitChallengeQuoteEvent(file)
        }
    }

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault()
        setIsDragActive(true)
    }

    const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault()
        setIsDragActive(false)
    }

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            setUploadedFileName(file.name)
            setUploadedFile(file)
            emitChallengeQuoteEvent(file)
            if (fileInputRef.current) {
                fileInputRef.current.value = ""
            }
        }
    }

    const handleClickDropzone = () => {
        fileInputRef.current?.click()
    }

    const handleReviewClick = async () => {
        if (!uploadedFile) {
            setFormError("Please upload a competitor quote first")
            return
        }
        setFormError(null)
        try {
            const url = await uploadCompetitorQuote(uploadedFile)
            setUploadedFileUrl(url)
            setCurrentStep(2)
        } catch (error: any) {
            setFormError(error.message || "Failed to upload file")
        }
    }

    const handleContactSubmit = async () => {
        setFormError(null)
        setFormSuccess(false)
        // Validate
        if (!contactFormData.name || !contactFormData.email) {
            setFormError("Name and Email are required")
            return
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(contactFormData.email)) {
            setFormError("Please enter a valid email address")
            return
        }
        try {
            setIsSubmitting(true)
            // Send email
            const emailData = {
                products: [
                    {
                        name: "Competitor Quote Challenge",
                        quantity: 1,
                        specialInstruction: `Uploaded file: ${uploadedFileName}`,
                        price: "10% discount requested"
                    }
                ],
                totalAmount: "N/A",
                targetDate: null,
                noDeadline: true,
                projectDescription: "Competitor quote uploaded for discount",
                hasLogo: !!uploadedFileUrl,
                name: contactFormData.name,
                company: contactFormData.company,
                phone: contactFormData.phone,
                email: contactFormData.email,
                submissionDate: new Date(),
                formType: 'challenge-quote' as const
            }
            const emailResponse = await fetch('/api/send-email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(emailData),
            })
            const emailResult = await emailResponse.json()
            if (!emailResponse.ok || !emailResult.success) {
                throw new Error(emailResult.error || emailResult.details || 'Failed to send email notification')
            }
            setFormSuccess(true)
            setTimeout(() => {
                window.location.href = "/thankyou"
            }, 2000)
        } catch (error: any) {
            setFormError(error.message || 'Failed to submit')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="fixed top-1/2 z-40 hidden w-60 -translate-y-1/2 flex-col items-start gap-3 bg-transparent md:flex lg:w-72">
            <div className="rounded-tr-full rounded-br-full rounded-tl-none rounded-bl-none bg-[#bad2ff] px-4 py-2 text-left text-sm font-semibold uppercase tracking-[0.12em] text-[#001F54] shadow-lg cursor-pointer" onClick={() => setIsCardOpen(!isCardOpen)}>
                Challenge us!
            </div>
            <div className={`w-full rounded-tr-3xl rounded-br-3xl rounded-tl-none rounded-bl-none bg-[#bad2ff] p-5 shadow-2xl transition-all duration-500 ease-in-out ${isCardOpen ? 'opacity-100 max-h-[30rem] overflow-visible' : 'opacity-0 max-h-0 overflow-hidden'}`}>
                {formError && (
                    <Alert className="mb-4" variant="destructive">
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{formError}</AlertDescription>
                    </Alert>
                )}
                {formSuccess && (
                    <Alert className="mb-4 bg-green-50 border-green-200">
                        <div className="flex items-center text-green-800">
                            <svg xmlns="http://www.w3.org/xlink" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <AlertTitle>Success!</AlertTitle>
                        </div>
                        <AlertDescription className="text-green-700 mt-1">
                            Your competitor quote has been submitted. Our team will review it and get back to you soon.
                        </AlertDescription>
                    </Alert>
                )}
                {currentStep === 1 ? (
                    <>
                        <p className="mb-4 text-sm font-semibold text-[#001F54]">Drop a competitor quote to get 10% off!</p>
                        <div
                            onDrop={handleDrop}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onClick={handleClickDropzone}
                            className={`flex h-32 cursor-pointer flex-col items-center justify-center rounded-3xl border-4 border-dashed text-center font-semibold uppercase transition ${isDragActive ? "border-[#001F54] bg-white/70 text-[#001F54]" : "border-black/40 bg-[#BFD4FF] text-[#001F54]"
                                }`}
                        >
                            <span className="text-xs tracking-[0.3em]">
                                {uploadedFileName ? "Received" : "Drop here"}
                            </span>
                            {uploadedFileName && (
                                <span className="mt-2 text-[10px] normal-case">{uploadedFileName}</span>
                            )}
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            onChange={handleFileChange}
                            className="hidden"
                            accept=".pdf,image/*"
                        />
                        <button
                            type="button"
                            onClick={handleReviewClick}
                            className="mt-4 w-full rounded-full border-2 border-[#001F54] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#001F54] transition hover:bg-[#001F54] hover:text-white"
                        >
                            Submit
                        </button>
                    </>
                ) : (
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-[#001F54]">Contact Details</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col">
                                <label className="text-[#001F54] font-bold" htmlFor="name">Name *</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={contactFormData.name}
                                    onChange={(e) => setContactFormData(prev => ({ ...prev, name: e.target.value }))}
                                    className="px-2 border-gray-300 rounded-full py-1 shadow-sm focus:ring-newprimary focus:border-newprimary"
                                    required
                                />
                            </div>
                            <div className="flex flex-col">
                                <label className="text-[#001F54] font-bold" htmlFor="company">Company</label>
                                <input
                                    type="text"
                                    id="company"
                                    name="company"
                                    value={contactFormData.company}
                                    onChange={(e) => setContactFormData(prev => ({ ...prev, company: e.target.value }))}
                                    className="px-2 border-gray-300 rounded-full py-1 shadow-sm focus:ring-newprimary focus:border-newprimary"
                                />
                            </div>
                            <div className="flex flex-col">
                                <label className="text-[#001F54] font-bold" htmlFor="phone">Phone Number *</label>
                                <input
                                    type="text"
                                    id="phone"
                                    name="phone"
                                    value={contactFormData.phone}
                                    onChange={(e) => setContactFormData(prev => ({ ...prev, phone: e.target.value }))}
                                    className="px-2 border-gray-300 rounded-full py-1 shadow-sm focus:ring-newprimary focus:border-newprimary"
                                />
                            </div>
                            <div className="flex flex-col">
                                <label className="text-[#001F54] font-bold" htmlFor="email">Business Email *</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={contactFormData.email}
                                    onChange={(e) => setContactFormData(prev => ({ ...prev, email: e.target.value }))}
                                    className="px-2 border-gray-300 rounded-full py-1 shadow-sm focus:ring-newprimary focus:border-newprimary"
                                    required
                                />
                            </div>
                        </div>
                        <div className="text-center">
                            <button
                                type="button"
                                onClick={handleContactSubmit}
                                disabled={isSubmitting}
                                className="text-sm text-[#001F54] border-2 border-[#001F54] hover:text-white font-bold hover:bg-[#001F54] px-10 py-2 rounded-full uppercase"
                            >
                                {isSubmitting ? (
                                    <span className="flex items-center justify-center">
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Submitting...
                                    </span>
                                ) : (
                                    "Submit"
                                )}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

