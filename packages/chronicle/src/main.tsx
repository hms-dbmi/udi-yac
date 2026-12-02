import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Chronicle, type PcxBundle } from './index';
import { fetchTables } from './data/fetchTables';
import { DEV_ARMS, DEV_ARMS_LABEL } from './devArms';

/** The dev harness: the committed sample package, and the prototype's arms. */
function Harness() {
  const [bundle, setBundle] = useState<PcxBundle | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    fetchTables()
      .then(setBundle)
      .catch((e) => setError(String(e)));
  }, []);
  if (error) return <p className="udi-chronicle">{error}</p>;
  if (!bundle) return <p className="udi-chronicle">reading the PCX tables…</p>;
  // Everyone is shown; the arms only drive the survival comparison.
  const everyone = { key: 'all', label: 'All', keys: [...bundle.patients.keys()] };
  return (
    <Chronicle bundle={bundle} cohorts={[everyone, ...DEV_ARMS]} cohortsLabel={DEV_ARMS_LABEL} />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Harness />
  </StrictMode>,
);
