import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = {
  _id: string;
  name: string;
  mascot: string;
  members: string[];
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch(() => setError('Unable to load teams'));
  }, []);

  if (error) {
    return (
      <section className="card h-100">
        <div className="card-body">
          <h2 className="h4">Teams</h2>
          <p>Manage teams and members.</p>
          <div role="alert" className="alert alert-danger">
            {error}
          </div>
        </div>
      </section>
    );
  }

  if (teams === null) {
    return (
      <section className="card h-100">
        <div className="card-body">
          <h2 className="h4">Teams</h2>
          <p>Manage teams and members.</p>
          <p role="status">Loading...</p>
        </div>
      </section>
    );
  }

  if (teams.length === 0) {
    return (
      <section className="card h-100">
        <div className="card-body">
          <h2 className="h4">Teams</h2>
          <p>Manage teams and members.</p>
          <p>No teams found</p>
        </div>
      </section>
    );
  }

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Teams</h2>
        <p>Manage teams and members.</p>
        <div>
          {teams.map((team) => (
            <div key={team._id} className="mb-3">
              <h3 className="h6">{team.name}</h3>
              <p className="text-muted">Mascot: {team.mascot}</p>
              <p>Members: {team.members.length}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
