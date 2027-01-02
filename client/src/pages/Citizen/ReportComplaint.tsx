import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createComplaint } from "../../services/citizenService";
import { getActiveDepartments } from "../../services/adminService";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const ReportComplaint = () => {

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [longitude, setLongitude] = useState("");
    const [latitude, setLatitude] = useState("");
    const [locationStatus, setLocationStatus] = useState("");
    const navigate = useNavigate();

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const [images, setImages] = useState<File[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);

    const [departments, setDepartments] = useState<
        { _id: string; name: string; category: string }[]
    >([]);

    const [loadingCategories, setLoadingCategories] = useState(true);

    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const token = localStorage.getItem("civoraToken");

                if (!token) {
                    setError("Session expired. Please log in again.");
                    return;
                }

                const data = await getActiveDepartments(token);
                setDepartments(data);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to fetch complaint categories."
                );
            } finally {
                setLoadingCategories(false);
            }
        };

        fetchDepartments();
    }, []);

    const availableCategories = Array.from(
        new Set(
            departments
                .map((department) => department.category?.trim())
                .filter((category): category is string => Boolean(category))
        )
    );

    // Function to detect user's location
    const detectLocation = () => {
        if (!navigator.geolocation) {
            setLocationStatus("Location detection is not supported by your browser.");
            return;
        }

        setLocationStatus("Detecting your location...");

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLatitude(position.coords.latitude.toString());
                setLongitude(position.coords.longitude.toString());
                setLocationStatus("Location detected successfully!");
            },
            () => {
                setLocationStatus("Unable to detect location. You can continue without it.");
            }
        );
    };

    // Function to handle form submission
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");

        const token = localStorage.getItem("civoraToken");

        if (!token) {
            setError("Session expired. Please log in again.");
            return;
        }

        setSubmitting(true);

        try {
            const complaintData = {
                title,
                description,
                category,
                ...(longitude && latitude
                    ? {
                        longitude,
                        latitude,
                    }
                    : {}),
                images,
            };

            await createComplaint(complaintData, token);

            alert("Complaint submitted successfully!");

            navigate("/citizen/dashboard");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to submit complaint."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Function to handle image selection
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = Array.from(e.target.files || []);

        if (images.length + selectedFiles.length > 5) {
            setError("You can upload a maximum of 5 images.");
            return;
        }

        const validFiles = selectedFiles.filter((file) => {
            if (!file.type.startsWith("image/")) {
                setError("Only image files are allowed.");
                return false;
            }

            if (file.size > 5 * 1024 * 1024) {
                setError("Each image must be less than 5 MB.");
                return false;
            }

            return true;
        });

        setImages((prev) => [...prev, ...validFiles]);

        setImagePreviews((prev) => [
            ...prev,
            ...validFiles.map((file) => URL.createObjectURL(file)),
        ]);

        e.target.value = "";
    };

    return (
        <div className="min-h-screen bg-[#F8FAF7] p-6">
            <div className="mx-auto max-w-3xl">

                <Link
                    to="/citizen/dashboard"
                    className="mb-5 inline-flex items-center gap-2 rounded-lg border border-emerald-100 bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                >
                    <ArrowLeft size={16} />
                    Back to Dashboard
                </Link>

                <div className="mb-8">

                    <h1 className="mt-2 text-3xl font-bold text-slate-900">
                        Report a Complaint
                    </h1>

                    <p className="mt-2 text-slate-500">
                        Help improve your community by reporting a civic issue.
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Complaint Title */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Complaint Title
                            </label>

                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. Damaged road near market"
                                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Description
                            </label>

                            <textarea
                                rows={4}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Describe the issue in detail..."
                                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            />
                        </div>

                        {/* Category */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Category
                            </label>

                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                disabled={loadingCategories || availableCategories.length === 0}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            >
                                <option value="" disabled>
                                    {loadingCategories
                                        ? "Loading categories..."
                                        : availableCategories.length === 0
                                            ? "No categories available"
                                            : "Select a category"}
                                </option>

                                {availableCategories.map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Optional Location */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Location <span className="font-normal text-slate-400">(Optional)</span>
                            </label>

                            <button
                                type="button"
                                onClick={detectLocation}
                                className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-medium text-emerald-700 transition hover:bg-emerald-100"
                            >
                                📍 Use My Current Location
                            </button>

                            {locationStatus && (
                                <p className="mt-2 text-sm text-slate-500">
                                    {locationStatus}
                                </p>
                            )}
                        </div>

                        {/* Image Upload */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Upload Photo <span className="font-normal text-slate-400">(Optional)</span>
                            </label>

                            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-8 transition hover:border-emerald-400 hover:bg-emerald-50">
                                <span className="text-3xl">📷</span>

                                <span className="mt-3 text-sm font-medium text-slate-700">
                                    Click to upload a photo
                                </span>

                                <span className="mt-1 text-xs text-slate-400">
                                    JPG, PNG or WEBP · Maximum 5 MB
                                </span>

                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="hidden"
                                />
                            </label>

                            {imagePreviews.length > 0 && (
                                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                                    {imagePreviews.map((preview, index) => (
                                        <div key={preview} className="relative">
                                            <img
                                                src={preview}
                                                alt={`Complaint preview ${index + 1}`}
                                                className="h-36 w-full rounded-xl object-cover"
                                            />

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    URL.revokeObjectURL(imagePreviews[index]);

                                                    setImages((prev) =>
                                                        prev.filter((_, i) => i !== index)
                                                    );

                                                    setImagePreviews((prev) =>
                                                        prev.filter((_, i) => i !== index)
                                                    );
                                                }}
                                                className="absolute right-2 top-2 rounded-full bg-white px-2 py-1 text-sm font-bold text-red-600 shadow hover:bg-red-50"
                                                aria-label={`Remove image ${index + 1}`}
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Submit Button */}
                        {error && (
                            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? "Submitting..." : "Submit Complaint"}
                        </button>

                    </form>
                </div>

            </div>
        </div>
    );
};

export default ReportComplaint;