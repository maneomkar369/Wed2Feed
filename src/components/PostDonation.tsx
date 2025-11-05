'use client';

import { useState, useRef } from 'react';
import { useSession } from 'next-auth/react';

interface PostDonationProps {
  onSuccess: () => void;
}

interface FormData {
  foodType: string;
  quantity: string;
  expiryTime: string;
  description: string;
  latitude: string;
  longitude: string;
  photos: File[];
}

interface BulkItem extends FormData {
  id: string;
}

interface FormErrors {
  foodType?: string;
  quantity?: string;
  expiryTime?: string;
  description?: string;
  latitude?: string;
  longitude?: string;
  photos?: string;
  general?: string;
}

const FOOD_TYPES = [
  'Rice & Grains',
  'Vegetables',
  'Fruits',
  'Bread & Bakery',
  'Dairy Products',
  'Meat & Poultry',
  'Seafood',
  'Prepared Meals',
  'Snacks',
  'Beverages',
  'Other'
];

const DONATION_TEMPLATES = {
  wedding: {
    foodType: 'Prepared Meals',
    quantity: '200 servings',
    description: 'Wedding feast leftovers including rice, curries, vegetables, and desserts. Freshly prepared and hygienically stored.',
  },
  restaurant: {
    foodType: 'Prepared Meals',
    quantity: '50 servings',
    description: 'Daily surplus from restaurant kitchen. Includes main courses, sides, and desserts. All food is fresh and properly stored.',
  },
  bakery: {
    foodType: 'Bread & Bakery',
    quantity: '100 pieces',
    description: 'Fresh baked goods from today\'s production. Includes bread, pastries, and cakes.',
  },
  grocery: {
    foodType: 'Vegetables',
    quantity: '50 kg',
    description: 'Fresh vegetables and fruits nearing expiry. Perfect condition, just need to be used soon.',
  },
  event: {
    foodType: 'Snacks',
    quantity: '150 pieces',
    description: 'Event catering leftovers including sandwiches, snacks, and beverages.',
  }
};

