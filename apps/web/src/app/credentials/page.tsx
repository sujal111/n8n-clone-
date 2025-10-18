'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Trash2, ArrowLeft, Key } from 'lucide-react';
import axios from 'axios';
import { Credential, CredentialType } from '@n8n-clone/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function CredentialsPage() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCredentials();
  }, []);

  const fetchCredentials = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/credentials`);
      setCredentials(response.data);
    } catch (error) {
      console.error('Error fetching credentials:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteCredential = async (id: string) => {
    if (!confirm('Are you sure you want to delete this credential?')) return;

    try {
      await axios.delete(`${API_URL}/api/credentials/${id}`);
      fetchCredentials();
    } catch (error) {
      console.error('Error deleting credential:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link href="/" className="p-2 hover:bg-gray-100 rounded-lg">
                <ArrowLeft size={20} />
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">Credentials</h1>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-600">Manage your API keys and credentials</p>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus size={20} />
            New Credential
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : credentials.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <Key size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 mb-4">No credentials yet</p>
            <button
              onClick={() => setShowModal(true)}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Create your first credential
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {credentials.map((credential) => (
              <div
                key={credential.id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {credential.name}
                    </h3>
                    <span className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                      {credential.type}
                    </span>
                  </div>
                  <button
                    onClick={() => deleteCredential(credential.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <p className="text-sm text-gray-500">
                  Created {new Date(credential.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <CredentialModal
          onClose={() => setShowModal(false)}
          onSave={() => {
            setShowModal(false);
            fetchCredentials();
          }}
        />
      )}
    </div>
  );
}

function CredentialModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: () => void;
}) {
  const [name, setName] = useState('');
  const [type, setType] = useState<CredentialType>(CredentialType.TELEGRAM);
  const [data, setData] = useState<Record<string, string>>({});

  const handleSave = async () => {
    try {
      await axios.post(`${API_URL}/api/credentials`, {
        name,
        type,
        data,
      });
      onSave();
    } catch (error) {
      console.error('Error creating credential:', error);
      alert('Failed to create credential');
    }
  };

  const renderFields = () => {
    switch (type) {
      case CredentialType.TELEGRAM:
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bot Token
            </label>
            <input
              type="text"
              value={data.botToken || ''}
              onChange={(e) => setData({ ...data, botToken: e.target.value })}
              placeholder="123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        );

      case CredentialType.RESEND:
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                API Key
              </label>
              <input
                type="text"
                value={data.apiKey || ''}
                onChange={(e) => setData({ ...data, apiKey: e.target.value })}
                placeholder="re_..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                From Email (optional)
              </label>
              <input
                type="email"
                value={data.fromEmail || ''}
                onChange={(e) => setData({ ...data, fromEmail: e.target.value })}
                placeholder="noreply@yourdomain.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </>
        );

      case CredentialType.ANTHROPIC:
      case CredentialType.OPENAI:
      case CredentialType.GEMINI:
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              API Key
            </label>
            <input
              type="text"
              value={data.apiKey || ''}
              onChange={(e) => setData({ ...data, apiKey: e.target.value })}
              placeholder="sk-..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">New Credential</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <Plus size={20} className="rotate-45" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Credential"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value as CredentialType);
                setData({});
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value={CredentialType.TELEGRAM}>Telegram</option>
              <option value={CredentialType.RESEND}>Resend (Email)</option>
              <option value={CredentialType.ANTHROPIC}>Anthropic</option>
              <option value={CredentialType.OPENAI}>OpenAI</option>
              <option value={CredentialType.GEMINI}>Google Gemini</option>
            </select>
          </div>

          {renderFields()}
        </div>

        <div className="flex justify-end gap-2 p-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
