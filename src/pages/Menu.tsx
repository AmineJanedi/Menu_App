// Menu.tsx
import React, { useState, useMemo } from 'react';
import Header from '../components/Header';
import CategoryFilter from '../components/CategoryFilter';
import ProductCard from '../components/ProductCard';
import type { Product } from '../components/ProductCard';
import Cart from '../components/Cart';
import type { CartItem } from '../components/Cart';
import { db } from '../firebase/client';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from "react-router-dom"; // si tu utilises react-router

const Menu: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [tableNumber, setTableNumber] = useState('');
  const navigate = useNavigate();

  

  const products: Product[] = [
    {
      id: '1',
      name: 'Nems de rougets à la tapenade',
      description: 'Salade composée, sauce vierge aux tomates confites et olives noires',
      price: 18,
      image: 'https://meditea.eu/382-large_default/filet-de-rouget-a-la-tapenade.jpg',
      category: 'Entrées'
    },
    {
      id: '2',
      name: 'Salade Romaine au poulet croustillant',
      description: 'Croûtons, copeaux de Parmesan, sauce César',
      price: 2.8,
      image: 'https://recettes.precuttech.com/wp-content/uploads/2025/03/Salade-Cesar-Poulet-Pane-1.jpg',
      category: 'Entrées'
    },
    {
      id: '3',
      name: 'Risotto crémeux aux asperges vertes',
      description: 'Pecorino',
      price: 12.5,
      image: 'https://adc-dev-images-recipes.s3.eu-west-1.amazonaws.com/REP_jla_svf_20081_risotto_quinoa_asperges_vertes.jpg',
      category: 'Plats'
    },
    {
      id: '4',
      name: 'Dessert du jour',
      description: 'Selon l’inspiration du chef',
      price: 15.0,
      image: 'https://www.shutterstock.com/image-photo/vertical-shot-female-chef-hold-600nw-2517744083.jpg',
      category: 'Desserts'
    },
    {
      id: '5',
      name: 'Tiramisu',
      description: 'Dessert italien traditionnel au café et mascarpone',
      price: 6.5,
      image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&h=300&fit=crop',
      category: 'Desserts'
    },
    {
      id: '6',
      name: 'Jus d\'Orange Frais',
      description: 'Jus d\'orange pressé à la minute, 100% naturel',
      price: 4.0,
      image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400&h=300&fit=crop',
      category: 'Boissons'
    },
    {
      id: '7',
      name: 'Pizza Margherita',
      description: 'Pizza traditionnelle avec tomate, mozzarella et basilic',
      price: 18.0,
      image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=400&h=300&fit=crop',
      category: 'Plats'
    },
    {
      id: '8',
      name: 'Muffin aux Myrtilles',
      description: 'Muffin moelleux aux myrtilles fraîches',
      price: 4.5,
      image: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=400&h=300&fit=crop',
      category: 'Pâtisseries'
    }
  ];

  const categories = ['Tous', ...Array.from(new Set(products.map(p => p.category)))];

  const filteredProducts = useMemo(() => {
    return activeCategory === 'Tous'
      ? products
      : products.filter(product => product.category === activeCategory);
  }, [activeCategory]);

  const cartItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // --- CART HANDLERS ---
  const handleAddToCart = (product: Product) => {
    setCartItems(prev => {
      const existingItem = prev.find(item => item.id === product.id);
      if (existingItem) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { id: product.id, name: product.name, price: product.price, quantity: 1, note: '' }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(id);
      return;
    }
    setCartItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const handleUpdateNote = (id: string, note: string) => {
    setCartItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, note } : item
      )
    );
  };

  const handleRemoveItem = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

 const handleConfirmOrder = async () => {
  if (cartItems.length === 0) return;
  if (!tableNumber) {
    alert('Veuillez saisir le numéro de table');
    return;
  }
  setIsSaving(true);
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      tableNumber,
      items: cartItems,
      total: cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
      status: 'pending',
      createdAt: serverTimestamp()
    });

    // Naviguer vers la page de suivi de commande avec l'ID
    navigate(`/order-status/${docRef.id}`);

    setCartItems([]);
    setIsCartOpen(false);
    setTableNumber('');
  } catch (err) {
    console.error(err);
    alert('Erreur lors de l’enregistrement de la commande');
  } finally {
    setIsSaving(false);
  }
};
  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        cartItemsCount={cartItemsCount}
        onCartClick={() => setIsCartOpen(true)}
      />

      <CategoryFilter
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={handleAddToCart}
              cartItem={cartItems.find(ci => ci.id === product.id)}
              onUpdateQuantity={handleUpdateQuantity}
              onUpdateNote={handleUpdateNote}
            />
          ))}
        </div>
      </main>

      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onUpdateNote={handleUpdateNote}
        onRemoveItem={handleRemoveItem}
        onConfirmOrder={handleConfirmOrder} // ✅ added
        isSaving={isSaving}               // ✅ added
        tableNumber={tableNumber}               // ← ajouté
  setTableNumber={setTableNumber} 
      />
    </div>
  );
};

export default Menu;