export default function PostDonation({ onSuccess }: PostDonationProps) {
  const { data: session } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<FormData>({
    foodType: '',
    quantity: '',
    expiryTime: '',
    description: '',
    latitude: '',
    longitude: '',
    photos: [],
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [bulkItems, setBulkItems] = useState<BulkItem[]>([]);

  const applyTemplate = (templateKey: keyof typeof DONATION_TEMPLATES) => {
    const template = DONATION_TEMPLATES[templateKey];
    setFormData(prev => ({
      ...prev,
      foodType: template.foodType,
      quantity: template.quantity,
      description: template.description,
    }));
    setErrors(prev => ({
      ...prev,
      foodType: undefined,
      quantity: undefined,
      description: undefined
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.foodType.trim()) {
      newErrors.foodType = 'Food type is required';
    }

    if (!formData.quantity.trim()) {
      newErrors.quantity = 'Quantity is required';
    }

    if (!formData.expiryTime) {
      newErrors.expiryTime = 'Expiry time is required';
    } else {
      const expiryDate = new Date(formData.expiryTime);
      const now = new Date();
      if (expiryDate <= now) {
        newErrors.expiryTime = 'Expiry time must be in the future';
      }
    }

    if (!formData.latitude || !formData.longitude) {
      newErrors.latitude = 'Location is required';
    } else {
      const lat = parseFloat(formData.latitude);
      const lng = parseFloat(formData.longitude);
      if (lat < -90 || lat > 90) {
        newErrors.latitude = 'Invalid latitude';
      }
      if (lng < -180 || lng > 180) {
        newErrors.longitude = 'Invalid longitude';
      }
    }

    if (formData.photos.length === 0) {
      newErrors.photos = 'At least one photo is required';
    } else if (formData.photos.length > 5) {
      newErrors.photos = 'Maximum 5 photos allowed';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear error for this field
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleFileChange = (files: FileList | null) => {
    if (!files) return;

    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(file => {
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({ ...prev, photos: 'Only image files are allowed' }));
        return false;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB
        setErrors(prev => ({ ...prev, photos: 'Each photo must be less than 5MB' }));
        return false;
      }
      return true;
    });

    if (validFiles.length > 0) {
      setFormData(prev => ({ ...prev, photos: [...prev.photos, ...validFiles].slice(0, 5) }));

      // Create previews
      const newPreviews = validFiles.map(file => URL.createObjectURL(file));
      setPhotoPreviews(prev => [...prev, ...newPreviews].slice(0, 5));

      setErrors(prev => ({ ...prev, photos: undefined }));
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileChange(e.target.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFileChange(e.dataTransfer.files);
  };

  const removePhoto = (index: number) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }));
    URL.revokeObjectURL(photoPreviews[index]);
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const getLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString(),
          }));
          setErrors(prev => ({ ...prev, latitude: undefined, longitude: undefined }));
          setLoading(false);
        },
        (error) => {
          setErrors(prev => ({ ...prev, general: 'Unable to retrieve location. Please enter manually.' }));
          setLoading(false);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      setErrors(prev => ({ ...prev, general: 'Geolocation is not supported by this browser' }));
    }
  };

  const addToBulk = () => {
    if (!validateForm()) return;

    const newItem: BulkItem = {
      id: Date.now().toString(),
      ...formData,
    };

    setBulkItems(prev => [...prev, newItem]);

    // Reset form for next item
    setFormData({
      foodType: '',
      quantity: '',
      expiryTime: '',
      description: '',
      latitude: formData.latitude, // Keep location
      longitude: formData.longitude,
      photos: [],
    });
    setPhotoPreviews([]);
    setErrors({});
  };

  const removeBulkItem = (id: string) => {
    setBulkItems(prev => prev.filter(item => item.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isBulkMode) {
      addToBulk();
    } else {
      if (!validateForm()) {
        return;
      }

      setLoading(true);
      setErrors({});

      try {
        // Convert photos to base64 for now (in production, upload to cloud storage)
        const photoPromises = formData.photos.map(file => {
          return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        });

        const photoUrls = await Promise.all(photoPromises);

        const response = await fetch('/api/donations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            foodType: formData.foodType,
            quantity: formData.quantity,
            expiryTime: formData.expiryTime,
            description: formData.description,
            photos: photoUrls,
            latitude: parseFloat(formData.latitude),
            longitude: parseFloat(formData.longitude),
          }),
        });

        if (response.ok) {
          // Clean up previews
          photoPreviews.forEach(url => URL.revokeObjectURL(url));

          // Reset form
          setFormData({
            foodType: '',
            quantity: '',
            expiryTime: '',
            description: '',
            latitude: '',
            longitude: '',
            photos: [],
          });
          setPhotoPreviews([]);
          setErrors({});

          onSuccess();
        } else {
          const data = await response.json();
          setErrors({ general: data.error || 'Failed to post donation' });
        }
      } catch (error) {
        setErrors({ general: 'An error occurred while posting donation' });
      } finally {
        setLoading(false);
      }
    }
  };

  const submitBulk = async () => {
    if (bulkItems.length === 0) return;

    setLoading(true);
    setErrors({});

    try {
      const promises = bulkItems.map(async (item) => {
        const photoPromises = item.photos.map(file => {
          return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        });

        const photoUrls = await Promise.all(photoPromises);

        return fetch('/api/donations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            foodType: item.foodType,
            quantity: item.quantity,
            expiryTime: item.expiryTime,
            description: item.description,
            photos: photoUrls,
            latitude: parseFloat(item.latitude),
            longitude: parseFloat(item.longitude),
          }),
        });
      });

      const responses = await Promise.all(promises);
      const failures = responses.filter(r => !r.ok);

      if (failures.length === 0) {
        setBulkItems([]);
        setIsBulkMode(false);
        onSuccess();
      } else {
        setErrors({ general: `${failures.length} out of ${bulkItems.length} donations failed to post` });
      }
    } catch (error) {
      setErrors({ general: 'An error occurred while posting donations' });
    } finally {
      setLoading(false);
    }
  };

  if (!session || session.user.role !== 'donor') {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 p-8 rounded-2xl shadow-2xl border border-gray-100 max-w-4xl mx-auto">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-200">
        <div className="flex items-center">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center mr-4 shadow-lg">
            <span className="text-white text-xl">🍽️</span>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Post a Donation</h3>
            <p className="text-gray-600 mt-1">Share your surplus food with those in need</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center bg-indigo-50 px-3 py-2 rounded-lg">
            <input
              type="checkbox"
              id="bulkMode"
              checked={isBulkMode}
              onChange={(e) => setIsBulkMode(e.target.checked)}
              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="bulkMode" className="ml-2 text-sm font-semibold text-indigo-700">
              Bulk Mode
            </label>
          </div>
        </div>
      </div>

      {isBulkMode && bulkItems.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 mb-8 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                <span className="text-blue-600 text-sm">📋</span>
              </div>
              <div>
                <h4 className="text-lg font-semibold text-blue-900">Bulk Donation Queue</h4>
                <p className="text-sm text-blue-700">{bulkItems.length} item{bulkItems.length !== 1 ? 's' : ''} ready to post</p>
              </div>
            </div>
            <button
              onClick={submitBulk}
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 shadow-md transition-all duration-200"
            >
              {loading ? 'Posting All...' : '🚀 Post All Donations'}
            </button>
          </div>
          <div className="space-y-3">
            {bulkItems.map((item, index) => (
              <div key={item.id} className="flex items-center justify-between bg-white p-4 rounded-lg border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-green-600 text-xs font-bold">{index + 1}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-900">{item.foodType}</span>
                    <span className="text-gray-500 text-sm ml-2">• {item.quantity}</span>
                  </div>
                </div>
                <button
                  onClick={() => removeBulkItem(item.id)}
                  className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Quick Templates */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 mb-8 border border-purple-100">
          <div className="flex items-center mb-4">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
              <span className="text-purple-600 text-sm">⚡</span>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-900">Quick Templates</h4>
              <p className="text-sm text-gray-600">Speed up your donation with pre-filled options</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
            {Object.entries(DONATION_TEMPLATES).map(([key, template]) => (
              <button
                key={key}
                type="button"
                onClick={() => applyTemplate(key as keyof typeof DONATION_TEMPLATES)}
                className="group p-4 bg-white border border-purple-200 rounded-lg text-left hover:border-purple-300 hover:shadow-md transition-all duration-200 hover:-translate-y-1"
              >
                <div className="text-sm font-semibold text-gray-900 capitalize mb-1 group-hover:text-purple-700">
                  {key}
                </div>
                <div className="text-xs text-gray-500 group-hover:text-purple-600">
                  {template.foodType}
                </div>
                <div className="text-xs text-gray-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  Click to apply
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Food Details Section */}
        <div className="bg-white rounded-xl p-6 mb-8 shadow-sm border border-gray-100">
          <div className="flex items-center mb-6">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
              <span className="text-green-600 text-sm">🥘</span>
            </div>
            <h4 className="text-lg font-semibold text-gray-900">Food Details</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-2">
              <label htmlFor="foodType" className="block text-sm font-semibold text-gray-900 flex items-center">
                <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                Food Type
              </label>
              <select
                id="foodType"
                name="foodType"
                required
                className={`w-full border rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-4 py-3 text-sm bg-white text-gray-900 transition-colors ${
                  errors.foodType ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
                }`}
                value={formData.foodType}
                onChange={handleChange}
              >
                <option value="" className="text-gray-500">Select food type</option>
                {FOOD_TYPES.map(type => (
                  <option key={type} value={type} className="text-gray-900">{type}</option>
                ))}
              </select>
              {errors.foodType && <p className="mt-1 text-sm text-red-600 font-medium flex items-center">
                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.foodType}
              </p>}
            </div>

            <div className="space-y-2">
              <label htmlFor="quantity" className="block text-sm font-semibold text-gray-900 flex items-center">
                <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                Quantity
              </label>
              <input
                type="text"
                id="quantity"
                name="quantity"
                required
                placeholder="e.g., 50 kg, 100 servings"
                className={`w-full border rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-4 py-3 text-sm bg-white placeholder-gray-500 text-gray-900 transition-colors ${
                  errors.quantity ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
                }`}
                value={formData.quantity}
                onChange={handleChange}
              />
              {errors.quantity && <p className="mt-1 text-sm text-red-600 font-medium flex items-center">
                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.quantity}
              </p>}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="expiryTime" className="block text-sm font-semibold text-gray-900 flex items-center">
              <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
              Expiry Time
            </label>
            <input
              type="datetime-local"
              id="expiryTime"
              name="expiryTime"
              required
              className={`w-full border rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-4 py-3 text-sm bg-white text-gray-900 transition-colors ${
                errors.expiryTime ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
              }`}
              value={formData.expiryTime}
              onChange={handleChange}
            />
            {errors.expiryTime && <p className="mt-1 text-sm text-red-600 font-medium flex items-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.expiryTime}
            </p>}
          </div>
        </div>

        {/* Description Section */}
        <div className="bg-white rounded-xl p-6 mb-8 shadow-sm border border-gray-100">
          <div className="flex items-center mb-4">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
              <span className="text-blue-600 text-sm">📝</span>
            </div>
            <h4 className="text-lg font-semibold text-gray-900">Description</h4>
          </div>
          <textarea
            id="description"
            name="description"
            rows={4}
            placeholder="Describe the food, preparation method, storage requirements, allergens, and any other important details..."
            className="w-full border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-4 py-3 text-sm bg-white placeholder-gray-500 text-gray-900 resize-none transition-colors"
            value={formData.description}
            onChange={handleChange}
          />
        </div>

        {/* Location & Photos Section */}
        <div className="bg-white rounded-xl p-6 mb-8 shadow-sm border border-gray-100">
          <div className="flex items-center mb-6">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
              <span className="text-orange-600 text-sm">📍</span>
            </div>
            <h4 className="text-lg font-semibold text-gray-900">Location & Photos</h4>
          </div>

          {/* Location */}
          <div className="mb-8">
            <h5 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
              Pickup Location
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-1">
                <label htmlFor="latitude" className="block text-xs font-medium text-gray-700 mb-1">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  id="latitude"
                  name="latitude"
                  required
                  placeholder="e.g., 12.9716"
                  className={`w-full border rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2 text-sm bg-white placeholder-gray-500 text-gray-900 transition-colors ${
                    errors.latitude ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
                  }`}
                  value={formData.latitude}
                  onChange={handleChange}
                />
              </div>
              <div className="md:col-span-1">
                <label htmlFor="longitude" className="block text-xs font-medium text-gray-700 mb-1">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  id="longitude"
                  name="longitude"
                  required
                  placeholder="e.g., 77.5946"
                  className={`w-full border rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2 text-sm bg-white placeholder-gray-500 text-gray-900 transition-colors ${
                    errors.longitude ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
                  }`}
                  value={formData.longitude}
                  onChange={handleChange}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-700 mb-1 opacity-0">
                  Action
                </label>
                <button
                  type="button"
                  onClick={getLocation}
                  disabled={loading}
                  className="w-full px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-semibold rounded-lg hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 shadow-md transition-all duration-200 flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Getting Location...
                    </>
                  ) : (
                    <>
                      <span className="mr-2">📍</span>
                      Auto-Detect Location
                    </>
                  )}
                </button>
              </div>
            </div>
            {(errors.latitude || errors.longitude) && (
              <p className="mt-2 text-sm text-red-600 font-medium flex items-center">
                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.latitude || errors.longitude}
              </p>
            )}
          </div>

          {/* Photos */}
          <div>
            <h5 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
              Food Photos
              <span className="ml-2 text-xs text-gray-500 font-normal">(Required - Max 5)</span>
            </h5>
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
                isDragOver ? 'border-indigo-400 bg-indigo-50 scale-105' : 'border-gray-300 hover:border-indigo-300'
              } ${errors.photos ? 'border-red-300 bg-red-50' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="space-y-4">
                <div className="mx-auto w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-2xl">📸</span>
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-900 mb-2">
                    Upload Food Photos
                  </p>
                  <p className="text-sm text-gray-600 mb-4">
                    Drag and drop your photos here, or{' '}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-indigo-600 hover:text-indigo-700 font-semibold underline decoration-2 underline-offset-2 hover:decoration-indigo-700 transition-colors"
                    >
                      browse files
                    </button>
                  </p>
                  <div className="flex items-center justify-center space-x-4 text-xs text-gray-500">
                    <span className="flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                      </svg>
                      PNG, JPG, WebP
                    </span>
                    <span className="flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                      Max 5MB each
                    </span>
                  </div>
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={handleFileInputChange}
              />
            </div>
            {errors.photos && <p className="mt-3 text-sm text-red-600 font-medium flex items-center">
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.photos}
            </p>}

            {photoPreviews.length > 0 && (
              <div className="mt-6">
                <h6 className="text-sm font-semibold text-gray-900 mb-3">Selected Photos ({photoPreviews.length}/5)</h6>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {photoPreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg border-2 border-gray-200 shadow-sm group-hover:shadow-md transition-shadow"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ×
                      </button>
                      <div className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                        {index + 1}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {errors.general && (
          <div className="bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl p-4 mb-6 shadow-sm">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-sm text-red-700 font-medium">{errors.general}</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-4 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={() => {
              // Reset form
              setFormData({
                foodType: '',
                quantity: '',
                expiryTime: '',
                description: '',
                latitude: '',
                longitude: '',
                photos: [],
              });
              setPhotoPreviews([]);
              setErrors({});
            }}
            className="px-6 py-3 border border-gray-300 rounded-lg shadow-sm text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200"
          >
            Clear Form
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-lg hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {isBulkMode ? 'Adding to Queue...' : 'Posting Donation...'}
              </>
            ) : (
              <>
                <span className="mr-2">{isBulkMode ? '➕' : '🚀'}</span>
                {isBulkMode ? 'Add to Bulk Queue' : 'Post Donation'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}