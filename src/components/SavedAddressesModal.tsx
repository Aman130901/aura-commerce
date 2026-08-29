import React, { useState } from 'react';
import { ShippingAddress, UserProfile } from '../types';
import { api } from '../services/api';
import { MapPin, Plus, Trash2, X, Check, Building, Home } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onRefreshProfile: () => void;
}

export const SavedAddressesModal: React.FC<Props> = ({
  isOpen,
  onClose,
  userProfile,
  onRefreshProfile
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('Home');
  const [fullName, setFullName] = useState(userProfile.name);
  const [phone, setPhone] = useState('+1 (555) 234-8901');
  const [addressLine1, setAddressLine1] = useState('');
  const [city, setCity] = useState('San Francisco');
  const [state, setState] = useState('California');
  const [postalCode, setPostalCode] = useState('94107');
  const [country, setCountry] = useState('United States');
  const [isDefault, setIsDefault] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.saveAddress({
        title,
        fullName,
        phone,
        addressLine1,
        city,
        state,
        postalCode,
        country,
        isDefault
      });
      setShowAddForm(false);
      setAddressLine1('');
      onRefreshProfile();
    } catch (err) {
      alert('Failed to save address');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteAddress(id);
      onRefreshProfile();
    } catch (err) {
      alert('Failed to delete address');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden border border-neutral-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-neutral-50/50">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-neutral-900" />
            <h2 className="text-base font-bold text-neutral-900">Saved Address Book</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-200/50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-neutral-500 font-medium">
              Addresses stored for express 1-click checkout
            </span>
            {!showAddForm && (
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-1 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Address
              </button>
            )}
          </div>

          {/* Add Address Form */}
          {showAddForm && (
            <form onSubmit={handleSave} className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-3 text-xs">
              <div className="font-bold text-neutral-900 text-xs">New Delivery Address</div>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Address Label</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Home, Studio, Beach House"
                    className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Address Line</label>
                <input
                  type="text"
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="Street and suite number"
                  className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-600 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-600 mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Postal Code</label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="defaultCheck"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="rounded text-neutral-900"
                />
                <label htmlFor="defaultCheck" className="text-[11px] text-neutral-700 font-medium">
                  Set as default shipping address
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 text-neutral-600 hover:bg-neutral-200/50 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-1.5 bg-neutral-900 text-white rounded-xl font-semibold shadow-xs"
                >
                  {saving ? 'Saving...' : 'Save Address'}
                </button>
              </div>
            </form>
          )}

          {/* List of Saved Addresses */}
          <div className="space-y-3">
            {userProfile.savedAddresses.map((addr) => (
              <div
                key={addr.id}
                className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200/80 flex items-start justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-neutral-900">{addr.title}</span>
                    {addr.isDefault && (
                      <span className="px-2 py-0.2 rounded-full bg-neutral-900 text-white text-[10px] font-semibold">
                        Default
                      </span>
                    )}
                  </div>
                  <div className="text-neutral-700 font-medium">{addr.fullName}</div>
                  <div className="text-neutral-500">
                    {addr.addressLine1}, {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                  </div>
                  <div className="text-[11px] text-neutral-400 font-mono">{addr.phone}</div>
                </div>

                <button
                  onClick={() => handleDelete(addr.id)}
                  className="p-1.5 text-neutral-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
