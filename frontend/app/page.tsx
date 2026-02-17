import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sparkles, ShoppingBag, Users, Zap } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 -z-10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-purple-100/50 via-transparent to-transparent -z-10" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="pt-24 pb-20 text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm border border-purple-200 mb-8">
              <Sparkles className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-900">Your Campus Marketplace</span>
            </div>

            {/* Heading */}
            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-bold tracking-tight mb-8">
              <span className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent">
                Trade smarter,
              </span>
              <br />
              <span className="text-gray-900">live better</span>
            </h1>

            {/* Subheading */}
            <p className="text-xl sm:text-2xl text-gray-600 mb-6 max-w-3xl mx-auto leading-relaxed">
              Join your campus community in swapping textbooks, furniture, electronics, and more.
              <span className="text-purple-600 font-medium"> No money needed</span>, just great finds.
            </p>

            <p className="text-lg text-gray-500 mb-12 max-w-2xl mx-auto">
              Turn your dorm clutter into someone else&apos;s treasure
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/signup">
                <Button size="lg" className="text-base px-8 h-12 shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 transition-all">
                  Start Swapping Free
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg" className="text-base px-8 h-12 border-2">
                  Sign In
                </Button>
              </Link>
            </div>

            {/* Social Proof */}
            <div className="mt-12 flex items-center justify-center gap-8 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-purple-600" />
                <span>Student-friendly</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-purple-600" />
                <span>Quick & easy</span>
              </div>
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-purple-600" />
                <span>100% free</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            How it works
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Three simple steps to start trading with your campus community
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-100 to-pink-100 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-white p-8 rounded-3xl border-2 border-gray-100 group-hover:border-purple-200 transition-all shadow-sm hover:shadow-xl">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-purple-500/30">
                <svg
                  className="w-7 h-7 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-2">01</div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">List your stuff</h3>
              <p className="text-gray-600 leading-relaxed">
                Got textbooks from last semester? A mini-fridge you&apos;re not using? List it in seconds and watch the offers roll in.
              </p>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-pink-100 to-purple-100 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-white p-8 rounded-3xl border-2 border-gray-100 group-hover:border-purple-200 transition-all shadow-sm hover:shadow-xl">
              <div className="w-14 h-14 bg-gradient-to-br from-pink-500 to-purple-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-pink-500/30">
                <svg
                  className="w-7 h-7 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-2">02</div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">Browse & discover</h3>
              <p className="text-gray-600 leading-relaxed">
                Explore items from fellow students across campus. Filter by category to find exactly what you need.
              </p>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-100 to-blue-100 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-white p-8 rounded-3xl border-2 border-gray-100 group-hover:border-purple-200 transition-all shadow-sm hover:shadow-xl">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/30">
                <svg
                  className="w-7 h-7 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-2">03</div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">Meet & swap</h3>
              <p className="text-gray-600 leading-relaxed">
                Connect directly with other students, arrange a meetup on campus, and make the trade. Easy peasy!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600 -z-10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-pink-500/20 via-transparent to-transparent -z-10" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6">
            Ready to start swapping?
          </h2>
          <p className="text-xl text-purple-100 mb-10 max-w-2xl mx-auto">
            Join hundreds of students already trading on campus. It&apos;s free, it&apos;s sustainable, and it&apos;s happening right now.
          </p>
          <Link href="/signup">
            <Button size="lg" variant="secondary" className="text-base px-10 h-12 bg-white text-purple-700 hover:bg-purple-50 shadow-2xl">
              Create Your Account
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
