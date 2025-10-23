'use client';

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CollabFormCollaborator } from '../types/collab';

interface CollabFormProps {
  collaborators: CollabFormCollaborator[];
  setCollaborators: (collaborators: CollabFormCollaborator[]) => void;
  finalized: boolean;
  setFinalized: (finalized: boolean) => void;
  onSubmit?: () => void;
  submitLabel?: string;
  submitDisabled?: boolean;
  loading?: boolean;
  showFinalizedToggle?: boolean;
}

const CollabForm: React.FC<CollabFormProps> = ({ 
  collaborators, 
  setCollaborators, 
  finalized, 
  setFinalized,
  onSubmit,
  submitLabel = "Submit",
  submitDisabled = false,
  loading = false,
  showFinalizedToggle = true
}: CollabFormProps) => {
  const addCollaborator = () => {
    setCollaborators([...collaborators, { name: '', address: '', allocation: '' }]);
  };

  const removeCollaborator = (index: number) => {
    if (finalized) return; // Prevent removal if finalized
    setCollaborators(collaborators.filter((_, i) => i !== index));
  };

  const updateCollaborator = (index: number, field: keyof CollabFormCollaborator, value: string) => {
    if (finalized) return; // Prevent updates if finalized
    const updated = [...collaborators];
    
    if (field === 'allocation') {
      // Convert from UI percentage (0-100) to internal representation (0-10000)
      const percentage = parseFloat(value) || 0;
      updated[index] = { ...updated[index], [field]: (percentage * 100).toString() };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    setCollaborators(updated);
  };

  const getTotalAllocation = (): number => {
    return collaborators.reduce((sum, collab) => {
      const allocation = parseInt(collab.allocation) || 0;
      return sum + allocation;
    }, 0);
  };

  const getTotalPercentage = (): number => {
    return getTotalAllocation() / 100; // Convert from internal (10000) to UI (100)
  };

  const isValidForm = (): boolean => {
    if (collaborators.length === 0) return false;
    
    const hasEmptyFields = collaborators.some(collab => 
      !collab.name.trim() || !collab.address.trim() || !collab.allocation
    );
    
    const totalAllocation = getTotalAllocation();
    const hasDuplicateAddresses = new Set(collaborators.map(c => c.address)).size !== collaborators.length;
    
    return !hasEmptyFields && totalAllocation === 10000 && !hasDuplicateAddresses;
  };

  const totalPercentage = getTotalPercentage();

  return (
    <div className="collab-card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold">Collaborators</h3>
        {showFinalizedToggle && (
          <div className="flex items-center gap-3">
            <label htmlFor="finalized" className="text-sm font-medium text-slate-700">
              Finalized Status
            </label>
            <div className="relative inline-block w-11 h-6">
              <input
                type="checkbox"
                id="finalized"
                checked={finalized}
                onChange={(e) => setFinalized(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
            </div>
          </div>
        )}
      </div>

      {finalized && (
        <div className="collab-warning mb-4">
          <strong>Note:</strong> Allocations are finalized and will allow immediate fund distribution. 
          Updates after finalization require signatures from all collaborators.
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="collab-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Cardano Address</th>
              <th>Allocation (%)</th>
              <th className="w-16">Actions</th>
            </tr>
          </thead>
          <tbody>
            {collaborators.map((collaborator, index) => (
              <tr key={index}>
                <td>
                  <input
                    type="text"
                    value={collaborator.name}
                    onChange={(e) => updateCollaborator(index, 'name', e.target.value)}
                    placeholder="Collaborator name"
                    className="w-full px-3 py-2 border border-blue-200 rounded-lg text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    disabled={finalized}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    value={collaborator.address}
                    onChange={(e) => updateCollaborator(index, 'address', e.target.value)}
                    placeholder="addr_test1..."
                    className="w-full px-3 py-2 border border-blue-200 rounded-lg text-sm font-mono focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    disabled={finalized}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    value={collaborator.allocation ? (parseFloat(collaborator.allocation) / 100).toFixed(2) : ''}
                    onChange={(e) => updateCollaborator(index, 'allocation', e.target.value)}
                    placeholder="25.00"
                    min="0.01"
                    max="100"
                    step="0.01"
                    className="w-full px-3 py-2 border border-blue-200 rounded-lg text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    disabled={finalized}
                  />
                </td>
                <td>
                  <button
                    type="button"
                    onClick={() => removeCollaborator(index)}
                    className="p-2 hover:bg-red-100 rounded-lg text-red-600 disabled:opacity-50 transition-colors"
                    disabled={finalized || collaborators.length === 1}
                    title="Remove collaborator"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={addCollaborator}
            className="collab-button-secondary flex items-center gap-2"
            disabled={finalized}
          >
            <Plus size={16} />
            Add Collaborator
          </button>
          
          <div className={`text-sm font-semibold ${
            Math.abs(totalPercentage - 100) < 0.01 ? 'text-emerald-600' : 'text-red-600'
          }`}>
            Total: {totalPercentage.toFixed(2)}% / 100.00%
            {Math.abs(totalPercentage - 100) >= 0.01 && (
              <span className="text-slate-500 ml-2 font-normal">
                (Must equal 100%)
              </span>
            )}
          </div>
        </div>

        {onSubmit && (
          <button
            onClick={onSubmit}
            disabled={submitDisabled || !isValidForm() || loading}
            className="collab-button"
          >
            {loading ? 'Processing...' : submitLabel}
          </button>
        )}
      </div>

      {collaborators.length > 0 && !isValidForm() && (
        <div className="mt-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="font-medium mb-2">Please fix the following issues:</p>
          <ul className="list-disc list-inside space-y-1">
            {collaborators.some(c => !c.name.trim() || !c.address.trim() || !c.allocation) && (
              <li>All fields are required for each collaborator</li>
            )}
            {Math.abs(totalPercentage - 100) >= 0.01 && (
              <li>Total allocation must equal 100.00%</li>
            )}
            {new Set(collaborators.map(c => c.address)).size !== collaborators.length && (
              <li>Duplicate addresses are not allowed</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default CollabForm;
