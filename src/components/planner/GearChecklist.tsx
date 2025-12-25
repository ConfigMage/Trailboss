import { useState } from 'react';
import { Check, Plus, Trash2, Package } from 'lucide-react';
import { Button } from '../ui/Button';
import type { GearItem } from '../../types';
import { getPackedCount } from '../../lib/gear-logic';

interface GearChecklistProps {
  items: GearItem[];
  onToggle: (itemId: string) => void;
  onAdd?: (item: GearItem) => void;
  onRemove?: (itemId: string) => void;
  editable?: boolean;
}

const CATEGORY_LABELS: Record<GearItem['category'], string> = {
  essentials: 'The Essentials',
  clothing: 'Clothing',
  food: 'Food & Water',
  safety: 'Safety',
  comfort: 'Comfort',
  custom: 'Custom Items',
};

const CATEGORY_ORDER: GearItem['category'][] = [
  'essentials',
  'safety',
  'clothing',
  'food',
  'comfort',
  'custom',
];

export function GearChecklist({
  items,
  onToggle,
  onAdd,
  onRemove,
  editable = true,
}: GearChecklistProps) {
  const [newItemName, setNewItemName] = useState('');
  const { packed, total } = getPackedCount(items);
  const progress = total > 0 ? (packed / total) * 100 : 0;

  // Group items by category
  const groupedItems = CATEGORY_ORDER.reduce((acc, category) => {
    const categoryItems = items.filter((item) => item.category === category);
    if (categoryItems.length > 0) {
      acc[category] = categoryItems;
    }
    return acc;
  }, {} as Record<GearItem['category'], GearItem[]>);

  const handleAddItem = () => {
    if (!newItemName.trim() || !onAdd) return;

    const newItem: GearItem = {
      id: Math.random().toString(36).substring(2, 11),
      name: newItemName.trim(),
      category: 'custom',
      packed: false,
    };

    onAdd(newItem);
    setNewItemName('');
  };

  return (
    <div className="bg-white rounded-lg p-4">
      {/* Header with progress */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-forest" />
          <h4 className="font-medium text-gray-900">Gear Checklist</h4>
        </div>
        <div className="text-sm text-gray-500">
          {packed} / {total} packed
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-4">
        <div
          className="h-full bg-forest transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Grouped items */}
      <div className="space-y-4 max-h-[400px] overflow-y-auto">
        {Object.entries(groupedItems).map(([category, categoryItems]) => (
          <div key={category}>
            <h5 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
              {CATEGORY_LABELS[category as GearItem['category']]}
            </h5>
            <div className="space-y-1">
              {categoryItems.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
                    item.packed ? 'bg-green-50' : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <button
                    onClick={() => onToggle(item.id)}
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                      item.packed
                        ? 'bg-forest border-forest text-white'
                        : 'border-gray-300 hover:border-forest'
                    }`}
                  >
                    {item.packed && <Check className="w-3 h-3" />}
                  </button>
                  <span
                    className={`flex-1 text-sm ${
                      item.packed ? 'text-gray-500 line-through' : 'text-gray-700'
                    }`}
                  >
                    {item.name}
                  </span>
                  {editable && item.category === 'custom' && onRemove && (
                    <button
                      onClick={() => onRemove(item.id)}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Add custom item */}
      {editable && onAdd && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex gap-2">
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
              placeholder="Add custom item..."
              className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest/20 focus:border-forest"
            />
            <Button size="sm" onClick={handleAddItem} disabled={!newItemName.trim()}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
