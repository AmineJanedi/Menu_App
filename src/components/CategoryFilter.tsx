import React from 'react';

    interface CategoryFilterProps {
      categories: string[];
      activeCategory: string;
      onCategoryChange: (category: string) => void;
    }

    const CategoryFilter: React.FC<CategoryFilterProps> = ({ 
      categories, 
      activeCategory, 
      onCategoryChange 
    }) => {
      return (
        <div className="bg-white border-b border-gray-200 sticky top-20 z-40">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex space-x-2 overflow-x-auto scrollbar-hide">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => onCategoryChange(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                    activeCategory === category
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    };

    export default CategoryFilter;