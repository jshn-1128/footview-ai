import Navbar from "../components/Navbar"

function Contact() {
  return (
    <div className="bg-gray-50 min-h-screen">
      <Navbar />

      <div className="flex justify-center items-center py-24 px-6">
        <div className="bg-white shadow-2xl rounded-3xl p-12 w-full max-w-2xl">

          <h1 className="text-4xl font-bold mb-4 text-center">
            Get in Touch
          </h1>

          <p className="text-gray-600 text-center mb-10">
            Have questions about FootView AI? We'd love to hear from you.
          </p>

          <form className="space-y-6">

            <div>
              <label className="block mb-2 font-medium text-gray-700">
                Full Name
              </label>
              <input
                type="text"
                placeholder="John Doe"
                className="w-full px-4 py-3 rounded-xl border 
                           focus:outline-none focus:ring-2 
                           focus:ring-blue-500 transition"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl border 
                           focus:outline-none focus:ring-2 
                           focus:ring-blue-500 transition"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium text-gray-700">
                Message
              </label>
              <textarea
                rows="5"
                placeholder="Tell us how we can help..."
                className="w-full px-4 py-3 rounded-xl border 
                           focus:outline-none focus:ring-2 
                           focus:ring-blue-500 transition"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl font-semibold text-white
                         bg-gradient-to-r from-blue-600 to-indigo-600
                         shadow-lg hover:scale-[1.02]
                         transition duration-300"
            >
              Send Message
            </button>

          </form>

        </div>
      </div>
    </div>
  )
}

export default Contact