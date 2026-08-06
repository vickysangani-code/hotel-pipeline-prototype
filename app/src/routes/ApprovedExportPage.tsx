import { useMemo, useState } from 'react';
import { useDataStore } from '../context/DataStoreContext';
import { downloadTextFile, snapshotToCsv, snapshotToJson } from '../services/exportService';

export function ApprovedExportPage() {
  const { state } = useDataStore();
  const finalizedSnapshots = useMemo(
    () => state.snapshots.filter((s) => s.isFinalized).sort((a, b) => a.quarter.localeCompare(b.quarter)),
    [state.snapshots],
  );
  const [selectedId, setSelectedId] = useState(finalizedSnapshots[0]?.id ?? '');
  const selected = finalizedSnapshots.find((s) => s.id === selectedId) ?? finalizedSnapshots[0];

  return (
    <div>
      <h1>Approved Data Export</h1>
      <p className="hint">
        Only finalized, approved quarterly snapshot data can be exported here. This export is a local file download
        only — it is not connected to any data warehouse or production system.
      </p>

      <div className="card">
        <div className="form-field" style={{ maxWidth: 320 }}>
          <label htmlFor="snapshot-select">Finalized Snapshot</label>
          <select id="snapshot-select" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
            {finalizedSnapshots.map((s) => (
              <option key={s.id} value={s.id}>
                {s.quarter}{s.isSimulated ? ' (Simulated)' : ''} — {s.records.length} record(s)
              </option>
            ))}
          </select>
        </div>

        {!selected ? (
          <div className="empty-state">No finalized quarters are available to export yet.</div>
        ) : (
          <>
            <p>
              <strong>{selected.quarter}</strong>{selected.isSimulated ? ' (Simulated baseline)' : ''} · Finalized by{' '}
              {selected.finalizedBy} on {selected.finalizedAt ? new Date(selected.finalizedAt).toLocaleString() : '—'} ·{' '}
              {selected.records.length} record(s)
            </p>
            <div className="toolbar">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => downloadTextFile(`${selected.quarter}-approved-export.csv`, snapshotToCsv(selected), 'text/csv')}
              >
                Download CSV
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => downloadTextFile(`${selected.quarter}-approved-export.json`, snapshotToJson(selected), 'application/json')}
              >
                Download JSON
              </button>
            </div>

            <div className="data-table-wrap" style={{ marginTop: '1rem' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Developer</th>
                    <th>Hotel Name</th>
                    <th>District</th>
                    <th>Project Stage</th>
                    <th>Project Status</th>
                    <th>Version</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.records.map((r) => (
                    <tr key={r.quarterlyRecordId}>
                      <td>{r.developerOrganisation}</td>
                      <td>{r.hotelName}</td>
                      <td>{r.district}</td>
                      <td>{r.projectStage}</td>
                      <td>{r.projectStatus}</td>
                      <td>{r.versionNumber}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
