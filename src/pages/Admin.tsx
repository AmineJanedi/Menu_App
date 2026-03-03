import React, { useEffect, useState } from 'react';
import { listenOrders, updateOrder } from '../firebase/client';
import { format } from 'date-fns';
import { collection, query, where, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase/client";

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  note?: string;
  subtotal?: number;
}

interface Order {
  id: string;
  tableNumber?: string;
  items?: OrderItem[];
  total?: number;
  status?: 'pending' | 'served';
  appliedPromo?: string;  // ← nouveau champ
  createdAt?: { toDate: () => Date } | string;
  clientCreatedAt?: string;
}

const Admin: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = listenOrders((list) => {
      setOrders(list as Order[]);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const markAsServed = async (id: string) => {
    try {
      await updateOrder(id, { status: 'served' });
    } catch (err) {
      console.error('Failed to update order:', err);
    }
  };

  // Fonction pour appliquer un code promo
  const applyPromoCode = async (orderId: string, code: string) => {
    try {
      // Cherche le code promo dans Firestore
      const promoCol = collection(db, "adminPromoCodes");
      const q = query(promoCol, where("code", "==", code));
      const querySnap = await getDocs(q);

      if (querySnap.empty) {
        alert("Ce code promo n'existe pas ou a déjà été utilisé !");
        return;
      }

      // Appliquer le code à la commande
      await updateOrder(orderId, { appliedPromo: code });

      // Supprimer le code promo de la collection adminPromoCodes
      querySnap.forEach(async (docSnap) => {
        await deleteDoc(doc(db, "adminPromoCodes", docSnap.id));
      });

      alert(`Code promo ${code} appliqué avec succès !`);
    } catch (err) {
      console.error("Erreur lors de l'application du code promo :", err);
    }
  };

  const renderDate = (o: Order) => {
    const c = o.createdAt;
    if (c && typeof (c as any).toDate === 'function') {
      return format((c as any).toDate(), 'dd/MM/yyyy HH:mm');
    }
    if (o.clientCreatedAt) {
      try {
        return format(new Date(o.clientCreatedAt), 'dd/MM/yyyy HH:mm');
      } catch {
        return o.clientCreatedAt;
      }
    }
    return '-';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tableau d'administration</h1>
            <p className="text-sm text-gray-600">Commandes reçues (sauvegardées dans Firestore)</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-600">Chargement des commandes...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-8 text-gray-600">Aucune commande pour le moment.</div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow p-4 border border-gray-200">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-semibold text-gray-900">Commande #{order.id}</h3>
                      <span className="text-sm text-gray-600">Table: {order.tableNumber || '-'}</span>
                      <span className="text-sm text-gray-500">• {renderDate(order)}</span>
                    </div>
                    <div className="mt-3 text-sm text-gray-700">
                      {order.items && order.items.length > 0 ? (
                        <ul className="space-y-2">
                          {order.items.map((it) => (
                            <li key={it.id} className="flex justify-between">
                              <div>
                                <div className="font-medium">{it.name} x{it.quantity}</div>
                                <div className="text-xs text-gray-500">{it.note || ''}</div>
                              </div>
                              <div className="font-semibold">{((it.subtotal ?? it.price * it.quantity)).toFixed(2)} DT</div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-gray-500">Aucun détail d'articles.</div>
                      )}
                    </div>

                    {/* Champ pour appliquer le code promo */}
                    {!order.appliedPromo && (
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Entrez un code promo"
                          className="border rounded px-2 py-1 text-sm"
                          id={`promo-${order.id}`}
                        />
                        
                        <button
                          onClick={() => {
                            const input = document.getElementById(`promo-${order.id}`) as HTMLInputElement;
                            if (input && input.value) applyPromoCode(order.id, input.value);
                          }}
                          className="px-3 py-1 bg-green-600 text-white rounded text-sm"
                        >
                          Appliquer
                        </button>
                        
                      </div>
                      
                    )}

                    {order.appliedPromo && (
                      <div className="mt-2 text-green-700 font-semibold">
                        Code promo appliqué : {order.appliedPromo}
                      </div>
                    )}

                  </div>

                  <div className="text-right">
                    <div className="text-lg font-bold text-blue-600 mb-2">{(order.total ?? 0).toFixed(2)} DT</div>
                    <div className="mb-2">
                      <span className={`px-2 py-1 text-xs rounded ${
                        order.status === 'served'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {order.status || 'pending'}
                      </span>
                    </div>
                    {order.status !== 'served' && (
                      <button
                        onClick={() => markAsServed(order.id)}
                        className="px-3 py-2 bg-blue-600 text-white rounded hover:opacity-90 text-sm"
                      >
                        Marquer servi
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;