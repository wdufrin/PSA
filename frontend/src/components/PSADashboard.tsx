import React, { useState } from 'react';
import { Search, Database, CheckCircle, XCircle, Activity, Globe, Share2, AlertCircle } from 'lucide-react';

interface SQLInstance {
  name: string;
  region: string;
  status: string;
  database_version: string;
  psa: {
    enabled: boolean;
    in_use: boolean;
    network?: string;
    ip_address?: string;
  };
  psc: {
    enabled: boolean;
    in_use: boolean;
    allowed_projects?: string[];
  };
}

interface SQLResponse {
  project_id: string;
  sql_instances: SQLInstance[];
  count: number;
  error?: string;
}

export const PSADashboard: React.FC = () => {
  const [projectId, setProjectId] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<SQLResponse | null>(null);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;

    setLoading(true);
    setError('');
    setData(null);

    try {
      const res = await fetch(`http://localhost:8000/api/projects/${projectId}/sql-psa`);
      const json = await res.json();
      if (json.error) {
        setError(json.error);
      } else {
        setData(json);
      }
    } catch (err) {
      setError('Failed to fetch data. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!data || !data.sql_instances.length) return;

    const headers = [
      "Instance Name",
      "Region",
      "Status",
      "Database Version",
      "PSA Enabled",
      "PSA In Use",
      "PSA Network",
      "PSA IP",
      "PSC Enabled",
      "PSC In Use",
      "Allowed Projects"
    ];

    const rows = data.sql_instances.map(inst => [
      inst.name,
      inst.region,
      inst.status,
      inst.database_version,
      inst.psa.enabled ? "Yes" : "No",
      inst.psa.in_use ? "Yes" : "No",
      inst.psa.network || "N/A",
      inst.psa.ip_address || "N/A",
      inst.psc.enabled ? "Yes" : "No",
      inst.psc.in_use ? "Yes" : "No",
      inst.psc.allowed_projects ? inst.psc.allowed_projects.join(";") : "N/A"
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(field => `"${field}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `sql-psa-export-${data.project_id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 min-h-screen">
      <div className="text-center mb-12 pt-10">
        <h1 className="text-5xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyber via-white to-cyber-accent animate-pulse">
          SQL NETWORK SCANNER
        </h1>
        <p className="text-cyber-text tracking-widest uppercase text-sm">
          PSA & PSC Inspector
        </p>
      </div>

      <form onSubmit={handleSearch} className="relative mb-12 max-w-xl mx-auto group">
        <div className="absolute inset-0 bg-gradient-to-r from-cyber to-cyber-accent rounded-lg blur opacity-25 group-hover:opacity-75 transition duration-500"></div>
        <div className="relative flex items-center bg-cyber-bg rounded-lg border border-cyber p-1">
          <input
            type="text"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            placeholder="ENTER PROJECT ID..."
            className="w-full bg-transparent px-4 py-3 text-white placeholder-gray-500 focus:outline-none font-mono"
          />
          <button
            type="submit"
            disabled={loading}
            className="p-3 rounded-md bg-cyber-dark/20 hover:bg-cyber-dark/50 text-cyber transition-all disabled:opacity-50"
          >
            {loading ? <Activity className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
          </button>
        </div>
      </form>

      {error && (
        <div className="cyber-card p-4 rounded-lg border-red-500/50 text-red-400 mb-8 flex items-center gap-3">
          <XCircle /> {error}
        </div>
      )}

      {data && (
        <div className="space-y-6 animate-pulse-glow">
          <div className="flex items-center justify-between text-cyber mb-4 px-4">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              <span className="font-mono text-lg">TARGET: {data.project_id}</span>
              <span className="bg-cyber-dark/30 px-2 py-0.5 rounded text-xs ml-2 text-gray-300">
                FOUND: {data.count}
              </span>
            </div>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 bg-cyber-dark/20 hover:bg-cyber-dark/40 border border-cyber-dark/50 px-4 py-2 rounded text-xs font-mono uppercase tracking-wider transition-all"
            >
              <Share2 className="w-4 h-4" /> Export CSV
            </button>
          </div>

          {data.sql_instances.length === 0 ? (
            <div className="cyber-card p-8 rounded-lg text-center text-gray-400">
              No Cloud SQL instances found.
            </div>
          ) : (
            <div className="overflow-hidden cyber-card rounded-xl border border-cyber/20">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-cyber-dark/20 text-cyber border-b border-cyber/20">
                    <th className="p-4 font-mono text-xs uppercase tracking-wider">Instance</th>
                    <th className="p-4 font-mono text-xs uppercase tracking-wider">Region</th>
                    <th className="p-4 font-mono text-xs uppercase tracking-wider">Status</th>
                    <th className="p-4 font-mono text-xs uppercase tracking-wider text-center">PSA (Private IP)</th>
                    <th className="p-4 font-mono text-xs uppercase tracking-wider text-center">PSC (Connect)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyber/10">
                  {data.sql_instances.map((instance, idx) => (
                    <tr key={idx} className="hover:bg-cyber-dark/10 transition">
                      <td className="p-4">
                        <div className="font-bold text-white flex items-center gap-2">
                          <Database className="w-4 h-4 text-cyber" />
                          {instance.name}
                        </div>
                        <div className="text-xs text-gray-500 font-mono mt-1">{instance.database_version}</div>
                      </td>
                      <td className="p-4 text-gray-400 text-sm">
                        {instance.region}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2 py-1 rounded bg-opacity-20 ${instance.status === 'RUNNABLE' ? 'bg-green-500 text-green-400' : 'bg-gray-500 text-gray-400'
                          }`}>
                          {instance.status === 'RUNNABLE' ? <CheckCircle className="w-3 h-3" /> : <Activity className="w-3 h-3" />}
                          {instance.status}
                        </span>
                      </td>
                      {/* PSA COLUMN */}
                      <td className="p-4 text-sm">
                        {instance.psa.enabled ? (
                          <div className="flex flex-col gap-1 items-center">
                            <span className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold ${instance.psa.in_use ? 'bg-cyber/20 text-cyber' : 'bg-yellow-500/20 text-yellow-400'
                              }`}>
                              <Globe className="w-3 h-3" />
                              {instance.psa.in_use ? 'ENABLED & IN USE' : 'ENABLED (NO IP)'}
                            </span>
                            <span className="text-xs text-gray-500 font-mono" title={instance.psa.network}>
                              {instance.psa.network ? instance.psa.network.split('/').pop() : '-'}
                            </span>
                            {instance.psa.ip_address && (
                              <span className="text-xs text-cyber-dark font-mono bg-black/30 px-1 rounded">
                                {instance.psa.ip_address}
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="text-center text-gray-600 text-xs">Disabled</div>
                        )}
                      </td>
                      {/* PSC COLUMN */}
                      <td className="p-4 text-sm">
                        {instance.psc.enabled ? (
                          <div className="flex flex-col gap-1 items-center">
                            <span className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold ${instance.psc.in_use ? 'bg-cyber-accent/20 text-cyber-accent' : 'bg-yellow-500/20 text-yellow-400'
                              }`}>
                              <Share2 className="w-3 h-3" />
                              {instance.psc.in_use ? 'ENABLED' : 'CONFIGURED'}
                            </span>
                            {instance.psc.allowed_projects && instance.psc.allowed_projects.length > 0 && (
                              <div className="text-xs text-gray-500 max-w-[150px] truncate" title={instance.psc.allowed_projects.join(', ')}>
                                {instance.psc.allowed_projects.length} Allowed Projects
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-center text-gray-600 text-xs">Disabled</div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
