import React, { useState } from 'react';
    import { X, Minus, Plus, MessageCircle } from 'lucide-react';
    
    export interface CartItem {
      id: string;
      name: string;
      price: number;
      quantity: number;
      note: string;
    }
    
    interface CartProps {
      isOpen: boolean;
      onClose: () => void;
      items: CartItem[];
      onUpdateQuantity: (id: string, quantity: number) => void;
      onUpdateNote: (id: string, note: string) => void;
      onRemoveItem: (id: string) => void;
    }
    
    const Cart: React.FC<CartProps> = ({
      isOpen,
      onClose,
      items,
      onUpdateQuantity,
      onUpdateNote,
      onRemoveItem
    }) => {
      const [notes, setNotes] = useState<{ [key: string]: string }>({});
      const [tableNumber, setTableNumber] = useState<string>(''); // '' = not selected
    
      const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    
      const handleNoteChange = (id: string, note: string) => {
        setNotes(prev => ({ ...prev, [id]: note }));
        onUpdateNote(id, note);
      };
    
      const generateWhatsAppMessage = () => {
        const now = new Date();
        const dateStr = now.toLocaleDateString('fr-FR');
        const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        
        let message = `🍽️ *NOUVELLE COMMANDE*\n\n`;
        message += `📅 Date: ${dateStr}\n`;
        message += `🕐 Heure: ${timeStr}\n`;
        if (tableNumber) {
          message += `🏷️ Numéro de table: ${tableNumber}\n`;
        }
        message += `\n📋 *DÉTAILS DE LA COMMANDE:*\n`;
        
        items.forEach((item, index) => {
          message += `\n${index + 1}. *${item.name}*\n`;
          message += `   Quantité: ${item.quantity}\n`;
          message += `   Prix unitaire: ${item.price} €\n`;
          if (item.note) {
            message += `   Note: ${item.note}\n`;
          }
          message += `   Sous-total: ${(item.price * item.quantity).toFixed(2)} €\n`;
        });
        
        message += `\n💰 *TOTAL À PAYER: ${total.toFixed(2)} €*\n\n`;
        message += `Merci pour votre commande ! 🙏`;
        
        return encodeURIComponent(message);
      };
    
      const handleWhatsAppOrder = () => {
        if (!tableNumber) {
          // Defensive: should be disabled in UI, but prevent accidental send
          alert('Veuillez sélectionner le numéro de table avant de commander.');
          return;
        }
        const message = generateWhatsAppMessage();
        const phoneNumber = "+33671341199"; // Remplacer par le vrai numéro
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
        window.open(whatsappUrl, '_blank');
      };
    
      if (!isOpen) return null;
    
      return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Mon Panier</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                aria-label="Fermer le panier"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
    
            <div className="p-4">
              {items.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">Votre panier est vide</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {items.map((item) => (
                      <div key={item.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <h3 className="font-semibold text-gray-900">{item.name}</h3>
                          <button
                            onClick={() => onRemoveItem(item.id)}
                            className="text-red-500 hover:text-red-700 p-1 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded"
                            aria-label="Supprimer l'article"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <button
                              onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                              className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                              aria-label="Diminuer la quantité"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="font-medium text-lg">{item.quantity}</span>
                            <button
                              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                              className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                              aria-label="Augmenter la quantité"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                          <span className="font-bold text-primary">
                            {(item.price * item.quantity).toFixed(2)} €
                          </span>
                        </div>
    
                        <textarea
                          placeholder="Note spéciale (ex: sans piment, extra fromage...)"
                          value={notes[item.id] || item.note || ''}
                          onChange={(e) => handleNoteChange(item.id, e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded-md text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                          rows={2}
                        />
                      </div>
                    ))}
                  </div>
    
                  <div className="border-t border-gray-200 pt-4 space-y-4">
                    <div>
                      <label htmlFor="tableSelect" className="block text-sm font-medium text-gray-700 mb-2">
                        Numéro de table
                      </label>
                      <select
                        id="tableSelect"
                        value={tableNumber}
                        onChange={(e) => setTableNumber(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        aria-label="Numéro de table"
                      >
                        <option value="">Sélectionnez le numéro de table / à emporter </option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                        <option value="5">5</option>
                        <option value="6">à emporter</option>
                      </select>
                      {!tableNumber && (
                        <p className="mt-2 text-xs text-red-600">Le numéro de table est requis pour commander.</p>
                      )}
                    </div>
    
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xl font-bold text-gray-900">Total:</span>
                      <span className="text-2xl font-bold text-primary">{total.toFixed(2)} €</span>
                    </div>
                    
                    <button
                      onClick={handleWhatsAppOrder}
                      disabled={items.length === 0 || !tableNumber}
                      className={`w-full text-white py-3 px-4 rounded-lg font-semibold flex items-center justify-center space-x-2 transition-colors focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 ${
                        items.length === 0 || !tableNumber
                          ? 'bg-green-300 cursor-not-allowed'
                          : 'bg-green-600 hover:bg-green-700'
                      }`}
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>Commander via WhatsApp</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      );
    };
    
    export default Cart;