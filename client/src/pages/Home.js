import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Users, 
  MessageSquare, 
  BarChart3, 
  Star,
  ArrowRight,
  Play
} from 'lucide-react';

const Home = () => {
  const features = [
    {
      icon: Users,
      title: 'Expert Interviewers',
      description: 'Connect with experienced professionals from top companies who conduct real interviews.'
    },
    {
      icon: Calendar,
      title: 'Flexible Scheduling',
      description: 'Book interviews at your convenience with our easy-to-use scheduling system.'
    },
    {
      icon: MessageSquare,
      title: 'Detailed Feedback',
      description: 'Get comprehensive feedback reports with actionable insights to improve your skills.'
    },
    {
      icon: BarChart3,
      title: 'Progress Tracking',
      description: 'Monitor your improvement over time with detailed analytics and performance metrics.'
    }
  ];

  const stats = [
    { number: '10,000+', label: 'Interviews Conducted' },
    { number: '5,000+', label: 'Students Helped' },
    { number: '500+', label: 'Expert Interviewers' },
    { number: '95%', label: 'Success Rate' }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Software Engineer at Google',
      content: 'The mock interviews helped me land my dream job at Google. The feedback was incredibly detailed and actionable.',
      rating: 5
    },
    {
      name: 'Michael Chen',
      role: 'Product Manager at Microsoft',
      content: 'I improved my interview skills significantly through regular practice sessions. Highly recommended!',
      rating: 5
    },
    {
      name: 'Emily Rodriguez',
      role: 'Data Scientist at Amazon',
      content: 'The interviewers were professional and provided excellent guidance. Worth every penny!',
      rating: 5
    }
  ];

  const faqs = [
    {
      q: 'What is a mock interview?',
      a: 'A mock interview is a practice interview conducted by an experienced interviewer to help you prepare for real job interviews. You will receive structured feedback and a report.'
    },
    {
      q: 'Who conducts the interviews?',
      a: 'Human interviewers with real-world hiring experience from various companies and domains. We match by role, level, and specialty.'
    },
    {
      q: 'How do I book a slot?',
      a: 'Browse available interviewers and slots, pick a time that works for you, and confirm the booking. If none fit, you can request an alternative time.'
    },
    {
      q: 'Can I do the interview online?',
      a: 'Yes. Most sessions happen online using your preferred video platform (Zoom/Meet). The meeting link will be shared after confirmation.'
    },
    {
      q: 'Do I get a written report?',
      a: 'Yes. After the session, your interviewer prepares a detailed report covering strengths, areas to improve, and next steps. You can also download it as a PDF.'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="text-white"
            >
              <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
                Mock Interviews with
                <span className="block text-yellow-300">Real, Experienced Interviewers</span>
              </h1>
              <p className="text-xl lg:text-2xl mb-8 text-primary-100">
                Book a live session with a human interviewer, practice real questions, and
                receive a structured feedback report to level up for the real interview.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/bookings"
                  className="btn btn-lg bg-white text-primary-600 hover:bg-primary-50 inline-flex items-center justify-center"
                >
                  Book a Mock Interview
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
                <Link
                  to="/register"
                  className="btn btn-lg border-2 border-white text-white hover:bg-white hover:text-primary-600 inline-flex items-center justify-center"
                >
                  Become an Interviewer
                </Link>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                <div className="space-y-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">Human-Led Sessions</h3>
                      <p className="text-primary-100">Practice with experienced pros</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">Flexible Scheduling</h3>
                      <p className="text-primary-100">Pick a slot that suits you</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                      <MessageSquare className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">Detailed Feedback</h3>
                      <p className="text-primary-100">Actionable insights & report</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl lg:text-4xl font-bold text-primary-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-secondary-600 font-medium">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-secondary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-secondary-900 mb-4">
              Why Choose Our Platform?
            </h2>
            <p className="text-xl text-secondary-600 max-w-3xl mx-auto">
              We provide everything you need to succeed in your interviews with 
              experienced professionals and comprehensive feedback.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="card hover-lift p-6 text-center"
              >
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold text-secondary-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-secondary-600">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-secondary-900 mb-4">
              How Does This Work?
            </h2>
            <p className="text-xl text-secondary-600 max-w-3xl mx-auto">
              Unlock your interview success in 3 simple steps.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Choose Interviewer & Slot',
                description: 'Browse experts by role/level and pick a convenient time. Request an alternative if needed.',
                icon: Users
              },
              {
                step: '02',
                title: 'Join Your Mock Interview',
                description: 'Meet your interviewer online and practice real questions for your target role.',
                icon: Calendar
              },
              {
                step: '03',
                title: 'Get Expert Feedback',
                description: 'Receive a structured feedback report with strengths, gaps, and next steps.',
                icon: MessageSquare
              }
            ].map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="text-center relative"
              >
                <div className="w-20 h-20 bg-primary-600 text-white rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold">
                  {step.step}
                </div>
                <h3 className="text-xl font-semibold text-secondary-900 mb-4">
                  {step.title}
                </h3>
                <p className="text-secondary-600">
                  {step.description}
                </p>
                {index < 2 && (
                  <div className="hidden md:block absolute top-10 left-1/2 w-full h-0.5 bg-primary-200 transform translate-x-1/2" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-secondary-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-secondary-900 mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-secondary-600">Answers to common questions about our human-led mock interviews.</p>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((item, idx) => (
              <details key={idx} className="card p-4">
                <summary className="cursor-pointer list-none flex justify-between items-center">
                  <span className="text-lg font-semibold text-secondary-900">{item.q}</span>
                  <span className="ml-4 text-primary-600">+</span>
                </summary>
                <div className="mt-3 text-secondary-700">{item.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-secondary-900 mb-4">
              What Our Users Say
            </h2>
            <p className="text-xl text-secondary-600 max-w-3xl mx-auto">
              Join thousands of successful candidates who landed their dream jobs with our help.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="card p-6"
              >
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-secondary-600 mb-6 italic">
                  "{testimonial.content}"
                </p>
                <div>
                  <div className="font-semibold text-secondary-900">
                    {testimonial.name}
                  </div>
                  <div className="text-secondary-500 text-sm">
                    {testimonial.role}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-white"
          >
            <h2 className="text-3xl lg:text-4xl font-bold mb-6">
              Ready to Ace Your Next Interview?
            </h2>
            <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
              Join thousands of successful candidates who improved their interview skills 
              and landed their dream jobs with our platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="btn btn-lg bg-white text-primary-600 hover:bg-primary-50 inline-flex items-center justify-center"
              >
                Start Your Journey
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <Link
                to="/interviewers"
                className="btn btn-lg border-2 border-white text-white hover:bg-white hover:text-primary-600 inline-flex items-center justify-center"
              >
                Browse Interviewers
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
