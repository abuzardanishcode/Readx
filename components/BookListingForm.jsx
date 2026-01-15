'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function BookListingForm() {
  const { data: session } = useSession();
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: '',
    author: '',
    description: '',
    condition: 'Good',
    category: '',
    listingType: 'Exchange',
    price: '',
    exchangePreference: '',
    location: {
      address: '',
      coordinates: []
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!session) {
      alert('Please sign in to list a book');
      return;
    }

    try {
      const response = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        alert('Book listed successfully!');
        router.push('/books');
      } else {
        alert('Failed to list book');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6">List Your Book</h2>

      <div className="mb-4">
        <label className="block mb-2 font-semibold">Title</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
          className="w-full p-2 border rounded"
        />
      </div>

      <div className="mb-4">
        <label className="block mb-2 font-semibold">Author</label>
        <input
          type="text"
          name="author"
          value={formData.author}
          onChange={handleChange}
          required
          className="w-full p-2 border rounded"
        />
      </div>

      <div className="mb-4">
        <label className="block mb-2 font-semibold">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
          rows="4"
          className="w-full p-2 border rounded"
        />
      </div>

      <div className="mb-4">
        <label className="block mb-2 font-semibold">Condition</label>
        <select
          name="condition"
          value={formData.condition}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        >
          <option value="New">New</option>
          <option value="Like New">Like New</option>
          <option value="Good">Good</option>
          <option value="Fair">Fair</option>
        </select>
      </div>

      <div className="mb-4">
        <label className="block mb-2 font-semibold">Category</label>
        <input
          type="text"
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
          className="w-full p-2 border rounded"
        />
      </div>

      <div className="mb-4">
        <label className="block mb-2 font-semibold">Listing Type</label>
        <select
          name="listingType"
          value={formData.listingType}
          onChange={handleChange}
          className="w-full p-2 border rounded"
        >
          <option value="Exchange">Exchange</option>
          <option value="Sell">Sell</option>
          <option value="Donate">Donate</option>
        </select>
      </div>

      {formData.listingType === 'Sell' && (
        <div className="mb-4">
          <label className="block mb-2 font-semibold">Price</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            className="w-full p-2 border rounded"
          />
        </div>
      )}

      {formData.listingType === 'Exchange' && (
        <div className="mb-4">
          <label className="block mb-2 font-semibold">Exchange Preference</label>
          <input
            type="text"
            name="exchangePreference"
            value={formData.exchangePreference}
            onChange={handleChange}
            placeholder="What books are you looking for?"
            className="w-full p-2 border rounded"
          />
        </div>
      )}

      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
      >
        List Book
      </button>
    </form>
  );
}
