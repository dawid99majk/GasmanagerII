import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  companyId: string;
}

export interface Cylinder {
  id: string;
  name: string;
  quantity: number;
  lastUpdated: string;
  color: string;
}

interface AppState {
  user: User | null;
  supplierName: string;
  setSupplierName: (name: string) => void;
  supplierEmail: string;
  setSupplierEmail: (email: string) => void;
  inventory: Cylinder[];
  addInventory: (items: { name: string, quantity: number, color?: string }[]) => void;
  login: (user: User) => void;
  logout: () => void;
}

const useAppStore = create<AppState>((set) => ({
  user: null,
  supplierName: '',
  setSupplierName: (name) => set({ supplierName: name }),
  supplierEmail: '',
  setSupplierEmail: (email) => set({ supplierEmail: email }),
  inventory: [
    { id: '1', name: 'Argon (Duża)', quantity: 12, lastUpdated: 'Dzisiaj, 08:30', color: '#10b981' },
    { id: '2', name: 'Tlen Medyczny', quantity: 5, lastUpdated: 'Wczoraj, 14:15', color: '#3b82f6' },
    { id: '3', name: 'Mieszanka (Co2+Ar)', quantity: 8, lastUpdated: '2 dni temu', color: '#f59e0b' },
    { id: '4', name: 'Azot', quantity: 2, lastUpdated: '3 dni temu', color: '#6366f1' },
  ],
  addInventory: (newItems) => set((state) => {
    let updatedInventory = [...state.inventory];
    
    newItems.forEach(newItem => {
      const existingIdx = updatedInventory.findIndex(item => item.name.toLowerCase() === newItem.name.toLowerCase());
      if (existingIdx >= 0) {
        updatedInventory[existingIdx].quantity += newItem.quantity;
        updatedInventory[existingIdx].lastUpdated = 'Przed chwilą';
      } else {
        updatedInventory.push({
          id: Math.random().toString(),
          name: newItem.name,
          quantity: newItem.quantity,
          lastUpdated: 'Przed chwilą',
          color: newItem.color || '#64748b'
        });
      }
    });

    return { inventory: updatedInventory };
  }),
  login: (user) => set({ user }),
  logout: () => set({ user: null }),
}));

export default useAppStore;
