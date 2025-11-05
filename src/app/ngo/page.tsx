'use client';

import React, { useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import NotificationBell from '@/components/NotificationBell';

interface Donation {
  id: string;
  foodType: string;
  quantity: string;
  expiryTime: string;
  status: string;
  description?: string;
  photos?: string;
  latitude: number;
  longitude: number;
  donor?: { name: string; phone: string; email: string };
  ngo?: { name: string };
  acceptedAt?: string;
  collectedAt?: string;
  completedAt?: string;
  feedback?: string;
  createdAt: string;
}

interface NGOStats {
  totalAccepted: number;
  totalCollected: number;
  totalCompleted: number;
  foodSaved: number;
  peopleHelped: number;
  activeDonations: number;
}

interface FilterOptions {
  foodType: string;
  maxDistance: number;
  expiryHours: number;
  searchQuery: string;
}

export default function NGODashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [filteredDonations, setFilteredDonations] = useState<Donation[]>([]);
  const [stats, setStats] = useState<NGOStats>({
    totalAccepted: 0,
    totalCollected: 0,
    totalCompleted: 0,
    foodSaved: 0,
    peopleHelped: 0,
    activeDonations: 0,
  });
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    foodType: '',
    maxDistance: 50,
    expiryHours: 24,
    searchQuery: '',
  });
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [showManualLocation, setShowManualLocation] = useState(false);
  const [manualLat, setManualLat] = useState<string>('');
  const [manualLng, setManualLng] = useState<string>('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (session && session.user.role !== 'ngo') {
      router.push('/dashboard');
    }
  }, [status, session, router]);

  useEffect(() => {
    if (session && session.user.role === 'ngo') {
      fetchDonations();
      getUserLocation();
    }
  }, [session]);

  useEffect(() => {
    applyFilters();
  }, [donations, filters]);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setLocationError(null);
        },
        (error) => {
          // Provide clearer messages for common geolocation errors
          try {
            let msg = 'Unable to get your location.';
            // Modern browsers provide a code and message
            if (error && typeof error === 'object') {
              // Some browsers give a DOMException-like object
              // @ts-ignore
              const code = error.code;
              // @ts-ignore
              const message = error.message || '';
              if (code === 1) msg = 'Location permission denied. Please enable location access for this site.';
              else if (code === 2) msg = 'Location information is unavailable.';
              else if (code === 3) msg = 'Location request timed out. Try again.';
              else if (message) msg = message;
            }
            console.error('Error getting location:', error);
            setLocationError(msg);
          } catch (e) {
            console.error('Error handling geolocation error:', e);
            setLocationError('Unable to determine location.');
          }
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    }
  };

  const fetchDonations = async () => {
    const response = await fetch('/api/donations');
    if (response.ok) {
      const data = await response.json();
      setDonations(data);
      calculateStats(data);
    }
  };

  const calculateStats = (donationData: Donation[]) => {
    const accepted = donationData.filter(d => d.status === 'ACCEPTED' || d.status === 'COLLECTED' || d.status === 'COMPLETED');
    const collected = donationData.filter(d => d.status === 'COLLECTED' || d.status === 'COMPLETED');
    const completed = donationData.filter(d => d.status === 'COMPLETED');
    const active = donationData.filter(d => d.status === 'ACCEPTED');

    setStats({
      totalAccepted: accepted.length,
      totalCollected: collected.length,
      totalCompleted: completed.length,
      foodSaved: completed.length * 5, // Rough estimate: 5 people per completed donation
      peopleHelped: completed.length * 5,
      activeDonations: active.length,
    });
  };

  const applyFilters = () => {
    let filtered = donations.filter(donation => donation.status === 'AVAILABLE');

    if (filters.foodType) {
      filtered = filtered.filter(d => d.foodType.toLowerCase().includes(filters.foodType.toLowerCase()));
    }

    if (filters.searchQuery) {
      filtered = filtered.filter(d =>
        d.foodType.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        d.description?.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        d.donor?.name.toLowerCase().includes(filters.searchQuery.toLowerCase())
      );
    }

    if (filters.expiryHours > 0) {
      const now = new Date();
      const maxExpiry = new Date(now.getTime() + filters.expiryHours * 60 * 60 * 1000);
      filtered = filtered.filter(d => new Date(d.expiryTime) <= maxExpiry);
    }

    if (userLocation && filters.maxDistance > 0) {
      filtered = filtered.filter(donation => {
        const distance = calculateDistance(
          userLocation.lat, userLocation.lng,
          donation.latitude, donation.longitude
        );
        return distance <= filters.maxDistance;
      });
    }

    setFilteredDonations(filtered);
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; // Distance in km
  };

  const acceptDonation = async (id: string) => {
    const response = await fetch(`/api/donations/${id}/accept`, {
      method: 'POST',
    });
    if (response.ok) {
      fetchDonations();
    }
  };

  const markAsCollected = async (id: string) => {
    const response = await fetch(`/api/donations/${id}/collect`, {
      method: 'POST',
    });
    if (response.ok) {
      fetchDonations();
    }
  };

  const markAsCompleted = async (id: string, feedback: string) => {
    const response = await fetch(`/api/donations/${id}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ feedback }),
    });
    if (response.ok) {
      setShowModal(false);
      setSelectedDonation(null);
      fetchDonations();
    }
  };

  const contactDonor = (donation: Donation) => {
    if (donation.donor?.phone) {
      window.open(`tel:${donation.donor.phone}`);
    } else if (donation.donor?.email) {
      window.open(`mailto:${donation.donor.email}`);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'bg-green-100 text-green-800';
      case 'ACCEPTED': return 'bg-yellow-100 text-yellow-800';
      case 'COLLECTED': return 'bg-blue-100 text-blue-800';
      case 'COMPLETED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (expiryTime: string) => {
    const now = new Date();
    const expiry = new Date(expiryTime);
    const hoursLeft = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursLeft < 2) return 'border-red-500 bg-red-50';
    if (hoursLeft < 6) return 'border-orange-500 bg-orange-50';
    if (hoursLeft < 12) return 'border-yellow-500 bg-yellow-50';
    return 'border-green-500 bg-green-50';
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading NGO Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!session || session.user.role !== 'ngo') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">NGO Dashboard</h1>
              <p className="text-sm text-gray-600">Welcome back, {session.user.name}</p>
            </div>
            <div className="flex space-x-4">
              <NotificationBell />
              <button
                onClick={() => router.push('/ngo/profile')}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Profile
              </button>
              <button
                onClick={() => setShowMap(!showMap)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                {showMap ? 'Hide Map' : 'Show Map'}
              </button>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0 space-y-6">

          {/* Location error / manual entry banner */}
          {locationError && (
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-yellow-800">Location issue</p>
                  <p className="text-sm text-yellow-700">{locationError}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setLocationError(null);
                      getUserLocation();
                    }}
                    className="px-3 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded text-sm"
                  >
                    Retry
                  </button>
                  <button
                    onClick={() => setShowManualLocation(!showManualLocation)}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded text-sm border"
                  >
                    {showManualLocation ? 'Cancel' : 'Enter Location Manually'}
                  </button>
                </div>
              </div>

              {showManualLocation && (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
                  <div>
                    <label className="block text-xs text-yellow-800">Latitude</label>
                    <input
                      value={manualLat}
                      onChange={(e) => setManualLat(e.target.value)}
                      placeholder="e.g. 12.9716"
                      className="mt-1 block w-full px-2 py-1 border border-yellow-200 rounded bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-yellow-800">Longitude</label>
                    <input
                      value={manualLng}
                      onChange={(e) => setManualLng(e.target.value)}
                      placeholder="e.g. 77.5946"
                      className="mt-1 block w-full px-2 py-1 border border-yellow-200 rounded bg-white text-sm"
                    />
                  </div>
                  <div>
                    <button
                      onClick={() => {
                        const lat = parseFloat(manualLat || '');
                        const lng = parseFloat(manualLng || '');
                        if (!isFinite(lat) || !isFinite(lng)) {
                          setLocationError('Please enter valid numeric latitude and longitude.');
                          return;
                        }
                        setUserLocation({ lat, lng });
                        setLocationError(null);
                        setShowManualLocation(false);
                      }}
                      className="px-3 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded text-sm"
                    >
                      Use Coordinates
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-medium">✅</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Accepted</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.totalAccepted}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-medium">🚛</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Collected</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.totalCollected}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-medium">🎉</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Completed</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.totalCompleted}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-orange-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-medium">🍽️</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Food Saved</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.foodSaved}kg</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-pink-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-medium">👥</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">People Helped</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.peopleHelped}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-medium">⏳</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Active</dt>
                      <dd className="text-lg font-medium text-gray-900">{stats.activeDonations}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white shadow rounded-lg p-6 border border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Filters</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Search</label>
                <input
                  type="text"
                  placeholder="Search donations..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  value={filters.searchQuery}
                  onChange={(e) => setFilters({...filters, searchQuery: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Food Type</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  value={filters.foodType}
                  onChange={(e) => setFilters({...filters, foodType: e.target.value})}
                >
                  <option value="">All Types</option>
                  <option value="Pizza">Pizza</option>
                  <option value="Bread">Bread</option>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Dairy">Dairy</option>
                  <option value="Cooked Food">Cooked Food</option>
                  <option value="Fruits">Fruits</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Max Distance (km)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  value={filters.maxDistance}
                  onChange={(e) => setFilters({...filters, maxDistance: parseInt(e.target.value) || 50})}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Expires Within (hours)</label>
                <input
                  type="number"
                  min="1"
                  max="168"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  value={filters.expiryHours}
                  onChange={(e) => setFilters({...filters, expiryHours: parseInt(e.target.value) || 24})}
                />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => setFilters({ foodType: '', maxDistance: 50, expiryHours: 24, searchQuery: '' })}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-md border border-gray-300 transition-colors"
              >
                Clear Filters
              </button>
              <div className="text-sm text-gray-500 flex items-center">
                {filteredDonations.length} donation{filteredDonations.length !== 1 ? 's' : ''} found
              </div>
            </div>
          </div>

          {/* Map View */}
          {showMap && (
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Donation Map</h3>
              <div className="h-96 bg-gradient-to-br from-green-100 to-blue-100 rounded-lg flex items-center justify-center relative overflow-hidden">
                <div className="text-center">
                  <div className="text-6xl mb-4">🗺️</div>
                  <p className="text-gray-600 text-lg font-medium">Interactive Map View</p>
                  <p className="text-gray-500 text-sm mt-2">Map integration would show donation locations</p>
                </div>
                {/* Mock map markers */}
                {filteredDonations.slice(0, 5).map((donation, index) => (
                  <div
                    key={donation.id}
                    className="absolute w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-lg animate-pulse"
                    style={{
                      top: `${20 + (index * 15)}%`,
                      left: `${15 + (index * 18)}%`,
                    }}
                    title={`${donation.foodType} - ${calculateDistance(
                      userLocation?.lat || 0, userLocation?.lng || 0,
                      donation.latitude, donation.longitude
                    ).toFixed(1)} km away`}
                  ></div>
                ))}
                {userLocation && (
                  <div
                    className="absolute w-6 h-6 bg-blue-500 rounded-full border-2 border-white shadow-lg"
                    style={{ top: '50%', left: '50%' }}
                    title="Your Location"
                  >
                    <div className="w-full h-full bg-blue-500 rounded-full animate-ping"></div>
                  </div>
                )}
              </div>
              <div className="mt-4 text-sm text-gray-600">
                <p>📍 Showing {Math.min(filteredDonations.length, 5)} nearby donations</p>
                <p>🔵 Your location • 🔴 Available donations</p>
              </div>
            </div>
          )}

          {/* Available Donations */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Available Donations ({filteredDonations.length})
              </h3>
              {filteredDonations.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🍽️</div>
                  <p className="text-gray-500 text-lg">No available donations match your filters</p>
                  <p className="text-gray-400 text-sm mt-2">Try adjusting your search criteria</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredDonations.map((donation) => (
                    <div key={donation.id} className={`rounded-lg border-2 p-4 ${getUrgencyColor(donation.expiryTime)}`}>
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="text-lg font-semibold text-gray-900">{donation.foodType}</h4>
                        <div className="flex flex-col items-end space-y-1">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(donation.status)}`}>
                            {donation.status}
                          </span>
                          {(() => {
                            const hoursLeft = (new Date(donation.expiryTime).getTime() - new Date().getTime()) / (1000 * 60 * 60);
                            return hoursLeft < 2 ? (
                              <span className="text-xs text-red-600 font-medium">⚠️ Expires soon!</span>
                            ) : null;
                          })()}
                        </div>
                      </div>

                      <div className="space-y-2 mb-4">
                        <p className="text-sm text-gray-600"><strong>Quantity:</strong> {donation.quantity}</p>
                        <p className="text-sm text-gray-600">
                          <strong>Expires:</strong> {new Date(donation.expiryTime).toLocaleString()}
                        </p>
                        {donation.description && (
                          <p className="text-sm text-gray-600"><strong>Description:</strong> {donation.description}</p>
                        )}
                        {donation.donor && (
                          <p className="text-sm text-gray-600"><strong>Donor:</strong> {donation.donor.name}</p>
                        )}
                        {userLocation && (
                          <p className="text-sm text-gray-600">
                            <strong>Distance:</strong> {calculateDistance(
                              userLocation.lat, userLocation.lng,
                              donation.latitude, donation.longitude
                            ).toFixed(1)} km away
                          </p>
                        )}
                      </div>

                      {donation.photos && (
                        <div className="mb-4">
                          <div className="grid grid-cols-2 gap-2">
                            {JSON.parse(donation.photos).slice(0, 2).map((photo: string, index: number) => (
                              <img key={index} src={photo} alt={`Donation photo ${index + 1}`} className="w-full h-20 object-cover rounded" />
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex space-x-2">
                        <button
                          onClick={() => acceptDonation(donation.id)}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-md text-sm font-medium"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => contactDonor(donation)}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-sm font-medium"
                        >
                          Contact
                        </button>
                        <button
                          onClick={() => {
                            setSelectedDonation(donation);
                            setShowModal(true);
                          }}
                          className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-md text-sm font-medium"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Donation Details Modal */}
      {showModal && selectedDonation && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Donation Details</h3>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setSelectedDonation(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="text-2xl">&times;</span>
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Food Type</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedDonation.foodType}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Quantity</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedDonation.quantity}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedDonation.status)}`}>
                      {selectedDonation.status}
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Expiry Time</label>
                    <p className="mt-1 text-sm text-gray-900">{new Date(selectedDonation.expiryTime).toLocaleString()}</p>
                  </div>
                </div>

                {selectedDonation.description && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedDonation.description}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Location</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {selectedDonation.latitude.toFixed(4)}, {selectedDonation.longitude.toFixed(4)}
                    </p>
                  </div>
                  {userLocation && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Distance</label>
                      <p className="mt-1 text-sm text-gray-900">
                        {calculateDistance(
                          userLocation.lat, userLocation.lng,
                          selectedDonation.latitude, selectedDonation.longitude
                        ).toFixed(1)} km away
                      </p>
                    </div>
                  )}
                </div>

                {selectedDonation.donor && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Donor Information</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <p className="text-sm text-gray-600"><strong>Name:</strong> {selectedDonation.donor.name}</p>
                      {selectedDonation.donor.phone && (
                        <p className="text-sm text-gray-600"><strong>Phone:</strong> {selectedDonation.donor.phone}</p>
                      )}
                      {selectedDonation.donor.email && (
                        <p className="text-sm text-gray-600"><strong>Email:</strong> {selectedDonation.donor.email}</p>
                      )}
                    </div>
                  </div>
                )}

                {selectedDonation.photos && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Photos</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {JSON.parse(selectedDonation.photos).map((photo: string, index: number) => (
                        <img key={index} src={photo} alt={`Donation photo ${index + 1}`} className="w-full h-32 object-cover rounded" />
                      ))}
                    </div>
                  </div>
                )}

                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Actions</h4>
                  <div className="flex space-x-3">
                    {selectedDonation.status === 'AVAILABLE' && (
                      <button
                        onClick={() => acceptDonation(selectedDonation.id)}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                      >
                        Accept Donation
                      </button>
                    )}
                    {selectedDonation.status === 'ACCEPTED' && (
                      <button
                        onClick={() => markAsCollected(selectedDonation.id)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                      >
                        Mark as Collected
                      </button>
                    )}
                    {(selectedDonation.status === 'ACCEPTED' || selectedDonation.status === 'COLLECTED') && (
                      <button
                        onClick={() => markAsCompleted(selectedDonation.id, 'Thank you for your generous donation!')}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                      >
                        Mark as Completed
                      </button>
                    )}
                    {selectedDonation.donor && (
                      <button
                        onClick={() => contactDonor(selectedDonation)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                      >
                        Contact Donor
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}