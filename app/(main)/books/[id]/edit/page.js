'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import toast from 'react-hot-toast';

export default function EditBookPage({ params }) {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});
    const [bookId, setBookId] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        author: '',
        description: '',
        condition: 'Good',
        category: '',
        listingType: 'Exchange',
        price: '',
        exchangePreference: '',
        isbn: '',
        publishYear: '',
        language: 'English',
        pages: '',
        image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop',
        location: {
            address: '',
            city: '',
            state: ''
        }
    });

    // Unwrap params
    useEffect(() => {
        params.then(resolvedParams => {
            setBookId(resolvedParams.id);
        });
    }, [params]);

    // Redirect if not logged in
    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    // Fetch book data
    useEffect(() => {
        if (!bookId || status !== 'authenticated') return;

        const fetchBook = async () => {
            try {
                const res = await fetch(`/api/books/${bookId}`);
                const data = await res.json();

                if (data.success) {
                    const { book } = data;

                    // Check if user is the owner
                    if (session?.user?.id !== book.owner._id.toString()) {
                        toast.error('You do not have permission to edit this book');
                        router.push(`/profile/${session?.user?.id}`);  // ✅ Correct
                        return;
                    }

                    // Populate form with existing data
                    setFormData({
                        title: book.title || '',
                        author: book.author || '',
                        description: book.description || '',
                        condition: book.condition || 'Good',
                        category: book.category || '',
                        listingType: book.listingType || 'Exchange',
                        price: book.price || '',
                        exchangePreference: book.exchangePreference || '',
                        isbn: book.isbn || '',
                        publishYear: book.publishYear || '',
                        language: book.language || 'English',
                        pages: book.pages || '',
                        image: book.image || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop',
                        location: {
                            address: book.location?.address || '',
                            city: book.location?.city || '',
                            state: book.location?.state || ''
                        }
                    });

                    setLoading(false);
                } else {
                    toast.error(data.error || 'Failed to fetch book');
                    router.push(`/profile/${session?.user?.id}`);  // ✅ Correct
                }
            } catch (err) {
                console.error('Error fetching book:', err);
                toast.error('Failed to load book details');
                router.push(`/profile/${session?.user?.id}`);  // ✅ Correct
            }
        };

        fetchBook();
    }, [bookId, session, status, router]);


    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleLocationChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            location: { ...prev.location, [name]: value }
        }));
        // Clear error
        if (errors[`location.${name}`]) {
            setErrors(prev => ({ ...prev, [`location.${name}`]: '' }));
        }
    };

    const validateStep = (currentStep) => {
        const newErrors = {};

        if (currentStep === 1) {
            if (!formData.title.trim()) {
                newErrors.title = 'Title is required';
            }
            if (!formData.author.trim()) {
                newErrors.author = 'Author name is required';
            }
            if (!formData.description.trim()) {
                newErrors.description = 'Description is required';
            } else if (formData.description.length < 10) {
                newErrors.description = 'Description must be at least 10 characters';
            }
            if (!formData.category) {
                newErrors.category = 'Please select a category';
            }
        }

        if (currentStep === 2) {
            if (formData.listingType === 'Sell') {
                if (!formData.price) {
                    newErrors.price = 'Price is required for selling';
                } else if (parseFloat(formData.price) <= 0) {
                    newErrors.price = 'Price must be greater than 0';
                }
            }
        }

        if (currentStep === 3) {
            if (!formData.location.city.trim()) {
                newErrors['location.city'] = 'City is required';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateStep(3)) return;

        setSubmitting(true);
        setErrors({});

        try {
            const payload = {
                title: formData.title.trim(),
                author: formData.author.trim(),
                description: formData.description.trim(),
                condition: formData.condition,
                category: formData.category,
                listingType: formData.listingType,
                price: formData.listingType === 'Sell' ? parseFloat(formData.price) : undefined,
                exchangePreference: formData.listingType === 'Exchange' ? formData.exchangePreference : undefined,
                isbn: formData.isbn || undefined,
                publishYear: formData.publishYear || undefined,
                language: formData.language,
                pages: formData.pages ? parseInt(formData.pages) : undefined,
                image: formData.image,
                location: {
                    city: formData.location.city.trim(),
                    address: formData.location.address.trim() || undefined,
                    state: formData.location.state.trim() || undefined,
                }
            };

            const res = await fetch(`/api/books/${bookId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success('Book updated successfully!');
                 router.push(`/profile/${session?.user?.id}`);  
                router.refresh();
            } else {
                setErrors({ submit: data.error || 'Failed to update listing' });
                toast.error(data.error || 'Failed to update listing');
            }
        } catch (err) {
            console.error('Submit error:', err);
            setErrors({ submit: 'Something went wrong. Please try again.' });
            toast.error('Something went wrong. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const nextStep = () => {
        if (validateStep(step)) {
            setStep(step + 1);
            setErrors({});
        }
    };

    const prevStep = () => {
        setErrors({});
        if (step > 1) setStep(step - 1);
    };

    if (status === 'loading' || loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-700 font-medium">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-5xl font-bold text-gray-900 mb-3">
                            Edit Your Book
                        </h1>
                        <p className="text-gray-600 text-lg">Update your book listing details</p>
                    </div>

                    {/* Progress Steps */}
                    <div className="mb-8">
                        <div className="flex items-center justify-center">
                            {[1, 2, 3].map((num) => (
                                <div key={num} className="flex items-center">
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all ${step >= num
                                            ? 'bg-blue-600 text-white shadow-lg'
                                            : 'bg-gray-200 text-gray-500'
                                        }`}>
                                        {num}
                                    </div>
                                    {num < 3 && (
                                        <div className={`w-24 h-1 transition-all ${step > num ? 'bg-blue-600' : 'bg-gray-200'
                                            }`}></div>
                                    )}
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-between mt-3 px-8">
                            <span className={`text-sm font-semibold ${step >= 1 ? 'text-blue-600' : 'text-gray-500'}`}>
                                Book Details
                            </span>
                            <span className={`text-sm font-semibold ${step >= 2 ? 'text-blue-600' : 'text-gray-500'}`}>
                                Listing Info
                            </span>
                            <span className={`text-sm font-semibold ${step >= 3 ? 'text-blue-600' : 'text-gray-500'}`}>
                                Location
                            </span>
                        </div>
                    </div>

                    {/* Form Card */}
                    <Card className="p-8 shadow-xl bg-white">
                        <form onSubmit={handleSubmit}>
                            {/* Submit Error */}
                            {errors.submit && (
                                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-600 rounded-r-lg">
                                    <div className="flex items-center gap-3">
                                        <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                        </svg>
                                        <p className="text-red-800 font-medium">{errors.submit}</p>
                                    </div>
                                </div>
                            )}

                            {/* Step 1: Book Details */}
                            {step === 1 && (
                                <div className="space-y-5">
                                    <h2 className="text-2xl font-bold mb-6 text-gray-900 flex items-center gap-2">
                                        <span className="text-3xl">📚</span> Book Details
                                    </h2>

                                    <Input
                                        label="Book Title"
                                        name="title"
                                        type="text"
                                        value={formData.title}
                                        onChange={handleChange}
                                        placeholder="e.g., The Alchemist"
                                        required={true}
                                        error={errors.title}
                                    />

                                    <Input
                                        label="Author Name"
                                        name="author"
                                        type="text"
                                        value={formData.author}
                                        onChange={handleChange}
                                        placeholder="e.g., Paulo Coelho"
                                        required={true}
                                        error={errors.author}
                                    />

                                    <div className="mb-4">
                                        <label className="block mb-2 font-semibold text-gray-900">
                                            Description <span className="text-red-600">*</span>
                                        </label>
                                        <textarea
                                            name="description"
                                            value={formData.description}
                                            onChange={handleChange}
                                            placeholder="Tell readers about this book... (minimum 10 characters)"
                                            required
                                            rows="4"
                                            className={`w-full p-4 border-2 rounded-lg focus:ring-2 focus:outline-none transition-all ${errors.description
                                                    ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                                    : 'border-gray-300 text-gray-500 focus:border-blue-600 focus:ring-blue-100'
                                                }`}
                                        />
                                        <div className="flex items-center justify-between mt-1">
                                            <p className="text-sm text-gray-600">
                                                {formData.description.length} characters
                                            </p>
                                        </div>
                                        {errors.description && (
                                            <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                                </svg>
                                                {errors.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="mb-4">
                                            <label className="block mb-2 font-semibold text-gray-900">
                                                Category <span className="text-red-600">*</span>
                                            </label>
                                            <select
                                                name="category"
                                                value={formData.category}
                                                onChange={handleChange}
                                                required
                                                className={`w-full p-3 border-2 rounded-lg focus:ring-2 focus:outline-none transition-all bg-white ${errors.category
                                                        ? 'border-red-500 focus:border-red-500 focus:ring-red-100'
                                                        : 'border-gray-300 text-gray-500 focus:border-blue-600 focus:ring-blue-100'
                                                    }`}
                                            >
                                                <option value="">Select Category</option>
                                                <option value="Fiction">Fiction</option>
                                                <option value="Non-Fiction">Non-Fiction</option>
                                                <option value="Science">Science</option>
                                                <option value="Technology">Technology</option>
                                                <option value="Biography">Biography</option>
                                                <option value="Self-Help">Self-Help</option>
                                                <option value="Business">Business</option>
                                                <option value="Finance">Finance</option>
                                                <option value="History">History</option>
                                                <option value="Philosophy">Philosophy</option>
                                            </select>
                                            {errors.category && (
                                                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                                    </svg>
                                                    {errors.category}
                                                </p>
                                            )}
                                        </div>

                                        <div className="mb-4">
                                            <label className="block mb-2 font-semibold text-gray-900">Language</label>
                                            <select
                                                name="language"
                                                value={formData.language}
                                                onChange={handleChange}
                                                className="w-full p-3 border-2 border-gray-300 text-gray-500 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all bg-white"
                                            >
                                                <option value="English">English</option>
                                                <option value="Hindi">Hindi</option>
                                                <option value="Spanish">Spanish</option>
                                                <option value="French">French</option>
                                                <option value="German">German</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4">
                                        <Input
                                            label="ISBN (Optional)"
                                            name="isbn"
                                            type="text"
                                            value={formData.isbn}
                                            onChange={handleChange}
                                            placeholder="978-3-16-148410-0"
                                        />

                                        <Input
                                            label="Publish Year (Optional)"
                                            name="publishYear"
                                            type="number"
                                            value={formData.publishYear}
                                            onChange={handleChange}
                                            placeholder="2024"
                                        />
                                    </div>

                                    <Input
                                        label="Number of Pages (Optional)"
                                        name="pages"
                                        type="number"
                                        value={formData.pages}
                                        onChange={handleChange}
                                        placeholder="250"
                                    />
                                </div>
                            )}

                            {/* Step 2: Listing Information */}
                            {step === 2 && (
                                <div className="space-y-5">
                                    <h2 className="text-2xl font-bold mb-6 text-gray-900 flex items-center gap-2">
                                        <span className="text-3xl">💰</span> Listing Information
                                    </h2>

                                    <div>
                                        <label className="block mb-3 font-semibold text-gray-900">Book Condition</label>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                            {['New', 'Like New', 'Good', 'Fair'].map((condition) => (
                                                <button
                                                    key={condition}
                                                    type="button"
                                                    onClick={() => setFormData(prev => ({ ...prev, condition }))}
                                                    className={`p-4 rounded-lg border-2 text-center font-semibold transition-all ${formData.condition === condition
                                                            ? 'border-blue-600 bg-blue-600 text-white shadow-lg'
                                                            : 'border-gray-300 text-gray-500 bg-white text-gray-700 hover:border-blue-400 hover:bg-blue-50'
                                                        }`}
                                                >
                                                    {condition}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block mb-3 font-semibold text-gray-900">Listing Type</label>
                                        <div className="grid md:grid-cols-3 gap-3">
                                            {[
                                                { value: 'Exchange', icon: '🔄', desc: 'Swap with another book' },
                                                { value: 'Sell', icon: '💵', desc: 'Sell for money' },
                                                { value: 'Donate', icon: '🎁', desc: 'Give it for free' }
                                            ].map((type) => (
                                                <button
                                                    key={type.value}
                                                    type="button"
                                                    onClick={() => setFormData(prev => ({
                                                        ...prev,
                                                        listingType: type.value,
                                                        price: type.value === 'Sell' ? prev.price : '',
                                                        exchangePreference: type.value === 'Exchange' ? prev.exchangePreference : ''
                                                    }))}
                                                    className={`p-5 rounded-lg border-2 text-center transition-all ${formData.listingType === type.value
                                                            ? 'border-blue-600 bg-blue-50 shadow-lg'
                                                            : 'border-gray-300 text-gray-500 bg-white hover:border-gray-400 hover:bg-gray-50'
                                                        }`}
                                                >
                                                    <div className="text-4xl mb-2">{type.icon}</div>
                                                    <div className="font-bold text-gray-900 text-lg">{type.value}</div>
                                                    <div className="text-sm text-gray-600 mt-1">{type.desc}</div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {formData.listingType === 'Sell' && (
                                        <Input
                                            label="Price (₹)"
                                            name="price"
                                            type="number"
                                            value={formData.price}
                                            onChange={handleChange}
                                            placeholder="299"
                                            required={true}
                                            error={errors.price}
                                        />
                                    )}

                                    {formData.listingType === 'Exchange' && (
                                        <div className="mb-4">
                                            <label className="block mb-2 font-semibold text-gray-900">
                                                What are you looking for?
                                            </label>
                                            <textarea
                                                name="exchangePreference"
                                                value={formData.exchangePreference}
                                                onChange={handleChange}
                                                placeholder="e.g., Philosophy books, Self-help books, or any good fiction"
                                                rows="3"
                                                className="w-full p-4 border-2 border-gray-300 text-gray-500 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
                                            />
                                        </div>
                                    )}

                                    <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-5">
                                        <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                                            <span className="text-xl">📸</span> Book Cover Image
                                        </h3>
                                        <p className="text-sm text-blue-800 mb-3">
                                            Current book cover preview
                                        </p>
                                        <div className="bg-white rounded-lg p-3">
                                            <img
                                                src={formData.image}
                                                alt="Book cover"
                                                className="w-32 h-48 object-cover rounded-lg mx-auto shadow-md"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 3: Location */}
                            {step === 3 && (
                                <div className="space-y-5">
                                    <h2 className="text-2xl font-bold mb-6 text-gray-900 flex items-center gap-2">
                                        <span className="text-3xl">📍</span> Location Details
                                    </h2>

                                    <Input
                                        label="City"
                                        name="city"
                                        type="text"
                                        value={formData.location.city}
                                        onChange={handleLocationChange}
                                        placeholder="e.g., Mumbai"
                                        required={true}
                                        error={errors['location.city']}
                                    />

                                    <Input
                                        label="State (Optional)"
                                        name="state"
                                        type="text"
                                        value={formData.location.state}
                                        onChange={handleLocationChange}
                                        placeholder="e.g., Maharashtra"
                                    />

                                    <div className="mb-4">
                                        <label className="block mb-2 font-semibold text-gray-900">
                                            Full Address (Optional)
                                        </label>
                                        <textarea
                                            name="address"
                                            value={formData.location.address}
                                            onChange={handleLocationChange}
                                            placeholder="Enter your area/locality (not shared publicly)"
                                            rows="3"
                                            className="w-full p-4 border-2 border-gray-300 text-gray-500 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
                                        />
                                    </div>

                                    <div className="bg-amber-50 border-2 border-amber-300 rounded-lg p-5">
                                        <div className="flex items-start gap-3">
                                            <svg className="w-7 h-7 text-amber-700 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                            </svg>
                                            <div>
                                                <h4 className="font-bold text-amber-900 mb-1 text-lg">Privacy Notice</h4>
                                                <p className="text-sm text-amber-800 leading-relaxed">
                                                    Only your city and approximate area will be visible to other users.
                                                    Your exact address remains private until you choose to share it.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Preview */}
                                    <div className="mt-8 p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200">
                                        <h3 className="font-bold text-xl mb-4 text-gray-900 flex items-center gap-2">
                                            <span>📋</span> Updated Listing Preview
                                        </h3>
                                        <div className="grid md:grid-cols-2 gap-3 text-sm">
                                            <div className="flex items-center">
                                                <span className="text-gray-700 font-medium w-24">Title:</span>
                                                <span className="font-bold text-gray-900">{formData.title || 'Not set'}</span>
                                            </div>
                                            <div className="flex items-center">
                                                <span className="text-gray-700 font-medium w-24">Author:</span>
                                                <span className="font-bold text-gray-900">{formData.author || 'Not set'}</span>
                                            </div>
                                            <div className="flex items-center">
                                                <span className="text-gray-700 font-medium w-24">Category:</span>
                                                <span className="font-bold text-gray-900">{formData.category || 'Not set'}</span>
                                            </div>
                                            <div className="flex items-center">
                                                <span className="text-gray-700 font-medium w-24">Condition:</span>
                                                <Badge variant="default" className="ml-0">{formData.condition}</Badge>
                                            </div>
                                            <div className="flex items-center">
                                                <span className="text-gray-700 font-medium w-24">Type:</span>
                                                <Badge variant="primary" className="ml-0">{formData.listingType}</Badge>
                                            </div>
                                            {formData.listingType === 'Sell' && formData.price && (
                                                <div className="flex items-center">
                                                    <span className="text-gray-700 font-medium w-24">Price:</span>
                                                    <span className="font-bold text-green-600 text-lg">₹{formData.price}</span>
                                                </div>
                                            )}
                                            <div className="flex items-center">
                                                <span className="text-gray-700 font-medium w-24">City:</span>
                                                <span className="font-bold text-gray-900">{formData.location.city || 'Not set'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Navigation Buttons */}
                            <div className="flex justify-between mt-8 pt-6 border-t-2 border-gray-200">
                                {step > 1 && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={prevStep}
                                        disabled={submitting}
                                        className="flex items-center gap-2"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                        </svg>
                                        Previous
                                    </Button>
                                )}

                                {step < 3 ? (
                                    <Button
                                        type="button"
                                        variant="primary"
                                        onClick={nextStep}
                                        className="ml-auto flex items-center gap-2"
                                    >
                                        Next
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </Button>
                                ) : (
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        className="ml-auto flex items-center gap-2"
                                        disabled={submitting}
                                    >
                                        {submitting ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                Updating...
                                            </>
                                        ) : (
                                            <>
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                                Update Book
                                            </>
                                        )}
                                    </Button>
                                )}
                            </div>
                        </form>
                    </Card>

                    {/* Tips Section */}
                    <Card className="mt-8 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200">
                        <h3 className="font-bold text-xl mb-4 text-gray-900 flex items-center gap-2">
                            <span className="text-2xl">💡</span> Tips for Better Listings
                        </h3>
                        <ul className="space-y-3 text-sm text-gray-800">
                            <li className="flex items-start gap-3">
                                <span className="text-green-600 font-bold text-lg flex-shrink-0">✓</span>
                                <span className="leading-relaxed">Write clear and detailed descriptions to attract more interest</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-green-600 font-bold text-lg flex-shrink-0">✓</span>
                                <span className="leading-relaxed">{`Be honest about the book's condition`}</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-green-600 font-bold text-lg flex-shrink-0">✓</span>
                                <span className="leading-relaxed">Keep your listing information up to date</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-green-600 font-bold text-lg flex-shrink-0">✓</span>
                                <span className="leading-relaxed">Respond promptly to interested buyers or traders</span>
                            </li>
                        </ul>
                    </Card>
                </div>
            </div>
        </div>
    );
}
