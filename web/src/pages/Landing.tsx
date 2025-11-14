import { Link } from 'react-router-dom';
import { Droplets, TrendingDown, Bell, Calendar, BarChart3, Shield } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      {/* Hero Section */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Droplets className="w-10 h-10 text-primary-600" />
            <span className="text-3xl font-bold text-primary-600">WaterWise</span>
          </div>
          <div className="space-x-4">
            <Link to="/login" className="btn btn-secondary">
              Login
            </Link>
            <Link to="/register" className="btn btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Smart Water Management for Modern Homes
          </h1>
          <p className="text-xl text-gray-600 mb-12">
            Monitor water usage, detect leaks instantly, and save money with AI-powered insights.
          </p>
          <div className="flex justify-center space-x-4">
            <Link to="/register" className="btn btn-primary btn-lg text-lg px-8 py-4">
              Start Free Trial
            </Link>
            <a href="#features" className="btn btn-secondary btn-lg text-lg px-8 py-4">
              Learn More
            </a>
          </div>
        </div>

        {/* Features */}
        <div id="features" className="grid md:grid-cols-3 gap-8 mt-24">
          <FeatureCard
            icon={<TrendingDown className="w-12 h-12 text-primary-600" />}
            title="AI Leak Detection"
            description="Detect leaks and anomalies instantly with advanced AI algorithms"
          />
          <FeatureCard
            icon={<BarChart3 className="w-12 h-12 text-primary-600" />}
            title="Usage Analytics"
            description="Track and visualize water consumption patterns over time"
          />
          <FeatureCard
            icon={<Bell className="w-12 h-12 text-primary-600" />}
            title="Smart Alerts"
            description="Get instant notifications for leaks and unusual usage"
          />
          <FeatureCard
            icon={<Calendar className="w-12 h-12 text-primary-600" />}
            title="Smart Scheduling"
            description="Optimize water usage with intelligent appliance scheduling"
          />
          <FeatureCard
            icon={<Shield className="w-12 h-12 text-primary-600" />}
            title="Bill Estimation"
            description="Predict and manage your water bills effectively"
          />
          <FeatureCard
            icon={<Droplets className="w-12 h-12 text-primary-600" />}
            title="Water Conservation"
            description="Get personalized recommendations to reduce water waste"
          />
        </div>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="card text-center hover:shadow-lg transition-shadow">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
