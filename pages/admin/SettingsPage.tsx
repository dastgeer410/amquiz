import React, { useState } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { validateApiKey } from '../../services/quizGenerator';

const SettingsPage: React.FC = () => {
  const apiKeyExists = !!process.env.API_KEY;
  const [validationStatus, setValidationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleValidate = async () => {
    setValidationStatus('loading');
    setValidationError(null);
    const result = await validateApiKey();
    if (result.success) {
      setValidationStatus('success');
    } else {
      setValidationStatus('error');
      setValidationError(result.error || 'An unknown error occurred.');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">⚙️ Settings</h1>
      
      <Card>
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Gemini API Key Status</h2>
        <div className="flex items-center space-x-4">
          {apiKeyExists ? (
            <span className="px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200">
              Active
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full text-sm font-semibold bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200">
              Not Configured
            </span>
          )}
          <p className="text-gray-600 dark:text-gray-300">
            {apiKeyExists 
              ? 'The Gemini API key is configured correctly. AI features are enabled.'
              : 'The Gemini API key is missing. AI features like quiz generation are disabled.'
            }
          </p>
        </div>
        {!apiKeyExists && (
            <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-500 rounded-r-md">
                <h3 className="font-bold text-yellow-800 dark:text-yellow-200">Action Required</h3>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    To enable AI features, the application administrator must set the <code>API_KEY</code> environment variable in the deployment environment. This application reads the key directly from the environment for security purposes.
                </p>
            </div>
        )}

        {apiKeyExists && (
          <div className="mt-6 border-t dark:border-gray-700 pt-4">
            <Button onClick={handleValidate} isLoading={validationStatus === 'loading'} disabled={!apiKeyExists}>
              Validate API Key
            </Button>
            {validationStatus === 'success' && (
              <p className="mt-2 text-green-600">✅ API Key is valid and working correctly.</p>
            )}
            {validationStatus === 'error' && (
              <div className="mt-2 text-red-600">
                <p>❌ API Key validation failed.</p>
                <p className="text-sm">{validationError}</p>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};

export default SettingsPage;