'use client';

import React, { useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import PostDonation from '@/components/PostDonation';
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
  donor?: { name: string };
  ngo?: { name: string };
  acceptedAt?: string;
  collectedAt?: string;
  completedAt?: string;
  feedback?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  verified: boolean;
}

interface EditDonationFormProps {
  donation: Donation;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [showPostForm, setShowPostForm] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    accepted: 0,
    completed: 0,
  });
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingDonation, setEditingDonation] = useState<Donation | null>(null);
  const [showEditForm, setShowEditForm] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (session && session.user.role === 'ngo') {
      router.push('/ngo');
    } else if (session && session.user.role === 'admin') {
      router.push('/admin');
    }
  }, [status, session, router]);

  useEffect(() => {
    if (session) {
      fetchDonations();
      if (session.user.role === 'admin') {
        fetchUsers();
      }
    }
  }, [session]);

  const fetchDonations = async () => {
    const response = await fetch('/api/donations');
    if (response.ok) {
      const data = await response.json();
      setDonations(data);
      
      // Calculate stats for donors
      if (session?.user.role === 'donor') {
        const total = data.length;
        const available = data.filter((d: Donation) => d.status === 'AVAILABLE').length;
        const accepted = data.filter((d: Donation) => d.status === 'ACCEPTED').length;
        const completed = data.filter((d: Donation) => d.status === 'COMPLETED').length;
        setStats({ total, available, accepted, completed });
      }
    }
  };

  const fetchUsers = async () => {
    const response = await fetch('/api/users');
    if (response.ok) {
      const data = await response.json();
      setUsers(data);
    }
  };

  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  if (!session) {
    return null;
  }

  const handleSignOut = () => {
    signOut({ callbackUrl: '/' });
  };

  const handlePostSuccess = () => {
    setShowPostForm(false);
    fetchDonations();
  };

  const openDonationDetails = (donation: Donation) => {
    setSelectedDonation(donation);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedDonation(null);
  };

  const openEditForm = (donation: Donation) => {
    setEditingDonation(donation);
    setShowEditForm(true);
  };

  const closeEditForm = () => {
    setShowEditForm(false);
    setEditingDonation(null);
  };

  const handleEditSuccess = () => {
    closeEditForm();
    fetchDonations();
  };

  const deleteDonation = async (id: string) => {
    if (confirm('Are you sure you want to delete this donation?')) {
      const response = await fetch(`/api/donations/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchDonations();
      }
    }
  };

  const acceptDonation = async (id: string) => {
    const response = await fetch(`/api/donations/${id}/accept`, {
      method: 'POST',
    });
    if (response.ok) {
      fetchDonations();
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

  const verifyUser = async (id: string) => {
    const response = await fetch(`/api/users/${id}/verify`, {
      method: 'POST',
    });
    if (response.ok) {
      fetchUsers();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">Wed2Feed Dashboard</h1>
            <div className="flex items-center space-x-4">
              <NotificationBell />
              <button
                onClick={handleSignOut}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white overflow-hidden shadow rounded-lg mb-6">
            <div className="px-4 py-5 sm:p-6">
              <h2 className="text-lg font-medium text-gray-900">Welcome, {session.user.name}</h2>
              <p className="mt-1 text-sm text-gray-600">Role: {session.user.role}</p>
              <p className="mt-1 text-sm text-gray-600">Verified: {session.user.verified ? 'Yes' : 'No'}</p>
            </div>
          </div>
          {session.user.role === 'donor' && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6">
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-indigo-500 rounded-md flex items-center justify-center">
                        <span className="text-white text-sm font-medium">📦</span>
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Total Donations</dt>
                        <dd className="text-lg font-medium text-gray-900">{stats.total}</dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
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
                        <dt className="text-sm font-medium text-gray-500 truncate">Available</dt>
                        <dd className="text-lg font-medium text-gray-900">{stats.available}</dd>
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
                        <span className="text-white text-sm font-medium">🚛</span>
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Accepted</dt>
                        <dd className="text-lg font-medium text-gray-900">{stats.accepted}</dd>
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
                        <span className="text-white text-sm font-medium">🎉</span>
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Completed</dt>
                        <dd className="text-lg font-medium text-gray-900">{stats.completed}</dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {session.user.role === 'donor' && (
            <div className="mb-6">
              <button
                onClick={() => setShowPostForm(!showPostForm)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md"
              >
                {showPostForm ? 'Cancel' : 'Post New Donation'}
              </button>
              {showPostForm && <PostDonation onSuccess={handlePostSuccess} />}
            </div>
          )}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {session.user.role === 'donor' ? 'Your Donations' : 'Available Donations'}
              </h3>
              {donations.length === 0 ? (
                <p className="text-gray-500">No donations found.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {donations.map((donation) => (
                    <div key={donation.id} className="bg-gray-50 rounded-lg p-4 border">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="text-sm font-medium text-gray-900">{donation.foodType}</h4>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(donation.status)}`}>
                          {donation.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">Quantity: {donation.quantity}</p>
                      <p className="text-sm text-gray-600 mb-1">Expiry: {new Date(donation.expiryTime).toLocaleString()}</p>
                      {donation.description && (
                        <p className="text-sm text-gray-600 mb-2">{donation.description}</p>
                      )}
                      {session.user.role === 'donor' && donation.ngo && (
                        <p className="text-sm text-gray-600 mb-2">Accepted by: {donation.ngo.name}</p>
                      )}
                      {session.user.role === 'ngo' && donation.donor && (
                        <p className="text-sm text-gray-600 mb-2">Donated by: {donation.donor.name}</p>
                      )}
                      {session.user.role === 'ngo' && donation.status === 'AVAILABLE' && (
                        <button
                          onClick={() => acceptDonation(donation.id)}
                          className="w-full bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-md text-sm font-medium mb-2"
                        >
                          Accept Donation
                        </button>
                      )}
                      {session.user.role === 'donor' && donation.status === 'AVAILABLE' && (
                        <div className="flex space-x-2 mb-2">
                          <button
                            onClick={() => openEditForm(donation)}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md text-sm font-medium"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteDonation(donation.id)}
                            className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                      <button
                        onClick={() => openDonationDetails(donation)}
                        className="w-full bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-md text-sm font-medium"
                      >
                        View Details
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          {session.user.role === 'admin' && (
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">User Management</h3>
              <ul className="divide-y divide-gray-200">
                {users.map((user) => (
                  <li key={user.id} className="py-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{user.name} ({user.role})</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                      <p className="text-sm text-gray-500">Verified: {user.verified ? 'Yes' : 'No'}</p>
                    </div>
                    {!user.verified && (
                      <button
                        onClick={() => verifyUser(user.id)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md text-sm"
                      >
                        Verify
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </main>

      {/* Donation Details Modal */}
      {showModal && selectedDonation && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Donation Details</h3>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="text-2xl">&times;</span>
                </button>
              </div>
              <div className="space-y-4">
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
                  {selectedDonation.donor && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Donor</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedDonation.donor.name}</p>
                    </div>
                  )}
                  {selectedDonation.ngo && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">NGO</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedDonation.ngo.name}</p>
                    </div>
                  )}
                </div>
                {selectedDonation.photos && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Photos</label>
                    <div className="grid grid-cols-2 gap-2">
                      {JSON.parse(selectedDonation.photos).map((photo: string, index: number) => (
                        <img key={index} src={photo} alt={`Donation photo ${index + 1}`} className="w-full h-32 object-cover rounded" />
                      ))}
                    </div>
                  </div>
                )}
                {selectedDonation.acceptedAt && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Accepted At</label>
                    <p className="mt-1 text-sm text-gray-900">{new Date(selectedDonation.acceptedAt).toLocaleString()}</p>
                  </div>
                )}
                {selectedDonation.collectedAt && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Collected At</label>
                    <p className="mt-1 text-sm text-gray-900">{new Date(selectedDonation.collectedAt).toLocaleString()}</p>
                  </div>
                )}
                {selectedDonation.completedAt && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Completed At</label>
                    <p className="mt-1 text-sm text-gray-900">{new Date(selectedDonation.completedAt).toLocaleString()}</p>
                  </div>
                )}
                {selectedDonation.feedback && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Feedback</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedDonation.feedback}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Donation Modal */}
      {showEditForm && editingDonation && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Edit Donation</h3>
                <button
                  onClick={closeEditForm}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="text-2xl">&times;</span>
                </button>
              </div>
              <EditDonationForm donation={editingDonation} onSuccess={handleEditSuccess} onCancel={closeEditForm} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EditDonationForm({ donation, onSuccess, onCancel }: EditDonationFormProps) {
  const [formData, setFormData] = useState({
    foodType: donation.foodType,
    quantity: donation.quantity,
    expiryTime: donation.expiryTime.slice(0, 16), // for datetime-local
    description: donation.description || '',
    latitude: donation.latitude.toString(),
    longitude: donation.longitude.toString(),
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/donations/${donation.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          latitude: parseFloat(formData.latitude),
          longitude: parseFloat(formData.longitude),
        }),
      });

      if (response.ok) {
        onSuccess();
      } else {
        const data = await response.json();
        setError(data.error);
      }
    } catch (error) {
      setError('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="foodType" className="block text-sm font-medium text-gray-700">Food Type</label>
        <input
          type="text"
          id="foodType"
          name="foodType"
          required
          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          value={formData.foodType}
          onChange={handleChange}
        />
      </div>
      <div>
        <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">Quantity</label>
        <input
          type="text"
          id="quantity"
          name="quantity"
          required
          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          value={formData.quantity}
          onChange={handleChange}
        />
      </div>
      <div>
        <label htmlFor="expiryTime" className="block text-sm font-medium text-gray-700">Expiry Time</label>
        <input
          type="datetime-local"
          id="expiryTime"
          name="expiryTime"
          required
          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          value={formData.expiryTime}
          onChange={handleChange}
        />
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
        <textarea
          id="description"
          name="description"
          rows={3}
          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          value={formData.description}
          onChange={handleChange}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="latitude" className="block text-sm font-medium text-gray-700">Latitude</label>
          <input
            type="number"
            step="any"
            id="latitude"
            name="latitude"
            required
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            value={formData.latitude}
            onChange={handleChange}
          />
        </div>
        <div>
          <label htmlFor="longitude" className="block text-sm font-medium text-gray-700">Longitude</label>
          <input
            type="number"
            step="any"
            id="longitude"
            name="longitude"
            required
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            value={formData.longitude}
            onChange={handleChange}
          />
        </div>
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md text-sm font-medium"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
        >
          {loading ? 'Updating...' : 'Update Donation'}
        </button>
      </div>
    </form>
  );
}