import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import type { CartItem } from './Cart';
import ImageModal from './ImageModal';   // ← importe ici

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
}

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  cartItem?: CartItem;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onUpdateNote: (id: string, note: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  cartItem,
  onUpdateQuantity,
  onUpdateNote
}) => {
  const quantity = cartItem?.quantity ?? 0;
  const showControls = quantity >= 1;

  // État pour le modal image
  const [isImageOpen, setIsImageOpen] = useState(false);

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
        {/* Image cliquable */}
        <div 
          className="cursor-pointer"
          onClick={() => setIsImageOpen(true)}
        >
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-48 object-cover transition-transform hover:scale-105"
            loading="lazy"
          />
        </div>

        <div className="p-4">
          <div className="flex justify-between items-start mb-2 gap-3">
            <h3 className="text-lg font-semibold text-gray-900 flex-1 line-clamp-2">
              {product.name}
            </h3>
            <span className="text-lg font-bold text-primary shrink-0 whitespace-nowrap">
              {product.price.toFixed(2)} €
            </span>
          </div>

          <p className="text-gray-600 text-sm mb-4 max-h-24 overflow-y-auto pr-1">
            {product.description}
          </p>

          {showControls ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                    className="w-9 h-9 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    aria-label="Diminuer la quantité"
                  >
                    <Minus className="w-4 h-4" />
                  </button>

                  <span className="font-medium text-lg w-8 text-center">{quantity}</span>

                  <button
                    onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                    className="w-9 h-9 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    aria-label="Augmenter la quantité"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <span className="font-bold text-primary">
                  {(product.price * quantity).toFixed(2)} €
                </span>
              </div>

              <textarea
                placeholder="Note spéciale (ex: sans piment, extra fromage...)"
                value={cartItem?.note || ''}
                onChange={(e) => onUpdateNote(product.id, e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                rows={2}
              />
            </div>
          ) : (
            <button
              onClick={() => onAddToCart(product)}
              className="w-full bg-primary text-white py-3 px-4 rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center space-x-2 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 font-medium"
            >
              <Plus className="w-5 h-5" />
              <span>Ajouter au panier</span>
            </button>
          )}
        </div>
      </div>

      {/* Modal image */}
      <ImageModal
        isOpen={isImageOpen}
        imageUrl={product.image}
        alt={product.name}
        onClose={() => setIsImageOpen(false)}
      />
    </>
  );
};

export default ProductCard;