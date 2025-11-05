import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">Wed2Feed</h1>
            <div className="space-x-4">
              <Link
                href="/auth/signin"
                className="text-indigo-600 hover:text-indigo-500"
              >
                Sign In
              </Link>
              <Link
                href="/auth/register"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md"
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
            Reduce Food Waste, Feed the Needy
          </h2>
          <p className="mt-4 text-xl text-gray-500">
            Connect food donors from weddings and restaurants with verified NGOs
            to distribute excess food transparently and efficiently.
          </p>
          <div className="mt-8">
            <Link
              href="/auth/register"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-md text-lg font-medium"
            >
              Get Started
            </Link>
          </div>
        </div>
        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900">For Donors</h3>
              <p className="mt-2 text-sm text-gray-500">
                Easily post food donations with details and photos for
                verification.
              </p>
            </div>
          </div>
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900">For NGOs</h3>
              <p className="mt-2 text-sm text-gray-500">
                View nearby donations and collect food to help those in need.
              </p>
            </div>
          </div>
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900">Admin Oversight</h3>
              <p className="mt-2 text-sm text-gray-500">
                Monitor and verify all activities for transparency and
                accountability.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
