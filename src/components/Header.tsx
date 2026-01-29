import React from 'react';
    import { ShoppingCart } from 'lucide-react';

    interface HeaderProps {
      cartItemsCount: number;
      onCartClick: () => void;
    }

    const Header: React.FC<HeaderProps> = ({ cartItemsCount, onCartClick }) => {
      return (
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <img 
                  src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=60&h=60&fit=crop&crop=center" 
                  alt="Logo Restaurant"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Restaurant Le Dôme</h1>
                  <p className="text-sm text-gray-600">Menu en ligne créé par Boosting 🚀</p>
                </div>
              </div>
              <button
                onClick={onCartClick}
                className="relative p-3 bg-primary text-white rounded-full hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                aria-label="Voir le panier"
              >
                <ShoppingCart className="w-6 h-6" />
                {cartItemsCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-medium">
                    {cartItemsCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>
      );
    };

    export default Header;