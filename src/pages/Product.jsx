import Navbar from "../components/Navbar"
import { Link } from "react-router-dom"

const products = [
  {
    id: 1,
    name: "Nike Air Max",
    price: "₹5,999",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 2,
    name: "Adidas Ultraboost",
    price: "₹6,499",
    image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 3,
    name: "Puma RS-X",
    price: "₹4,999",
    image: "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 4,
    name: "New Balance 574",
    price: "₹5,499",
    image: "https://images.unsplash.com/photo-1595341888016-a392ef81b7de?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 5,
    name: "Converse Run Star",
    price: "₹3,999",
    image: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 6,
    name: "Reebok Zig Kinetica",
    price: "₹4,499",
    image: "https://images.unsplash.com/photo-1588361861040-ac9b1018f6d5?auto=format&fit=crop&w=800&q=80"
  }
]

function Product() {
  return (
    <div className="bg-gray-50 min-h-screen">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-20">

        <h1 className="text-4xl font-bold mb-4 text-center">
          Explore Our Collection 👟
        </h1>

        <p className="text-gray-600 text-center mb-16">
          Try before you buy with our AI-powered virtual fitting experience.
        </p>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">

          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-3xl shadow-lg 
                         hover:shadow-2xl 
                         transition duration-300 
                         overflow-hidden group"
            >
              <div className="overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-[280px] object-cover 
                             group-hover:scale-110 
                             transition duration-500"
                />
              </div>

              <div className="p-6">
                <h2 className="text-xl font-semibold mb-2">
                  {product.name}
                </h2>

                <p className="text-gray-600 mb-4">
                  {product.price}
                </p>

                <Link
                  to="/try-on"
                  className="block text-center py-3 rounded-xl 
                             bg-gradient-to-r from-blue-600 to-indigo-600 
                             text-white font-semibold 
                             hover:scale-[1.03] 
                             transition duration-300"
                >
                  Try in AR 🚀
                </Link>
              </div>
            </div>
          ))}

        </div>

      </div>
    </div>
  )
}

export default Product