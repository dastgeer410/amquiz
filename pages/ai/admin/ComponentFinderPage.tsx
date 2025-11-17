import React, { useState, useEffect } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Spinner from '../../../components/ui/Spinner';
import { geminiService } from '../../../services/geminiService';

const ComponentFinderPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState<{ latitude: number, longitude: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ text: string, sources: any[] } | null>(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (err) => {
        setError(`Geolocation error: ${err.message}. Please enable location services.`);
      }
    );
  }, []);

  const handleSearch = async () => {
    if (!query.trim() || !location) {
      setError('Please enter a query. Location must be enabled.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await geminiService.findNearbyComponents(query, location);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Component Finder</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Find nearby suppliers for electrical components using Google Maps Grounding.</p>
      
      <div className="space-y-4">
        <div>
          <label htmlFor="query" className="block text-sm font-medium text-gray-700 dark:text-gray-300">What are you looking for?</label>
          <input
            id="query"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., Where can I buy Siemens contactor relays?"
            className="mt-1 block w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
          />
        </div>
        <p className="text-xs text-gray-500">
          {location ? `Searching near your location (Lat: ${location.latitude.toFixed(4)}, Lon: ${location.longitude.toFixed(4)})` : 'Getting your location...'}
        </p>
        <Button onClick={handleSearch} isLoading={isLoading} disabled={!query.trim() || !location}>
          Search Nearby
        </Button>
        {error && <p className="text-red-500">{error}</p>}
        {isLoading && <Spinner />}
        {result && (
          <div className="mt-4 p-4 border rounded-md bg-gray-50 dark:bg-gray-900/50 dark:border-gray-600">
            <h3 className="font-semibold mb-2">Result:</h3>
            <p className="whitespace-pre-wrap">{result.text}</p>
            {result.sources.length > 0 && (
              <div className="mt-4">
                <h4 className="font-semibold text-sm">Sources:</h4>
                <ul className="list-disc list-inside text-sm mt-1">
                  {result.sources.map((source, index) => (
                    <li key={index}>
                      <a href={source.maps?.uri} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                        {source.maps?.title || 'View on Google Maps'}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};

export default ComponentFinderPage;
