import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Suggestion = {
  title: string;
  focus: string;
  minutes: number;
  difficulty: string;
  reason: string;
};

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJson<{ suggestions: Suggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setSuggestions(data.suggestions))
      .catch(() => setError('Unable to load workout suggestions'));
  }, []);

  if (error) {
    return (
      <section className="card h-100">
        <div className="card-body">
          <h2 className="h4">Workout suggestions</h2>
          <p>Recommend workouts from activity patterns.</p>
          <div role="alert" className="alert alert-danger">
            {error}
          </div>
        </div>
      </section>
    );
  }

  if (suggestions === null) {
    return (
      <section className="card h-100">
        <div className="card-body">
          <h2 className="h4">Workout suggestions</h2>
          <p>Recommend workouts from activity patterns.</p>
          <p role="status">Loading...</p>
        </div>
      </section>
    );
  }

  if (suggestions.length === 0) {
    return (
      <section className="card h-100">
        <div className="card-body">
          <h2 className="h4">Workout suggestions</h2>
          <p>Recommend workouts from activity patterns.</p>
          <p>No workout suggestions found</p>
        </div>
      </section>
    );
  }

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Workout suggestions</h2>
        <p>Recommend workouts from activity patterns.</p>
        <div>
          {suggestions.map((suggestion, index) => (
            <div key={index} className="mb-3">
              <h3 className="h6">{suggestion.title}</h3>
              <p className="mb-1">
                <strong>Focus:</strong> {suggestion.focus}
              </p>
              <p className="mb-1">
                <strong>Duration:</strong> {suggestion.minutes} minutes
              </p>
              <p className="mb-1">
                <strong>Difficulty:</strong> {suggestion.difficulty}
              </p>
              <p className="text-muted">
                <strong>Reason:</strong> {suggestion.reason}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
